"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useApp } from "@/components/AppProvider";
import {
  AVATARS,
  ALAT_OPTIONS,
  PANTANGAN_OPTIONS,
  JENIS_KELAMIN_OPTIONS,
  rupiah,
} from "@/lib/data";
import { targetHarian } from "@/lib/gizi";
import { biayaHarianTermurah } from "@/lib/recommend";

const ms = (nama, kelas = "") => (
  <span className={`material-symbols-outlined ${kelas}`}>{nama}</span>
);

const toggle = (arr, v) =>
  arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
const angka = (s) => Number(String(s).replace(/\D/g, "")) || 0;
const fmt = (n) => Number(n).toLocaleString("id-ID");
const bulat50 = (n) => Math.round(n / 50) * 50;

const ALAT_INFO = {
  "Rice Cooker": ["rice_bowl", "Rice Cooker / Magic Com"],
  Kompor: ["detector_offline", "Kompor Gas / Listrik"],
  Microwave: ["microwave", "Microwave / Oven"],
  "Air Fryer": ["air", "Air Fryer"],
  "Panci / Wajan Listrik": ["soup_kitchen", "Panci / Wajan Listrik"],
};

const DIET = [
  "Normal / Bebas",
  "Tinggi Protein (Gym/Fitness)",
  "Vegetarian",
  "Pescatarian",
  "Rendah Karbo",
];
const PEDAS = ["Tidak Pedas", "Sedang", "Sangat Pedas"];

const inputKelas =
  "w-full h-11 px-4 bg-surface-alt rounded-xl font-body-default text-body-default text-text-primary focus:outline-none focus:ring-2 focus:ring-rail-blue/40 read-only:cursor-not-allowed read-only:bg-[#eceef5] read-only:text-text-secondary";

