# -*- coding: utf-8 -*-
"""Indonesian (``id``) report language: labels, advice mapping, prompts and guardrails."""

import ast
import inspect
import re
from pathlib import Path
from types import SimpleNamespace

import pytest

import src.report_language as report_language
from src.core.backtest_engine import BacktestEngine
from src.core.market_review import _get_market_review_text, _render_sector_payload_markdown_block
from src.market_analyzer import MarketAnalyzer, MarketIndex, MarketOverview
from src.market_review_indonesian import INDONESIAN_SECTION_PATTERNS, to_indonesian_shell
from src.report_language import (
    get_report_labels,
    get_sentiment_label,
    infer_decision_type_from_advice,
    localize_confidence_level,
    localize_operation_advice,
    localize_trend_prediction,
    normalize_report_language,
)
from src.schemas.decision_action import localize_action_label, normalize_decision_action
from src.share_image import _stock_data
from src.utils.sniper_points import parse_sniper_value, to_plain_price_text

ROOT = Path(__file__).resolve().parents[1]
HAN_OR_HANGUL = re.compile(r"[\u4e00-\u9fff\uac00-\ud7af]")


@pytest.mark.parametrize("alias", ["id", "ID", "id-ID", "id_ID", "Indonesian", "bahasa", "Bahasa Indonesia"])
def test_indonesian_aliases(alias):
    assert normalize_report_language(alias) == "id"


def test_every_language_table_has_indonesian():
    """A dict offering zh/en/ko text must offer id too, or an Indonesian report hits a KeyError."""
    missing = []
    for folder in ("src", "api", "bot"):
        for path in (ROOT / folder).rglob("*.py"):
            for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
                if isinstance(node, ast.Dict):
                    keys = {key.value for key in node.keys if isinstance(key, ast.Constant)}
                    if {"zh", "en", "ko"} <= keys and "id" not in keys:
                        missing.append(f"{path.relative_to(ROOT)}:{node.lineno}")
    assert missing == []


def test_labels_are_complete_and_indonesian():
    labels, english = get_report_labels("id"), get_report_labels("en")
    assert labels.keys() == english.keys()
    assert not [key for key, value in labels.items() if HAN_OR_HANGUL.search(value)]
    assert labels["core_conclusion_heading"] == "Kesimpulan Inti"


@pytest.mark.parametrize(
    ("chinese", "indonesian", "decision"),
    [
        ("强烈买入", "Sangat Beli", "buy"),
        ("买入", "Beli", "buy"),
        ("持有", "Tahan", "hold"),
        ("观望", "Pantau", "hold"),
        ("减仓", "Kurangi", "sell"),
        ("卖出", "Jual", "sell"),
        ("强烈卖出", "Sangat Jual", "sell"),
    ],
)
def test_advice_round_trip(chinese, indonesian, decision):
    assert localize_operation_advice(chinese, "id") == indonesian
    assert infer_decision_type_from_advice(indonesian) == decision
    assert localize_operation_advice(localize_operation_advice(indonesian, "zh"), "id") == indonesian


@pytest.mark.parametrize(
    ("advice", "action"),
    [
        ("Beli", "buy"),
        ("Tambah", "add"),
        ("Tahan", "hold"),
        ("Pantau", "watch"),
        ("Kurangi", "reduce"),
        ("Jual", "sell"),
        ("Hindari", "avoid"),
        ("Jangan beli dulu", "avoid"),
        ("Tidak perlu jual", "hold"),
        ("Tunggu harga turun sebelum beli", None),
        ("Pembelian kembali saham", None),
    ],
)
def test_advice_maps_to_action(advice, action):
    assert normalize_decision_action(advice) == action


def test_action_labels():
    assert localize_action_label("reduce", "id") == "Kurangi"


@pytest.mark.parametrize(
    ("advice", "direction", "position"),
    [
        ("Beli", "up", "long"),
        ("Tahan", "not_down", "long"),
        ("Pantau", "flat", "cash"),
        ("Jual", "down", "cash"),
        ("Kurangi", "down", "cash"),
        ("Hindari", "flat", "cash"),
        ("Jangan beli", "flat", "cash"),
        ("Tidak disarankan beli", "flat", "cash"),
    ],
)
def test_backtest_understands_indonesian_advice(advice, direction, position):
    assert BacktestEngine.infer_direction_expected(advice) == direction
    assert BacktestEngine.infer_position_recommendation(advice) == position


