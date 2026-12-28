<div align="center">

# Trade Desk

**Dashboard analisis saham dan crypto dengan AI, berbahasa Indonesia.**

Saham Indonesia (IDX) · Saham AS · Crypto

![Papan sinyal Trade Desk](docs/assets/trade-desk/beranda-gelap.png)

</div>

Masukkan kode saham atau crypto, lalu AI membaca data harga, indikator teknikal, dan data keuangannya. Hasilnya laporan singkat: **beli, tahan, pantau, atau jual**, lengkap dengan alasan, titik masuk, cut loss, dan target.

Trade Desk dibangun di atas [**daily_stock_analysis**](https://github.com/ZhuLinsen/daily_stock_analysis) karya [ZhuLinsen](https://github.com/ZhuLinsen). Mesin analisisnya berasal dari sana.

> [!WARNING]
> Ini alat bantu belajar, **bukan nasihat investasi**. AI bisa salah dan data bisa terlambat. Keputusan beli atau jual tetap tanggung jawabmu. Aplikasi ini tidak memasang order ke broker atau exchange mana pun.

## Yang bisa dilakukan

- **Papan sinyal**: semua saham dan crypto pantauanmu dalam satu layar, dengan rekomendasi, skor, harga, dan grafik 30 hari.
- **Laporan AI**: kesimpulan, level harga, risiko, dan daftar periksa sebelum masuk.
- **Bahasa Indonesia**: tampilan, laporan, dan rekomendasinya. Tersedia juga bahasa Inggris dan Mandarin.
- **Portofolio**: catat transaksi, lihat untung-rugi dan risikonya.
- **Backtest**: bandingkan rekomendasi lama dengan harga yang benar-benar terjadi.
- **Penyaringan dan peringatan**: cari saham dengan kriteria tertentu, dan dapat notifikasi saat harga menyentuh batas.

| Laporan | Mode terang |
|---|---|
| ![Laporan analisis](docs/assets/trade-desk/laporan.png) | ![Papan sinyal mode terang](docs/assets/trade-desk/beranda-terang.png) |

<div align="center">
<img src="docs/assets/trade-desk/ponsel.png" alt="Trade Desk di layar ponsel" width="280">
</div>

## Cara menulis kode

| Pasar | Contoh |
|---|---|
| Saham Indonesia | `BBCA.JK`, `TLKM.JK`, `GOTO.JK` |
| Saham AS | `AAPL`, `NVDA`, `TSLA` |
| Crypto | `BTC-USD`, `ETH-USD`, `SOL-USD` |

Saham Hong Kong, Jepang, Korea, Taiwan, Australia, dan Tiongkok juga bisa, bawaan dari proyek aslinya.

## Pasang di komputer

Yang dibutuhkan: [Python 3.12](https://www.python.org/downloads/), [Node.js 20.19 atau lebih baru](https://nodejs.org/), dan [Git](https://git-scm.com/).

Perintah di bawah untuk Windows (PowerShell).

**1. Unduh dan pasang**

```powershell
git clone https://github.com/divodwinov/trade-desk.git
cd trade-desk
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
copy .env.example .env
```

**2. Pilih AI yang dipakai**

Buka file `.env`, lalu pakai salah satu:

*Langganan Claude* (tanpa API key). [Claude Code](https://claude.com/claude-code) harus sudah terpasang dan login di komputer yang sama:

```env
GENERATION_BACKEND=claude_code_cli
GENERATION_BACKEND_TIMEOUT_SECONDS=300
```

*API key* dari penyedia AI, misalnya Gemini:

```env
GEMINI_API_KEY=isi_key_kamu
```

Penyedia lain dijelaskan di [panduan model AI](docs/LLM_CONFIG_GUIDE_EN.md) (bahasa Inggris).

**3. Atur bahasa dan daftar saham**

Masih di `.env`:

```env
REPORT_LANGUAGE=id
STOCK_LIST=BBCA.JK,AAPL,BTC-USD
```

**4. Jalankan**

```powershell
$env:PYTHONUTF8=1; .venv\Scripts\python main.py --serve-only
```

Buka <http://127.0.0.1:8000>. Saat pertama kali dijalankan, tampilannya dibangun dulu, jadi tunggu beberapa menit. Kalau tampilannya belum berbahasa Indonesia, ganti lewat tombol bahasa di menu.

<details>
<summary><b>macOS dan Linux</b></summary>

```bash
git clone https://github.com/divodwinov/trade-desk.git
cd trade-desk
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
cp .env.example .env
.venv/bin/python main.py --serve-only
```

</details>

## Yang perlu diketahui

- **Berita belum aktif.** Analisis hanya memakai harga, indikator, dan data keuangan sampai kamu menambahkan API key pencari berita (misalnya Tavily atau SerpAPI) di **Pengaturan**.
- **Tanya AI butuh API key.** Fitur chat ini tidak jalan dengan langganan Claude.
- **Harga bisa terlambat.** Harga saham IDX, saham AS, dan crypto diambil dari Yahoo Finance.
- **Laporan lama tidak diterjemahkan.** Analisis ulang kalau mau versi bahasa Indonesianya.
- **Penjelasan teknis di Pengaturan** masih berbahasa Inggris.
- **Jangan bagikan file `.env`.** Isinya API key kamu. File ini sudah dikecualikan dari Git.

## Bedanya dengan proyek asli

- Tampilan baru: papan sinyal, mode gelap dan terang, nyaman di ponsel
- Dukungan saham Indonesia dan crypto
- Bahasa Indonesia untuk tampilan, laporan, dan rekomendasi

Fitur lain seperti Docker, jadwal otomatis, dan notifikasi Telegram/Discord/email ada di [panduan lengkap](docs/full-guide_EN.md) (bahasa Inggris).

## Kredit dan lisensi

Terima kasih kepada [ZhuLinsen](https://github.com/ZhuLinsen) dan para kontributor [daily_stock_analysis](https://github.com/ZhuLinsen/daily_stock_analysis). Kalau proyek ini berguna, beri bintang juga di repo aslinya.

Lisensi [MIT](LICENSE), sama seperti proyek aslinya. Pustaka lain yang dipakai tercantum di [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