export default function ProfilSaya() {
  const { profile, setProfile, ready } = useApp();
  const [form, setForm] = useState(null);
  const [budgetTxt, setBudgetTxt] = useState("");
  const [simpanStatus, setSimpanStatus] = useState("idle"); // idle | saving | saved
  const [pilihAvatar, setPilihAvatar] = useState(false);

  // Bagian template tanpa data di profil: hanya state lokal (tidak disimpan).
  const [tinggi, setTinggi] = useState("172");
  const [berat, setBerat] = useState("64");
  const [aktivitas, setAktivitas] = useState("sedang");
  const [kalori, setKalori] = useState(null);
  const [diet, setDiet] = useState([
    "Normal / Bebas",
    "Tinggi Protein (Gym/Fitness)",
  ]);
  const [pedas, setPedas] = useState("Sedang");
  const [hemat, setHemat] = useState(true);

  useEffect(() => {
    if (ready && !form) {
      setForm(profile);
      setBudgetTxt(fmt((profile.budget || 0) * 30));
    }
  }, [ready, form, profile]);
  if (!ready || !form) return null;

  const ubah = (patch) => setForm((f) => ({ ...f, ...patch }));

  // ===== Hitungan turunan =====
  const target = targetHarian(form.jenisKelamin);
  const kaloriMin = Math.min(1600, bulat50(target.energi));
  const kaloriMax = Math.max(2600, Math.ceil(target.energi / 50) * 50);
  const kkal = kalori ?? bulat50(target.energi);
  const skala = kkal / target.energi;
  const makro = [
    {
      nama: "Protein",
      g: Math.round(target.protein * skala),
      persen: Math.round(((target.protein * 4) / target.energi) * 100),
      warna: "text-rail-blue",
      ket: "Otot & Pemulihan",
    },
    {
      nama: "Karbohidrat",
      g: Math.round(target.karbo * skala),
      persen: Math.round(((target.karbo * 4) / target.energi) * 100),
      warna: "text-primary-container",
      ket: "Energi Kuliah",
    },
    {
      nama: "Lemak Sehat",
      g: Math.round(target.lemak * skala),
      persen: Math.round(((target.lemak * 9) / target.energi) * 100),
      warna: "text-warning",
      ket: "Fungsi Hormon",
    },
  ];
  const h = parseFloat(tinggi) / 100;
  const w = parseFloat(berat);
  const imt = h > 0 && w > 0 ? w / (h * h) : 0;
  const imtLabel =
    imt === 0
      ? "-"
      : imt < 18.5
        ? "Kurus"
        : imt < 25
          ? "Normal Ideal"
          : imt < 30
            ? "Gemuk"
            : "Obesitas";

  const budgetBulanan = angka(budgetTxt);
  const budgetHarian = Math.round(budgetBulanan / 30);
  const termurah = biayaHarianTermurah({
    ...profile,
    alat: form.alat,
    pantangan: form.pantangan,
    budget: budgetHarian,
  });

  // ===== Aksi (logika lama) =====
  const simpan = () => {
    if (!form.nama.trim()) return;
    const budget = Math.min(100000, Math.max(10000, budgetHarian));
    setSimpanStatus("saving");
    setProfile({
      nama: form.nama.trim(),
      kampus: form.kampus.trim(),
      prodi: form.prodi.trim(),
      semester: form.semester,
      avatar: form.avatar,
      jenisKelamin: form.jenisKelamin,
      budget,
      alat: form.alat,
      pantangan: form.pantangan,
      lokasi: form.lokasi,
    });
    ubah({ budget });
    setBudgetTxt(fmt(budget * 30));
    setTimeout(() => {
      setSimpanStatus("saved");
      setTimeout(() => setSimpanStatus("idle"), 2000);
    }, 600);
  };
  const resetForm = () => {
    if (confirm("Kembalikan semua nilai formulir ke data tersimpan?")) {
      setForm(profile);
      setBudgetTxt(fmt((profile.budget || 0) * 30));
      setKalori(null);
      setTinggi("172");
      setBerat("64");
    }
  };
  const kartu = "flex flex-col rounded-[20px] bg-surface p-6 shadow-sm";
  const labelKelas =
    "font-label-prominent text-label-prominent text-text-primary";

  return (
    <div className="flex w-full flex-col pb-16">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-2 font-caption text-caption text-text-secondary">
            <span>Akun &amp; Preferensi</span>
            {ms("chevron_right", "text-[14px]")}
            <span className="font-medium text-primary">Profil Pengguna</span>
          </div>
          <h1 className="font-h1 text-h1 tracking-tight text-text-primary">
            Profil Pengguna &amp; Preferensi Gizi
          </h1>
          <p className="max-w-2xl font-body-default text-body-default text-text-secondary">
            Atur data fisik, preferensi diet, batasan anggaran, dan inventaris
            alat masak kost untuk personalisasi rekomendasi resep hemat NutriKos
            AI.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3 self-start md:self-auto">
          <button
            type="button"
            onClick={resetForm}
            className="h-10 rounded-full bg-surface px-5 font-label-prominent text-label-prominent text-text-primary shadow-sm transition-all hover:bg-surface-soft active:bg-surface-alt"
          >
            Reset Perubahan
          </button>
          <button
            type="button"
            onClick={simpan}
            disabled={simpanStatus === "saving"}
            className="flex h-10 items-center gap-2 rounded-xl bg-rail-blue px-5 font-label-prominent text-label-prominent text-white shadow-sm transition-all hover:bg-primary-hover active:bg-primary disabled:opacity-80"
          >
            {ms(
              simpanStatus === "saving" ? "refresh" : "check_circle",
              `text-[18px] ${simpanStatus === "saving" ? "animate-spin" : ""}`,
            )}
            <span>
              {simpanStatus === "saving"
                ? "Menyimpan..."
                : simpanStatus === "saved"
                  ? "Tersimpan!"
                  : "Simpan Perubahan"}
            </span>
          </button>
        </div>
      </div>

      {/* Identitas */}
      <div className="mb-7 flex w-full flex-col items-start justify-between gap-6 rounded-[20px] bg-surface p-6 shadow-sm lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 flex-col items-start gap-5 sm:flex-row sm:items-center">
          <div className="relative">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-soft text-[42px] shadow-sm">
              {form.avatar}
            </div>
            <span
              title="Profil Aktif"
              className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-success text-white shadow-sm"
            >
              {ms("check", "text-[14px]")}
            </span>
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-[22px] font-bold leading-[30px] tracking-[-0.01em] text-text-primary">
                {form.nama || "Nama belum diisi"}
              </h2>
              <span className="flex h-6 items-center gap-1 rounded-full bg-primary-soft px-2.5 font-micro text-micro text-primary">
                {ms("school", "text-[13px]")}
                Mahasiswa Kost Aktif
              </span>
            </div>
            <div className="flex items-center gap-2 font-body-default text-body-default text-text-secondary">
              {ms("school", "text-[16px] text-rail-blue")}
              <span>
                Mahasiswa {form.prodi || "-"} • {form.kampus || "-"}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-caption text-caption text-text-disabled">
              <span className="flex items-center gap-1 text-text-secondary">
                {ms("apartment", "text-[14px]")}
                {form.lokasi || "Lokasi kos belum diisi"}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                {ms("calendar_today", "text-[14px]")}
                Semester {form.semester}
              </span>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPilihAvatar((v) => !v)}
                className="flex items-center gap-1 font-caption text-caption font-semibold text-rail-blue hover:underline"
              >
                {ms("photo_camera", "text-[14px]")} Ubah Foto
              </button>
              <span className="text-border-subtle">•</span>
              <button
                type="button"
                onClick={() => ubah({ avatar: AVATARS[0] })}
                className="font-caption text-caption text-text-secondary transition-colors hover:text-danger"
              >
                Hapus
              </button>
            </div>
            {pilihAvatar && (
              <div
                className="flex flex-wrap gap-2 pt-2"
                role="group"
                aria-label="Pilih karakter kos"
              >
                {AVATARS.map((a) => (
                  <button
                    key={a}
                    type="button"
                    aria-label={`Avatar ${a}`}
                    onClick={() => {
                      ubah({ avatar: a });
                      setPilihAvatar(false);
                    }}
                    className={`flex h-11 w-11 items-center justify-center rounded-full text-2xl transition-transform hover:scale-110 ${form.avatar === a ? "bg-pill-active-bg ring-2 ring-primary" : "bg-surface-alt"}`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="grid w-full shrink-0 grid-cols-1 gap-3 pt-4 sm:grid-cols-3 lg:w-auto lg:pt-0">
          <div className="flex min-w-[140px] flex-col justify-between rounded-2xl bg-surface-alt p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-caption text-caption text-text-secondary">
                Patuhi Budget
              </span>
              {ms("trending_up", "text-[16px] text-success")}
            </div>
            <div className="mt-2">
              <span className="font-h3 text-h3 text-text-primary">92%</span>
              <span className="ml-1 font-micro text-micro font-semibold text-success">
                Tinggi
              </span>
            </div>
          </div>
          <div className="flex min-w-[140px] flex-col justify-between rounded-2xl bg-surface-alt p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-caption text-caption text-text-secondary">
                Masak Sendiri
              </span>
              {ms("skillet", "text-[16px] text-rail-blue")}
            </div>
            <div className="mt-2">
              <span className="font-h3 text-h3 text-text-primary">5 Hari</span>
              <span className="ml-1 font-micro text-micro text-text-secondary">
                / Minggu
              </span>
            </div>
          </div>
          <div className="flex min-w-[150px] flex-col justify-between rounded-2xl bg-surface-alt p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-caption text-caption text-text-secondary">
                Total Hemat
              </span>
              {ms("savings", "text-[16px] text-[#8A5A00]")}
            </div>
            <div className="mt-2">
              <span className="whitespace-nowrap font-h4 text-h4 text-text-primary">
                Rp 1.240.000
              </span>
              <span className="block font-micro text-micro text-success">
                Efisiensi AI
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Dua kolom */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* KIRI */}
        <div className="flex min-w-0 flex-col gap-7 lg:col-span-7">
          {/* Data diri */}
          <div className={`${kartu} gap-5`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  {ms("person", "text-[20px]")}
                </div>
                <div>
                  <h3 className="font-h3 text-h3 text-text-primary">
                    Data Diri &amp; Fisik Mahasiswa
                  </h3>
                  <p className="font-caption text-caption text-text-secondary">
                    Informasi dasar untuk menghitung kebutuhan energi harian
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-success-soft px-2.5 py-1 font-micro text-micro font-semibold text-success-accessible">
                Aktif
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="nama" className={labelKelas}>
                  Nama Lengkap
                </label>
                <input
                  id="nama"
                  type="text"
                  className={inputKelas}
                  value={form.nama}
                  onChange={(e) => ubah({ nama: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="email" className={labelKelas}>
                    Email Kampus
                  </label>
                  <span className="flex items-center gap-0.5 font-micro text-micro font-semibold text-success">
                    {ms("verified", "text-[13px]")} Terverifikasi
                  </span>
                </div>
                <input
                  id="email"
                  type="email"
                  className={inputKelas}
                  value={form.email || ""}
                  readOnly
                  aria-readonly="true"
                  placeholder="Email mengikuti akunmu"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="kampus" className={labelKelas}>
                  Asal Kampus
                </label>
                <input
                  id="kampus"
                  type="text"
                  className={inputKelas}
                  value={form.kampus}
                  onChange={(e) => ubah({ kampus: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="prodi" className={labelKelas}>
                  Program Studi
                </label>
                <input
                  id="prodi"
                  type="text"
                  className={inputKelas}
                  value={form.prodi}
                  onChange={(e) => ubah({ prodi: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="wa" className={labelKelas}>
                    Nomor WhatsApp
                  </label>
                  <span className="font-micro text-micro text-text-secondary">
                    Sync Belanja
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-caption text-caption font-semibold text-text-secondary">
                    +62
                  </span>
                  <input
                    id="wa"
                    type="tel"
                    defaultValue="812-3456-7890"
                    className={`${inputKelas} pl-12 pr-4`}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="smt" className={labelKelas}>
                  Semester Saat Ini
                </label>
                <select
                  id="smt"
                  className={inputKelas}
                  value={form.semester}
                  onChange={(e) => ubah({ semester: e.target.value })}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={String(s)}>
                      Semester {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className={labelKelas}>Jenis Kelamin</label>
                <div
                  className="grid h-11 grid-cols-2 gap-2 rounded-xl bg-surface-alt p-1"
                  role="radiogroup"
                  aria-label="Jenis kelamin"
                >
                  {JENIS_KELAMIN_OPTIONS.slice()
                    .reverse()
                    .map((j) => {
                      const on = form.jenisKelamin === j;
                      return (
                        <button
                          key={j}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          onClick={() => ubah({ jenisKelamin: j })}
                          className={`flex h-full w-full items-center justify-center gap-1.5 rounded-lg font-label-prominent text-label-prominent ${on ? "bg-surface text-primary shadow-sm" : "text-text-secondary hover:text-text-primary"}`}
                        >
                          {ms(
                            j === "Laki-laki" ? "male" : "female",
                            "text-[16px]",
                          )}{" "}
                          {j}
                        </button>
                      );
                    })}
                </div>
              </div>
              <div className="flex flex-col gap-4 sm:col-span-1 sm:flex-row">
                <div className="flex flex-1 flex-col gap-1.5">
                  <label htmlFor="lahir" className={labelKelas}>
                    Tanggal Lahir
                  </label>
                  <input
                    id="lahir"
                    type="date"
                    defaultValue="2002-05-14"
                    className={inputKelas}
                  />
                </div>
                <div className="flex flex-col gap-1.5 sm:w-28">
                  <span className={labelKelas}>Usia</span>
                  <div className="flex h-11 w-full items-center rounded-xl bg-[#eceef5] px-4 font-body-default text-body-default font-medium text-text-primary">
                    21 Tahun
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
              <div className="flex flex-col gap-1 rounded-2xl bg-surface-soft p-3.5">
                <label
                  htmlFor="tb"
                  className="font-caption text-caption text-text-secondary"
                >
                  Tinggi Badan
                </label>
                <div className="mt-1 flex items-baseline justify-between">
                  <input
                    id="tb"
                    type="number"
                    value={tinggi}
                    onChange={(e) => setTinggi(e.target.value)}
                    className="w-20 bg-transparent text-[22px] font-bold leading-[30px] text-text-primary focus:border-b-2 focus:border-rail-blue focus:outline-none"
                  />
                  <span className="font-body-default text-body-default text-text-secondary">
                    cm
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-1 rounded-2xl bg-surface-soft p-3.5">
                <label
                  htmlFor="bb"
                  className="font-caption text-caption text-text-secondary"
                >
                  Berat Badan
                </label>
                <div className="mt-1 flex items-baseline justify-between">
                  <input
                    id="bb"
                    type="number"
                    value={berat}
                    onChange={(e) => setBerat(e.target.value)}
                    className="w-20 bg-transparent text-[22px] font-bold leading-[30px] text-text-primary focus:border-b-2 focus:border-rail-blue focus:outline-none"
                  />
                  <span className="font-body-default text-body-default text-text-secondary">
                    kg
                  </span>
                </div>
              </div>
              <div className="flex flex-col justify-between rounded-2xl bg-success-soft/60 p-3.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-caption text-caption text-text-secondary">
                    Indeks Massa Tubuh (IMT)
                  </span>
                  {ms("info", "text-[16px] text-success")}
                </div>
                <div className="mt-1 flex flex-wrap items-baseline gap-2">
                  <span className="font-h3 text-h3 text-text-primary">
                    {imt ? imt.toFixed(1) : "-"}
                  </span>
                  <span className="font-micro text-micro text-text-secondary">
                    kg/m²
                  </span>
                  <span className="ml-auto rounded-full bg-success px-2 py-0.5 font-micro text-micro font-semibold text-white">
                    {imtLabel}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Target nutrisi */}
          <div className={`${kartu} gap-6`}>
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#dbe1ff] text-primary-container">
                  {ms("fitness_center", "text-[20px]")}
                </div>
                <div>
                  <h3 className="font-h3 text-h3 text-text-primary">
                    Target Nutrisi &amp; Kalori NutriKos AI
                  </h3>
                  <p className="font-caption text-caption text-text-secondary">
                    Berdasarkan AKG 2019 sesuai jenis kelamin (usia 19-29 tahun)
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5 self-start rounded-full bg-warning-soft px-3 py-1 font-caption text-caption text-[#8A5A00]">
                {ms("medical_information", "text-[15px]")}
                <span>Perkiraan, bukan saran medis</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="aktif"
                className={`${labelKelas} flex flex-wrap items-center gap-x-2`}
              >
                <span>Tingkat Aktivitas Harian</span>
                <span className="font-caption text-caption font-normal text-text-secondary">
                  (Mempengaruhi pembakaran kalori TDEE)
                </span>
              </label>
              <div className="relative">
                <select
                  id="aktif"
                  value={aktivitas}
                  onChange={(e) => setAktivitas(e.target.value)}
                  className="h-12 w-full cursor-pointer appearance-none truncate rounded-xl bg-surface-alt pl-4 pr-10 font-body-default text-body-default text-text-primary focus:outline-none focus:ring-2 focus:ring-rail-blue/40"
                >
                  <option value="sedang">
                    Aktivitas Sedang (Kuliah jalan kaki, bersepeda kampus,
                    olahraga 2-3x/minggu)
                  </option>
                  <option value="ringan">
                    Aktivitas Ringan (Mayoritas duduk praktikum/kuliah, jalan
                    santai)
                  </option>
                  <option value="berat">
                    Aktivitas Berat (Olahraga harian, UKM bela diri/futsal
                    intensif)
                  </option>
                  <option value="sangat_ringan">
                    Sedentari (Jarang keluar kamar kost, tugas full daring)
                  </option>
                </select>
                {ms(
                  "unfold_more",
                  "pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-text-secondary",
                )}
              </div>
            </div>

            <div className="flex flex-col gap-4 rounded-2xl bg-surface-soft p-5">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <span className="block font-caption text-caption text-text-secondary">
                    Target Asupan Kalori Harian
                  </span>
                  <div className="mt-0.5 flex items-baseline gap-2">
                    <span className="text-[34px] font-bold leading-tight tracking-[-0.02em] text-text-primary sm:text-[40px]">
                      {fmt(kkal)}
                    </span>
                    <span className="font-h4 text-h4 font-semibold text-rail-blue">
                      kkal / hari
                    </span>
                  </div>
                </div>
                <span className="self-start rounded-full bg-pill-active-bg px-3 py-1 font-caption text-caption font-semibold text-primary">
                  Maintenance Weight
                </span>
              </div>
              <div className="flex flex-col gap-2">
                <input
                  type="range"
                  min={kaloriMin}
                  max={kaloriMax}
                  step={50}
                  value={kkal}
                  onChange={(e) => setKalori(Number(e.target.value))}
                  aria-label="Target kalori harian"
                  className="h-2 w-full cursor-pointer rounded-lg bg-border-subtle accent-rail-blue"
                />
                <div className="flex justify-between gap-2 font-micro text-micro text-text-secondary">
                  <span>{fmt(kaloriMin)} kkal (Defisit Hemat)</span>
                  <span className="hidden font-semibold text-primary sm:inline">
                    Standar AKG: {fmt(target.energi)} kkal
                  </span>
                  <span>{fmt(kaloriMax)} kkal (Surplus Bulking)</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className={labelKelas}>Target Makronutrisi Harian</span>
                <span className="font-caption text-caption text-text-secondary">
                  Rasio Ideal Anak Kos Sehat
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {makro.map((m) => (
                  <div
                    key={m.nama}
                    className="flex items-center gap-3 rounded-2xl bg-surface-alt p-4"
                  >
                    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
                      <svg
                        className="h-12 w-12 -rotate-90 transform"
                        viewBox="0 0 36 36"
                      >
                        <path
                          className="text-track-chart"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className={m.warna}
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke="currentColor"
                          strokeDasharray={`${m.persen}, 100`}
                          strokeLinecap="round"
                          strokeWidth="4.2"
                        />
                      </svg>
                      <span className="absolute font-micro text-micro font-bold text-text-primary">
                        {m.persen}%
                      </span>
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <span className="font-caption text-caption text-text-secondary">
                        {m.nama}
                      </span>
                      <span className="font-h4 text-h4 text-text-primary">
                        {m.g}g
                      </span>
                      <span
                        className={`truncate font-micro text-micro ${m.warna === "text-warning" ? "text-[#8A5A00]" : m.warna}`}
                      >
                        {m.ket}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-1 flex flex-col justify-between gap-1 rounded-xl bg-success-soft/40 p-3.5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2">
                  {ms("eco", "text-[18px] text-success")}
                  <span className="font-body-default text-body-default font-medium text-text-primary">
                    Target Serat Makanan:
                  </span>
                </div>
                <span className="font-label-prominent text-label-prominent text-success-accessible">
                  Minimal {target.serat} gram / hari (Pencernaan lancar)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* KANAN */}
        <div className="flex min-w-0 flex-col gap-7 lg:col-span-5">
          {/* Preferensi */}
          <div className={`${kartu} gap-5`}>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                {ms("restaurant_menu", "text-[20px]")}
              </div>
              <div>
                <h3 className="font-h3 text-h3 text-text-primary">
                  Preferensi Diet &amp; Pantangan
                </h3>
                <p className="font-caption text-caption text-text-secondary">
                  Sesuaikan selera rasa &amp; pantangan alergi
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className={labelKelas}>Tipe Diet / Pola Makan</span>
              <div className="flex flex-wrap gap-2">
                {DIET.map((d) => {
                  const on = diet.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setDiet((x) => toggle(x, d))}
                      className={`flex h-8 items-center gap-1 rounded-full px-3.5 font-caption text-caption ${on ? "border-2 border-primary/20 bg-pill-active-bg font-semibold text-primary shadow-sm" : "bg-surface-alt text-text-secondary hover:text-text-primary"}`}
                    >
                      {on && ms("done", "text-[14px]")} {d}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className={labelKelas}>Toleransi Rasa &amp; Pedas</span>
              <div
                className="grid grid-cols-3 gap-2 rounded-xl bg-surface-alt p-1"
                role="radiogroup"
                aria-label="Toleransi pedas"
              >
                {PEDAS.map((p) => {
                  const on = pedas === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setPedas(p)}
                      className={`flex items-center justify-center gap-1 rounded-lg py-2 text-center font-caption text-caption transition-all ${on ? "bg-surface font-semibold text-primary shadow-sm" : "font-medium text-text-secondary hover:text-text-primary"}`}
                    >
                      {on &&
                        p === "Sedang" &&
                        ms("local_fire_department", "text-[15px] text-danger")}
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className={labelKelas}>Alergi &amp; Bahan Dihindari</span>
                <span className="font-micro text-micro font-semibold text-[#A3242A]">
                  AI Filter Otomatis
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {form.pantangan.length === 0 && (
                  <span className="font-caption text-caption text-text-secondary">
                    Belum ada pantangan dipilih.
                  </span>
                )}
                {form.pantangan.map((p) => (
                  <span
                    key={p}
                    className="flex h-8 items-center gap-1.5 rounded-full bg-danger-soft px-3 font-caption text-caption font-medium text-[#A3242A]"
                  >
                    {p}
                    <button
                      type="button"
                      aria-label={`Hapus ${p}`}
                      onClick={() =>
                        ubah({ pantangan: toggle(form.pantangan, p) })
                      }
                      className="hover:opacity-75 focus:outline-none"
                    >
                      {ms("close", "text-[14px]")}
                    </button>
                  </span>
                ))}
              </div>
              {PANTANGAN_OPTIONS.some((p) => !form.pantangan.includes(p)) && (
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <span className="font-caption text-caption text-text-secondary">
                    Tambah:
                  </span>
                  {PANTANGAN_OPTIONS.filter(
                    (p) => !form.pantangan.includes(p),
                  ).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() =>
                        ubah({ pantangan: [...form.pantangan, p] })
                      }
                      className="h-8 rounded-full bg-surface-alt px-3 font-caption text-caption text-text-secondary transition-colors hover:bg-pill-active-bg hover:text-primary"
                    >
                      + {p}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <span className={labelKelas}>
                Masakan Kesukaan (Prioritas Rekomendasi)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  "Olahan Telur",
                  "Tempe & Tahu",
                  "Sayur Bening",
                  "Soto Nusantara",
                ].map((m) => (
                  <span
                    key={m}
                    className="flex items-center gap-1 rounded-lg bg-surface-soft px-2.5 py-1 font-caption text-caption text-text-primary"
                  >
                    {ms("check", "text-[14px] text-success")} {m}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Alat masak */}
          <div className={`${kartu} gap-4`}>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                {ms("cooking", "text-[20px]")}
              </div>
              <div>
                <h3 className="font-h3 text-h3 text-text-primary">
                  Inventaris Alat Masak Kost
                </h3>
                <p className="font-caption text-caption text-text-secondary">
                  NutriKos AI hanya menyajikan resep yang bisa dimasak dengan
                  alat tercentang
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2.5">
              {ALAT_OPTIONS.map((a) => {
                const on = form.alat.includes(a);
                const [ikon, nama] = ALAT_INFO[a] || ["cooking", a];
                return (
                  <label
                    key={a}
                    className={`group flex cursor-pointer items-center justify-between rounded-xl bg-surface-alt p-3 transition-colors hover:bg-surface-soft ${on ? "" : "opacity-60"}`}
                  >
                    <div className="flex items-center gap-3">
                      {ms(
                        ikon,
                        `text-[20px] ${on ? "text-rail-blue" : "text-text-disabled"}`,
                      )}
                      <div className="flex flex-col">
                        <span className="font-label-prominent text-label-prominent text-text-primary">
                          {nama}
                        </span>
                        <span
                          className={`font-caption text-caption ${on ? "text-text-secondary" : "text-text-disabled"}`}
                        >
                          {on ? "Tersedia di Kost" : "Belum Ada di Kost"}
                        </span>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => ubah({ alat: toggle(form.alat, a) })}
                      className="h-5 w-5 cursor-pointer rounded-md accent-rail-blue"
                    />
                  </label>
                );
              })}
            </div>
          </div>

          {/* Budget */}
          <div className={`${kartu} gap-5`}>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-warning-soft text-[#8A5A00]">
                {ms("account_balance_wallet", "text-[20px]")}
              </div>
              <div>
                <h3 className="font-h3 text-h3 text-text-primary">
                  Pagu Anggaran Makan Kost
                </h3>
                <p className="font-caption text-caption text-text-secondary">
                  Kunci algoritma hemat NutriKos per porsi makan
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="budget" className={labelKelas}>
                  Target Budget Makan Bulanan
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-h4 text-h4 text-text-secondary">
                    Rp
                  </span>
                  <input
                    id="budget"
                    type="text"
                    inputMode="numeric"
                    value={budgetTxt}
                    onChange={(e) => {
                      const n = angka(e.target.value);
                      setBudgetTxt(n ? fmt(n) : "");
                    }}
                    className="h-12 w-full rounded-xl bg-surface-alt pl-12 pr-20 font-h3 text-h3 text-text-primary focus:outline-none focus:ring-2 focus:ring-rail-blue/40"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 font-caption text-caption text-text-secondary">
                    / Bulan
                  </span>
                </div>
                {(budgetHarian < 10000 || budgetHarian > 100000) && (
                  <p className="font-caption text-caption text-[#8A5A00]">
                    Bujet harian dibatasi Rp 10.000 sampai Rp 100.000 (Rp
                    300.000 sampai Rp 3.000.000 per bulan).
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-surface-soft p-3.5">
                <div className="flex flex-col">
                  <span className="font-micro text-micro text-text-secondary">
                    Alokasi Harian (30 Hari)
                  </span>
                  <span className="font-h4 text-h4 text-text-primary">
                    {rupiah(budgetHarian)}{" "}
                    <span className="font-caption text-caption font-normal text-text-secondary">
                      / hari
                    </span>
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-micro text-micro text-text-secondary">
                    Rata-rata per Porsi
                  </span>
                  <span className="font-h4 text-h4 text-rail-blue">
                    {rupiah(Math.round(budgetHarian / 3))}{" "}
                    <span className="font-caption text-caption font-normal text-text-secondary">
                      / makan
                    </span>
                  </span>
                </div>
              </div>

              {termurah !== null && budgetHarian < termurah && (
                <p
                  role="alert"
                  className="rounded-xl bg-warning-soft px-3 py-2 font-caption text-caption font-semibold text-[#8A5A00]"
                >
                  Dengan alat dan pantanganmu, menu sehari termurah saat ini{" "}
                  {rupiah(termurah)}. Naikkan bujet ke minimal itu supaya
                  rekomendasi tidak melebihi bujet.
                </p>
              )}

              <div className="flex items-center justify-between gap-3 rounded-2xl bg-pill-active-bg/70 p-3.5">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                    {ms("bolt", "text-[18px]")}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-label-prominent text-label-prominent text-text-primary">
                      Mode Tanggal Tua Hemat
                    </span>
                    <span className="font-caption text-caption text-primary">
                      Prioritaskan menu ≤ Rp 7.000 / porsi saat sisa pagu
                      menipis
                    </span>
                  </div>
                </div>
                <label className="relative inline-flex shrink-0 cursor-pointer items-center">
                  <input
                    type="checkbox"
                    checked={hemat}
                    onChange={(e) => setHemat(e.target.checked)}
                    aria-label="Mode tanggal tua hemat"
                    className="peer sr-only"
                  />
                  <div className="h-6 w-11 rounded-full bg-border-subtle after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-rail-blue peer-checked:after:translate-x-full peer-focus-visible:ring-2 peer-focus-visible:ring-rail-blue/40" />
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Banner bawah */}
      <div
        className={`mt-7 flex w-full flex-col items-center justify-between gap-4 rounded-[20px] bg-surface p-4 shadow-sm transition-all sm:flex-row ${simpanStatus === "saved" ? "ring-2 ring-success" : ""}`}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
            {ms("cloud_done", "text-[20px]")}
          </div>
          <div className="flex flex-col">
            <span className="font-label-prominent text-label-prominent text-text-primary">
              Profil &amp; preferensi tersinkronisasi otomatis
            </span>
            <span className="font-caption text-caption text-text-secondary">
              Rekomendasi menu AI berikutnya akan disesuaikan dengan target{" "}
              {fmt(kkal)} kkal dan fasilitas{" "}
              {form.alat.length ? form.alat.join(", ") : "tanpa alat masak"}.
            </span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2 self-end sm:self-auto">
          <Link
            href="/menu"
            className="flex h-9 items-center gap-1.5 rounded-xl bg-surface-alt px-4 font-caption text-caption font-semibold text-text-primary transition-colors hover:bg-[#eceef5]"
          >
            <span>Buka Rekomendasi Menu</span>
            {ms("arrow_forward", "text-[14px]")}
          </Link>
        </div>
      </div>
    </div>
  );
}
