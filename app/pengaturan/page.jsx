'use client';
import { useState } from 'react';
import { useApp } from '@/components/AppProvider';
import { rupiah } from '@/lib/data';

const ms = (nama, kelas = '') => <span className={`material-symbols-outlined ${kelas}`}>{nama}</span>;

const angka = (s) => Number(String(s).replace(/\D/g, '')) || 0;
const fmt = (n) => Number(n).toLocaleString('id-ID');

const TAB = [
  ['panel-akun', 'manage_accounts', 'Akun & Keamanan'],
  ['panel-anggaran', 'account_balance_wallet', 'Anggaran & Biaya Kost'],
  ['panel-pengingat', 'notifications_active', 'Pengingat & Notifikasi'],
  ['panel-tampilan', 'palette', 'Tampilan & Akses'],
  ['panel-privasi', 'auto_awesome', 'Sinkronisasi AI & Data'],
];

const JADWAL = [
  { id: 'pagi', ikon: 'wb_sunny', warna: 'text-secondary', judul: 'Sarapan Pagi & Pre-Kuliah', ket: 'Notifikasi menu cepat masak (maks 15 menit) sebelum kuliah pagi.', jam: '06:45' },
  { id: 'siang', ikon: 'lunch_dining', warna: 'text-[#8A5A00]', judul: 'Makan Siang & Bekal', ket: 'Rekomendasi bekal kos praktis atau opsi warteg sehat sekitar kampus.', jam: '11:45' },
  { id: 'malam', ikon: 'nights_stay', warna: 'text-primary-container', judul: 'Makan Malam & Olah Sisa Kulkas', ket: 'Rekomendasi resep hemat memanfaatkan stok sayur yang mendekati kedaluwarsa.', jam: '18:15' },
  { id: 'pasar', ikon: 'storefront', warna: 'text-success-accessible', judul: 'Alarm Belanja Pasar Tradisional', ket: 'Pengingat berangkat pagi saat stok sayur dan tempe segar tersedia di harga grosir.', jam: 'Sabtu & Rabu • 06:00' },
];

function Saklar({ on, onChange, label, lebar = 'w-11' }) {
  return (
    <label className="relative inline-flex shrink-0 cursor-pointer items-center">
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} aria-label={label} className="peer sr-only" />
      <div className={`${lebar} h-6 rounded-full bg-[#e0e2e9] after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-primary peer-checked:after:translate-x-full peer-focus-visible:ring-2 peer-focus-visible:ring-rail-blue/40`} />
    </label>
  );
}

const selectKelas =
  'w-full rounded-xl bg-surface-alt px-3 py-2 font-body-default text-body-default font-medium text-text-primary transition-all focus:bg-surface focus:outline-none focus:ring-2 focus:ring-rail-blue/30';

