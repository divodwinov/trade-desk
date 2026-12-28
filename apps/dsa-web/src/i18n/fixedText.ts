import type { UiLanguage } from './uiText';

/**
 * Text that upstream wrote as fixed Chinese inside pages, keyed by that Chinese.
 * Values are [English, Indonesian]; `{0}`, `{1}` are positional values.
 * `fixedText.test.ts` fails when a `tx('…')` call has no entry here.
 */
export const FIXED_TEXT: Record<string, readonly [english: string, indonesian: string]> = {
  '提醒中心': ['Automatic monitoring', 'Pantauan otomatis'],
  // Portfolio
  '券商列表接口返回为空，已回退为内置券商列表（华泰/中信/招商）。': ['The broker list came back empty. Using the built-in list (Huatai/CITIC/CMB).', 'Daftar broker kosong. Memakai daftar bawaan (Huatai/CITIC/CMB).'],
  '券商列表接口不可用，已回退为内置券商列表（华泰/中信/招商）。': ['The broker list is unavailable. Using the built-in list (Huatai/CITIC/CMB).', 'Daftar broker tidak bisa dimuat. Memakai daftar bawaan (Huatai/CITIC/CMB).'],
  '风险数据获取失败，已降级为仅展示快照数据。': ['Risk data could not be loaded. Showing snapshot data only.', 'Data risiko gagal dimuat. Hanya data ringkasan yang ditampilkan.'],
  '已提交 {0} 分析任务：{1}': ['Analysis of {0} submitted: {1}', 'Analisis {0} dikirim: {1}'],
  '请先在右上角选择具体账户，再进行录入或导入提交。': ['Select one account at the top right before adding or importing records.', 'Pilih satu akun di kanan atas dulu sebelum menambah atau mengimpor catatan.'],
  '请先在右上角选择具体账户，再进行删除修正。': ['Select one account at the top right before deleting records.', 'Pilih satu akun di kanan atas dulu sebelum menghapus catatan.'],
  '请先选择具体账户，再删除持仓账户。': ['Select an account before deleting it.', 'Pilih akun dulu sebelum menghapusnya.'],
  '手工录入：交易': ['Add a trade', 'Catat transaksi'],
  '股票代码（例如 600519）': ['Stock code (e.g. AAPL)', 'Kode saham (contoh BBCA.JK)'],
  '买入': ['Buy', 'Beli'],
  '卖出': ['Sell', 'Jual'],
  '数量（必填）': ['Quantity (required)', 'Jumlah (wajib)'],
  '成交价（必填）': ['Price (required)', 'Harga (wajib)'],
  '手续费（可选）': ['Fee (optional)', 'Biaya (opsional)'],
  '税费（可选）': ['Tax (optional)', 'Pajak (opsional)'],
  '手续费和税费可留空，系统将按 0 处理。': ['Fee and tax can be left empty; they count as 0.', 'Biaya dan pajak boleh dikosongkan; dihitung 0.'],
  '提交交易': ['Save trade', 'Simpan transaksi'],
  '手工录入：资金流水': ['Add a cash movement', 'Catat arus kas'],
  '流入': ['Inflow', 'Masuk'],
  '流出': ['Outflow', 'Keluar'],
  '金额': ['Amount', 'Nominal'],
  '账户基准币': ['account currency', 'mata uang akun'],
  '币种（可选，默认 {0}）': ['Currency (optional, default {0})', 'Mata uang (opsional, bawaan {0})'],
  '提交资金流水': ['Save cash movement', 'Simpan arus kas'],
  '手工录入：公司行为': ['Add a corporate action', 'Catat aksi korporasi'],
  '股票代码': ['Stock code', 'Kode saham'],
  '现金分红': ['Cash dividend', 'Dividen tunai'],
  '拆并股调整': ['Split / consolidation', 'Stock split / reverse split'],
  '每股分红': ['Dividend per share', 'Dividen per saham'],
  '拆并股比例': ['Split ratio', 'Rasio split'],
  '提交企业行为': ['Save corporate action', 'Simpan aksi korporasi'],
  '券商 CSV 导入': ['Import broker CSV', 'Impor CSV broker'],
  'huatai（华泰）': ['huatai (Huatai)', 'huatai (Huatai)'],
  '选择 CSV': ['Choose CSV', 'Pilih CSV'],
  '仅预演（不写入）': ['Preview only (nothing is saved)', 'Pratinjau saja (tidak disimpan)'],
  '解析中...': ['Reading...', 'Membaca...'],
  '解析文件': ['Read file', 'Baca file'],
  '提交中...': ['Importing...', 'Mengimpor...'],
  '提交导入': ['Import', 'Impor'],
  'CSV 解析结果': ['CSV contents', 'Isi CSV'],
  '有效 {0} 条，跳过 {1} 条，错误 {2} 条。': ['{0} valid, {1} skipped, {2} with errors.', '{0} valid, {1} dilewati, {2} bermasalah.'],
  'CSV 预演结果': ['CSV preview', 'Pratinjau CSV'],
  'CSV 提交结果': ['CSV import result', 'Hasil impor CSV'],
  '预演检查': ['Preview', 'Pratinjau'],
  '实际写入': ['Saved', 'Tersimpan'],
  '{0}：写入 {1} 条，重复 {2} 条，失败 {3} 条。': ['{0}: {1} added, {2} duplicates, {3} failed.', '{0}: {1} ditambahkan, {2} duplikat, {3} gagal.'],
  '事件记录': ['Records', 'Catatan'],
  '交易流水': ['Trades', 'Transaksi'],
  '资金流水': ['Cash movements', 'Arus kas'],
  '公司行为': ['Corporate actions', 'Aksi korporasi'],
  '加载中...': ['Loading...', 'Memuat...'],
  '刷新流水': ['Refresh records', 'Muat ulang catatan'],
  '按股票代码筛选': ['Filter by stock code', 'Saring kode saham'],
  '全部买卖方向': ['Buys and sells', 'Semua beli dan jual'],
  '全部资金方向': ['Inflows and outflows', 'Semua kas masuk dan keluar'],
  '全部公司行为': ['All corporate actions', 'Semua aksi korporasi'],
  '删除修正仅在单账户视图可用。请先选择具体账户后再删除错误流水。': ['Records can only be deleted while viewing one account. Select an account first.', 'Catatan hanya bisa dihapus saat melihat satu akun. Pilih akun dulu.'],
  '如有错误流水，可直接删除后重新录入。': ['To correct a record, delete it and add it again.', 'Kalau ada catatan yang salah, hapus lalu catat ulang.'],
  '流水加载失败': ['Records could not be loaded', 'Catatan gagal dimuat'],
  '无法加载事件流水，请刷新重试。': ['Records could not be loaded. Refresh to try again.', 'Catatan gagal dimuat. Muat ulang untuk mencoba lagi.'],
  '数量=': ['qty', 'jumlah'],
  '价格=': ['price', 'harga'],
  '确认删除 {0} 的{1}流水 {2}（数量 {3}，价格 {4}）吗？': ['Delete the {0} {1} of {2} (quantity {3}, price {4})?', 'Hapus transaksi {1} {2} tanggal {0} (jumlah {3}, harga {4})?'],
  '删除': ['Delete', 'Hapus'],
  '确认删除 {0} 的资金流水（{1} {2} {3}）吗？': ['Delete the {0} cash movement ({1} {2} {3})?', 'Hapus arus kas tanggal {0} ({1} {2} {3})?'],
  '确认删除 {0} 的公司行为 {1}（{2}）吗？': ['Delete the {0} corporate action {1} ({2})?', 'Hapus aksi korporasi {1} tanggal {0} ({2})?'],
  '暂无流水': ['No records yet', 'Belum ada catatan'],
  '调整筛选条件或先录入一笔交易、资金流水或公司行为。': ['Change the filters, or add a trade, cash movement or corporate action.', 'Ubah saringan, atau catat transaksi, arus kas, atau aksi korporasi dulu.'],
  '第': ['Page', 'Halaman'],
  '页': ['', ''],
  '上一页': ['Previous', 'Sebelumnya'],
  '下一页': ['Next', 'Berikutnya'],
  '删除错误流水': ['Delete record', 'Hapus catatan'],
  '确认删除这条流水吗？': ['Delete this record?', 'Hapus catatan ini?'],
  '删除中...': ['Deleting...', 'Menghapus...'],
  '确认删除': ['Delete', 'Hapus'],
  '取消': ['Cancel', 'Batal'],
  '华泰': ['Huatai', 'Huatai'],
  '中信': ['CITIC', 'CITIC'],
  '招商': ['CMB', 'CMB'],
  // Alerts
  '另有 {0} 个标的评估失败（超出展示上限未逐条列出）': ['{0} more targets failed (too many to list)', '{0} target lain gagal (terlalu banyak untuk ditampilkan)'],
  '共 {0} 个标的评估失败（超出展示上限未逐条列出）': ['{0} targets failed (too many to list)', '{0} target gagal (terlalu banyak untuk ditampilkan)'],
  '规则「{0}」测试失败': ['Test of “{0}” failed', 'Uji aturan “{0}” gagal'],
  '规则测试评估失败': ['The rule could not be tested', 'Aturan gagal diuji'],
  '规则「{0}」部分标的测试失败': ['Test of “{0}” failed for some targets', 'Uji aturan “{0}” gagal untuk sebagian target'],
  '部分标的测试评估失败': ['Some targets could not be tested', 'Sebagian target gagal diuji'],
  '规则测试数据降级，未完成评估': ['Data was incomplete, so the rule was not fully tested', 'Data tidak lengkap, jadi aturan belum selesai diuji'],
  '规则测试已跳过，未完成评估': ['The test was skipped', 'Pengujian dilewati'],
  '规则「{0}」测试数据降级': ['“{0}” was tested with incomplete data', 'Aturan “{0}” diuji dengan data tidak lengkap'],
  '规则「{0}」测试未评估': ['“{0}” was not tested', 'Aturan “{0}” belum diuji'],
  '另有 {0} 个标的降级或跳过（超出展示上限未逐条列出）': ['{0} more targets had incomplete data or were skipped (too many to list)', '{0} target lain datanya tidak lengkap atau dilewati (terlalu banyak untuk ditampilkan)'],
  '共 {0} 个标的降级或跳过（超出展示上限未逐条列出）': ['{0} targets had incomplete data or were skipped (too many to list)', '{0} target datanya tidak lengkap atau dilewati (terlalu banyak untuk ditampilkan)'],
  '规则「{0}」部分标的未完成评估': ['“{0}” was not fully tested for some targets', 'Aturan “{0}” belum selesai diuji untuk sebagian target'],
  '部分标的未完成评估': ['Some targets were not fully tested', 'Sebagian target belum selesai diuji'],
  ' · 状态：': [' · Status: ', ' · Status: '],
  ' · 触发：': [' · Triggered: ', ' · Terpicu: '],
  '是': ['Yes', 'Ya'],
  '否': ['No', 'Tidak'],
  ' · 观察值：': [' · Value: ', ' · Nilai: '],
  '评估': ['Tested', 'Diuji'],
  '· 触发': ['· triggered', '· terpicu'],
  '· 降级': ['· incomplete data', '· data tidak lengkap'],
  '· 跳过': ['· skipped', '· dilewati'],
  ' · 失败 {0}': [' · failed {0}', ' · gagal {0}'],
  '成功': ['Sent', 'Terkirim'],
  '冷却抑制': ['Held (cooldown)', 'Ditahan (jeda)'],
  '冷却读取失败': ['Cooldown could not be read', 'Jeda gagal dibaca'],
  '降噪抑制': ['Held (noise filter)', 'Ditahan (penyaring notifikasi)'],
  '无渠道': ['No channel', 'Tidak ada kanal'],
  '失败': ['Failed', 'Gagal'],
  '已创建告警规则「{0}」': ['Alert rule “{0}” created', 'Aturan peringatan “{0}” dibuat'],
  '创建成功': ['Created', 'Berhasil dibuat'],
  '关闭': ['Close', 'Tutup'],
  '存在环境变量告警规则': ['Some alert rules come from the environment settings', 'Ada aturan peringatan dari pengaturan environment'],
  '环境变量配置了 {0} 条有效规则，按当前启用的页面规则去重后有 {1} 条可供后台轮询。此数量不受页面筛选影响，也不表示后台轮询已启动。页面仅管理数据库规则；删除或禁用页面规则不会停用环境规则。若需停用，请在部署配置中修改 AGENT_EVENT_ALERT_RULES_JSON 并重新加载配置。': [
    'The environment settings hold {0} valid rules, {1} of them not already covered by enabled rules on this page. The filters here do not change these counts, and they do not mean background checks are running. This page only manages its own rules. To turn environment rules off, edit AGENT_EVENT_ALERT_RULES_JSON and reload the configuration.',
    'Pengaturan environment berisi {0} aturan valid, {1} di antaranya belum tercakup aturan aktif di halaman ini. Saringan di sini tidak mengubah jumlah ini, dan bukan berarti pengecekan latar belakang sedang berjalan. Halaman ini hanya mengelola aturannya sendiri. Untuk mematikan aturan environment, ubah AGENT_EVENT_ALERT_RULES_JSON lalu muat ulang konfigurasi.',
  ],
  '测试结果': ['Test result', 'Hasil uji'],
  '通知尝试记录': ['Notification history', 'Riwayat notifikasi'],
  '通知结果': ['Delivery', 'Pengiriman'],
  '正在加载通知尝试记录': ['Loading notification history', 'Memuat riwayat notifikasi'],
  '暂无通知尝试记录': ['No notifications yet', 'Belum ada notifikasi'],
  '当前没有可展示的通知尝试明细；告警触发仍会按已配置通知渠道发送。': ['When an alert triggers, it is sent through the channels you set up and listed here.', 'Saat peringatan terpicu, notifikasi dikirim lewat kanal yang kamu atur dan tercatat di sini.'],
  '渠道': ['Channel', 'Kanal'],
  '状态': ['Status', 'Status'],
  '错误码': ['Error code', 'Kode error'],
  '耗时': ['Duration', 'Durasi'],
  '时间': ['Time', 'Waktu'],
  '诊断': ['Details', 'Detail'],
  '业务冷却': ['Cooldown', 'Jeda'],
  '通知降噪': ['Noise filter', 'Penyaring notifikasi'],
  '无可用渠道': ['No channel available', 'Tidak ada kanal'],
  '通知调度': ['Dispatch', 'Pengiriman'],
  '会话渠道': ['Chat channel', 'Kanal chat'],
  // Example questions in Ask: the button is translated, the message that is sent stays Chinese
  '用缠论分析茅台': ['Analyze Kweichow Moutai with Chan theory', 'Analisis Kweichow Moutai dengan teori Chan'],
  '波浪理论看宁德时代': ['CATL through wave theory', 'CATL menurut teori gelombang'],
  '分析比亚迪趋势': ['BYD trend', 'Tren BYD'],
  '用箱体震荡分析 A 股中芯国际 688981': ['SMIC 688981 with box oscillation', 'SMIC 688981 dengan osilasi rentang harga'],
  '分析腾讯 hk00700': ['Analyze Tencent HK00700', 'Analisis Tencent HK00700'],
  '用情绪周期分析东方财富': ['East Money through the emotion cycle', 'East Money menurut siklus emosi'],
  // Progress of a stock analysis (sent by the server)
  '任务已加入队列': ['Waiting in the queue', 'Menunggu giliran'],
  '正在准备分析任务': ['Preparing the analysis', 'Menyiapkan analisis'],
  '行情数据准备完成': ['Price data is ready', 'Data harga siap'],
  '正在获取行情与筹码数据': ['Getting price data', 'Mengambil data harga'],
  '正在聚合基本面与趋势数据': ['Getting fundamentals and trend data', 'Mengambil data fundamental dan tren'],
  '正在切换 Agent 分析链路': ['Switching to agent analysis', 'Beralih ke analisis agent'],
  '正在检索新闻与舆情': ['Searching for news', 'Mencari berita'],
  '正在整理分析上下文': ['Organizing the data', 'Merapikan data'],
  '正在请求 LLM 生成报告': ['Asking the AI for a report', 'Meminta laporan dari AI'],
  'LLM 已接收请求，等待响应': ['The AI is working on it', 'AI sedang menganalisis'],
  'LLM 正在生成分析结果（已接收 {0} 字符）': ['The AI is writing the report ({0} characters so far)', 'AI sedang menulis laporan ({0} karakter)'],
  'LLM 请求前等待 {0} 秒': ['Waiting {0} seconds before asking the AI', 'Menunggu {0} detik sebelum meminta AI'],
  'LLM 返回完成，正在解析 JSON': ['Reading the AI answer', 'Membaca jawaban AI'],
  '报告字段不完整，正在补全重试（{0}/{1}）': ['The report is incomplete; asking again ({0}/{1})', 'Laporan belum lengkap; meminta ulang ({0}/{1})'],
  '正在校验并整理分析结果': ['Checking the result', 'Memeriksa hasil'],
  '正在保存分析报告': ['Saving the report', 'Menyimpan laporan'],
  '分析完成': ['Analysis complete', 'Analisis selesai'],
};

