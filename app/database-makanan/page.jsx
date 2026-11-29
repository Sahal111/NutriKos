'use client';
import { Fragment, useMemo, useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/components/AppProvider';
import { kategori } from '@/components/MenuCard';
import { adaDiStok } from '@/lib/recommend';
import { targetHarian } from '@/lib/gizi';
import { RECIPES, KAT, ALAT_OPTIONS, rupiah } from '@/lib/data';

const ms = (nama, kelas = '') => <span className={`material-symbols-outlined ${kelas}`}>{nama}</span>;

const ALAT_IKON = {
  'Rice Cooker': 'rice_bowl',
  Kompor: 'skillet',
  Microwave: 'microwave',
  'Air Fryer': 'air_freshener',
  'Panci / Wajan Listrik': 'soup_kitchen',
};

// Opsi tiap filter: [label, fungsi cocok]
const OPSI = {
  kategori: {
    judul: 'Kategori',
    opsi: [
      ['Semua', () => true],
      ['Hemat (< Rp10.000)', (r) => r.harga < 10000],
      ['Tinggi Protein (≥18g)', (r) => r.protein >= 18],
      ['Cepat (< 15 mnt)', (r) => r.waktu < 15],
      ['Sarapan', (r) => r.slot === 'pagi'],
      ['Makan Siang', (r) => r.slot === 'siang'],
      ['Makan Malam', (r) => r.slot === 'malam'],
    ],
  },
  harga: {
    judul: 'Harga',
    opsi: [
      ['Semua', () => true],
      ['Maks. Rp 5.000', (r) => r.harga <= 5000],
      ['Maks. Rp 10.000', (r) => r.harga <= 10000],
      ['Maks. Rp 15.000', (r) => r.harga <= 15000],
    ],
  },
  kalori: {
    judul: 'Target Kalori',
    opsi: [
      ['Semua', () => true],
      ['< 300 kkal', (r) => r.kalori < 300],
      ['300 - 500 kkal', (r) => r.kalori >= 300 && r.kalori <= 500],
      ['> 500 kkal', (r) => r.kalori > 500],
    ],
  },
  waktu: {
    judul: 'Waktu',
    opsi: [
      ['Semua', () => true],
      ['≤ 10 Menit', (r) => r.waktu <= 10],
      ['≤ 15 Menit', (r) => r.waktu <= 15],
      ['≤ 20 Menit', (r) => r.waktu <= 20],
      ['≤ 30 Menit', (r) => r.waktu <= 30],
    ],
  },
  alat: {
    judul: 'Alat',
    opsi: [['Semua', () => true], ...ALAT_OPTIONS.map((a) => [a, (r) => r.alat?.includes(a)])],
  },
};

const URUTAN = [
  ['Populer & Hemat', (a, b) => a.harga - b.harga || b.protein - a.protein],
  ['Harga Terendah', (a, b) => a.harga - b.harga],
  ['Harga Tertinggi', (a, b) => b.harga - a.harga],
  ['Protein Tertinggi', (a, b) => b.protein - a.protein],
  ['Kalori Terendah', (a, b) => a.kalori - b.kalori],
  ['Tercepat', (a, b) => a.waktu - b.waktu],
];

const KOSONG = { kategori: 0, harga: 0, kalori: 0, waktu: 0, alat: 0 };

// Semua bahan unik dari resep, untuk tab "Database Bahan & Harga Pasar".
const BAHAN = (() => {
  const map = new Map();
  RECIPES.forEach((r) =>
    r.bahan.forEach((b) => {
      const cur = map.get(b.nama);
      if (cur) {
        cur.dipakai += 1;
        cur.harga = Math.min(cur.harga, b.harga);
      } else map.set(b.nama, { ...b, dipakai: 1 });
    }),
  );
  return [...map.values()];
})();

export default function DatabaseMakanan() {
  const { profile, favorit, toggleFavorit, addRecipeToPlan, plan, ready } = useApp();
  const [tab, setTab] = useState('menu');
  const [cari, setCari] = useState('');
  const [filter, setFilter] = useState(KOSONG);
  const [urut, setUrut] = useState(0);
  const [buka, setBuka] = useState(null); // dropdown yang terbuka
  const [halaman, setHalaman] = useState(1);
  const [perHalaman, setPerHalaman] = useState(12);
  const [toast, setToast] = useState('');

  const showToast = (pesan) => {
    setToast(pesan);
    setTimeout(() => setToast(''), 3000);
  };

  const daftar = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return RECIPES.filter((r) => {
      if (q && !(r.nama.toLowerCase().includes(q) || r.bahan.some((b) => b.nama.toLowerCase().includes(q)))) return false;
      return Object.keys(OPSI).every((k) => OPSI[k].opsi[filter[k]][1](r));
    }).sort(URUTAN[urut][1]);
  }, [cari, filter, urut]);

  const daftarBahan = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return BAHAN.filter((b) => !q || b.nama.toLowerCase().includes(q)).sort((a, b) => a.nama.localeCompare(b.nama));
  }, [cari]);

  if (!ready) return null;

  const sumber = tab === 'menu' ? daftar : daftarBahan;
  const totalHal = Math.max(1, Math.ceil(sumber.length / perHalaman));
  const hal = Math.min(halaman, totalHal);
  const tampil = sumber.slice((hal - 1) * perHalaman, hal * perHalaman);

  const ubahFilter = (k, i) => {
    setFilter((f) => ({ ...f, [k]: i }));
    setHalaman(1);
    setBuka(null);
  };
  const reset = () => {
    setFilter(KOSONG);
    setCari('');
    setUrut(0);
    setHalaman(1);
  };
  const aktifKeys = Object.keys(OPSI).filter((k) => filter[k] !== 0);

  // Statistik dari hasil filter
  const rataHarga = daftar.length ? Math.round(daftar.reduce((s, r) => s + r.harga, 0) / daftar.length) : 0;
  const rataProtein = daftar.length ? Math.round((daftar.reduce((s, r) => s + r.protein, 0) / daftar.length) * 10) / 10 : 0;
  const t = targetHarian(profile.jenisKelamin);
  const batasPorsi = profile.budget / 3;
  const indeksHemat = daftar.length ? Math.round((daftar.filter((r) => r.harga <= batasPorsi).length / daftar.length) * 100) : 0;
  const gradeHemat = indeksHemat >= 70 ? 'Tinggi (A)' : indeksHemat >= 40 ? 'Sedang (B)' : 'Rendah (C)';
  const akg = daftar.length && t.protein ? Math.min(100, Math.round((rataProtein / (t.protein / 3)) * 100)) : 0;
  const labelAkg = akg >= 80 ? 'Sangat Baik' : akg >= 50 ? 'Baik' : 'Cukup';

  const kelasDropdown = (aktif) =>
    `inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 font-caption text-caption font-semibold transition-colors ${aktif ? 'bg-pill-active-bg text-primary' : 'bg-surface-alt text-text-primary hover:bg-surface-soft'}`;

  const Dropdown = ({ k }) => {
    const o = OPSI[k];
    return (
      <div className="relative">
        <button type="button" onClick={() => setBuka(buka === k ? null : k)} className={kelasDropdown(filter[k] !== 0)} aria-expanded={buka === k}>
          <span>
            {o.judul}: <strong>{o.opsi[filter[k]][0]}</strong>
          </span>
          {ms('expand_more', `text-[16px] ${filter[k] !== 0 ? '' : 'text-text-secondary'}`)}
        </button>
        {buka === k && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setBuka(null)} aria-hidden="true" />
            <div className="absolute left-0 top-10 z-20 min-w-[200px] overflow-hidden rounded-xl border border-border-subtle bg-surface py-1 shadow-lg">
              {o.opsi.map(([label], i) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => ubahFilter(k, i)}
                  className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left font-caption text-caption font-semibold hover:bg-surface-soft ${filter[k] === i ? 'text-primary' : 'text-text-primary'}`}
                >
                  {label}
                  {filter[k] === i && ms('check', 'text-[16px]')}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  // Halaman bernomor dengan elipsis: 1 2 3 4 … N
  const nomor = [];
  for (let i = 1; i <= totalHal; i++) {
    if (i === 1 || i === totalHal || Math.abs(i - hal) <= 1 || (hal <= 3 && i <= 4)) nomor.push(i);
    else if (nomor[nomor.length - 1] !== '…') nomor.push('…');
  }

  return (
    <div className="flex w-full flex-col pb-14">
      {toast && (
        <div className="fixed bottom-24 right-4 z-[60] flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-xl bg-text-primary px-4 py-3 font-label-prominent text-label-prominent text-white shadow-xl lg:bottom-6">
          {ms('check_circle', 'text-[20px] text-success')}
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <section className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-h1 text-h1 tracking-tight text-text-primary">Database Makanan &amp; Bahan</h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-0.5 font-micro text-micro text-success-accessible">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              Katalog Terverifikasi
            </span>
          </div>
          <p className="mt-1 max-w-3xl font-body-default text-body-default text-text-secondary">
            Eksplorasi katalog {RECIPES.length} hidangan bergizi ramah kantong kost dan database harga bahan segar pasar
            tradisional terkurasi.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3 self-start md:self-auto">
          <button
            type="button"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-rail-blue px-5 font-label-prominent text-label-prominent text-white shadow-sm transition-all hover:bg-primary-hover active:scale-[0.98]"
          >
            {ms('add', 'text-[19px]')}
            <span>Tambah Menu Custom</span>
          </button>
        </div>
      </section>

      {/* Tab katalog */}
      <section className="mb-6 flex w-full max-w-full items-center gap-2 overflow-x-auto rounded-2xl bg-surface-alt p-1.5 sm:w-fit">
        <button
          type="button"
          onClick={() => {
            setTab('menu');
            setHalaman(1);
          }}
          className={`inline-flex shrink-0 items-center gap-2.5 rounded-xl px-5 py-2.5 font-label-prominent text-label-prominent transition-all ${tab === 'menu' ? 'bg-surface text-primary shadow-sm' : 'text-text-secondary hover:bg-surface/50 hover:text-text-primary'}`}
        >
          {ms('restaurant_menu', 'text-[19px]')}
          <span>Katalog Menu &amp; Resep</span>
          <span
            className={`ml-1 rounded-full px-2 py-0.5 font-caption text-caption font-semibold ${tab === 'menu' ? 'bg-primary-soft text-primary' : 'bg-[#e6e8ef] text-text-secondary'}`}
          >
            {RECIPES.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('bahan');
            setHalaman(1);
          }}
          className={`inline-flex shrink-0 items-center gap-2.5 rounded-xl px-5 py-2.5 font-label-prominent text-label-prominent transition-all ${tab === 'bahan' ? 'bg-surface text-primary shadow-sm' : 'text-text-secondary hover:bg-surface/50 hover:text-text-primary'}`}
        >
          {ms('shopping_basket', 'text-[19px]')}
          <span>Database Bahan &amp; Harga Pasar</span>
          <span
            className={`ml-1 rounded-full px-2 py-0.5 font-caption text-caption font-semibold ${tab === 'bahan' ? 'bg-primary-soft text-primary' : 'bg-[#e6e8ef] text-text-secondary'}`}
          >
            {BAHAN.length}
          </span>
        </button>
      </section>

      {/* Pencarian & filter */}
      <section className="mb-5 rounded-[20px] bg-surface p-5 shadow-sm">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              {ms('search', 'absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-text-disabled')}
              <input
                type="text"
                value={cari}
                onChange={(e) => {
                  setCari(e.target.value);
                  setHalaman(1);
                }}
                placeholder={
                  tab === 'menu'
                    ? 'Cari nama menu, bahan utama (tempe, bayam, telur), atau kata kunci...'
                    : 'Cari nama bahan (tempe, bayam, telur)...'
                }
                className="h-11 w-full rounded-xl bg-surface-alt pl-11 pr-4 font-body-default text-body-default text-text-primary transition-all placeholder:text-text-disabled focus:bg-surface focus:outline-none focus:ring-2 focus:ring-rail-blue/30"
              />
            </div>
            {tab === 'menu' && (
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setBuka(buka === 'urut' ? null : 'urut')}
                  className="inline-flex h-11 w-full min-w-[220px] items-center justify-between gap-2 rounded-xl bg-surface-alt px-4 font-label-prominent text-label-prominent text-text-primary transition-colors hover:bg-surface-soft lg:w-auto"
                >
                  <span className="flex items-center gap-2">
                    {ms('swap_vert', 'text-[18px] text-text-secondary')}
                    <span className="truncate">Urutkan: {URUTAN[urut][0]}</span>
                  </span>
                  {ms('expand_more', 'text-[18px] text-text-secondary')}
                </button>
                {buka === 'urut' && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setBuka(null)} aria-hidden="true" />
                    <div className="absolute right-0 top-12 z-20 min-w-full overflow-hidden rounded-xl border border-border-subtle bg-surface py-1 shadow-lg">
                      {URUTAN.map(([label], i) => (
                        <button
                          key={label}
                          type="button"
                          onClick={() => {
                            setUrut(i);
                            setHalaman(1);
                            setBuka(null);
                          }}
                          className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left font-caption text-caption font-semibold hover:bg-surface-soft ${urut === i ? 'text-primary' : 'text-text-primary'}`}
                        >
                          {label}
                          {urut === i && ms('check', 'text-[16px]')}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {tab === 'menu' && (
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {Object.keys(OPSI).map((k) => (
                <Fragment key={k}>{Dropdown({ k })}</Fragment>
              ))}
              <button
                type="button"
                onClick={reset}
                className="ml-auto inline-flex h-9 items-center gap-1 px-3 font-caption text-caption font-semibold text-text-secondary transition-colors hover:text-danger"
              >
                {ms('restart_alt', 'text-[16px]')}
                <span>Reset Filter</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Filter aktif + jumlah */}
      <section className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {tab === 'menu' && (
            <>
              <span className="mr-1 font-caption text-caption text-text-secondary">Filter Aktif:</span>
              {aktifKeys.length === 0 && <span className="font-caption text-caption text-text-disabled">Belum ada filter</span>}
              {aktifKeys.map((k) => (
                <span
                  key={k}
                  className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 font-micro text-micro text-text-primary shadow-sm"
                >
                  <span>{OPSI[k].opsi[filter[k]][0]}</span>
                  <button
                    type="button"
                    onClick={() => ubahFilter(k, 0)}
                    aria-label={`Hapus filter ${OPSI[k].judul}`}
                    className="flex items-center transition-colors hover:text-danger"
                  >
                    {ms('close', 'text-[14px]')}
                  </button>
                </span>
              ))}
              <button
                type="button"
                className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-3 py-1 font-micro text-micro text-primary transition-colors hover:bg-primary/20"
              >
                {ms('add', 'text-[13px]')}
                <span>Tambah Filter</span>
              </button>
            </>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1.5 font-caption text-caption text-text-secondary">
          {ms('tune', 'text-[17px] text-rail-blue')}
          <span>
            Menampilkan <strong className="font-semibold text-text-primary">{tampil.length}</strong> dari{' '}
            <strong className="font-semibold text-text-primary">{sumber.length}</strong>{' '}
            {tab === 'menu' ? 'Menu Terdaftar' : 'Bahan Terdaftar'}
          </span>
        </div>
      </section>

      {/* Grid */}
      {sumber.length === 0 ? (
        <section className="mb-8 rounded-[20px] bg-surface p-10 text-center shadow-sm">
          <p className="font-body-default text-body-default text-text-secondary">
            Tidak ada {tab === 'menu' ? 'menu' : 'bahan'} yang cocok dengan pencarian atau filter ini.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-3 inline-flex h-9 items-center gap-1 rounded-xl bg-primary-soft px-4 font-caption text-caption font-semibold text-primary hover:bg-pill-active-bg"
          >
            {ms('restart_alt', 'text-[16px]')} Reset Filter
          </button>
        </section>
      ) : tab === 'menu' ? (
        <section className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {tampil.map((r) => {
            const disukai = favorit.some((f) => f.resepId === r.id);
            const sudahPlan = plan.includes(r.id);
            const alat = r.alat?.length ? r.alat.join(' / ') : 'Tanpa Alat Masak';
            const ikonAlat = r.alat?.length ? ALAT_IKON[r.alat[0]] || 'skillet' : 'kettle';
            const label = kategori(r);
            const hijau = label.includes('Hemat') || label.includes('Cepat');
            return (
              <article
                key={r.id}
                className="group flex flex-col overflow-hidden rounded-[20px] bg-surface shadow-sm transition-all duration-300 hover:shadow-md"
              >
                <div className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-primary-soft via-pill-active-bg to-rail-blue/40">
                  <Link
                    href={`/menu/${r.id}`}
                    aria-label={`Lihat resep ${r.nama}`}
                    className="absolute inset-0 flex items-center justify-center text-7xl transition-transform duration-500 group-hover:scale-105"
                  >
                    {r.emoji}
                  </Link>
                  <div className="pointer-events-none absolute left-3 top-3 max-w-[65%]">
                    <span
                      className={`inline-flex items-center truncate rounded-full px-2.5 py-1 font-micro text-micro shadow-sm ${hijau ? 'bg-success-soft text-success-accessible' : 'bg-primary-soft text-primary'}`}
                    >
                      {label}
                    </span>
                  </div>
                  <div className="absolute right-3 top-3">
                    <button
                      type="button"
                      onClick={() => toggleFavorit(r.id)}
                      title={disukai ? 'Hapus dari favorit' : 'Simpan ke Favorit'}
                      aria-label={disukai ? 'Hapus dari favorit' : 'Simpan ke favorit'}
                      aria-pressed={disukai}
                      className={`flex h-8 w-8 items-center justify-center rounded-full bg-surface/90 shadow-sm transition-colors hover:text-danger ${disukai ? 'text-danger' : 'text-text-secondary'}`}
                    >
                      {ms('favorite', `text-[18px] ${disukai ? 'ms-fill' : ''}`)}
                    </button>
                  </div>
                  <div className="pointer-events-none absolute bottom-2.5 right-3 max-w-[85%]">
                    <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-surface/90 px-2.5 py-0.5 font-micro text-micro text-text-primary shadow-sm">
                      {ms(ikonAlat, 'text-[13px] text-rail-blue')}
                      <span className="truncate">{alat}</span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                  <div>
                    <div className="mb-1 flex items-baseline justify-between gap-2">
                      <span className="font-h4 text-h4 text-rail-blue">{rupiah(r.harga)}</span>
                      <span className="font-caption text-caption text-text-secondary">
                        {r.kalori} kkal • {r.waktu} mnt
                      </span>
                    </div>
                    <h2 className="line-clamp-1 font-h4 text-h4 text-text-primary transition-colors group-hover:text-primary">
                      <Link href={`/menu/${r.id}`}>{r.nama}</Link>
                    </h2>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-surface-alt p-2 font-micro text-micro text-text-secondary">
                    <div className="flex flex-1 flex-col items-center">
                      <span className={`font-bold ${r.protein >= 18 ? 'text-primary' : 'text-text-primary'}`}>{r.protein}g</span>
                      <span>Protein</span>
                    </div>
                    <div className="h-5 w-px bg-border-subtle" />
                    <div className="flex flex-1 flex-col items-center">
                      <span className="font-bold text-text-primary">{r.karbo}g</span>
                      <span>Karbo</span>
                    </div>
                    <div className="h-5 w-px bg-border-subtle" />
                    {r.serat >= 6 ? (
                      <div className="flex flex-1 flex-col items-center">
                        <span className="font-bold text-success">{r.serat}g</span>
                        <span>Serat</span>
                      </div>
                    ) : (
                      <div className="flex flex-1 flex-col items-center">
                        <span className="font-bold text-text-primary">{r.lemak}g</span>
                        <span>Lemak</span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      disabled={sudahPlan}
                      onClick={() => {
                        addRecipeToPlan(r.id);
                        showToast(`✓ "${r.nama}" ditambahkan ke Meal Plan!`);
                      }}
                      className="flex h-9 items-center justify-center gap-1 rounded-xl bg-primary-soft px-2 font-caption text-caption font-semibold text-primary transition-colors hover:bg-pill-active-bg disabled:opacity-60 disabled:hover:bg-primary-soft"
                    >
                      {ms(sudahPlan ? 'check' : 'event_available', 'text-[15px]')}
                      <span>{sudahPlan ? 'Di Meal Plan' : '+ Meal Plan'}</span>
                    </button>
                    <Link
                      href={`/menu/${r.id}`}
                      className="flex h-9 items-center justify-center gap-1 rounded-xl bg-surface-alt px-2 font-caption text-caption font-semibold text-text-primary transition-colors hover:bg-surface-soft"
                    >
                      <span>Detail Menu</span>
                      {ms('arrow_forward', 'text-[14px]')}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tampil.map((b) => {
            const stok = adaDiStok(profile, b.kunci);
            return (
              <article key={b.nama} className="flex flex-col justify-between gap-3 rounded-[20px] bg-surface p-4 shadow-sm transition-all hover:shadow-md">
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="truncate rounded-full bg-primary-soft px-2.5 py-1 font-micro text-micro text-primary">
                      {KAT[b.kat] || 'Bahan'}
                    </span>
                    {stok && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 font-micro text-micro text-success-accessible">
                        <span className="h-1.5 w-1.5 rounded-full bg-success" /> Ada di Stok
                      </span>
                    )}
                  </div>
                  <h2 className="line-clamp-1 font-h4 text-h4 text-text-primary">{b.nama}</h2>
                  <p className="font-caption text-caption text-text-secondary">Takaran: {b.qty}</p>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-surface-alt p-2 font-micro text-micro text-text-secondary">
                  <div className="flex flex-1 flex-col items-center">
                    <span className="font-bold text-rail-blue">{rupiah(b.harga)}</span>
                    <span>Harga Pasar</span>
                  </div>
                  <div className="h-5 w-px bg-border-subtle" />
                  <div className="flex flex-1 flex-col items-center">
                    <span className="font-bold text-text-primary">{b.dipakai} menu</span>
                    <span>Dipakai di</span>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Statistik (tab menu) */}
      {tab === 'menu' && daftar.length > 0 && (
        <section className="mb-6 flex flex-col items-center justify-between gap-6 rounded-[20px] bg-surface p-6 shadow-sm md:flex-row">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              {ms('insights', 'text-[26px]')}
            </div>
            <div>
              <h3 className="font-h4 text-h4 text-text-primary">Statistik Rata-Rata Menu Kost Terpilih</h3>
              <p className="font-body-default text-body-default text-text-secondary">
                Rata-rata hidangan berbiaya <strong>{rupiah(rataHarga)}</strong> dengan kandungan protein{' '}
                <strong>{rataProtein} gram</strong> per porsi.
              </p>
            </div>
          </div>
          <div className="flex w-full shrink-0 items-center justify-around gap-6 md:w-auto md:justify-end">
            {[
              ['Indeks Hemat', gradeHemat, indeksHemat, 'text-rail-blue', 'text-text-primary'],
              ['Kecukupan AKG', labelAkg, akg, 'text-success', 'text-success-accessible'],
            ].map(([judul, nilai, persen, warna, warnaTeks], i) => (
              <div key={judul} className="flex items-center gap-6">
                {i === 1 && <div className="hidden h-8 w-px bg-border-subtle sm:block" />}
                <div className="flex items-center gap-3">
                  <div className="relative flex h-11 w-11 items-center justify-center">
                    <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
                      <circle className="text-track-chart" cx="18" cy="18" fill="none" r="15" stroke="currentColor" strokeWidth="3.5" />
                      <circle
                        className={warna}
                        cx="18"
                        cy="18"
                        fill="none"
                        r="15"
                        stroke="currentColor"
                        strokeDasharray="94.2"
                        strokeDashoffset={94.2 * (1 - persen / 100)}
                        strokeLinecap="round"
                        strokeWidth="3.5"
                      />
                    </svg>
                    <span className="absolute font-micro text-micro font-bold text-text-primary">{persen}%</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-caption text-caption leading-none text-text-secondary">{judul}</span>
                    <span className={`font-label-prominent text-label-prominent ${warnaTeks}`}>{nilai}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Pagination */}
      <section className="flex flex-col items-center justify-between gap-4 pt-2 sm:flex-row">
        <div className="flex flex-wrap items-center gap-2 font-caption text-caption text-text-secondary">
          <span>Tampilkan:</span>
          <label className="relative inline-flex items-center">
            <select
              value={perHalaman}
              onChange={(e) => {
                setPerHalaman(Number(e.target.value));
                setHalaman(1);
              }}
              className="appearance-none rounded-lg bg-surface py-1.5 pl-3 pr-8 font-semibold text-text-primary shadow-sm transition-colors hover:bg-surface-soft focus:outline-none focus:ring-2 focus:ring-rail-blue/30"
            >
              {[12, 24, 48].map((n) => (
                <option key={n} value={n}>
                  {n} per halaman
                </option>
              ))}
            </select>
            {ms('expand_more', 'pointer-events-none absolute right-2 text-[16px] text-text-secondary')}
          </label>
          <span>dari {sumber.length} total {tab === 'menu' ? 'menu' : 'bahan'}</span>
        </div>
        <nav aria-label="Pagination Katalog" className="flex flex-wrap items-center justify-center gap-1.5">
          <button
            type="button"
            disabled={hal <= 1}
            onClick={() => setHalaman(hal - 1)}
            aria-label="Halaman sebelumnya"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface text-text-secondary shadow-sm transition-colors hover:bg-surface-soft hover:text-text-primary disabled:opacity-40"
          >
            {ms('chevron_left', 'text-[18px]')}
          </button>
          {nomor.map((n, i) =>
            n === '…' ? (
              <span key={`e${i}`} className="px-1 font-body-default text-body-default text-text-disabled">
                …
              </span>
            ) : (
              <button
                key={n}
                type="button"
                onClick={() => setHalaman(n)}
                aria-current={n === hal ? 'page' : undefined}
                className={`flex h-9 w-9 items-center justify-center rounded-xl font-label-prominent text-label-prominent shadow-sm transition-colors ${n === hal ? 'bg-rail-blue text-white' : 'bg-surface text-text-primary hover:bg-surface-soft'}`}
              >
                {n}
              </button>
            ),
          )}
          <button
            type="button"
            disabled={hal >= totalHal}
            onClick={() => setHalaman(hal + 1)}
            aria-label="Halaman berikutnya"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface text-text-secondary shadow-sm transition-colors hover:bg-surface-soft hover:text-text-primary disabled:opacity-40"
          >
            {ms('chevron_right', 'text-[18px]')}
          </button>
        </nav>
      </section>

      <footer className="mt-8 flex items-center justify-center gap-2 pt-4 text-center font-caption text-caption text-text-disabled">
        {ms('verified', 'text-[16px]')}
        <p>
          Semua estimasi harga dan data nilai nutrisi berdasarkan survei pasar tradisional &amp; warung kost se-Indonesia
          (TKPI Kemenkes RI). Contoh data terverifikasi.
        </p>
      </footer>
    </div>
  );
}
