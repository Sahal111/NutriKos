"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { ideasFromStock, ideaDariId, cocok } from "@/lib/recommend";
import { mintaAI } from "@/lib/ai";
import { RECIPES, rupiah } from "@/lib/data";

const ms = (nama, kelas = "") => (
  <span className={`material-symbols-outlined ${kelas}`}>{nama}</span>
);

const POPULER = [
  "Tahu",
  "Wortel",
  "Kecap Manis",
  "Cabai Rawit",
  "Bayam",
  "Telur",
  "Nasi",
  "Kangkung",
];

// Tampilan per kategori bahan (kategori diturunkan dari data resep).
const KAT = {
  protein: {
    label: "Sumber Protein",
    ikon: "egg_alt",
    ikonBg: "bg-primary-soft",
    ikonWarna: "text-primary",
    lokasi: "Kulkas Bersama",
    lokIkon: "ac_unit",
    lokWarna: "text-rail-blue",
    grup: "kulkas",
    hari: 5,
  },
  sayur: {
    label: "Sayur Segar",
    ikon: "eco",
    ikonBg: "bg-warning-soft/70",
    ikonWarna: "text-[#8A5A00]",
    lokasi: "Kulkas Bersama • Sayur",
    lokIkon: "ac_unit",
    lokWarna: "text-rail-blue",
    grup: "kulkas",
    hari: 3,
  },
  karbo: {
    label: "Karbohidrat Pokok",
    ikon: "grain",
    ikonBg: "bg-warning-soft",
    ikonWarna: "text-[#8A5A00]",
    lokasi: "Kamar Kost • Rak Pokok",
    lokIkon: "inventory",
    lokWarna: "text-text-secondary",
    grup: "rak",
    hari: 30,
  },
  bumbu: {
    label: "Bumbu Dapur",
    ikon: "spa",
    ikonBg: "bg-[#eceef5]",
    ikonWarna: "text-text-secondary",
    lokasi: "Kotak Bumbu Kering",
    lokIkon: "shelves",
    lokWarna: "text-text-secondary",
    grup: "bumbu",
    hari: 30,
  },
  lain: {
    label: "Bahan Lainnya",
    ikon: "category",
    ikonBg: "bg-[#eceef5]",
    ikonWarna: "text-text-secondary",
    lokasi: "Kamar Kost • Rak Meja",
    lokIkon: "meeting_room",
    lokWarna: "text-text-secondary",
    grup: "rak",
    hari: 7,
  },
};

// Cari kategori & takaran bahan dari data resep yang cocok dengan nama stok.
function infoBahan(nama) {
  for (const r of RECIPES) {
    const b = r.bahan.find((x) => cocok(nama, x.kunci));
    if (b)
      return {
        kat: b.kat in KAT ? b.kat : "lain",
        qty: b.qty,
        harga: b.harga,
        kunci: b.kunci,
      };
  }
  return { kat: "lain", qty: "1 porsi", harga: 0, kunci: null };
}

function statusDari(hari) {
  if (hari <= 3)
    return {
      teks: "Gunakan Segera",
      pill: "bg-warning-soft text-[#8A5A00]",
      titik: "bg-warning",
      bar: "bg-warning",
      badge: "bg-warning-soft text-[#8A5A00]",
    };
  if (hari <= 7)
    return {
      teks: "Cukup",
      pill: "bg-success-soft text-success-accessible",
      titik: "bg-success",
      bar: "bg-success",
      badge: "bg-success-soft text-success-accessible",
    };
  return {
    teks: "Stok Aman",
    pill: "bg-success-soft text-success-accessible",
    titik: "bg-success",
    bar: "bg-success",
    badge: "bg-success-soft text-success-accessible",
  };
}

const inputKelas =
  "h-11 w-full rounded-xl bg-surface-alt px-3.5 font-body-default text-body-default text-text-primary shadow-inner placeholder:text-text-disabled focus:bg-surface focus:outline-none focus:ring-2 focus:ring-rail-blue/30";