export function fixedText(language: UiLanguage, chinese: string, ...values: unknown[]): string {
  const entry = language === 'zh' ? undefined : FIXED_TEXT[chinese];
  const template = entry ? entry[language === 'id' ? 1 : 0] : chinese;
  return template.replace(/\{(\d)\}/g, (_, index: string) => String(values[Number(index)] ?? ''));
}

export type FixedTextFn = (chinese: string, ...values: unknown[]) => string;

const PROGRESS_PATTERNS = Object.keys(FIXED_TEXT)
  .slice(Object.keys(FIXED_TEXT).indexOf('任务已加入队列'))
  .map((chinese) => ({
    chinese,
    pattern: new RegExp(`^(?:(.+?)：)?${chinese.replace(/[/()]/g, '\\$&').replace(/\{\d\}/g, '([\\d.]+)')}(?:\\.{3}|…)?$`),
  }));

/** Translate a "<stock>：<stage>" progress message; unknown messages are returned as they are. */
export function analysisProgressText(language: UiLanguage, message: string): string {
  if (language === 'zh') return message;
  for (const { chinese, pattern } of PROGRESS_PATTERNS) {
    const match = pattern.exec(message);
    if (match) {
      const stage = fixedText(language, chinese, ...match.slice(2));
      return match[1] ? `${match[1]}: ${stage}` : stage;
    }
  }
  return message;
}