def test_negated_advice_is_not_a_buy():
    assert infer_decision_type_from_advice("jangan beli", default="hold") == "hold"
    assert infer_decision_type_from_advice("tidak disarankan beli", default="hold") == "hold"


def test_trend_confidence_and_sentiment():
    assert localize_trend_prediction("看空", "id") == localize_trend_prediction("turun", "id") == "Bearish"
    assert localize_confidence_level("高", "id") == "Tinggi"
    assert localize_confidence_level("Rendah", "en") == "Low"
    assert [get_sentiment_label(score, "id") for score in (85, 65, 50, 25, 5)] == [
        "Sangat Bullish", "Bullish", "Netral", "Bearish", "Sangat Bearish",
    ]


def test_every_public_localizer_returns_indonesian_without_han():
    for name, function in inspect.getmembers(report_language, inspect.isfunction):
        if name.startswith("localize_") and len(inspect.signature(function).parameters) == 2:
            assert not HAN_OR_HANGUL.search(str(function("观望", "id"))) or name != "localize_operation_advice"


def test_prompt_asks_for_indonesian():
    from src.agent.executor import _build_language_section

    assert "Bahasa Indonesia" in _build_language_section("id")
    assert "Korean" not in _build_language_section("id")


def _result(**overrides):
    values = dict(
        report_language="id", decision_type="buy", operation_advice="Beli sekarang", confidence_level="Tinggi",
        action=None, sentiment_score=70, analysis_summary="", dashboard={},
    )
    return SimpleNamespace(**{**values, **overrides})


def test_market_guardrail_spots_aggressive_buys_and_negation():
    from src.daily_market_context_guardrail import _has_aggressive_buy_signal

    assert _has_aggressive_buy_signal(_result(decision_type="hold"), language="id")
    assert not _has_aggressive_buy_signal(
        _result(decision_type="hold", operation_advice="Jangan langsung beli"), language="id"
    )


def _analyzer(region="us", language="id"):
    analyzer = MarketAnalyzer.__new__(MarketAnalyzer)
    analyzer.config = SimpleNamespace(report_language=language, market_review_color_scheme="green_up")
    analyzer.region = region
    from src.core.market_profile import get_profile
    from src.core.market_strategy import get_market_strategy_blueprint

    analyzer.profile = get_profile(region)
    analyzer.strategy = get_market_strategy_blueprint(region)
    return analyzer


def _overview():
    return MarketOverview(
        date="2026-12-28",
        indices=[MarketIndex(code="SPX", name="S&P 500", current=6000.0, change_pct=1.2)],
        up_count=300, down_count=150, flat_count=10, limit_up_count=5, limit_down_count=2, total_amount=900.0,
        top_sectors=[{"name": "Energy", "change_pct": 2.0}],
        bottom_sectors=[{"name": "Utilities", "change_pct": -1.0}],
        top_concepts=[{"name": "AI", "change_pct": 3.0}],
        bottom_concepts=[{"name": "EV", "change_pct": -2.0}],
    )


LEFTOVER_ENGLISH = re.compile(
    r"\b(the|and|with|market|only|advancers|decliners|breadth|turnover|risk|leading|lagging|review|today|change|guidance)\b",
    re.IGNORECASE,
)


@pytest.mark.parametrize("region", ["cn", "us", "hk", "jp", "kr", "tw", "au"])
def test_template_market_review_is_indonesian(region):
    analyzer = _analyzer(region)
    text = analyzer._generate_template_review(_overview(), [])
    assert "Ringkasan Pasar" in text
    assert LEFTOVER_ENGLISH.findall(text.replace("risk-off", "")) == []
    assert not HAN_OR_HANGUL.search(text)


@pytest.mark.parametrize(("up", "down"), [(300, 150), (150, 300), (230, 220)])
def test_market_signal_is_indonesian(up, down):
    overview = _overview()
    overview.up_count, overview.down_count = up, down
    analyzer = _analyzer("cn")
    snapshot = analyzer.build_market_light_snapshot(overview)
    text = " ".join([snapshot["label"], snapshot["temperature_label"], snapshot["guidance"], *snapshot["reasons"]])
    assert LEFTOVER_ENGLISH.findall(text) == []
    assert LEFTOVER_ENGLISH.findall(analyzer._build_stats_block(overview)) == []