export default function Pengaturan() {
  const { profile, setProfile, ready } = useApp();

  const [tabAktif, setTabAktif] = useState('panel-anggaran');
  const [budgetTxt, setBudgetTxt] = useState(null);

  // Bagian template tanpa data di aplikasi: hanya state lokal (tidak disimpan).
  const [ambang, setAmbang] = useState('85');
  const [acuan, setAcuan] = useState('pasar');
  const [tanggalTua, setTanggalTua] = useState(true);
  const [rollover, setRollover] = useState('tabungan');
  const [jadwalOn, setJadwalOn] = useState({ pagi: true, siang: true, malam: true, pasar: true });
  const [kanal, setKanal] = useState({ wa: true, email: true, push: true });
  const [bahasa, setBahasa] = useState('id');
  const [tema, setTema] = useState('terang');
  const [satuan, setSatuan] = useState('tradisional');
  const [akses, setAkses] = useState({ animasi: false, kontras: true });

  if (!ready) return null;

  const harian = profile.budget || 0;
  const bulanan = harian * 30;
  const teksBudget = budgetTxt ?? fmt(bulanan);
  const sisaAmbang = (p) => Math.round(bulanan * (1 - p / 100));

  const ubahBudget = (v) => {
    const n = angka(v);
    setBudgetTxt(n ? fmt(n) : '');
    const h = Math.round(n / 30);
    if (h >= 10000 && h <= 100000) setProfile({ budget: h }); // tersimpan otomatis
  };
  const diLuar = budgetTxt !== null && (angka(budgetTxt) / 30 < 10000 || angka(budgetTxt) / 30 > 100000);

  const kartu = 'flex flex-col gap-5 rounded-[20px] bg-surface p-6 shadow-sm scroll-mt-24';
  const labelKelas = 'flex items-center justify-between gap-2 font-label-prominent text-label-prominent text-text-primary';
  const bantu = 'font-caption text-caption text-text-secondary';

  return (
    <div className="flex w-full flex-col pb-10">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-1 font-caption text-caption text-text-secondary">
            <span>Akun &amp; Preferensi</span>
            {ms('chevron_right', 'text-[14px]')}
            <span className="font-semibold text-primary">Pengaturan Aplikasi</span>
          </div>
          <h1 className="font-h1 text-h1 tracking-tight text-text-primary">Pengaturan &amp; Preferensi Sistem</h1>
          <p className="max-w-3xl font-body-default text-body-default text-text-secondary">
            Kelola konfigurasi akun, batasan anggaran cerdas, jadwal notifikasi makan, preferensi tampilan, dan privasi data anak kos.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 self-start md:self-center">
          <div className="flex items-center gap-1 rounded-full bg-success-soft px-3 py-1 text-success">
            {ms('check_circle', 'text-[16px] font-bold')}
            <span className="font-micro text-micro font-semibold tracking-wide">Tersimpan otomatis</span>
          </div>
          <button type="button" className="flex items-center gap-1 rounded-full bg-surface px-4 py-1 font-label-prominent text-label-prominent text-text-primary shadow-sm transition-all hover:bg-surface-alt" style={{ height: 40 }}>
            {ms('download', 'text-[18px] text-primary')}
            <span>Ekspor Data Akun (JSON)</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Kolom kiri: tab */}
        <aside className="flex flex-col gap-1 rounded-[20px] bg-surface p-3 shadow-sm lg:sticky lg:top-20">
          <div className="mb-1 px-3 py-2">
            <span className="font-micro text-micro font-bold uppercase tracking-wider text-text-secondary">Menu Pengaturan</span>
          </div>
          <div className="flex flex-col gap-1 max-lg:flex-row max-lg:gap-1 max-lg:overflow-x-auto">
            {TAB.map(([id, ikon, label]) => {
              const on = tabAktif === id;
              return (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={() => setTabAktif(id)}
                  aria-current={on ? 'true' : undefined}
                  className={`flex shrink-0 items-center justify-between rounded-xl px-3 py-2 font-menu-item text-menu-item transition-all ${on ? 'bg-primary-container font-bold text-white shadow-sm' : 'text-text-secondary hover:bg-surface-alt hover:text-text-primary'}`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {ms(ikon, 'text-[20px]')}
                    <span className="truncate whitespace-nowrap">{label}</span>
                  </div>
                  {on && <span className="ml-2 h-4 w-1.5 rounded-full bg-[#dce1ff]" />}
                </a>
              );
            })}
            <div className="my-1 hidden h-px bg-surface-alt lg:block" />
            <a
              href="#panel-danger"
              onClick={() => setTabAktif('panel-danger')}
              className="flex shrink-0 items-center gap-3 rounded-xl px-3 py-2 font-menu-item text-menu-item font-semibold text-danger transition-all hover:bg-danger-soft"
            >
              {ms('warning', 'text-[20px] text-danger')}
              <span className="truncate whitespace-nowrap">Zona Bahaya</span>
            </a>
          </div>
          <div className="mt-5 hidden flex-col gap-1 rounded-xl bg-surface-soft p-3 lg:flex">
            <div className="flex items-center gap-1 font-caption text-caption font-bold text-primary">
              {ms('smart_toy', 'text-[16px]')}
              <span>Status Algoritma</span>
            </div>
            <p className="font-micro text-micro leading-relaxed text-text-secondary">
              Kalkulator gizi beroperasi dengan mode adaptif tanggal tua aktif secara dinamis.
            </p>
          </div>
        </aside>

        {/* Kolom kanan */}
        <div className="flex min-w-0 flex-col gap-6">
          {/* Anggaran */}
          <section id="panel-anggaran" className={kartu}>
            <div className="flex flex-col justify-between gap-2 pb-2 sm:flex-row sm:items-center">
              <div>
                <div className="mb-1 flex items-center gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">{ms('savings', 'text-[20px]')}</div>
                  <h2 className="text-[22px] font-bold leading-[30px] tracking-[-0.01em] text-text-primary">Pagu Anggaran &amp; Strategi Belanja Kost</h2>
                </div>
                <p className="font-body-default text-body-default text-text-secondary">
                  Algoritma NutriKos membagi alokasi nutrisi per porsi berdasarkan batas aman saldo mingguan Anda.
                </p>
              </div>
              <span className="self-start rounded-full bg-pill-active-bg px-3 py-1 font-micro text-micro font-bold uppercase tracking-wider text-primary sm:self-center">Prioritas AI: Aktif</span>
            </div>

            <div className="grid grid-cols-1 gap-5 pt-1 md:grid-cols-2">
              <div className="flex flex-col gap-1">
                <label htmlFor="budget" className={labelKelas}>
                  <span>Target Anggaran Makan Bulanan</span>
                  <span className="font-caption text-caption font-normal text-text-secondary">Maksimal / Bulan</span>
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 font-label-prominent text-label-prominent font-semibold text-text-secondary">Rp</span>
                  <input
                    id="budget"
                    type="text"
                    inputMode="numeric"
                    value={teksBudget}
                    onChange={(e) => ubahBudget(e.target.value)}
                    onBlur={() => setBudgetTxt(null)}
                    className="w-full rounded-xl bg-surface-alt py-2 pl-11 pr-20 font-label-prominent text-label-prominent text-text-primary transition-all focus:bg-surface focus:outline-none focus:ring-2 focus:ring-rail-blue/30"
                  />
                  <span className="absolute right-3 rounded-md bg-surface px-2 py-0.5 font-micro text-micro text-text-secondary">30 Hari</span>
                </div>
                <span className={diLuar ? 'font-caption text-caption text-[#8A5A00]' : bantu}>
                  {diLuar
                    ? 'Batas bujet harian Rp 10.000 sampai Rp 100.000 (Rp 300.000 sampai Rp 3.000.000 per bulan).'
                    : 'Disarankan: Rp 750.000 - Rp 1.200.000 untuk mahasiswa mandiri.'}
                </span>
              </div>

              <div className="flex flex-col justify-between gap-1 rounded-xl bg-surface-soft p-3">
                <div className="flex items-center justify-between">
                  <span className="font-label-prominent text-label-prominent text-text-secondary">Rekomendasi Plafon Harian</span>
                  {ms('pie_chart', 'text-[18px] text-primary')}
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-[22px] font-bold leading-[30px] tracking-[-0.01em] text-primary">{rupiah(harian)}</span>
                  <span className={bantu}>/ hari</span>
                </div>
                <div className="flex w-fit items-center gap-1 rounded-lg bg-success-soft px-2 py-1 font-micro text-micro text-success">
                  {ms('restaurant', 'text-[14px]')}
                  <span>Rata-rata {rupiah(Math.round(harian / 3))} / porsi (3x makan seimbang)</span>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="ambang" className={labelKelas}>
                  <span>Ambang Peringatan Pengeluaran</span>
                  <span className="font-caption text-caption font-semibold text-warning">{ambang}% Terpakai</span>
                </label>
                <select id="ambang" value={ambang} onChange={(e) => setAmbang(e.target.value)} className={selectKelas}>
                  <option value="85">85% Pagu (Saat sisa anggaran tinggal {rupiah(sisaAmbang(85))})</option>
                  <option value="75">75% Pagu (Saat sisa anggaran tinggal {rupiah(sisaAmbang(75))})</option>
                  <option value="90">90% Pagu (Saat sisa anggaran tinggal {rupiah(sisaAmbang(90))} - Mode Kritis)</option>
                </select>
                <span className={bantu}>Sistem akan memunculkan banner peringatan saat belanja melebihi batas ini.</span>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="acuan" className="font-label-prominent text-label-prominent text-text-primary">Indeks Acuan Bahan Masak</label>
                <select id="acuan" value={acuan} onChange={(e) => setAcuan(e.target.value)} className={selectKelas}>
                  <option value="pasar">Pasar Tradisional &amp; Warung Madura Sekitar Kos (Termurah)</option>
                  <option value="mini">Minimarket Terdekat (Indomaret / Alfamart)</option>
                  <option value="super">Supermarket Modern &amp; Sayurbox (Standar Kemasan)</option>
                </select>
                <span className={bantu}>Mempengaruhi estimasi biaya resep di menu harian.</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl bg-primary-soft/60 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white">{ms('bolt', 'text-[22px]')}</div>
                <div className="flex flex-col">
                  <span className="font-label-prominent text-label-prominent text-text-primary">Mode Tanggal Tua Otomatis (End-of-Month Saver)</span>
                  <p className="mt-0.5 font-body-default text-body-default text-text-secondary">
                    Prioritaskan resep sehat di bawah <span className="font-semibold text-primary">Rp 7.000</span> saat saldo dompet makan menipis atau memasuki tanggal 20 ke atas.
                  </p>
                </div>
              </div>
              <Saklar on={tanggalTua} onChange={setTanggalTua} label="Mode tanggal tua otomatis" lebar="w-12" />
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <span className="font-label-prominent text-label-prominent text-text-primary">Kebijakan Sisa Anggaran di Akhir Bulan</span>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Kebijakan sisa anggaran">
                {[
                  ['tabungan', 'Alihkan ke Tabungan', 'Kunci sisa uang ke pos dana darurat kos.'],
                  ['akumulasi', 'Akumulasi ke Pagu', 'Tambah saldo ke limit belanja bulan depan.'],
                  ['reset', 'Reset Otomatis', 'Reset ke pagu awal setiap tanggal 1.'],
                ].map(([id, judul, ket]) => (
                  <label key={id} className="flex cursor-pointer items-start gap-2 rounded-xl bg-surface-soft p-3 transition-all hover:bg-surface-alt">
                    <input type="radio" name="budget_rollover" checked={rollover === id} onChange={() => setRollover(id)} className="mt-1 accent-primary" />
                    <div className="flex flex-col">
                      <span className="font-body-default text-body-default font-semibold text-text-primary">{judul}</span>
                      <span className={bantu}>{ket}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </section>

          {/* Pengingat */}
          <section id="panel-pengingat" className={kartu}>
            <div className="flex flex-col justify-between gap-2 pb-2 sm:flex-row sm:items-center">
              <div>
                <div className="mb-1 flex items-center gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#dce1ff] text-primary">{ms('alarm', 'text-[20px]')}</div>
                  <h2 className="text-[22px] font-bold leading-[30px] tracking-[-0.01em] text-text-primary">Jadwal Pengingat Makan &amp; Belanja Pasar</h2>
                </div>
                <p className="font-body-default text-body-default text-text-secondary">
                  Atur waktu notifikasi cerdas agar makan tepat waktu dan tidak melewatkan jadwal belanja sayur segar.
                </p>
              </div>
              <button type="button" className="self-start font-caption text-caption font-bold text-primary hover:underline sm:self-center">Uji Notifikasi Sekarang</button>
            </div>

            <div className="flex flex-col gap-3">
              {JADWAL.map((j) => (
                <div key={j.id} className="flex flex-col justify-between gap-3 rounded-xl bg-surface-soft p-3 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface shadow-sm ${j.warna}`}>{ms(j.ikon, 'text-[20px]')}</div>
                    <div className="flex min-w-0 flex-col">
                      <span className="font-label-prominent text-label-prominent text-text-primary">{j.judul}</span>
                      <span className="font-caption text-caption text-text-secondary sm:truncate">{j.ket}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 self-end sm:self-center">
                    <div className="flex items-center gap-1 whitespace-nowrap rounded-lg bg-surface px-3 py-1.5 font-label-prominent text-label-prominent text-text-primary shadow-sm">
                      <span>{j.jam}</span>
                      <span className="font-caption text-caption text-text-secondary">WIB</span>
                    </div>
                    <Saklar on={jadwalOn[j.id]} onChange={(v) => setJadwalOn((s) => ({ ...s, [j.id]: v }))} label={`Pengingat ${j.judul}`} />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <span className="font-label-prominent text-label-prominent text-text-primary">Kanal Notifikasi Aktif</span>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {[
                  ['wa', 'chat', 'text-success', 'WhatsApp Bot', '+62 812-3456-7890'],
                  ['email', 'mail', 'text-primary', 'Email Ringkasan', profile.email || 'sahal@student.ac.id'],
                  ['push', 'devices', 'text-rail-blue', 'Web Push Browser', 'Chrome on MacOS'],
                ].map(([id, ikon, warna, judul, ket]) => (
                  <label key={id} className="flex cursor-pointer items-center justify-between gap-2 rounded-xl bg-surface-soft p-3">
                    <div className="flex min-w-0 items-center gap-2">
                      {ms(ikon, `text-[20px] ${warna}`)}
                      <div className="flex min-w-0 flex-col">
                        <span className="font-body-default text-body-default font-semibold text-text-primary">{judul}</span>
                        <span className="truncate font-caption text-caption text-text-secondary">{ket}</span>
                      </div>
                    </div>
                    <input type="checkbox" checked={kanal[id]} onChange={(e) => setKanal((s) => ({ ...s, [id]: e.target.checked }))} className="h-4 w-4 shrink-0 accent-primary" />
                  </label>
                ))}
              </div>
            </div>
          </section>

          {/* Tampilan */}
          <section id="panel-tampilan" className={kartu}>
            <div className="flex items-center gap-2 pb-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e0e2e9] text-text-primary">{ms('display_settings', 'text-[20px]')}</div>
              <div>
                <h2 className="text-[22px] font-bold leading-[30px] tracking-[-0.01em] text-text-primary">Tampilan &amp; Antarmuka</h2>
                <p className="font-body-default text-body-default text-text-secondary">Kustomisasi bahasa visual dan takaran bahan agar nyaman dilihat di dapur kost.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="flex flex-col gap-1">
                <span className="font-label-prominent text-label-prominent text-text-primary">Bahasa Antarmuka</span>
                <div className="flex items-center gap-2" role="radiogroup" aria-label="Bahasa antarmuka">
                  {[['id', 'Bahasa Indonesia (Utama)'], ['en', 'English (US)']].map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={bahasa === id}
                      onClick={() => setBahasa(id)}
                      className={`flex flex-1 items-center justify-center gap-1 rounded-xl px-3 py-2 font-label-prominent text-label-prominent ${bahasa === id ? 'bg-primary text-white shadow-sm' : 'bg-surface-alt text-text-secondary hover:text-text-primary'}`}
                    >
                      {bahasa === id && ms('check', 'text-[16px]')}
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
                <span className={bantu}>Istilah bahan lokal (tempe, kangkung, daun salam) dipertahankan.</span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-label-prominent text-label-prominent text-text-primary">Tema Warna Tampilan</span>
                <div className="grid grid-cols-3 gap-1">
                  {[['terang', 'Terang (Aktif)'], ['gelap', 'Gelap (Segera)'], ['sistem', 'Sistem']].map(([id, label]) => {
                    const mati = id === 'gelap';
                    return (
                      <button
                        key={id}
                        type="button"
                        disabled={mati}
                        onClick={() => setTema(id)}
                        className={`rounded-xl p-2 text-center font-body-default text-body-default ${mati ? 'cursor-not-allowed bg-surface-alt text-text-disabled' : tema === id ? 'bg-primary-soft font-bold text-primary' : 'bg-surface-alt text-text-secondary hover:bg-[#e0e2e9]'}`}
                      >
                        {tema === id && id !== 'terang' ? label.replace(' (Aktif)', '') : label}
                      </button>
                    );
                  })}
                </div>
                <span className={bantu}>Optimal untuk kontras tinggi saat memasak di kos.</span>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="satuan" className="font-label-prominent text-label-prominent text-text-primary">Satuan Takaran Resep</label>
                <select id="satuan" value={satuan} onChange={(e) => setSatuan(e.target.value)} className={selectKelas}>
                  <option value="tradisional">Sendok Makan (sdm), Butir, Gram, Papan (Format Tradisional Kost)</option>
                  <option value="metrik">Metrik Presisi (Gram, Mililiter murni)</option>
                  <option value="imperial">Cup &amp; Imperial (US Standard)</option>
                </select>
                <span className={bantu}>Format tradisional tidak memerlukan timbangan digital dapur.</span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-label-prominent text-label-prominent text-text-primary">Opsi Aksesibilitas</span>
                <div className="flex flex-col gap-1">
                  {[['animasi', 'Kurangi Efek Animasi Transisi'], ['kontras', 'Tingkatkan Kontras Label Nutrisi']].map(([id, label]) => (
                    <label key={id} className="flex cursor-pointer items-center justify-between gap-2 rounded-lg bg-surface-soft p-2">
                      <span className="font-caption text-caption text-text-primary">{label}</span>
                      <input type="checkbox" checked={akses[id]} onChange={(e) => setAkses((s) => ({ ...s, [id]: e.target.checked }))} className="accent-primary" />
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Zona bahaya */}
          <section id="panel-danger" className="flex scroll-mt-24 flex-col gap-4 rounded-[20px] bg-[#FFF9F9] p-6 shadow-sm">
            <div className="flex items-center gap-2 pb-1">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-danger-soft text-danger">{ms('warning', 'text-[20px]')}</div>
              <div>
                <h2 className="text-[22px] font-bold leading-[30px] tracking-[-0.01em] text-danger">Zona Bahaya &amp; Manajemen Data</h2>
                <p className="font-body-default text-body-default text-text-secondary">Tindakan di bawah ini bersifat permanen dan berdampak langsung pada histori makanan Anda.</p>
              </div>
            </div>
            <div className="flex flex-col divide-y divide-danger-soft">
              <div className="flex flex-col justify-between gap-3 pb-3 sm:flex-row sm:items-center">
                <div className="flex flex-col">
                  <span className="font-label-prominent text-label-prominent text-text-primary">Reset Riwayat Konsumsi &amp; Stok Bahan</span>
                  <span className="font-caption text-caption text-text-secondary">Menghapus seluruh histori masakan 30 hari terakhir dan mengosongkan daftar kulkas anak kos.</span>
                </div>
                <button type="button" className="shrink-0 self-start rounded-xl bg-surface px-4 py-1 font-label-prominent text-label-prominent text-danger transition-all hover:bg-danger-soft sm:self-center" style={{ height: 36 }}>Reset Data Kos</button>
              </div>
              <div className="flex flex-col justify-between gap-3 pt-3 sm:flex-row sm:items-center">
                <div className="flex flex-col">
                  <span className="font-label-prominent text-label-prominent font-bold text-danger">Hapus Akun NutriKos Secara Permanen</span>
                  <span className="font-caption text-caption text-text-secondary">Profil pengguna, preferensi alergi, target anggaran, serta token bot WhatsApp akan dihapus dari server cloud.</span>
                </div>
                <button type="button" className="shrink-0 self-start rounded-xl bg-danger px-4 py-1 font-label-prominent text-label-prominent text-white shadow-sm transition-all hover:bg-[#A3242A] sm:self-center" style={{ height: 36 }}>Hapus Akun</button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
