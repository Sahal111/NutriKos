"use client";
import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { rupiah } from "@/lib/data";

const ms = (nama, kelas = "") => (
  <span className={`material-symbols-outlined ${kelas}`}>{nama}</span>
);

const BLN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

// Urutan kategori & tampilan tiap kategori (isi data tetap dari getShoppingItems).
const KATEGORI = [
  {
    key: "sayur",
    judul: "Sayuran Segar & Buah",
    tab: "Sayuran & Buah",
    tag: "Pasar Tradisional",
    tagKelas: "bg-surface-alt text-text-secondary",
    ikon: "eco",
    ikonKelas: "bg-success-soft text-success",
    titik: "bg-success",
    ket: "Beli di tukang sayur pagi jam 06.00-07.30 untuk kesegaran terbaik",
    lokasi: ["storefront", "Tukang Sayur / Pasar"],
  },
  {
    key: "protein",
    judul: "Sumber Protein & Lauk Hemat",
    tab: "Protein & Lauk",
    tag: "Tinggi Protein",
    tagKelas: "bg-primary-soft text-primary",
    ikon: "egg_alt",
    ikonKelas: "bg-warning-soft text-[#8A5A00]",
    titik: "bg-warning",
    ket: "Optimasi protein tinggi dengan budget bersahabat untuk anak kost",
    lokasi: ["location_on", "Pasar / Warung"],
  },
  {
    key: "bumbu",
    judul: "Bumbu Dapur & Pelengkap",
    tab: "Bumbu Dapur",
    tag: "Warung",
    tagKelas: "bg-surface-alt text-text-secondary",
    ikon: "grocery",
    ikonKelas: "bg-primary-soft text-primary",
    titik: "bg-rail-blue",
    ket: "Bumbu kering dan pelengkap tahan lama, cukup beli sekali untuk beberapa hari",
    lokasi: ["storefront", "Warung Terdekat"],
  },
  {
    key: "karbo",
    judul: "Bahan Pokok & Karbohidrat",
    tab: "Bahan Pokok",
    tag: "Stok Pokok",
    tagKelas: "bg-surface-alt text-text-secondary",
    ikon: "rice_bowl",
    ikonKelas: "bg-pill-active-bg text-primary-container",
    titik: "bg-primary",
    ket: "Sumber energi utama, sebaiknya beli dalam jumlah besar agar lebih hemat",
    lokasi: ["location_on", "Warung / Minimarket"],
  },
];

const inputKelas =
  "h-11 w-full rounded-xl bg-surface-alt px-3.5 font-body-default text-body-default text-text-primary shadow-inner placeholder:text-text-disabled focus:bg-surface focus:outline-none focus:ring-2 focus:ring-rail-blue/30";