export default function BahanSisa() {
  const { profile, setProfile, ready } = useApp();

  const [cari, setCari] = useState("");
  const [tab, setTab] = useState("all");
  const [tampilIde, setTampilIde] = useState(true);
  const [perHal, setPerHal] = useState(8);
  const [hal, setHal] = useState(1);
  const [jumlah, setJumlah] = useState({}); // pengali takaran (hanya tampilan)
  const [toast, setToast] = useState("");

  const [modal, setModal] = useState(null); // 'tambah' | 'edit' | 'hapus'
  const [aktif, setAktif] = useState(null);
  const [formNama, setFormNama] = useState("");
  const [formError, setFormError] = useState("");

  const [hasil, setHasil] = useState(null);
  const [aiInfo, setAiInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fokus, setFokus] = useState("");
  const ideRef = useRef(null);

  if (!ready) return null;

  const stok = profile.stok || [];
  const showToast = (p) => {
    setToast(p);
    setTimeout(() => setToast(""), 3000);
  };

  // ===== Data baris =====
  const baris = stok.map((nama) => {
    const info = infoBahan(nama);
    const k = KAT[info.kat];
    return { nama, ...info, k, hari: k.hari, st: statusDari(k.hari) };
  });
  const tabs = [
    ["all", "Semua Lokasi", baris.length],
    [
      "kulkas",
      "❄️ Kulkas Bersama",
      baris.filter((x) => x.k.grup === "kulkas").length,
    ],
    [
      "rak",
      "🗄️ Rak Kamar Kost",
      baris.filter((x) => x.k.grup === "rak").length,
    ],
    [
      "bumbu",
      "🧂 Bumbu & Rempah",
      baris.filter((x) => x.k.grup === "bumbu").length,
    ],
  ];
  const q = cari.trim().toLowerCase();
  const tersaring = baris
    .filter((x) => tab === "all" || x.k.grup === tab)
    .filter(
      (x) =>
        !q ||
        x.nama.toLowerCase().includes(q) ||
        x.k.label.toLowerCase().includes(q),
    )
    .sort((a, b) => a.hari - b.hari);
  const totalHal = Math.max(1, Math.ceil(tersaring.length / perHal));
  const halAktif = Math.min(hal, totalHal);
  const mulai = (halAktif - 1) * perHal;
  const tampil = tersaring.slice(mulai, mulai + perHal);

  // ===== KPI =====
  const segera = baris.filter((x) => x.hari <= 3);
  const nilaiTersimpan = baris.reduce((s, x) => s + (x.harga || 0), 0);

  // ===== Aksi (logika lama) =====
  const tambah = (nama) => {
    const v = (nama || "").trim();
    if (!v) {
      setFormError("Nama bahan tidak boleh kosong.");
      return false;
    }
    if (stok.some((s) => s.toLowerCase() === v.toLowerCase())) {
      setFormError(`"${v}" sudah ada di stok.`);
      return false;
    }
    setProfile({ stok: [...stok, v] });
    showToast(`✓ "${v}" ditambahkan ke stok bahan.`);
    return true;
  };

  const bukaTambah = () => {
    setFormNama("");
    setFormError("");
    setModal("tambah");
  };
  const simpanTambah = (e) => {
    e?.preventDefault();
    if (tambah(formNama)) setModal(null);
  };
  const bukaEdit = (b) => {
    setAktif(b);
    setFormNama(b.nama);
    setFormError("");
    setModal("edit");
  };
  const simpanEdit = (e) => {
    e?.preventDefault();
    const v = formNama.trim();
    if (!v) return setFormError("Nama bahan tidak boleh kosong.");
    if (
      v.toLowerCase() !== aktif.nama.toLowerCase() &&
      stok.some((s) => s.toLowerCase() === v.toLowerCase())
    )
      return setFormError(`"${v}" sudah ada di stok.`);
    setProfile({ stok: stok.map((s) => (s === aktif.nama ? v : s)) });
    setModal(null);
    showToast(`✓ Perubahan "${v}" berhasil disimpan!`);
  };
  const bukaHapus = (b) => {
    setAktif(b);
    setModal("hapus");
  };
  const konfirmasiHapus = () => {
    setProfile({ stok: stok.filter((s) => s !== aktif.nama) });
    setModal(null);
    showToast(`Bahan "${aktif.nama}" telah dihapus dari stok.`);
  };

  const cariIde = async () => {
    setLoading(true);
    setFokus("");
    const lokal = ideasFromStock(profile);
    const res = await mintaAI("bahan", profile);
    if (res && res.ids?.length) {
      const pilihan = res.ids
        .map(
          (id) =>
            lokal.find((x) => x.recipe.id === id) || ideaDariId(id, profile),
        )
        .filter(Boolean);
      const sisa = lokal.filter((x) => !res.ids.includes(x.recipe.id));
      setHasil([...pilihan, ...sisa]);
      setAiInfo({ alasan: res.alasan, sumber: res.sumber });
    } else {
      setHasil(lokal);
      setAiInfo(null);
    }
    setLoading(false);
  };

  const masak = (b) => {
    setTampilIde(true);
    setFokus(b.nama);
    setTimeout(
      () =>
        ideRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
      50,
    );
  };

  const semuaIde = hasil || ideasFromStock(profile);
  const listIde = fokus
    ? semuaIde.filter((x) => x.recipe.bahan.some((b) => cocok(fokus, b.kunci)))
        .length
      ? semuaIde.filter((x) =>
          x.recipe.bahan.some((b) => cocok(fokus, b.kunci)),
        )
      : []
    : semuaIde;

  const tombolKecil =
    "flex h-7 w-7 items-center justify-center rounded-lg bg-surface-alt text-text-primary transition-colors hover:bg-[#eceef5]";
  const ubahJumlah = (nama, d) =>
    setJumlah((j) => ({ ...j, [nama]: Math.max(1, (j[nama] || 1) + d) }));

  return (
    <div className="flex w-full flex-col pb-12">
      {toast && (
        <div className="fixed bottom-24 right-4 z-[60] flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-2xl bg-[#2d3136] px-4 py-3 text-inverse-on-surface shadow-xl lg:bottom-6 lg:right-8">
          {ms("check_circle", "text-[20px] text-success")}
          <span className="font-body-default text-body-default font-medium">
            {toast}
          </span>
        </div>
      )}

      {/* Header */}
      <section className="flex flex-col justify-between gap-6 pb-6 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-h1 text-h1 text-text-primary">
              Stok Bahan Makanan
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 font-micro text-micro text-success-accessible">
              {ms("sync", "ms-fill text-[15px]")}
              Sinkron dengan Meal Planner
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 font-micro text-micro text-primary">
              {ms("auto_mode", "text-[15px]")}
              Otomatis Kurang Saat Masak Selesai
            </span>
          </div>
          <p className="max-w-3xl font-body-default text-body-default text-text-secondary">
            Kelola ketersediaan bahan di kamar dan kulkas kost untuk optimasi
            rekomendasi menu hemat dan mencegah bahan terbuang.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-3 self-start lg:self-center">
          <button
            type="button"
            className="flex h-10 items-center gap-2 rounded-full bg-surface px-5 font-label-prominent text-label-prominent text-text-primary shadow-sm transition-all hover:bg-surface-soft"
          >
            {ms("history", "text-[18px] text-text-secondary")}
            <span>Riwayat Penggunaan</span>
          </button>
          <button
            type="button"
            onClick={bukaTambah}
            className="flex h-10 items-center gap-2 rounded-xl bg-rail-blue px-5 font-label-prominent text-label-prominent text-white shadow-md transition-all hover:bg-primary-hover"
          >
            {ms("add", "text-[20px]")}
            <span>Tambah Bahan Baru</span>
          </button>
        </div>
      </section>

      {/* KPI */}
      <section className="grid grid-cols-1 gap-5 pb-6 md:grid-cols-2 xl:grid-cols-4">
        <div className="relative flex min-h-[174px] min-w-0 flex-col justify-between overflow-hidden rounded-[20px] bg-surface p-6 shadow-sm transition-shadow hover:shadow-md">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                {ms("kitchen", "text-[24px]")}
              </div>
              <div>
                <span className="block font-caption text-caption uppercase tracking-wider text-text-secondary">
                  Total Tersedia
                </span>
                <div className="mt-0.5 flex items-baseline gap-1">
                  <span className="text-[34px] font-bold leading-[44px] tracking-[-0.02em] text-text-primary sm:text-[40px] sm:leading-[48px]">
                    {stok.length}
                  </span>
                  <span className="font-h3 text-h3 text-text-secondary">
                    Item
                  </span>
                </div>
              </div>
            </div>
            <span className="flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-1 font-micro text-micro text-success-accessible">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              Aman
            </span>
          </div>
          <div className="-mx-6 -mb-6 mt-2 flex items-center justify-between bg-surface-soft px-6 py-3 pt-4">
            <span className="font-caption text-caption text-text-secondary">
              {tabs[1][2]} kulkas • {tabs[2][2]} rak kamar • {tabs[3][2]} bumbu
            </span>
            {ms("inventory_2", "text-[18px] text-text-disabled")}
          </div>
        </div>

        <div className="relative flex min-h-[174px] min-w-0 flex-col justify-between overflow-hidden rounded-[20px] bg-surface p-6 shadow-sm transition-shadow hover:shadow-md">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-warning-soft text-[#8A5A00]">
                {ms("production_quantity_limits", "text-[24px]")}
              </div>
              <div>
                <span className="block font-caption text-caption uppercase tracking-wider text-text-secondary">
                  Hampir Habis
                </span>
                <div className="mt-0.5 flex items-baseline gap-1">
                  <span className="text-[34px] font-bold leading-[44px] tracking-[-0.02em] text-text-primary sm:text-[40px] sm:leading-[48px]">
                    3
                  </span>
                  <span className="font-h3 text-h3 text-[#8A5A00]">Bahan</span>
                </div>
              </div>
            </div>
            <span className="flex items-center gap-1 rounded-full bg-warning-soft px-2.5 py-1 font-micro text-micro text-[#8A5A00]">
              <span className="h-1.5 w-1.5 rounded-full bg-warning" />
              Perlu Restock
            </span>
          </div>
          <div className="-mx-6 -mb-6 mt-2 flex items-center justify-between gap-2 bg-warning-soft/30 px-6 py-3 pt-4">
            <span className="max-w-[190px] truncate font-caption text-caption text-text-secondary">
              Beras (2 porsi), Minyak, Garam
            </span>
            <Link
              href="/belanja"
              className="flex shrink-0 items-center font-caption text-caption font-semibold text-rail-blue hover:underline"
            >
              + Ke Belanja
            </Link>
          </div>
        </div>

        <div className="relative flex min-h-[174px] min-w-0 flex-col justify-between overflow-hidden rounded-[20px] bg-surface p-6 shadow-sm transition-shadow hover:shadow-md">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-danger-soft text-[#A3242A]">
                {ms("hourglass_bottom", "text-[24px]")}
              </div>
              <div>
                <span className="block font-caption text-caption uppercase tracking-wider text-text-secondary">
                  Segera Basi (≤ 3 Hari)
                </span>
                <div className="mt-0.5 flex items-baseline gap-1">
                  <span className="text-[34px] font-bold leading-[44px] tracking-[-0.02em] text-danger sm:text-[40px] sm:leading-[48px]">
                    {segera.length}
                  </span>
                  <span className="font-h3 text-h3 text-[#A3242A]">Bahan</span>
                </div>
              </div>
            </div>
            <span className="flex items-center gap-1 rounded-full bg-danger-soft px-2.5 py-1 font-micro text-micro text-[#A3242A]">
              <span className="h-1.5 w-1.5 rounded-full bg-danger" />
              Gunakan Segera
            </span>
          </div>
          <div className="-mx-6 -mb-6 mt-2 flex items-center justify-between gap-2 bg-danger-soft/30 px-6 py-3 pt-4">
            <span className="max-w-[180px] truncate font-caption text-caption text-text-secondary">
              {segera.length
                ? segera.map((x) => `${x.nama} (${x.hari}h)`).join(", ")
                : "Tidak ada"}
            </span>
            <Link
              href="/menu"
              className="flex shrink-0 items-center gap-0.5 font-caption text-caption font-semibold text-[#A3242A] hover:underline"
            >
              Resep Cepat →
            </Link>
          </div>
        </div>

        <div className="relative flex min-h-[174px] min-w-0 flex-col justify-between overflow-hidden rounded-[20px] bg-surface p-6 shadow-sm transition-shadow hover:shadow-md">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-success-soft text-success-accessible">
                {ms("savings", "text-[24px]")}
              </div>
              <div>
                <span className="block font-caption text-caption uppercase tracking-wider text-text-secondary">
                  Nilai Tersimpan
                </span>
                <div className="mt-0.5">
                  <span className="whitespace-nowrap text-[20px] font-bold leading-[30px] tracking-[-0.01em] text-text-primary">
                    {rupiah(nilaiTersimpan)}
                  </span>
                </div>
              </div>
            </div>
            <span className="rounded-full bg-success-soft px-2.5 py-1 font-micro text-micro text-success-accessible">
              Hemat Terjaga
            </span>
          </div>
          <div className="-mx-6 -mb-6 mt-2 flex items-center justify-between bg-surface-soft px-6 py-3 pt-4">
            <span className="font-caption text-caption text-text-secondary">
              Perkiraan dari harga bahan di resep
            </span>
            {ms("trending_up", "text-[18px] text-success-accessible")}
          </div>
        </div>
      </section>

      {/* Kontrol & filter */}
      <section className="mb-6 flex flex-col gap-4 rounded-[20px] bg-surface p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="relative max-w-md flex-1">
            {ms(
              "search",
              "absolute left-3.5 top-1/2 -translate-y-1/2 text-[20px] text-text-disabled",
            )}
            <input
              type="text"
              value={cari}
              onChange={(e) => {
                setCari(e.target.value);
                setHal(1);
              }}
              placeholder="Cari bahan, bumbu, atau kategori..."
              className="h-11 w-full rounded-full bg-surface-soft pl-11 pr-4 font-body-default text-body-default text-text-primary shadow-inner placeholder:text-text-disabled focus:bg-surface focus:outline-none focus:ring-2 focus:ring-rail-blue/40"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 pb-1 lg:pb-0">
            {tabs.map(([key, label, n]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setTab(key);
                  setHal(1);
                }}
                aria-pressed={tab === key}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 font-caption text-caption transition-colors ${tab === key ? "bg-primary text-white shadow-sm hover:bg-primary-hover" : "bg-surface-alt text-text-primary hover:bg-pill-active-bg"}`}
              >
                {label} ({n})
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e6e8ef] pt-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="flex h-9 items-center gap-1.5 rounded-full bg-surface-soft px-3.5 font-caption text-caption text-text-primary transition-colors hover:bg-[#eceef5]"
            >
              <span className="text-text-secondary">Status:</span>
              <span className="font-semibold">Semua Status</span>
              {ms("expand_more", "text-[16px] text-text-secondary")}
            </button>
            <button
              type="button"
              className="flex h-9 items-center gap-1.5 rounded-full bg-surface-soft px-3.5 font-caption text-caption text-text-primary transition-colors hover:bg-[#eceef5]"
            >
              <span className="text-text-secondary">Urutkan:</span>
              <span className="font-semibold">Masa Simpan Terdekat</span>
              {ms("swap_vert", "text-[16px] text-text-secondary")}
            </button>
            <div className="hidden h-4 w-px bg-[#e6e8ef] sm:block" />
            <label className="flex cursor-pointer select-none items-center gap-2.5">
              <input
                type="checkbox"
                checked={tampilIde}
                onChange={(e) => setTampilIde(e.target.checked)}
                className="h-4 w-4 cursor-pointer rounded accent-rail-blue"
              />
              <span className="font-caption text-caption text-text-primary">
                Tampilkan rekomendasi resep untuk bahan sisa
              </span>
            </label>
          </div>
          <div className="flex items-center gap-2 font-caption text-caption text-text-secondary">
            <span>
              Menampilkan{" "}
              <strong className="text-text-primary">
                {tampil.length} dari {baris.length}
              </strong>{" "}
              bahan
            </span>
          </div>
        </div>
      </section>

      {/* Tabel */}
      <section className="mb-6 overflow-hidden rounded-[20px] bg-surface shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] border-collapse text-left">
            <thead>
              <tr className="bg-surface-soft font-caption text-caption uppercase tracking-wider text-text-secondary">
                <th className="px-6 py-4 font-semibold">
                  Nama Bahan &amp; Kategori
                </th>
                <th className="px-4 py-4 font-semibold">Lokasi Penyimpanan</th>
                <th className="px-4 py-4 font-semibold">Jumlah Stok</th>
                <th className="px-4 py-4 font-semibold">
                  Estimasi Masa Simpan
                </th>
                <th className="px-4 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f3fa] font-body-default text-body-default">
              {tampil.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-text-secondary"
                  >
                    {stok.length === 0
                      ? "Belum ada bahan. Tambahkan dulu ya."
                      : "Tidak ada bahan yang cocok dengan filter."}
                  </td>
                </tr>
              )}
              {tampil.map((b) => {
                const n = jumlah[b.nama] || 1;
                return (
                  <tr
                    key={b.nama}
                    className="group transition-colors hover:bg-surface-soft/60"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${b.k.ikonBg}`}
                        >
                          {ms(b.k.ikon, `text-[26px] ${b.k.ikonWarna}`)}
                        </div>
                        <div className="min-w-0">
                          <span className="block max-w-[220px] truncate font-label-prominent text-label-prominent text-text-primary">
                            {b.nama}
                          </span>
                          <span className="mt-0.5 inline-block rounded-full bg-[#eceef5] px-2 py-0.5 font-micro text-micro text-text-secondary">
                            {b.k.label}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-surface-alt px-3 py-1 font-caption text-caption text-text-primary">
                        {ms(b.k.lokIkon, `text-[16px] ${b.k.lokWarna}`)}
                        {b.k.lokasi}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Kurangi ${b.nama}`}
                          onClick={() => ubahJumlah(b.nama, -1)}
                          className={tombolKecil}
                        >
                          {ms("remove", "text-[14px]")}
                        </button>
                        <span className="min-w-[70px] text-center font-label-prominent text-label-prominent text-text-primary">
                          {n > 1 ? `${n}× ` : ""}
                          {b.qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Tambah ${b.nama}`}
                          onClick={() => ubahJumlah(b.nama, 1)}
                          className={tombolKecil}
                        >
                          {ms("add", "text-[14px]")}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex min-w-[140px] flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-caption text-caption text-text-primary">
                            ± {b.hari} hari
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 font-micro text-micro ${b.st.badge}`}
                          >
                            {b.hari <= 3
                              ? `${b.hari} Hari Lagi`
                              : b.hari <= 7
                                ? `${b.hari} Hari Lagi`
                                : "Aman"}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e6e8ef]">
                          <div
                            className={`h-full rounded-full ${b.st.bar}`}
                            style={{
                              width: `${Math.min(100, Math.max(8, 100 - b.hari * 3))}%`,
                            }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 font-micro text-micro ${b.st.pill}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${b.st.titik}`}
                        />
                        {b.st.teks}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => masak(b)}
                          className="flex items-center gap-1 rounded-lg bg-rail-blue px-3 py-1.5 font-caption text-caption text-white shadow-sm transition-colors hover:bg-primary-hover"
                        >
                          {ms("soup_kitchen", "text-[15px]")}
                          <span>Masak</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => bukaEdit(b)}
                          aria-label={`Edit ${b.nama}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-alt hover:text-text-primary"
                        >
                          {ms("edit", "text-[18px]")}
                        </button>
                        <button
                          type="button"
                          onClick={() => bukaHapus(b)}
                          aria-label={`Hapus ${b.nama}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-danger-soft hover:text-danger"
                        >
                          {ms("delete", "text-[18px]")}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 bg-surface-soft px-6 py-4 font-caption text-caption text-text-secondary sm:flex-row">
          <div className="flex flex-wrap items-center gap-2">
            <span>Baris per halaman:</span>
            <select
              value={perHal}
              onChange={(e) => {
                setPerHal(Number(e.target.value));
                setHal(1);
              }}
              className="rounded-lg bg-surface px-2 py-1 font-medium text-text-primary focus:outline-none"
            >
              <option value={8}>8</option>
              <option value={16}>16</option>
              <option value={24}>24</option>
            </select>
            <span>
              Menampilkan {tersaring.length ? mulai + 1 : 0}-
              {mulai + tampil.length} dari {tersaring.length} item
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={halAktif <= 1}
              onClick={() => setHal(halAktif - 1)}
              aria-label="Halaman sebelumnya"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface text-text-secondary hover:text-text-primary disabled:opacity-40"
            >
              {ms("chevron_left", "text-[18px]")}
            </button>
            {Array.from({ length: totalHal }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setHal(n)}
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${n === halAktif ? "bg-rail-blue font-semibold text-white" : "bg-surface text-text-primary hover:bg-surface-alt"}`}
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              disabled={halAktif >= totalHal}
              onClick={() => setHal(halAktif + 1)}
              aria-label="Halaman berikutnya"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface text-text-secondary hover:text-text-primary disabled:opacity-40"
            >
              {ms("chevron_right", "text-[18px]")}
            </button>
          </div>
        </div>
      </section>

      {/* Ide masakan dari bahan (logika Cek Bahan Sisa) */}
      {tampilIde && (
        <section
          ref={ideRef}
          className="mb-6 flex scroll-mt-24 flex-col gap-4 rounded-[20px] bg-surface p-6 shadow-sm"
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                {ms("auto_awesome", "text-[22px]")}
              </div>
              <div>
                <h2 className="font-h3 text-h3 text-text-primary">
                  Ide Masakan dari Bahanmu
                </h2>
                <p className="font-caption text-caption text-text-secondary">
                  {fokus
                    ? `Resep yang memakai "${fokus}"`
                    : `Dari ${stok.length} bahan di stok kamu`}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {fokus && (
                <button
                  type="button"
                  onClick={() => setFokus("")}
                  className="flex h-10 items-center gap-1.5 rounded-full bg-surface-alt px-4 font-label-prominent text-label-prominent text-text-primary transition-colors hover:bg-[#eceef5]"
                >
                  {ms("close", "text-[16px]")} Semua Ide
                </button>
              )}
              <button
                type="button"
                onClick={cariIde}
                disabled={loading}
                className="flex h-10 items-center gap-2 rounded-xl bg-rail-blue px-5 font-label-prominent text-label-prominent text-white shadow-sm transition-all hover:bg-primary-hover disabled:opacity-70"
              >
                {ms("auto_awesome", "text-[18px]")}
                {loading
                  ? "Mencari ide..."
                  : `Cari Ide Masakan (${stok.length} Bahan)`}
              </button>
            </div>
          </div>

          {aiInfo && (
            <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-primary-soft/60 p-3 font-caption text-caption text-text-primary">
              <span
                className={`rounded-full px-2 py-0.5 font-micro text-micro ${aiInfo.sumber === "ai" ? "bg-primary text-white" : "bg-[#e6e8ef] text-text-secondary"}`}
              >
                {aiInfo.sumber === "ai" ? "Saran AI" : "Mode aturan"}
              </span>
              {aiInfo.alasan}
            </div>
          )}

          {listIde.length === 0 ? (
            <p className="py-4 text-center font-body-default text-body-default text-text-secondary">
              Belum ada resep yang cocok. Tambahkan bahan seperti telur, nasi,
              atau tempe.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {listIde.map(({ recipe: r, persen, kurang, biaya }) => (
                <div
                  key={r.id}
                  className="flex min-w-0 flex-col gap-3 rounded-2xl bg-surface-alt p-4"
                >
                  <div className="flex gap-3">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-surface text-3xl">
                      {r.emoji}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 font-micro text-micro ${persen === 100 ? "bg-success-soft text-success-accessible" : "bg-warning-soft text-[#8A5A00]"}`}
                      >
                        {persen === 100
                          ? "100% Cocok"
                          : `${persen}% Cocok • Perlu ${kurang.length} bahan`}
                      </span>
                      <div className="mt-1 font-label-prominent text-label-prominent leading-snug text-text-primary">
                        {r.nama}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1 font-caption text-caption text-text-secondary">
                        {ms("schedule", "text-[14px]")} {r.waktu} mnt •{" "}
                        {r.alat[0] || "Tanpa alat"}
                      </div>
                    </div>
                  </div>
                  <div className="rounded-xl bg-surface p-3 font-caption text-caption">
                    {kurang.length === 0 ? (
                      <div className="flex flex-wrap justify-between gap-1 font-bold">
                        <span className="text-text-primary">
                          Biaya tambahan:
                        </span>
                        <span className="text-success-accessible">
                          Rp 0 (Bahan Lengkap)
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-wrap justify-between gap-1 font-bold">
                        <span className="text-text-primary">
                          Kurang: {kurang.map((k) => k.nama).join(", ")}
                        </span>
                        <span className="text-[#8A5A00]">~{rupiah(biaya)}</span>
                      </div>
                    )}
                  </div>
                  <Link
                    href={`/menu/${r.id}`}
                    className="mt-auto flex h-10 w-full items-center justify-center rounded-xl bg-primary font-label-prominent text-label-prominent text-white shadow-sm transition-colors hover:bg-primary-hover"
                  >
                    Lihat Resep
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Callout */}
      <section className="relative flex flex-col items-center justify-between gap-6 overflow-hidden rounded-[20px] bg-surface p-6 shadow-sm lg:flex-row">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary shadow-inner">
            {ms("psychology_alt", "ms-fill text-[32px]")}
          </div>
          <div className="flex min-w-0 flex-col">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-h4 text-h4 text-text-primary">
                NutriKos Smart Auto-Deduct Info
              </span>
              <span className="rounded-full bg-success-soft px-2 py-0.5 font-micro text-micro text-success-accessible">
                Aktif Otomatis
              </span>
            </div>
            <p className="mt-1 max-w-2xl font-body-default text-body-default text-text-secondary">
              Stok bahan otomatis terpotong saat Anda menyelesaikan jadwal makan
              di Meal Planner Harian. Bahan yang menipis dapat otomatis diekspor
              ke Daftar Belanja Pasar agar belanjaan mingguan tetap efisien dan
              bebas mubazir.
            </p>
          </div>
        </div>
        <div className="flex w-full shrink-0 items-center justify-end gap-3 lg:w-auto">
          <Link
            href="/belanja"
            className="flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-primary px-6 font-label-prominent text-label-prominent text-white shadow-sm transition-colors hover:bg-primary-hover"
          >
            <span>Tambah Bahan Kurang ke Daftar Belanja</span>
            {ms("arrow_forward", "text-[18px]")}
          </Link>
        </div>
      </section>

      {/* Modal tambah / edit */}
      {(modal === "tambah" || modal === "edit") && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-text-primary/40 backdrop-blur-[2px]"
            onClick={() => setModal(null)}
          />
          <form
            onSubmit={modal === "edit" ? simpanEdit : simpanTambah}
            className="relative flex w-full max-w-md flex-col gap-5 rounded-[24px] bg-surface p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  {ms(modal === "edit" ? "edit" : "add", "text-[18px]")}
                </div>
                <h3 className="font-h3 text-h3 text-text-primary">
                  {modal === "edit" ? "Edit Bahan" : "Tambah Bahan Baru"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModal(null)}
                aria-label="Tutup"
                className="flex h-8 w-8 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-surface-alt hover:text-text-primary"
              >
                {ms("close", "text-[20px]")}
              </button>
            </div>

            {formError && (
              <div className="flex items-center gap-2 rounded-xl bg-danger-soft p-3 font-caption text-caption font-semibold text-[#A3242A]">
                {ms("error", "text-[16px]")}
                <span>{formError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="s-nama"
                className="mb-1 block font-caption text-caption font-semibold text-text-primary"
              >
                Nama Bahan
              </label>
              <input
                id="s-nama"
                value={formNama}
                onChange={(e) => setFormNama(e.target.value)}
                placeholder="Ketik nama bahan (misal: Bawang, Tahu)"
                className={inputKelas}
                autoFocus
              />
            </div>

            {modal === "tambah" && (
              <div>
                <div className="mb-2 font-caption text-caption font-semibold text-text-primary">
                  Cepat tambah bahan kos populer:
                </div>
                <div className="flex flex-wrap gap-2">
                  {POPULER.filter(
                    (p) =>
                      !stok.some((s) => s.toLowerCase() === p.toLowerCase()),
                  ).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setFormNama(p)}
                      className="rounded-full bg-surface-alt px-3 py-1.5 font-caption text-caption text-text-primary transition-colors hover:bg-pill-active-bg"
                    >
                      + {p}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="h-10 rounded-xl px-4 font-label-prominent text-label-prominent text-text-secondary transition-colors hover:bg-surface-alt"
              >
                Batal
              </button>
              <button
                type="submit"
                className="h-10 rounded-xl bg-rail-blue px-5 font-label-prominent text-label-prominent text-white shadow-sm transition-all hover:bg-primary-hover"
              >
                {modal === "edit" ? "Simpan Perubahan" : "Tambahkan ke Stok"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal hapus */}
      {modal === "hapus" && aktif && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-text-primary/40 backdrop-blur-[2px]"
            onClick={() => setModal(null)}
          />
          <div className="relative w-full max-w-sm rounded-[24px] bg-surface p-6 shadow-2xl">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-danger-soft text-danger">
              {ms("delete", "text-[24px]")}
            </div>
            <h3 className="text-center font-h3 text-h3 text-text-primary">
              Hapus Bahan dari Stok?
            </h3>
            <p className="mt-2 text-center font-body-default text-body-default text-text-secondary">
              Apakah kamu yakin ingin menghapus{" "}
              <b className="text-text-primary">{aktif.nama}</b> dari stok bahan
              kos?
            </p>
            <div className="mt-6 flex gap-2.5">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="h-10 flex-1 rounded-xl bg-surface-alt font-label-prominent text-label-prominent text-text-primary transition-colors hover:bg-[#eceef5]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={konfirmasiHapus}
                className="h-10 flex-1 rounded-xl bg-danger font-label-prominent text-label-prominent text-white transition-opacity hover:opacity-90"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
