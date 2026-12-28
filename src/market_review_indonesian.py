# -*- coding: utf-8 -*-
"""Indonesian wording for the rule-based parts of a market review.

Market reviews are assembled from an English shell (tables, signal reasons, the
no-LLM template) plus model prose.  Indonesian reuses that English shell, so the
fixed phrases are translated here after rendering.
"""

import re
from functools import wraps
from typing import Any, Callable

# Order matters: longer phrases must come before the shorter ones they contain.
_PHRASES = (
    # Tables
    ("| Index | Last | Change % | Open | High | Low | Amplitude | Turnover (",
     "| Indeks | Terakhir | Perubahan % | Buka | Tertinggi | Terendah | Amplitudo | Nilai transaksi ("),
    ("| Rank | Theme | Change |", "| Peringkat | Tema | Perubahan |"),
    ("| Rank | Sector | Change |", "| Peringkat | Sektor | Perubahan |"),
    ("#### Leading Themes", "#### Tema Terkuat"),
    ("#### Lagging Themes", "#### Tema Tertinggal"),
    ("#### Leading Industry Sectors", "#### Sektor Terkuat"),
    ("#### Lagging Industry Sectors", "#### Sektor Tertinggal"),
    ("#### News Catalysts", "#### Katalis Berita"),
    ("Source: Eastmoney board-movers sample, ranked by price change.",
     "Sumber: sampel pergerakan sektor Eastmoney, diurutkan menurut perubahan harga."),
    ("Theme rankings unavailable. Industry rankings are shown for reference.",
     "Peringkat tema tidak tersedia. Peringkat sektor ditampilkan sebagai acuan."),
    ("- No index data available", "- Data indeks tidak tersedia"),
    # Market signal
    ("- **Market Signal**:", "- **Sinyal Pasar**:"),
    ("- **Drivers**:", "- **Pendorong**:"),
    ("- **Guidance**:", "- **Arahan**:"),
    ("- **Breadth**: Advancers", "- **Sebaran**: Naik"),
    (" / Decliners ", " / Turun "),
    (" / Flat ", " / Tetap "),
    ("; Limit-up ", "; Batas atas "),
    (" / Limit-down ", " / Batas bawah "),
    ("; Turnover ", "; Nilai transaksi "),
    ("Risk appetite is acceptable; focus on leading themes and position discipline.",
     "Selera risiko cukup baik; fokus ke tema terkuat dan disiplin ukuran posisi."),
    ("Signals are mixed; keep position sizing moderate and wait for confirmation.",
     "Sinyal masih campur; jaga ukuran posisi tetap sedang dan tunggu konfirmasi."),
    ("Risk is elevated; prioritize drawdown control and avoid chasing weak rebounds.",
     "Risiko sedang tinggi; utamakan membatasi penurunan dan jangan mengejar pantulan yang lemah."),
    ("advancers ratio ", "porsi saham naik "),
    (", breadth is expanding", ", kenaikan makin merata"),
    (", downside pressure dominates", ", tekanan turun mendominasi"),
    (", breadth is mixed", ", arah pasar campur"),
    ("average major-index change ", "rata-rata perubahan indeks utama "),
    ("limit-up/down spread ", "selisih batas atas/bawah "),
    ("limited structured breadth data; using available market inputs",
     "data sebaran saham terbatas; memakai data pasar yang tersedia"),
    # Breadth diagnosis
    ("; index and stock breadth diverge, heavyweight support is evident",
     "; indeks dan mayoritas saham tidak searah, indeks ditopang saham besar"),
    ("; stock breadth has not weakened in line with the indices",
     "; mayoritas saham tidak ikut melemah seperti indeks"),
    ("major indices averaged ", "indeks utama rata-rata "),
    (" of stocks still advanced", " saham masih naik"),
    (" of stocks advanced", " saham naik"),
    (", breadth is shrinking", ", kenaikan makin sempit"),
    (", breadth matches the index move", ", sejalan dengan gerak indeks"),
    (", advancers and decliners are roughly balanced", ", jumlah saham naik dan turun hampir seimbang"),
    ("index quotes unavailable, based on advancers/decliners only with no index comparison",
     "data indeks tidak tersedia, hanya berdasarkan jumlah saham naik/turun tanpa pembanding indeks"),
    # Template review
    ("US Market Recap", "Ulasan Pasar AS"),
    ("HK Market Recap", "Ulasan Pasar Hong Kong"),
    ("Japan Market Recap", "Ulasan Pasar Jepang"),
    ("Korea Market Recap", "Ulasan Pasar Korea"),
    ("Taiwan Market Recap", "Ulasan Pasar Taiwan"),
    ("Australian ASX Market Recap", "Ulasan Pasar ASX Australia"),
    ("A-share Market Recap", "Ulasan Pasar A-share Tiongkok"),
    ("### 1. Market Summary", "### 1. Ringkasan Pasar"),
    ("### 2. Major Indices", "### 2. Indeks Utama"),
    ("### 3. Breadth & Liquidity", "### 3. Sebaran & Likuiditas"),
    ("### 4. Sector / Theme Highlights", "### 4. Sorotan Sektor / Tema"),
    ("### 5. Risk Alerts", "### 5. Peringatan Risiko"),
    ("### 6. Strategy Framework", "### 6. Kerangka Strategi"),
    ("### 六、策略框架", "### 6. Kerangka Strategi"),
    ("### VI. Strategy Framework", "### 6. Kerangka Strategi"),
    ("Today's Australian ASX market showed ", "Hari ini pasar ASX Australia menunjukkan "),
    ("Today's US market showed ", "Hari ini pasar AS menunjukkan "),
    ("Today's Hong Kong market showed ", "Hari ini pasar Hong Kong menunjukkan "),
    ("Today's Japan market showed ", "Hari ini pasar Jepang menunjukkan "),
    ("Today's Korea market showed ", "Hari ini pasar Korea menunjukkan "),
    ("Today's Taiwan market showed ", "Hari ini pasar Taiwan menunjukkan "),
    ("Today's A-share market showed ", "Hari ini pasar A-share Tiongkok menunjukkan "),
    ("**strong gains**", "**kenaikan kuat**"),
    ("**moderate gains**", "**kenaikan sedang**"),
    ("**mild losses**", "**penurunan tipis**"),
    ("**clear weakness**", "**pelemahan jelas**"),
    ("**range-bound trading**", "**pergerakan sideways**"),
    ("**insufficient index data**", "**data indeks yang belum cukup**"),
    ("Market conditions can change quickly. The data above is for reference only and does not constitute investment advice.",
     "Kondisi pasar bisa cepat berubah. Data di atas hanya sebagai acuan dan bukan nasihat investasi."),
    ("*Review Time: ", "*Waktu ulasan: "),
    # Strategy framework
    ("- **Index Structure**: Assess TAIEX/TPEx direction using available data; disclose missing coverage.",
     "- **Struktur Indeks**: Nilai arah TAIEX/TPEx dari data yang ada; sebutkan data yang tidak tersedia."),
    ("- **News Catalysts**: Follow verified semiconductor, export-chain, and global technology news.",
     "- **Katalis Berita**: Ikuti berita semikonduktor, rantai ekspor, dan teknologi global yang terverifikasi."),
    ("- **Data Limits**: No market breadth, institutional flows, aggregate turnover, or sector rankings.",
     "- **Keterbatasan Data**: Tidak ada data sebaran saham, arus dana institusi, nilai transaksi total, atau peringkat sektor."),
    ("- **Trend Regime**: Classify the market as momentum, range, or risk-off based on HSI/HSTECH/HSCEI alignment.",
     "- **Kondisi Tren**: Tentukan pasar sedang momentum, sideways, atau risk-off dari keselarasan HSI/HSTECH/HSCEI."),
    ("- **Capital Flows**: Track southbound flow direction and macro narrative for risk appetite signals.",
     "- **Arus Modal**: Pantau arah dana southbound dan isu makro untuk membaca selera risiko."),
    ("- **Sector Themes**: Focus on tech/internet platform persistence and financials/property policy sensitivity.",
     "- **Tema Sektor**: Fokus ke ketahanan saham teknologi/internet dan kepekaan sektor keuangan/properti terhadap kebijakan."),
    ("- **Trend Regime**: Classify Japan equities as advancing, range-bound, or defensive based on Nikkei 225/TOPIX alignment.",
     "- **Kondisi Tren**: Tentukan saham Jepang sedang naik, sideways, atau defensif dari keselarasan Nikkei 225/TOPIX."),
    ("- **Macro & FX**: Track yen, rates, and global risk appetite for exporter and financial-sector implications.",
     "- **Makro & Kurs**: Pantau yen, suku bunga, dan selera risiko global serta dampaknya ke eksportir dan sektor keuangan."),
    ("- **Theme Signals**: Focus on semiconductor, automation, auto-chain, financial, and domestic-demand rotation.",
     "- **Sinyal Tema**: Fokus ke rotasi semikonduktor, otomasi, otomotif, keuangan, dan konsumsi domestik."),
    ("- **Trend Regime**: Classify Korea equities as advancing, range-bound, or defensive based on KOSPI/KOSDAQ alignment.",
     "- **Kondisi Tren**: Tentukan saham Korea sedang naik, sideways, atau defensif dari keselarasan KOSPI/KOSDAQ."),
    ("- **Technology Cycle**: Track semiconductor, AI hardware, and global technology read-through for market risk appetite.",
     "- **Siklus Teknologi**: Pantau semikonduktor, perangkat keras AI, dan teknologi global untuk membaca selera risiko."),
    ("- **Theme Signals**: Focus on battery, auto, internet-platform, and KOSDAQ growth-stock rotation.",
     "- **Sinyal Tema**: Fokus ke rotasi baterai, otomotif, internet, dan saham pertumbuhan KOSDAQ."),
    ("- **Trend Structure**: Determine whether the market is in an uptrend, range, or defensive phase.",
     "- **Struktur Tren**: Tentukan pasar sedang naik, sideways, atau defensif."),
    ("- **Liquidity & Sentiment**: Track breadth, turnover expansion, and whether leaders are diverging.",
     "- **Likuiditas & Sentimen**: Pantau sebaran saham, kenaikan nilai transaksi, dan apakah saham pemimpin mulai berbeda arah."),
    ("- **Leading Themes**: Focus on sectors with catalysts and sustained leadership while avoiding broadening weakness.",
     "- **Tema Utama**: Fokus ke sektor yang punya katalis dan kepemimpinan yang bertahan, hindari pelemahan yang meluas."),
    ("- **Trend Regime**: Classify the market as momentum, range, or risk-off.",
     "- **Kondisi Tren**: Tentukan pasar sedang momentum, sideways, atau risk-off."),
    ("- **Macro & Flows**: Map policy/rates narrative into equity risk appetite.",
     "- **Makro & Arus Dana**: Hubungkan isu kebijakan/suku bunga dengan selera risiko di saham."),
    ("- **Sector Themes**: Identify persistent leaders and vulnerable laggards.",
     "- **Tema Sektor**: Kenali sektor yang terus memimpin dan yang rawan tertinggal."),
    ("- **ASX market evidence**: Assess index direction and evidence quality.",
     "- **Bukti pasar ASX**: Nilai arah indeks dan mutu datanya."),
    # Progress messages
    ("Fetching major market indices...", "Mengambil data indeks utama..."),
    ("Fetching market breadth and turnover stats...", "Mengambil statistik sebaran saham dan nilai transaksi..."),
    ("Fetching sector and theme rankings...", "Mengambil peringkat sektor dan tema..."),
    ("Searching market news and catalysts...", "Mencari berita dan katalis pasar..."),
    ("Generating market review via LLM (waiting for model response)...",
     "Membuat ulasan pasar dengan AI (menunggu jawaban model)..."),
    ("Finalizing structured market review report...", "Merapikan laporan ulasan pasar..."),
)