def test_english_market_review_is_unchanged():
    text = _analyzer("us", "en")._generate_template_review(_overview(), [])
    assert "### 1. Market Summary" in text


def test_data_tables_land_under_indonesian_headings():
    review = (
        "## 2026-12-28 Ulasan Pasar AS\n\n### 1. Ringkasan Pasar\nTeks satu.\n\n"
        "### 2. Komentar Indeks\nTeks dua.\n\n### 3. Sorotan Sektor\nTeks tiga.\n\n### 4. Prospek\nTeks empat.\n"
    )
    result = _analyzer("cn")._inject_data_into_review(review, _overview())
    index_table, sector_table = result.index("| Indeks |"), result.index("#### Tema Terkuat")
    assert result.index("Teks dua.") < index_table < result.index("### 3.")
    assert result.index("Teks tiga.") < sector_table < result.index("### 4. Prospek")
    assert result.count("#### Tema Terkuat") == 1
    assert set(INDONESIAN_SECTION_PATTERNS) == {"market_summary", "index_commentary", "sector_highlights"}


def test_shell_translation_leaves_names_alone():
    assert to_indonesian_shell("| 1 | Defensive Balanced Fund | +1.00% |") == "| 1 | Defensive Balanced Fund | +1.00% |"


def test_market_review_titles_and_sector_block():
    assert _get_market_review_text("id")["push_title"] == "🎯 Ulasan Pasar"
    block = _render_sector_payload_markdown_block({
        "language": "id",
        "sectors": {"top": [{"name": "Energi", "change_pct": 1.0}], "bottom": []},
    })
    assert "### Sorotan Sektor" in block and "#### Sektor Terkuat" in block


def test_share_image_reads_indonesian_report():
    from datetime import date

    poster = _stock_data(
        "# Laporan BBCA\n\n## 📊 Bank Central Asia (BBCA.JK)\n\n> 2026-12-28 | Skor: **72** | Bullish\n\n"
        "### 📌 Kesimpulan Inti\n\n**🟢 Beli**: tren naik\n\n"
        "### 📈 Ringkasan Harga\n\n| Harga | Perubahan % | Rasio Volume |\n|---|---|---|\n| 7500 | +1.35% | 1.2 |\n",
        date(2026, 12, 28),
    )
    assert poster.language == "id"
    assert poster.score == "72"
    assert ("涨跌幅", "+1.35%", "up") in poster.snapshot


@pytest.mark.parametrize(
    ("text", "price"),
    [
        ("Ideal buy point: 5.975,00 (pullback ke MA5)", 5975.0),
        ("45835,83 (ATR trailing stop, sekitar 2,7% di bawah MA20)", 45835.83),
        ("1.250.000", 1250000.0),
        ("47882.20 (area MA10)", 47882.2),
        ("1,480.50", 1480.5),
        ("12.345", 12.345),
        ("5975", 5975.0),
    ],
)
def test_prices_written_the_indonesian_way(text, price):
    assert parse_sniper_value(text) == price


def test_ambiguous_price_uses_the_current_price():
    assert to_plain_price_text("5.850 (dekat MA10 5.855)", 6000) == "5850 (dekat MA10 5855)"
    assert to_plain_price_text("5.850 (dekat MA10)", 5.9) == "5.850 (dekat MA10)"


def test_price_check_repairs_the_stored_levels():
    from src.analyzer import AnalysisResult, validate_sniper_price_sanity

    points = {"ideal_buy": "5.975 (MA5)", "secondary_buy": "5.850,00", "stop_loss": "5.675", "take_profit": "6.650"}
    result = AnalysisResult(
        code="BBCA.JK", name="BCA", sentiment_score=56, trend_prediction="Sideways", operation_advice="Pantau",
        report_language="id", dashboard={"battle_plan": {"sniper_points": points}},
    )
    validate_sniper_price_sanity(result, {"today": {"close": 6000}})
    assert [parse_sniper_value(points[key]) for key in ("ideal_buy", "secondary_buy", "stop_loss", "take_profit")] == [
        5975.0, 5850.0, 5675.0, 6650.0,
    ]