export default function BelanjaPage() {
  const {
    profile,
    plan,
    getShoppingItems,
    addShoppingItem,
    updateShoppingItem,
    deleteShoppingItem,
    toggleChecked,
    markAllShoppingBought,
    checked,
    ready,
  } = useApp();

  const [modalEditOpen, setModalEditOpen] = useState(false);
  const [modalTambahOpen, setModalTambahOpen] = useState(false);
  const [modalHapusOpen, setModalHapusOpen] = useState(false);
  const [itemAktif, setItemAktif] = useState(null);
  const [toast, setToast] = useState("");

  const [formNama, setFormNama] = useState("");
  const [formQty, setFormQty] = useState("");
  const [formHarga, setFormHarga] = useState("");
  const [formKat, setFormKat] = useState("sayur");
  const [formError, setFormError] = useState("");

  // Tampilan: pencarian, tab kategori, tampilkan/ciutkan yang sudah dibeli
  const [cari, setCari] = useState("");
  const [tab, setTab] = useState("all");
  const [tampilDibeli, setTampilDibeli] = useState(true);
  const [dibeliTerbuka, setDibeliTerbuka] = useState(true);

  if (!ready) return null;

  const showToast = (pesan) => {
    setToast(pesan);
    setTimeout(() => setToast(""), 3000);
  };

  // ===== Data (logika lama) =====
  const items = getShoppingItems ? getShoppingItems() : [];
  const perluBeli = items.filter((x) => !x.sudahAda);
  const sudahAda = items.filter((x) => x.sudahAda);
  const estimasiTotal = perluBeli.reduce(
    (s, x) => s + (Number(x.harga) || 0),
    0,
  );
  const terbeliTotal = perluBeli
    .filter((x) => checked[x.nama])
    .reduce((s, x) => s + (Number(x.harga) || 0), 0);
  const sisaBujet = profile.budget - estimasiTotal;
  const hematStok = sudahAda.reduce((s, x) => s + (Number(x.harga) || 0), 0);

  const q = cari.trim().toLowerCase();
  const cocokCari = (x) =>
    !q ||
    x.nama.toLowerCase().includes(q) ||
    (x.untuk || "").toLowerCase().includes(q);

  const belum = perluBeli.filter((x) => !checked[x.nama]);
  const selesai = [...sudahAda, ...perluBeli.filter((x) => checked[x.nama])];
  const belumTampil = belum.filter(cocokCari);
  const selesaiTampil = selesai.filter(cocokCari);

  const hitungKat = (k) => belum.filter((x) => x.kat === k).length;
  const sub = (list) => list.reduce((s, x) => s + (Number(x.harga) || 0), 0);

  const tanggalNow = new Date();
  const idxHari = (tanggalNow.getDay() + 6) % 7;
  const senin = new Date(
    tanggalNow.getFullYear(),
    tanggalNow.getMonth(),
    tanggalNow.getDate() - idxHari,
  );
  const minggu = new Date(
    senin.getFullYear(),
    senin.getMonth(),
    senin.getDate() + 6,
  );
  const edisi =
    senin.getMonth() === minggu.getMonth()
      ? `${senin.getDate()} - ${minggu.getDate()} ${BLN[minggu.getMonth()]} ${minggu.getFullYear()}`
      : `${senin.getDate()} ${BLN[senin.getMonth()]} - ${minggu.getDate()} ${BLN[minggu.getMonth()]} ${minggu.getFullYear()}`;

  // ===== Aksi (logika lama) =====
  const bukaModalEdit = (item) => {
    setItemAktif(item);
    setFormNama(item.nama);
    setFormQty(item.qty || "");
    setFormHarga(String(item.harga || 0));
    setFormKat(item.kat || "sayur");
    setFormError("");
    setModalEditOpen(true);
  };

  const validasi = () => {
    if (!formNama.trim()) {
      setFormError("Nama bahan tidak boleh kosong.");
      return null;
    }
    const hargaNum = Number(formHarga);
    if (isNaN(hargaNum) || hargaNum < 0) {
      setFormError("Harga harus berupa angka positif.");
      return null;
    }
    return hargaNum;
  };

  const simpanEdit = (e) => {
    e?.preventDefault();
    const hargaNum = validasi();
    if (hargaNum === null) return;
    updateShoppingItem(itemAktif, {
      nama: formNama.trim(),
      qty: formQty.trim() || "1 porsi",
      harga: Math.round(hargaNum),
      kat: formKat,
    });
    setModalEditOpen(false);
    setItemAktif(null);
    showToast(`✓ Perubahan "${formNama.trim()}" berhasil disimpan!`);
  };

  const bukaModalTambah = () => {
    setFormNama("");
    setFormQty("");
    setFormHarga("");
    setFormKat("sayur");
    setFormError("");
    setModalTambahOpen(true);
  };

  const simpanTambah = (e) => {
    e?.preventDefault();
    const hargaNum = validasi();
    if (hargaNum === null) return;
    addShoppingItem({
      nama: formNama.trim(),
      qty: formQty.trim() || "1 porsi",
      harga: Math.round(hargaNum),
      kat: formKat,
      untuk: "Tambahan Manual",
    });
    setModalTambahOpen(false);
    showToast(`✓ "${formNama.trim()}" berhasil ditambahkan ke daftar belanja!`);
  };

  const bukaModalHapus = (item) => {
    setItemAktif(item);
    setModalHapusOpen(true);
  };

  const konfirmasiHapus = () => {
    if (!itemAktif) return;
    deleteShoppingItem(itemAktif);
    setModalHapusOpen(false);
    showToast(`Bahan "${itemAktif.nama}" telah dihapus.`);
    setItemAktif(null);
  };

  const tandaiSemua = () => {
    if (belum.length === 0) return;
    markAllShoppingBought(perluBeli);
    showToast("✓ Semua bahan ditandai sudah dibeli!");
  };

  const bersihkanTerbeli = () => {
    const terbeli = perluBeli.filter((x) => checked[x.nama]);
    if (terbeli.length === 0) {
      showToast("Belum ada bahan yang ditandai sudah dibeli.");
      return;
    }
    if (
      !confirm(
        `Hapus ${terbeli.length} bahan yang sudah dibeli dari daftar belanja?`,
      )
    )
      return;
    terbeli.forEach((x) => deleteShoppingItem(x));
    showToast(`✓ ${terbeli.length} bahan yang sudah dibeli dibersihkan.`);
  };

  const bagikan = async () => {
    const teks =
      "🛒 *Daftar Belanja NutriKos*\n" +
      perluBeli
        .map(
          (x) =>
            `${checked[x.nama] ? "✅" : "◻️"} ${x.nama} (${x.qty}) - ${rupiah(x.harga)}`,
        )
        .join("\n") +
      `\n\n💰 *Total Estimasi:* ${rupiah(estimasiTotal)} (Bujet: ${rupiah(profile.budget)})`;
    try {
      if (navigator.share) {
        await navigator.share({ text: teks });
      } else {
        await navigator.clipboard.writeText(teks);
        showToast("✓ Daftar belanja disalin ke clipboard!");
      }
    } catch (e) {}
  };

  // ===== Potongan UI =====
  const KartuItem = (item, meta) => {
    const [ikonLok, namaLok] = meta.lokasi;
    const menu = (item.untuk || "").split(", ").filter(Boolean);
    return (
      <div
        key={item.id || item.nama}
        className="group flex flex-col justify-between gap-3 rounded-2xl bg-surface-alt p-3.5 transition-all hover:bg-[#f1f3fa] md:flex-row md:items-center"
      >
        <div className="flex min-w-0 items-start gap-3.5 md:items-center">
          <input
            type="checkbox"
            checked={false}
            onChange={() => toggleChecked(item.nama)}
            aria-label={`Tandai ${item.nama} sudah dibeli`}
            className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded accent-rail-blue md:mt-0"
          />
          <div className="flex min-w-0 flex-col">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-label-prominent text-label-prominent text-text-primary">
                {item.nama}
              </span>
              <span className="rounded-md bg-surface px-2 py-0.5 font-micro text-micro font-medium text-text-secondary">
                {item.qty}
              </span>
              {item.isCustom && (
                <span className="rounded-md bg-warning-soft px-2 py-0.5 font-micro text-micro font-semibold text-[#8A5A00]">
                  Manual
                </span>
              )}
              <span className="font-micro text-micro text-text-disabled">
                •
              </span>
              <span className="flex items-center gap-1 font-micro text-micro font-semibold text-primary">
                {ms(ikonLok, "text-[13px]")} {namaLok}
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 font-caption text-caption text-text-secondary">
              <span>Menu terkait:</span>
              {menu.map((m) => (
                <span
                  key={m}
                  className="rounded bg-white px-2 font-caption text-caption text-text-primary"
                >
                  {m}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center justify-between gap-4 pl-8 md:justify-end md:pl-0">
          <div className="text-right">
            <span className="font-label-prominent text-label-prominent text-text-primary">
              {rupiah(item.harga)}
            </span>
            <span className="block font-micro text-micro text-text-secondary">
              Perlu dibeli
            </span>
          </div>
          <div className="flex items-center gap-1 opacity-80 transition-opacity group-hover:opacity-100">
            <button
              type="button"
              onClick={() => bukaModalEdit(item)}
              title="Ubah Jumlah"
              aria-label={`Edit ${item.nama}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface hover:text-text-primary"
            >
              {ms("edit_note", "text-[18px]")}
            </button>
            <button
              type="button"
              onClick={() => bukaModalHapus(item)}
              title="Hapus Item"
              aria-label={`Hapus ${item.nama}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-text-secondary transition-colors hover:text-danger"
            >
              {ms("delete", "text-[18px]")}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const FormModal = (mode) => {
    const edit = mode === "edit";
    const tutup = () =>
      edit ? setModalEditOpen(false) : setModalTambahOpen(false);
    return (
      <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
        <div
          className="fixed inset-0 bg-text-primary/40 backdrop-blur-[2px]"
          onClick={tutup}
        />
        <form
          onSubmit={edit ? simpanEdit : simpanTambah}
          className="relative flex w-full max-w-md flex-col gap-5 rounded-[24px] bg-surface p-6 shadow-2xl"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-soft text-primary">
                {ms(edit ? "edit_note" : "add_shopping_cart", "text-[18px]")}
              </div>
              <h3 className="font-h3 text-h3 text-text-primary">
                {edit ? "Edit Item Belanja" : "Tambah Belanjaan Manual"}
              </h3>
            </div>
            <button
              type="button"
              onClick={tutup}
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

          <div className="flex flex-col gap-3.5">
            <div>
              <label
                htmlFor="f-nama"
                className="mb-1 block font-caption text-caption font-semibold text-text-primary"
              >
                Nama Bahan / Barang
              </label>
              <input
                id="f-nama"
                value={formNama}
                onChange={(e) => setFormNama(e.target.value)}
                placeholder="Contoh: Daun Bawang, Santan Cair..."
                className={inputKelas}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="f-kat"
                  className="mb-1 block font-caption text-caption font-semibold text-text-primary"
                >
                  Kategori
                </label>
                <select
                  id="f-kat"
                  value={formKat}
                  onChange={(e) => setFormKat(e.target.value)}
                  className="h-11 w-full rounded-xl bg-surface-alt px-3 font-body-default text-body-default text-text-primary focus:outline-none focus:ring-2 focus:ring-rail-blue/30"
                >
                  <option value="sayur">Sayuran Segar</option>
                  <option value="protein">Sumber Protein</option>
                  <option value="bumbu">Bumbu Dapur</option>
                  <option value="karbo">Bahan Pokok</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="f-qty"
                  className="mb-1 block font-caption text-caption font-semibold text-text-primary"
                >
                  Jumlah &amp; Satuan
                </label>
                <input
                  id="f-qty"
                  value={formQty}
                  onChange={(e) => setFormQty(e.target.value)}
                  placeholder="1 ikat / 250 gr"
                  className={inputKelas}
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="f-harga"
                className="mb-1 block font-caption text-caption font-semibold text-text-primary"
              >
                Est. Harga (Rp)
              </label>
              <input
                id="f-harga"
                type="number"
                min="0"
                step="500"
                value={formHarga}
                onChange={(e) => setFormHarga(e.target.value)}
                placeholder="4000"
                className={inputKelas}
                required
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={tutup}
              className="h-10 rounded-xl px-4 font-label-prominent text-label-prominent text-text-secondary transition-colors hover:bg-surface-alt"
            >
              Batal
            </button>
            <button
              type="submit"
              className="h-10 rounded-xl bg-rail-blue px-5 font-label-prominent text-label-prominent text-white shadow-sm transition-all hover:bg-primary-hover"
            >
              {edit ? "Simpan Perubahan" : "Tambahkan ke Belanja"}
            </button>
          </div>
        </form>
      </div>
    );
  };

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

      {/* Breadcrumb & header */}
      <div className="mb-6 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2 font-caption text-caption text-text-secondary">
          <span>Rencana Makan Kost</span>
          {ms("chevron_right", "text-[14px]")}
          <span>Belanja Mingguan</span>
          {ms("chevron_right", "text-[14px]")}
          <span className="font-semibold text-text-primary">Edisi {edisi}</span>
        </div>
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex max-w-3xl flex-col gap-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-h1 text-h1 tracking-tight text-text-primary">
                Daftar Belanja Pasar &amp; Warung
              </h1>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 font-micro text-micro uppercase tracking-wide text-success">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" />
                Terhubung ke Meal Planner
              </div>
            </div>
            <p className="font-body-default text-body-default text-text-secondary">
              Daftar kebutuhan belanja otomatis hasil sinkronisasi {plan.length}{" "}
              jadwal menu makan, dioptimalkan dengan stok bahan yang sudah ada
              di kosan.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3 self-start lg:self-center">
            <button
              type="button"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-surface px-5 font-label-prominent text-label-prominent text-text-primary shadow-sm transition-all hover:bg-surface-soft"
            >
              {ms("tune", "text-[18px] text-text-secondary")}
              Atur Kategori &amp; Lokasi
            </button>
            <button
              type="button"
              onClick={bukaModalTambah}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-rail-blue px-5 font-label-prominent text-label-prominent text-white shadow-sm transition-all hover:bg-primary-hover hover:shadow-md"
            >
              {ms("add", "text-[20px]")}
              Tambah Item Manual
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-7 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* KIRI */}
        <div className="flex min-w-0 flex-col gap-6">
          {/* Filter & batch */}
          <div className="flex flex-col gap-3.5 rounded-[20px] bg-surface p-4 shadow-sm">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
              <div className="relative min-w-0 flex-1 md:min-w-[240px]">
                {ms(
                  "search",
                  "absolute left-3.5 top-1/2 -translate-y-1/2 text-[18px] text-text-disabled",
                )}
                <input
                  type="text"
                  value={cari}
                  onChange={(e) => setCari(e.target.value)}
                  placeholder="Cari bahan belanjaan atau nama menu..."
                  className="h-10 w-full rounded-xl bg-[#f1f3fa] pl-10 pr-4 font-body-default text-body-default text-text-primary shadow-inner transition-all placeholder:text-text-disabled focus:bg-surface focus:outline-none focus:ring-2 focus:ring-rail-blue/30"
                />
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={tandaiSemua}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-caption text-caption text-primary transition-colors hover:bg-primary-soft"
                >
                  {ms("done_all", "text-[16px]")}
                  Tandai Semua Selesai
                </button>
                <div className="hidden h-4 w-px bg-[#e0e2e9] sm:block" />
                <button
                  type="button"
                  onClick={bersihkanTerbeli}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-caption text-caption text-[#A3242A] transition-colors hover:bg-danger-soft"
                >
                  {ms("remove_done", "text-[16px]")}
                  Bersihkan yang Terbeli
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  ["all", `Semua (${belum.length} Item)`],
                  ...KATEGORI.map((k) => [
                    k.key,
                    `${k.tab} (${hitungKat(k.key)})`,
                  ]),
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTab(key)}
                    aria-pressed={tab === key}
                    className={`rounded-full px-3.5 py-1.5 font-caption text-caption font-semibold transition-colors ${tab === key ? "bg-primary text-white shadow-sm" : "bg-surface-alt text-text-secondary hover:bg-[#eceef5] hover:text-text-primary"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <label className="inline-flex cursor-pointer select-none items-center gap-2.5 text-text-secondary transition-colors hover:text-text-primary">
                <input
                  type="checkbox"
                  checked={tampilDibeli}
                  onChange={(e) => setTampilDibeli(e.target.checked)}
                  className="h-4 w-4 cursor-pointer rounded accent-rail-blue"
                />
                <span className="font-caption text-caption">
                  Tampilkan yang Sudah Dibeli ({selesai.length})
                </span>
              </label>
            </div>
          </div>

          {items.length === 0 ? (
            <div className="rounded-[20px] bg-surface p-12 text-center shadow-sm">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                {ms("shopping_cart", "text-[28px]")}
              </div>
              <h3 className="font-h4 text-h4 text-text-primary">
                Daftar Belanja Masih Kosong
              </h3>
              <p className="mx-auto mt-1 max-w-md font-body-default text-body-default text-text-secondary">
                Pilih rekomendasi menu di halaman menu untuk memasukkan bahan
                secara otomatis, atau tambahkan barang manual.
              </p>
              <button
                type="button"
                onClick={bukaModalTambah}
                className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-rail-blue px-5 font-label-prominent text-label-prominent text-white shadow-sm hover:bg-primary-hover"
              >
                {ms("add", "text-[20px]")} Tambah Item Manual
              </button>
            </div>
          ) : (
            <>
              {KATEGORI.filter((k) => tab === "all" || tab === k.key).map(
                (k) => {
                  const list = belumTampil.filter((x) => x.kat === k.key);
                  if (list.length === 0) return null;
                  return (
                    <section
                      key={k.key}
                      className="flex flex-col gap-4 rounded-[20px] bg-surface p-6 shadow-sm"
                    >
                      <div className="flex flex-col justify-between gap-2 pb-3 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${k.ikonKelas}`}
                          >
                            {ms(k.ikon, "text-[22px]")}
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h2 className="font-h3 text-h3 text-text-primary">
                                {k.judul}
                              </h2>
                              <span
                                className={`rounded-full px-2 py-0.5 font-micro text-micro ${k.tagKelas}`}
                              >
                                {k.tag}
                              </span>
                            </div>
                            <p className="mt-0.5 font-caption text-caption text-text-secondary">
                              {k.ket}
                            </p>
                          </div>
                        </div>
                        <div className="shrink-0 self-start sm:self-auto">
                          <span className="rounded-full bg-[#f1f3fa] px-3 py-1 font-micro text-micro font-semibold text-text-secondary">
                            <strong className="font-bold text-text-primary">
                              {list.length} Belum Dibeli
                            </strong>{" "}
                            • Est. {rupiah(sub(list))}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2.5">
                        {list.map((item) => KartuItem(item, k))}
                      </div>
                    </section>
                  );
                },
              )}

              {belumTampil.length === 0 && (
                <div className="rounded-[20px] bg-surface p-8 text-center shadow-sm">
                  <p className="font-body-default text-body-default text-text-secondary">
                    {belum.length === 0
                      ? "Semua bahan sudah dibeli atau tersedia di stok kos. 🎉"
                      : "Tidak ada bahan yang cocok dengan pencarianmu."}
                  </p>
                </div>
              )}

              {/* Sudah dibeli & stok kos */}
              {tampilDibeli && selesai.length > 0 && (
                <section className="flex flex-col gap-4 rounded-[20px] bg-surface/80 p-6 shadow-sm">
                  <button
                    type="button"
                    onClick={() => setDibeliTerbuka((v) => !v)}
                    aria-expanded={dibeliTerbuka}
                    className="group flex w-full items-center justify-between gap-3 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-success-soft text-success">
                        {ms("check_circle", "text-[20px]")}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-h4 text-h4 text-text-primary">
                            Sudah Dibeli &amp; Ada di Stok Kulkas Kost
                          </span>
                          <span className="rounded-full bg-success-soft px-2 py-0.5 font-micro text-micro font-semibold text-success">
                            Selesai ({selesai.length} Item)
                          </span>
                        </div>
                        <p className="mt-0.5 font-caption text-caption text-text-secondary">
                          {hematStok > 0
                            ? `Hemat ${rupiah(hematStok)} karena memanfaatkan stok bahan yang tersedia`
                            : "Bahan yang sudah ditandai dibeli akan muncul di sini"}
                        </p>
                      </div>
                    </div>
                    {ms(
                      "expand_less",
                      `shrink-0 text-text-secondary transition-transform duration-200 group-hover:text-text-primary ${dibeliTerbuka ? "" : "rotate-180"}`,
                    )}
                  </button>

                  {dibeliTerbuka && (
                    <div className="flex flex-col gap-2 pt-1">
                      {selesaiTampil.length === 0 && (
                        <p className="py-2 font-caption text-caption text-text-secondary">
                          Tidak ada yang cocok dengan pencarianmu.
                        </p>
                      )}
                      {selesaiTampil.map((item) => (
                        <div
                          key={item.id || item.nama}
                          className="flex items-center justify-between gap-3 rounded-xl bg-surface-alt/70 p-3 opacity-75"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <input
                              type="checkbox"
                              checked
                              disabled={item.sudahAda}
                              onChange={() =>
                                !item.sudahAda && toggleChecked(item.nama)
                              }
                              aria-label={
                                item.sudahAda
                                  ? "Sudah ada di kos"
                                  : `Batalkan status dibeli ${item.nama}`
                              }
                              className="h-4 w-4 shrink-0 cursor-pointer rounded accent-rail-blue disabled:cursor-default"
                            />
                            <div className="flex min-w-0 flex-wrap items-center gap-2">
                              <span className="font-body-default text-body-default font-medium text-text-secondary line-through">
                                {item.nama}
                              </span>
                              <span className="rounded bg-surface px-2 py-0.5 font-micro text-micro text-text-disabled">
                                {item.qty}
                              </span>
                              {item.sudahAda ? (
                                <span className="flex items-center gap-1 font-micro text-micro font-semibold text-success">
                                  {ms("kitchen", "text-[13px]")} Tersedia di
                                  stok kos
                                </span>
                              ) : (
                                <span className="font-micro text-micro text-text-disabled">
                                  Sudah dibeli
                                </span>
                              )}
                            </div>
                          </div>
                          <span className="shrink-0 font-caption text-caption text-text-secondary">
                            {item.sudahAda ? "Stok Kos" : rupiah(item.harga)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </div>

        {/* KANAN */}
        <div className="flex w-full shrink-0 flex-col gap-6 xl:sticky xl:top-20 xl:w-[340px]">
          <div className="flex flex-col gap-5 rounded-[20px] bg-surface p-6 shadow-sm">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-caption text-caption font-semibold uppercase tracking-wider text-text-secondary">
                  Total Belanja Pekan Ini
                </span>
                <span className="rounded-full bg-pill-active-bg px-2.5 py-0.5 font-micro text-micro font-bold text-primary">
                  {perluBeli.length} Bahan
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-[34px] font-bold leading-none tracking-[-0.02em] text-text-primary sm:text-[40px]">
                  {rupiah(estimasiTotal)}
                </span>
              </div>
              <p className="font-caption text-caption leading-tight text-text-secondary">
                Estimasi belanja offline di pasar &amp; warung terdekat.
              </p>
            </div>

            <div className="flex flex-col gap-3 rounded-2xl bg-surface-alt p-3.5">
              <div className="flex items-center justify-between font-caption text-caption">
                <span className="text-text-secondary">Pagu Belanja</span>
                <span className="font-semibold text-text-primary">
                  {rupiah(profile.budget)}
                </span>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-track-chart">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{
                    width: `${Math.min(100, profile.budget ? (terbeliTotal / profile.budget) * 100 : 0)}%`,
                  }}
                />
                <div
                  className="h-full bg-rail-blue opacity-60 transition-all duration-500"
                  style={{
                    width: `${Math.max(0, Math.min(100 - (profile.budget ? (terbeliTotal / profile.budget) * 100 : 0), profile.budget ? ((estimasiTotal - terbeliTotal) / profile.budget) * 100 : 0))}%`,
                  }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-2 font-micro text-micro text-text-secondary">
                <span>
                  Rencana:{" "}
                  <strong>
                    {profile.budget
                      ? Math.round((estimasiTotal / profile.budget) * 100)
                      : 0}
                    %
                  </strong>{" "}
                  ({rupiah(estimasiTotal)})
                </span>
                <span>
                  {sisaBujet >= 0 ? "Sisa Pagu: " : "Melebihi: "}
                  <strong
                    className={`font-bold ${sisaBujet >= 0 ? "text-success-accessible" : "text-[#A3242A]"}`}
                  >
                    {rupiah(Math.abs(sisaBujet))}
                  </strong>
                </span>
              </div>
            </div>

            <div
              className={`flex items-center gap-2.5 rounded-xl p-3 ${hematStok > 0 ? "bg-success-soft" : "bg-surface-alt"}`}
            >
              {ms(
                "trending_down",
                `shrink-0 text-[20px] ${hematStok > 0 ? "text-success" : "text-text-disabled"}`,
              )}
              <p
                className={`font-caption text-caption font-medium leading-snug ${hematStok > 0 ? "text-success-accessible" : "text-text-secondary"}`}
              >
                {hematStok > 0 ? (
                  <>
                    <strong>Hemat {rupiah(hematStok)}</strong> karena{" "}
                    {sudahAda.length} bahan sudah ada di stok kos.
                  </>
                ) : (
                  "Belum ada bahan yang cocok dengan stok kos, tambahkan stok agar belanja lebih hemat."
                )}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 pt-1">
              <span className="font-micro text-micro font-bold uppercase tracking-wider text-text-disabled">
                Rincian Estimasi Kategori
              </span>
              {KATEGORI.map((k) => (
                <div
                  key={k.key}
                  className="flex items-center justify-between font-caption text-caption"
                >
                  <span className="flex items-center gap-1.5 text-text-secondary">
                    <span className={`h-2 w-2 rounded-full ${k.titik}`} />{" "}
                    {k.judul}
                  </span>
                  <span className="font-semibold text-text-primary">
                    {rupiah(sub(perluBeli.filter((x) => x.kat === k.key)))}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={bagikan}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-rail-blue font-label-prominent text-label-prominent text-white shadow-sm transition-all hover:bg-primary-hover"
              >
                {ms("content_copy", "text-[19px]")}
                Salin Daftar Belanja (WhatsApp)
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-surface font-label-prominent text-label-prominent text-text-primary shadow-sm transition-all hover:bg-surface-soft"
              >
                {ms("print", "text-[18px] text-text-secondary")}
                Cetak / Unduh PDF
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-[20px] bg-surface p-6 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                {ms("lightbulb", "text-[18px]")}
              </div>
              <div>
                <h3 className="font-h4 text-h4 text-text-primary">
                  Smart Shopping Guide
                </h3>
                <span className="font-micro text-micro text-text-secondary">
                  Trik Belanja Pasar Hemat Anak Kost
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-3.5">
              {[
                [
                  "Pagi Hari Jam 06:00 - 07:30",
                  "Waktu terbaik mendapatkan sayuran hijau segar dengan harga paling terjangkau di pasar tradisional sebelum layu.",
                ],
                [
                  "Beli Bahan Sejenis Sekaligus",
                  "Minta diskon grosir ke pedagang untuk tempe, tahu, atau telur. Simpan di kulkas dengan wadah kering.",
                ],
                [
                  "Bawa Wadah & Tas Kain Sendiri",
                  "Hindari plastik keresek berlebih, langsung tata sayur dan protein ke food container di kosan.",
                ],
              ].map(([judul, isi], i) => (
                <div
                  key={judul}
                  className="flex items-start gap-3 rounded-xl bg-surface-alt p-3"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rail-blue font-micro text-micro text-white">
                    {i + 1}
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <strong className="font-caption text-caption font-bold text-text-primary">
                      {judul}
                    </strong>
                    <p className="font-micro text-micro leading-relaxed text-text-secondary">
                      {isi}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-[20px] bg-gradient-to-br from-primary-soft to-[#f1f3fa] p-5">
            <div className="flex items-center gap-2 font-caption text-caption font-bold text-primary">
              {ms("sync", "text-[18px]")}
              Sinkronisasi Otomatis Stok Kos
            </div>
            <p className="font-caption text-caption leading-relaxed text-text-secondary">
              Stok bahan akan otomatis terpotong saat menu dimasak dan dicentang
              pada Meal Planner Harian. Tidak perlu catat manual dua kali.
            </p>
            <Link
              href="/profil-kos"
              className="mt-1 inline-flex items-center gap-1 self-start font-label-prominent text-label-prominent text-primary transition-colors hover:text-rail-blue"
            >
              Kelola Stok Bahan Kosan
              {ms("arrow_forward", "text-[16px]")}
            </Link>
          </div>
        </div>
      </div>

      {modalEditOpen && FormModal("edit")}
      {modalTambahOpen && FormModal("tambah")}

      {modalHapusOpen && itemAktif && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-text-primary/40 backdrop-blur-[2px]"
            onClick={() => setModalHapusOpen(false)}
          />
          <div className="relative w-full max-w-sm rounded-[24px] bg-surface p-6 shadow-2xl">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-danger-soft text-danger">
              {ms("delete", "text-[24px]")}
            </div>
            <h3 className="text-center font-h3 text-h3 text-text-primary">
              Hapus Barang Belanja?
            </h3>
            <p className="mt-2 text-center font-body-default text-body-default text-text-secondary">
              Apakah kamu yakin ingin menghapus{" "}
              <b className="text-text-primary">{itemAktif.nama}</b> dari daftar
              belanjaan kos?
            </p>
            <div className="mt-6 flex gap-2.5">
              <button
                type="button"
                onClick={() => setModalHapusOpen(false)}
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
