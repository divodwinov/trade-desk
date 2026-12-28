"""Indonesian (IDX) and crypto symbols: identity, routing, calendars, prompts (no network)."""

from datetime import date, datetime
from types import SimpleNamespace
from zoneinfo import ZoneInfo

import pytest

from data_provider.base import DataFetcherManager, _market_tag, normalize_stock_code
from data_provider.yfinance_fetcher import YfinanceFetcher
from src.analyzer import GeminiAnalyzer
from src.core import trading_calendar as tc
from src.formatters import metric_or_na
from src.market_context import detect_market, get_market_guidelines, get_market_role
from src.services.market_symbol_utils import get_suffix_market, normalize_crypto_symbol
from src.services.portfolio_service import PortfolioService
from src.services.stock_code_utils import (
    is_code_like,
    resolve_daily_stock_identity,
    resolve_index_stock_code_for_analysis,
)
from src.services.stock_list_parser import ParseStatus, parse_analysis_target
from src.services.watchlist_service import validate_watchlist_code


@pytest.mark.parametrize("raw,canonical,market", [
    ("BBCA.JK", "BBCA.JK", "id"),
    ("bbri.jk", "BBRI.JK", "id"),
    ("BTC-USD", "BTC-USD", "crypto"),
    ("eth-usdt", "ETH-USD", "crypto"),
    ("SUI20947-USD", "SUI20947-USD", "crypto"),
])
def test_identity_is_consistent_everywhere(raw, canonical, market):
    assert get_suffix_market(raw) == market
    assert _market_tag(raw) == market
    assert detect_market(raw) == market
    assert tc.get_market_for_stock(raw) == market
    assert is_code_like(raw)
    assert normalize_stock_code(raw) == canonical
    assert resolve_index_stock_code_for_analysis(raw) == canonical
    assert validate_watchlist_code(raw) == canonical
    assert YfinanceFetcher()._convert_stock_code(raw) == canonical
    target = parse_analysis_target(raw)
    assert (target.asset_type, target.canonical_id) == (ParseStatus.STOCK, canonical)
    identity = resolve_daily_stock_identity(raw)
    assert (identity.normalized_code, identity.market) == (canonical, market)


@pytest.mark.parametrize("code,market", [
    ("AAPL", "us"), ("BRK-B", "us"), ("BAC-PL", "us"), ("BTC", "us"), ("BBCA", "us"),
    ("600519", "cn"), ("00700.HK", "hk"), ("7203.T", "jp"), ("BHP.AX", "au"),
])
def test_other_markets_are_unaffected(code, market):
    assert normalize_crypto_symbol(code) is None
    assert _market_tag(code) == market


@pytest.mark.parametrize("code", ["BTC-EUR", "B-USD", "-USD", "AB.JK", "BB CA.JK"])
def test_malformed_symbols_are_not_claimed(code):
    assert get_suffix_market(code) is None


@pytest.mark.parametrize("market", ["id", "crypto"])
def test_daily_data_only_comes_from_yahoo(market):
    names = ["EfinanceFetcher", "AkshareFetcher", "LongbridgeFetcher", "UnknownFetcher", "YfinanceFetcher"]
    fetchers = [SimpleNamespace(name=name) for name in names]
    kept = DataFetcherManager._filter_daily_fetchers_for_market(fetchers, market)
    assert [fetcher.name for fetcher in kept] == ["YfinanceFetcher"]


def test_crypto_trades_every_day_and_todays_bar_is_open():
    christmas = datetime(2026, 12, 25, 12, 0, tzinfo=ZoneInfo("UTC"))
    assert tc.is_market_open("crypto", christmas.date())
    context = tc.build_market_phase_context(market="crypto", current_time=christmas)
    assert context.phase == tc.MarketPhase.INTRADAY
    assert context.is_partial_bar is True
    assert context.effective_daily_bar_date == date(2026, 12, 24)


@pytest.mark.parametrize("hour,minute,phase,bar_date", [
    (8, 30, tc.MarketPhase.PREMARKET, date(2026, 12, 22)),
    (14, 0, tc.MarketPhase.INTRADAY, date(2026, 12, 22)),
    (15, 55, tc.MarketPhase.CLOSING_AUCTION, date(2026, 12, 22)),
    (16, 5, tc.MarketPhase.POSTMARKET, date(2026, 12, 23)),
])
def test_jakarta_session_includes_the_closing_auction(hour, minute, phase, bar_date):
    now = datetime(2026, 12, 23, hour, minute, tzinfo=ZoneInfo("Asia/Jakarta"))
    assert tc.infer_market_phase("id", now) == phase
    assert tc.get_effective_trading_date("id", now) == bar_date


def test_markets_without_a_review_never_become_review_regions():
    everything = set(tc.MARKET_EXCHANGE)
    regions = tc.compute_effective_region("both", everything).split(",")
    assert "us" in regions
    assert not {"id", "crypto"} & set(regions)


@pytest.mark.parametrize("lang", ["zh", "en"])
def test_prompts_describe_the_right_kind_of_asset(lang):
    assert get_market_role("BBCA.JK", lang) != get_market_role("600519", lang)
    assert "IDR" in get_market_guidelines("BBCA.JK", lang)
    crypto = get_market_guidelines("BTC-USD", lang)
    assert "USD" in crypto and "UTC" in crypto


def test_crypto_has_no_company_fundamentals():
    context = DataFetcherManager(fetchers=[]).get_fundamental_context("BTC-USD")
    assert context["market"] == "crypto"
    assert context["earnings"]["status"] == "not_supported"


def test_portfolio_defaults_to_the_local_currency():
    assert PortfolioService._default_currency_for_market("id") == "IDR"
    assert PortfolioService._default_currency_for_market("crypto") == "USD"


@pytest.mark.parametrize("code,lang,expected", [
    ("BTC-USD", "en", "31.10B USD"),
    ("BTC-USD", "zh", "311.04 亿美元"),
    ("BBCA.JK", "en", "31.10B shares"),
    ("BBCA.JK", "zh", "311.04 亿股"),
])
def test_snapshot_volume_uses_the_right_unit_and_language(code, lang, expected):
    analyzer = GeminiAnalyzer.__new__(GeminiAnalyzer)
    snapshot = analyzer._build_market_snapshot({"code": code, "today": {"volume": 31_104_000_000}}, lang)
    assert snapshot["volume"] == expected


def test_missing_metrics_read_as_not_available():
    assert metric_or_na(None, "%") == "N/A"
    assert metric_or_na(0, "%") == "0%"