# Short labels are only translated when they are the whole value, or where the
# signal line shows them, so they can never alter an index name or news title.
_LABELS = {
    "risk-on": "berani ambil risiko",
    "balanced": "seimbang",
    "risk-off": "hindari risiko",
    "constructive": "cukup baik",
    "mixed": "campur",
    "defensive": "defensif",
}
_LABEL_WORDS = "|".join(re.escape(label) for label in _LABELS)
_SIGNAL_LABELS_RE = re.compile(rf"(/100 \()({_LABEL_WORDS}), ({_LABEL_WORDS})(\))")

# The model writes Indonesian headings but keeps the numbering of the template.
INDONESIAN_SECTION_PATTERNS = {
    "market_summary": r"###\s*(?:1\.[^\n]*|Ringkasan Pasar)",
    "index_commentary": r"###\s*(?:2\.[^\n]*|(?:Ulasan Indeks|Indeks Utama)[^\n]*)",
    "sector_highlights": r"###\s*(?:\d+\.\s*)?[^\n]*(?i:sektor|tema)[^\n]*",
}


def to_indonesian_shell(value: Any) -> Any:
    """Translate the fixed English phrases of a rendered block (str, list or dict)."""
    if isinstance(value, str):
        if value in _LABELS:
            return _LABELS[value]
        for english, indonesian in _PHRASES:
            value = value.replace(english, indonesian)
        value = _SIGNAL_LABELS_RE.sub(
            lambda m: f"{m[1]}{_LABELS[m[2]]}, {_LABELS[m[3]]}{m[4]}", value
        )
        # "limit-up 5 / limit-down 3" and "turnover 900 (USD bn)" inside sentences.
        value = re.sub(r"\blimit-up (\d+) / limit-down (\d+)", r"batas atas \1 / batas bawah \2", value)
        value = re.sub(r"\bturnover (\d+) \(", r"nilai transaksi \1 (", value)
        value = re.sub(r"(% )(but only|yet) (\d+% saham)", lambda m: f"{m[1]}tetapi {'hanya ' if m[2] == 'but only' else ''}{m[3]}", value)
        return re.sub(r"\bonly (\d+% saham)", r"hanya \1", value)
    if isinstance(value, list):
        return [to_indonesian_shell(item) for item in value]
    return value


def indonesian_shell(method: Callable) -> Callable:
    """Translate a MarketAnalyzer block when the report language is Indonesian."""

    @wraps(method)
    def wrapper(self, *args, **kwargs):
        result = method(self, *args, **kwargs)
        if self._get_output_language() != "id":
            return result
        if isinstance(result, dict):
            return {
                key: to_indonesian_shell(item) if key in {"label", "temperature_label", "reasons", "guidance"} else item
                for key, item in result.items()
            }
        return to_indonesian_shell(result)

    return wrapper
