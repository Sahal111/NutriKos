'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/components/AppProvider';
import { getRecipe, rupiah, SLOT_LABEL } from '@/lib/data';
import { kunciTanggal } from '@/lib/gizi';

const ms = (nama, kelas = '') => <span className={`material-symbols-outlined ${kelas}`}>{nama}</span>;

const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const PER_HAL = 7;

const tanggalObj = (k) => {
  const [y, m, d] = String(k).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};
const tanggalPanjang = (k) => {
  const d = tanggalObj(k);
  return `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
};

export default function RiwayatMenu() {
  const { riwayat, favorit, addRecipeToPlan, ready } = useApp();

  const [cari, setCari] = useState('');
  const [filter, setFilter] = useState('all');
  const [terbaru, setTerbaru] = useState(true);
  const [hal, setHal] = useState(1);
  const [toast, setToast] = useState('');

  if (!ready) return null;

  const showToast = (p) => {
    setToast(p);
    setTimeout(() => setToast(''), 3000);
  };

  // ===== Data =====
  const semua = (riwayat || [])
    .map((x, i) => ({ ...x, r: getRecipe(x.resepId), urut: i }))
    .filter((x) => x.r);
  const favSet = new Set((favorit || []).map((f) => f.resepId));
  const isRiceCooker = (r) => (r.alat || []).some((a) => /rice/i.test(a));

  const filters = [
    ['all', 'Semua', () => true],
    ['fav', 'Favorit ⭐', (x) => favSet.has(x.resepId)],
    ['pagi', 'Sarapan', (x) => x.r.slot === 'pagi'],
    ['siang', 'Makan Siang', (x) => x.r.slot === 'siang'],
    ['malam', 'Makan Malam', (x) => x.r.slot === 'malam'],
    ['rc', 'Praktis Rice Cooker', (x) => isRiceCooker(x.r)],
  ];
  const aktifFn = filters.find((f) => f[0] === filter)[2];
  const q = cari.trim().toLowerCase();
  const cocokCari = (x) =>
    !q ||
    x.r.nama.toLowerCase().includes(q) ||
    x.r.bahan.some((b) => b.nama.toLowerCase().includes(q)) ||
    (SLOT_LABEL[x.r.slot] || '').toLowerCase().includes(q) ||
    String(x.r.waktu).includes(q);

  const tersaring = semua
    .filter(aktifFn)
    .filter(cocokCari)
    .sort((a, b) => (terbaru ? 1 : -1) * ((a.tanggal < b.tanggal ? 1 : a.tanggal > b.tanggal ? -1 : 0) || b.urut - a.urut));

  const totalHal = Math.max(1, Math.ceil(tersaring.length / PER_HAL));
  const halAktif = Math.min(hal, totalHal);
  const tampil = tersaring.slice((halAktif - 1) * PER_HAL, halAktif * PER_HAL);

  const hariIni = kunciTanggal();
  const kemarin = kunciTanggal(new Date(Date.now() - 86400000));
  const grup = [];
  tampil.forEach((x) => {
    let g = grup[grup.length - 1];
    if (!g || g.tanggal !== x.tanggal) {
      g = { tanggal: x.tanggal, items: [] };
      grup.push(g);
    }
    g.items.push(x);
  });
  const judulGrup = (t) =>
    t === hariIni ? `Hari Ini — ${tanggalPanjang(t)}` : t === kemarin ? `Kemarin — ${tanggalPanjang(t)}` : tanggalPanjang(t);

  // ===== KPI =====
  const totalPorsi = semua.length;
  const rataBiaya = totalPorsi ? Math.round(semua.reduce((s, x) => s + x.r.harga, 0) / totalPorsi) : 0;

  const favNama = [...favSet].map((id) => getRecipe(id)?.nama).filter(Boolean).slice(0, 3);

  const tambahKePlanner = (r) => {
    addRecipeToPlan(r.id);
    showToast(`✓ "${r.nama}" ditambahkan ke Meal Planner.`);
  };

  const kartuKpi = 'group relative flex flex-col justify-between overflow-hidden rounded-[20px] bg-surface p-6 shadow-sm transition-transform duration-200 hover:-translate-y-0.5';
  const angka = 'text-[34px] font-bold leading-none tracking-[-0.02em] text-text-primary sm:text-[40px]';

  return (
    <div className="flex w-full flex-col gap-8 pb-12">
      {toast && (
        <div className="fixed bottom-24 right-4 z-[60] flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-2xl bg-[#2d3136] px-4 py-3 text-inverse-on-surface shadow-xl lg:bottom-6 lg:right-8">
          {ms('check_circle', 'text-[20px] text-success')}
          <span className="font-body-default text-body-default font-medium">{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex max-w-3xl flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-primary-soft text-primary">
              {ms('history', 'text-[18px]')}
            </span>
            <span className="font-micro text-micro font-semibold uppercase tracking-wider text-text-secondary">Log Aktivitas &amp; Pembelajaran AI</span>
          </div>
          <h1 className="font-h1 text-h1 tracking-tight text-text-primary">Riwayat Rekomendasi Menu</h1>
          <p className="font-body-default text-body-default leading-relaxed text-text-secondary">
            Telusuri kembali menu rekomendasi AI yang pernah dipilih, dievaluasi, dan dimasak. Jadwalkan ulang hidangan
            favoritmu ke Meal Planner dengan satu klik.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-3 self-start md:self-auto">
          <button type="button" className="inline-flex h-10 items-center gap-2 rounded-full bg-surface px-4 font-label-prominent text-label-prominent text-text-primary shadow-sm transition-all hover:bg-surface-soft">
            {ms('calendar_today', 'text-[18px] text-primary')}
            <span>30 Hari Terakhir</span>
            {ms('expand_more', 'text-[18px] text-text-secondary')}
          </button>
          <button type="button" className="inline-flex h-10 items-center gap-2 rounded-xl bg-rail-blue px-5 font-label-prominent text-label-prominent text-white shadow-sm transition-all hover:bg-primary-hover active:scale-[0.98]">
            {ms('bolt', 'text-[18px]')}
            <span>Ekspor Riwayat Nutrisi</span>
          </button>
        </div>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className={kartuKpi}>
          <div className="mb-4 flex items-center justify-between gap-2">
            <span className="font-caption text-caption font-semibold uppercase tracking-wider text-text-secondary">Total Dimasak</span>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">{ms('skillet', 'text-[20px]')}</span>
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline gap-2">
              <span className={angka}>{totalPorsi}</span>
              <span className="font-h4 text-h4 font-medium text-text-secondary">Porsi</span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 font-micro text-micro text-success-accessible">
                {ms('trending_up', 'text-[14px]')}
                +8 porsi
              </span>
              <span className="font-caption text-caption text-text-disabled">vs bulan lalu</span>
            </div>
          </div>
        </div>

        <div className={kartuKpi}>
          <div className="mb-4 flex items-center justify-between gap-2">
            <span className="font-caption text-caption font-semibold uppercase tracking-wider text-text-secondary">Rata-rata Biaya / Porsi</span>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-success-soft text-success-accessible">{ms('payments', 'text-[20px]')}</span>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className={`${angka} whitespace-nowrap`}>{rupiah(rataBiaya)}</span>
            <div className="mt-2 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-0.5 font-micro text-micro font-semibold text-success-accessible">Hemat 52% vs jajan luar</span>
            </div>
          </div>
        </div>

        <div className={kartuKpi}>
          <div className="mb-4 flex items-center justify-between gap-2">
            <span className="font-caption text-caption font-semibold uppercase tracking-wider text-text-secondary">Akurasi Rekomendasi AI</span>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-warning-soft text-[#8A5A00]">{ms('auto_awesome', 'text-[20px]')}</span>
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline gap-2">
              <span className={angka}>94%</span>
              <span className="font-caption text-caption font-medium text-text-secondary">Kepuasan Rasa</span>
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              <span className="font-caption text-caption text-text-secondary">38 dari 42 dinilai memuaskan (⭐ 4-5)</span>
            </div>
          </div>
        </div>

        <div className={kartuKpi}>
          <div className="mb-4 flex items-center justify-between gap-2">
            <span className="font-caption text-caption font-semibold uppercase tracking-wider text-text-secondary">Penghematan Dompet Kos</span>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">{ms('savings', 'text-[20px]')}</span>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className={`${angka} whitespace-nowrap text-[28px] sm:text-[30px] xl:text-[32px]`}>Rp 412.000</span>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-pill-active-bg px-2 py-0.5 font-micro text-micro text-primary">{totalPorsi} Porsi mandiri</span>
              <span className="font-caption text-caption text-text-secondary">Terselamatkan</span>
            </div>
          </div>
        </div>
      </div>

      {/* Search & filter */}
      <div className="flex flex-col gap-4 rounded-[20px] bg-surface p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1 lg:min-w-[280px]">
            {ms('search', 'absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-text-disabled')}
            <input
              type="text"
              value={cari}
              onChange={(e) => {
                setCari(e.target.value);
                setHal(1);
              }}
              placeholder="Cari riwayat menu, bahan masakan, atau waktu masak..."
              className="h-11 w-full rounded-xl bg-surface-alt pl-12 pr-4 font-body-default text-body-default text-text-primary transition-all placeholder:text-text-disabled focus:bg-surface focus:outline-none focus:ring-2 focus:ring-rail-blue/30"
            />
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <div className="flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-surface-alt px-3.5 transition-colors hover:bg-[#eceef5]">
              {ms('date_range', 'text-[18px] text-text-secondary')}
              <span className="font-label-prominent text-label-prominent text-text-primary">30 hari terakhir</span>
            </div>
            <button
              type="button"
              onClick={() => setTerbaru((v) => !v)}
              className="flex h-11 items-center gap-2 rounded-xl bg-surface-alt px-3.5 transition-colors hover:bg-[#eceef5]"
            >
              {ms('sort', 'text-[18px] text-text-secondary')}
              <span className="font-label-prominent text-label-prominent text-text-primary">{terbaru ? 'Terbaru' : 'Terlama'}</span>
              {ms('expand_more', 'text-[16px] text-text-secondary')}
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 pt-1">
          {filters.map(([key, label, fn]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setFilter(key);
                setHal(1);
              }}
              aria-pressed={filter === key}
              className={`shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 font-caption text-caption font-semibold transition-colors ${filter === key ? 'bg-primary text-white' : 'bg-surface-alt text-text-secondary hover:bg-[#eceef5] hover:text-text-primary'}`}
            >
              {label} ({semua.filter(fn).length})
            </button>
          ))}
        </div>
      </div>

      {/* Timeline */}
      <div className="flex flex-col gap-8">
        {grup.length === 0 && (
          <div className="rounded-[20px] bg-surface p-12 text-center shadow-sm">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">{ms('history', 'text-[28px]')}</div>
            <h3 className="font-h4 text-h4 text-text-primary">{semua.length === 0 ? 'Riwayat Masih Kosong' : 'Tidak Ada Riwayat yang Cocok'}</h3>
            <p className="mx-auto mt-1 max-w-md font-body-default text-body-default text-text-secondary">
              {semua.length === 0
                ? 'Riwayat muncul setelah kamu meminta rekomendasi menu.'
                : 'Coba ubah kata kunci atau filter yang dipakai.'}
            </p>
            {semua.length === 0 && (
              <Link href="/menu" className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-rail-blue px-5 font-label-prominent text-label-prominent text-white shadow-sm hover:bg-primary-hover">
                Lihat Rekomendasi Menu
              </Link>
            )}
          </div>
        )}

        {grup.map((g) => {
          const hari = g.tanggal === hariIni;
          return (
            <div key={g.tanggal} className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2 px-2">
                <div className="flex items-center gap-2.5">
                  <div className={`h-2.5 w-2.5 rounded-full ${hari ? 'bg-success' : 'bg-text-disabled'}`} />
                  <h2 className="font-h3 text-h3 text-text-primary">{judulGrup(g.tanggal)}</h2>
                </div>
                <span className={`inline-flex items-center rounded-full px-3 py-1 font-micro text-micro font-semibold ${hari ? 'bg-success-soft text-success-accessible' : 'bg-[#eceef5] text-text-secondary'}`}>
                  {g.items.length} Menu Dicatat
                </span>
              </div>

              {g.items.map(({ r, tanggal }) => (
                <div
                  key={`${r.id}-${tanggal}`}
                  className="flex flex-col justify-between gap-4 rounded-[20px] bg-surface p-5 shadow-sm transition-all duration-200 hover:shadow-md md:flex-row md:items-center"
                >
                  <div className="flex min-w-0 items-start gap-4 md:items-center">
                    <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-surface-alt text-[26px] shadow-sm">{r.emoji}</div>
                    <div className="flex min-w-0 flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="min-w-0 truncate font-h4 text-h4 text-text-primary">{r.nama}</h3>
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 font-micro text-micro font-medium ${hari ? 'bg-primary-soft text-primary' : 'bg-surface-alt text-text-secondary'}`}>
                          {SLOT_LABEL[r.slot] || r.slot}
                        </span>
                        {isRiceCooker(r) && (
                          <span className="inline-flex items-center rounded-full bg-warning-soft px-2 py-0.5 font-micro text-micro font-medium text-[#8A5A00]">Praktis Rice Cooker</span>
                        )}
                        {favSet.has(r.id) && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-danger-soft px-2 py-0.5 font-micro text-micro font-medium text-[#A3242A]">
                            {ms('favorite', 'ms-fill text-[12px]')} Favorit
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 font-caption text-caption text-text-secondary">
                        <span className="flex items-center gap-1 font-medium text-text-primary">
                          {ms('local_fire_department', 'text-[15px] text-warning')}
                          {Math.round(r.kalori)} kkal
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 font-medium text-primary">
                          {ms('fitness_center', 'text-[15px]')}
                          {Math.round(r.protein)}g Protein
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 font-medium text-text-primary">
                          {ms('schedule', 'text-[15px] text-text-secondary')}
                          {r.waktu} mnt
                        </span>
                        <span>•</span>
                        <span className="font-semibold text-text-primary">Est: {rupiah(r.harga)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 self-end md:self-center">
                    <button
                      type="button"
                      onClick={() => tambahKePlanner(r)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-pill-active-bg px-3.5 font-label-prominent text-[13px] text-primary transition-colors hover:bg-border-hover"
                    >
                      {ms('add_circle', 'text-[16px]')}
                      <span>+ Meal Planner</span>
                    </button>
                    <Link
                      href={`/menu/${r.id}`}
                      className="inline-flex h-9 items-center gap-1 rounded-xl bg-surface-alt px-3 font-caption text-caption font-semibold text-text-primary transition-colors hover:bg-[#eceef5]"
                    >
                      <span>Detail Resep</span>
                      {ms('arrow_forward', 'text-[16px]')}
                    </Link>
                    <button
                      type="button"
                      title="Hapus dari riwayat"
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-text-secondary transition-colors hover:bg-surface-alt hover:text-danger"
                    >
                      {ms('more_vert', 'text-[20px]')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {/* Pagination & callout */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-center justify-between gap-4 px-2 sm:flex-row">
          <span className="font-body-default text-body-default text-text-secondary">
            Menampilkan <span className="font-semibold text-text-primary">{tampil.length}</span> dari{' '}
            <span className="font-semibold text-text-primary">{tersaring.length}</span> riwayat menu
          </span>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              disabled={halAktif <= 1}
              onClick={() => setHal(halAktif - 1)}
              aria-label="Halaman sebelumnya"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface text-text-secondary hover:text-text-primary disabled:cursor-not-allowed disabled:text-text-disabled"
            >
              {ms('chevron_left', 'text-[18px]')}
            </button>
            {Array.from({ length: totalHal }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setHal(n)}
                className={`flex h-9 w-9 items-center justify-center rounded-xl font-label-prominent text-label-prominent transition-colors ${n === halAktif ? 'bg-primary text-white' : 'bg-surface text-text-primary hover:bg-surface-alt'}`}
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              disabled={halAktif >= totalHal}
              onClick={() => setHal(halAktif + 1)}
              aria-label="Halaman berikutnya"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface text-text-secondary hover:text-text-primary disabled:cursor-not-allowed disabled:text-text-disabled"
            >
              {ms('chevron_right', 'text-[18px]')}
            </button>
          </div>
        </div>

        <div className="relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-[20px] bg-primary-soft p-6 shadow-sm md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-surface text-primary shadow-sm">{ms('psychology', 'text-[26px]')}</div>
            <div className="flex max-w-2xl flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-h4 text-h4 font-bold text-text-primary">NutriKos AI Belajar dari Riwayatmu</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-0.5 font-micro text-micro font-semibold text-primary shadow-sm">
                  {ms('auto_awesome', 'text-[12px]')} Personalisasi Aktif
                </span>
              </div>
              <p className="font-body-default text-body-default leading-relaxed text-text-secondary">
                {favNama.length > 0 ? (
                  <>
                    Berdasarkan menu favorit yang kamu simpan (khususnya{' '}
                    <strong className="font-semibold text-text-primary">{favNama.join(', ')}</strong>), AI
                    memprioritaskan resep serupa, bumbu rempah sederhana, dan durasi masak singkat pada rekomendasi mendatang.
                  </>
                ) : (
                  <>
                    Tandai menu yang kamu suka dengan ikon hati, lalu AI akan memprioritaskan{' '}
                    <strong className="font-semibold text-text-primary">resep tinggi protein, bumbu rempah sederhana, dan durasi masak singkat</strong>{' '}
                    pada rekomendasi mendatang.
                  </>
                )}
              </p>
            </div>
          </div>
          <Link
            href="/menu"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-primary px-5 font-label-prominent text-label-prominent text-white shadow-sm transition-all hover:bg-primary-hover active:scale-[0.98]"
          >
            <span>Lihat Rekomendasi Terkini</span>
            {ms('arrow_forward', 'text-[18px]')}
          </Link>
        </div>
      </div>
    </div>
  );
}
