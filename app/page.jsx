"use client";
import { useState } from "react";
import Link from "next/link";

// Landing page NutriKos — mengikuti template 1:1.
// Konten bersifat statis (marketing); tautan masuk/daftar diarahkan ke /login dan /register.
const ms = (nama, kelas = "") => (
  <span className={`material-symbols-outlined ${kelas}`}>{nama}</span>
);

const MASALAH = [
  {
    ikon: "account_balance_wallet",
    wadah: "bg-danger-soft text-danger-accessible",
    judul: "Budget Terbatas",
    isi: "Uang saku kiriman orang tua harus cukup sampai akhir bulan. Solusi instan sering berakhir makan mie instan 4 hari beruntun yang merusak lambung.",
    sorot: "text-danger-accessible",
    sorotIkon: "warning",
    sorotTeks: "74% anak kost mengaku cemas uang habis di pekan ke-3",
  },
  {
    ikon: "question_mark",
    wadah: "bg-warning-soft text-warning-accessible",
    judul: "Bingung Pilih Menu",
    isi: "Menu warteg yang dimakan selalu itu-itu saja sampai hilang nafsu makan. Ingin masak sendiri tapi bingung resep praktis yang muat di satu magic com kecil.",
    sorot: "text-warning-accessible",
    sorotIkon: "timelapse",
    sorotTeks: "Rata-rata 25 menit terbuang setiap hari cuma buat mikir menu",
  },
  {
    ikon: "nutrition",
    wadah: "bg-primary-soft text-primary",
    judul: "Sulit Mengatur Gizi",
    isi: "Ingin asupan protein dan serat cukup agar fokus kuliah, tetapi tidak tahu takaran gramasi nutrisi dan cara belanja bahan ekonomis di pasar tradisional terdekat.",
    sorot: "text-primary",
    sorotIkon: "health_and_safety",
    sorotTeks: "Defisit mikronutrisi sering memicu gampang letih & mager",
  },
];

const SOLUSI = [
  {
    ikon: "kitchen",
    judul: "Deteksi Stok Bahan Kamar Kos",
    isi: "Masukkan apa yang tersisa di lemari: telur, tempe, bawang. AI kami rancang resep instan.",
  },
  {
    ikon: "currency_exchange",
    judul: "Plafon Anggaran Harian Fleksibel",
    isi: "Cukup tentukan pagu harian (misal Rp 25.000), menu otomatis dioptimalkan agar tidak overbudget.",
  },
  {
    ikon: "microwave",
    judul: "Resep Ramah Alat Terbatas",
    isi: "Opsi khusus tanpa dapur lengkap: masak hemat cukup pakai rice cooker atau satu wajan teflon.",
  },
];

const SIMULASI = [
  {
    no: 1,
    nama: "Nasi Liwet Rice Cooker + Telur Ceplok",
    info: "Sarapan • 18g Protein • 420 kkal",
    harga: "Rp 7.000",
  },
  {
    no: 2,
    nama: "Tumis Buncis Tempe Saus Tiram",
    info: "Makan Siang • 21g Protein • 480 kkal",
    harga: "Rp 11.500",
  },
  {
    no: 3,
    nama: "Sop Sayur Tahu Bakso Ikan Sederhana",
    info: "Makan Malam • 17g Protein • 390 kkal",
    harga: "Rp 10.000",
  },
];

const FITUR = [
  {
    ikon: "smart_toy",
    wadah:
      "bg-primary-soft text-primary group-hover:bg-primary group-hover:text-white",
    judul: "AI Menu Recommendation",
    isi: "Rekomendasi menu adaptif yang memperhitungkan batasan budget bulanan, alergi bahan makanan, serta ketersediaan alat masak (rice cooker atau kompor 1 tungku).",
    tautan: "Lihat Algoritma Rekomendasi",
  },
  {
    ikon: "price_check",
    wadah:
      "bg-success-soft text-success-accessible group-hover:bg-success group-hover:text-white",
    judul: "Smart Budget Planner",
    isi: "Pantau arus pengeluaran makan real-time. Tentukan batas harian dinamis sehingga kamu tetap bisa makan enak tanpa takut bokek menjelang akhir bulan.",
    tautan: "Simulasi Pagu Anggaran",
  },
  {
    ikon: "donut_large",
    wadah:
      "bg-primary-soft text-secondary group-hover:bg-secondary group-hover:text-white",
    judul: "Nutrition Calculator",
    isi: "Pantau estimasi kalori harian, rasio makronutrisi seimbang (protein, karbohidrat kompleks, lemak sehat), dan skor gizi terukur tanpa alat ukur rumit.",
    tautan: "Eksplor Target Makro",
  },
  {
    ikon: "calendar_month",
    wadah:
      "bg-warning-soft text-warning-accessible group-hover:bg-warning group-hover:text-white",
    judul: "Weekly Meal Planner",
    isi: 'Jadwalkan sarapan, makan siang, dan makan malam selama seminggu penuh. Bebas stres setiap pagi memikirkan "hari ini mau makan apa ya?".',
    tautan: "Lihat Contoh Kalender",
  },
  {
    ikon: "shopping_cart_checkout",
    wadah:
      "bg-primary-soft text-primary-container group-hover:bg-primary-container group-hover:text-white",
    judul: "Smart Shopping List",
    isi: "Otomatis ubah meal plan mingguan menjadi daftar belanja terstruktur yang sudah dipilah berdasarkan zona warung kelontong dan pasar tradisional.",
    tautan: "Cek Template Belanja",
  },
  {
    ikon: "inventory_2",
    wadah:
      "bg-danger-soft text-danger-accessible group-hover:bg-danger group-hover:text-white",
    judul: "Food Inventory Manager",
    isi: "Catat stok bahan di kamar maupun kulkas bersama kost. Dapatkan pengingat masa kadaluarsa agar tidak ada bahan yang membusuk mubazir.",
    tautan: "Pelajari Zero Food Waste",
  },
];

const LANGKAH = [
  {
    no: "01",
    bulat: "bg-primary",
    judul: "Atur Profil & Budget",
    isi: "Tentukan batas anggaran makan mingguan, pilih alat masak yang kamu miliki di kamar kos, serta preferensi makanan atau pantangan dietmu.",
    label: "Contoh Setup:",
    nilai: "Rice Cooker • Rp 35k/hari",
    warna: "text-primary",
  },
  {
    no: "02",
    bulat: "bg-secondary",
    judul: "Dapatkan Rekomendasi AI",
    isi: "NutriKos langsung mengalkulasi jadwal menu bergizi harian lengkap dengan takaran belanja, perkiraan kalori, dan harga pasar lokal terupdate.",
    label: "Waktu Kalkulasi:",
    nilai: "< 3 Detik instan",
    warna: "text-secondary",
  },
  {
    no: "03",
    bulat: "bg-success",
    judul: "Nikmati Menu & Tabungan",
    isi: "Eksekusi resep simpel, pantau nutrisi harian yang otomatis tercatat, dan saksikan sisa tabunganmu bertambah aman di akhir bulan!",
    label: "Rata-rata Simpanan:",
    nilai: "Rp 420.000 / bln",
    warna: "text-success-accessible",
  },
];

const GRAFIK = [
  { hari: "Sen", luar: 65, dalam: 70 },
  { hari: "Sel", luar: 80, dalam: 60 },
  { hari: "Rab", luar: 50, dalam: 55 },
  { hari: "Kam", luar: 90, dalam: 65, aktif: true },
  { hari: "Jum", luar: 70, dalam: 65 },
  { hari: "Sab", luar: 85, dalam: 80 },
  { hari: "Min", luar: 40, dalam: 50 },
];

const MAKRO = [
  { label: "Protein", nilai: "58g / 60g", lebar: "96%", warna: "bg-secondary" },
  {
    label: "Serat & Sayur",
    nilai: "85% Target",
    lebar: "85%",
    warna: "bg-success",
  },
  {
    label: "Kalori Hari Ini",
    nilai: "1.820 kkal",
    lebar: "91%",
    warna: "bg-warning",
  },
];

const DAMPAK = [
  {
    ikon: "wallet",
    wadah: "bg-success-soft text-success-accessible",
    angka: "Rp 400k+",
    warna: "text-success-accessible",
    judul: "Lebih Hemat per Bulan",
    isi: "Rata-rata penghematan nyata yang dirasakan anak kos setelah menghentikan belanja makanan acak secara impulsif.",
    catatan: "★ Berdasarkan riset 1.200+ pengguna",
  },
  {
    ikon: "sentiment_satisfied",
    wadah: "bg-primary-soft text-secondary",
    angka: "100%",
    warna: "text-secondary",
    judul: "Bebas Pusing Harian",
    isi: "Rekomendasi menu terstruktur instan dalam hitungan detik. Tidak ada lagi drama bingung mau makan apa.",
    catatan: "★ Rencana menu terbit tiap Minggu pagi",
  },
  {
    ikon: "monitor_heart",
    wadah: "bg-primary-soft text-primary-container",
    angka: "2.1x",
    warna: "text-primary-container",
    judul: "Gizi Lebih Tercukupi",
    isi: "Peningkatan asupan sayur dan protein harian terukur dibanding pola makan tanpa perencanaan terstruktur.",
    catatan: "★ Sesuai standar AKG Kemenkes RI",
  },
  {
    ikon: "eco",
    wadah: "bg-warning-soft text-warning-accessible",
    angka: "0%",
    warna: "text-warning-accessible",
    judul: "Zero Food Waste",
    isi: "Bahan makanan di kulkas dan kamar kos diolah tuntas sebelum kadaluarsa sehingga tidak ada uang terbuang ke tong sampah.",
    catatan: "★ Fitur auto-reminder stok bahan",
  },
];

const FAQ = [
  {
    t: "Apa itu NutriKos?",
    j: "NutriKos adalah platform SaaS cerdas berbasis AI yang dirancang khusus untuk mahasiswa, perantau, dan anak kost. NutriKos membantu kamu merencanakan menu harian yang seimbang gizinya dengan biaya ramah kantong, disesuaikan dengan stok bahan dan fasilitas masak di kamar kostmu.",
  },
  {
    t: "Apakah NutriKos benar-benar gratis digunakan?",
    j: "Ya! Paket dasar NutriKos 100% gratis tanpa memerlukan kartu kredit. Kamu bisa membuat rencana makan mingguan, menghitung estimasi gizi, dan mengelola stok bahan kost secara bebas tanpa biaya langganan tersembunyi.",
  },
  {
    t: "Bagaimana AI menentukan rekomendasi menu harian?",
    j: "Algoritma kami menganalisis tiga parameter utama: pagu budget harianmu, preferensi gizi atau alergi, serta ketersediaan alat masak (seperti rice cooker, pemanas listrik, atau kompor). NutriKos lalu mencocokkannya dengan database harga komoditas pasar tradisional di Indonesia.",
  },
  {
    t: "Apakah saya bisa mengatur batasan budget sendiri?",
    j: "Tentu saja. Kamu memiliki kontrol penuh untuk menentukan plafon harian maupun mingguan, mulai dari Rp 15.000 hingga tak terbatas. Sistem secara adaptif akan membagi porsi sarapan, makan siang, dan makan malam agar tidak melebihi anggaran yang kamu tetapkan.",
  },
  {
    t: "Apakah rekomendasi makanan tetap memperhatikan gizi seimbang?",
    j: "Sangat. Hemat bukan berarti hanya makan karbohidrat kosong. Setiap menu dihitung berdasarkan standar Angka Kecukupan Gizi (AKG), memastikan asupan protein harian (tempe, telur, tahu, dada ayam), serat sayuran hijau, dan mikronutrisi penting tetap terpenuhi dengan baik.",
  },
  {
    t: "Apakah saya bisa memasak dengan bahan sisa yang ada di kamar kos?",
    j: 'Bisa banget! Kamu cukup memasukkan daftar bahan yang tersisa di fitur "Food Inventory" (misal: 2 butir telur, sedikit kecap, dan sawi), lalu AI NutriKos akan secara ajaib meramu resep lezat yang dapat langsung kamu buat tanpa perlu belanja tambahan ke luar kamar.',
  },
];

const FOOTER_KOLOM = [
  {
    judul: "Solusi",
    item: [
      ["Kalkulator Nutrisi", "#fitur"],
      ["Meal Plan Anak Kos", "#fitur"],
      ["Budget Tracker", "#fitur"],
      ["Resep Rice Cooker", "#fitur"],
    ],
  },
  {
    judul: "Platform",
    item: [
      ["Cara Kerja", "#cara-kerja"],
      ["Tentang Kami", "#"],
      ["Tanya Jawab (FAQ)", "#faq"],
      ["Kontak Dukungan", "#"],
    ],
  },
  {
    judul: "Legal",
    item: [
      ["Kebijakan Privasi", "#"],
      ["Syarat & Ketentuan", "#"],
      ["Disclaimer Gizi", "#"],
    ],
  },
];

const Label = ({ children }) => (
  <span className="font-micro text-micro uppercase tracking-wider text-secondary font-bold px-3 py-1 bg-primary-soft rounded-full">
    {children}
  </span>
);

export default function Landing() {
  const [buka, setBuka] = useState(0); // indeks FAQ yang terbuka (-1 = semua tertutup)

  return (
    <div className="bg-surface font-body-default text-on-surface antialiased min-h-screen flex flex-col">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 w-full z-50 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="h-16 max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center shadow-sm">
              {ms("restaurant", "text-white text-[20px]")}
            </div>
            <span className="font-h3 text-h3 text-text-primary tracking-tight">
              Nutri<span className="text-rail-blue">Kos</span>
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link
              href="/"
              aria-current="page"
              className="transition-colors text-primary font-bold"
            >
              Beranda
            </Link>
            <a
              href="#fitur"
              className="font-menu-item text-menu-item text-[#454651] hover:text-on-surface transition-colors"
            >
              Fitur
            </a>
            <a
              href="#cara-kerja"
              className="font-menu-item text-menu-item text-[#454651] hover:text-on-surface transition-colors"
            >
              Cara Kerja
            </a>
            <a
              href="#"
              className="font-menu-item text-menu-item text-[#454651] hover:text-on-surface transition-colors"
            >
              Tentang Kami
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center justify-center font-label-prominent text-label-prominent text-text-primary hover:text-primary px-4 py-2 transition-colors"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center justify-center font-label-prominent text-label-prominent text-white bg-primary hover:bg-primary-hover px-5 h-10 rounded-full shadow-sm hover:shadow transition-all"
            >
              Mulai Gratis
            </Link>
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center ml-space-xs">
              {ms("person", "text-white text-[18px]")}
            </div>
          </div>
        </div>
      </header>

      <main className="w-full pt-16 bg-surface flex-1">
        <div className="flex flex-col w-full">
          {/* 1. HERO */}
          <div className="relative w-full overflow-hidden">
            <div className="absolute -top-40 right-1/4 w-96 h-96 bg-primary-soft/60 rounded-full blur-3xl pointer-events-none -z-10" />
            <div className="absolute top-20 left-10 w-72 h-72 bg-[#dce1ff]/40 rounded-full blur-3xl pointer-events-none -z-10" />
            <section className="max-w-7xl mx-auto px-6 lg:px-12 py-7 lg:py-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-center">
                <div className="lg:col-span-7 flex flex-col items-start gap-4">
                  <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-primary-soft text-primary-container font-caption text-caption shadow-sm">
                    {ms("auto_awesome", "text-[16px] text-secondary")}
                    <span>
                      AI-Powered Meal Planning untuk Mahasiswa &amp; Anak Kost
                    </span>
                  </div>
                  <h1 className="text-[40px] leading-[48px] font-bold text-text-primary tracking-tight">
                    Makan Sehat Nggak Harus{" "}
                    <span className="text-secondary">Mahal.</span>
                  </h1>
                  <p className="font-body-default text-body-default text-text-secondary max-w-xl text-base leading-relaxed">
                    NutriKos membantu kamu merencanakan menu bergizi, mengatur
                    anggaran makan harian/mingguan, dan menemukan rekomendasi
                    makanan yang sesuai dengan budget dompet anak kost serta
                    fasilitas dapur yang kamu punya.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1 w-full sm:w-auto">
                    <a
                      href="#daftar"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-secondary hover:bg-primary-container text-white font-label-prominent text-label-prominent shadow-md hover:shadow-lg transition-all duration-200"
                    >
                      <span>Mulai Gratis</span>
                      {ms("arrow_forward", "text-[18px]")}
                    </a>
                    <a
                      href="#fitur"
                      className="inline-flex items-center justify-center px-5 py-3 rounded-full bg-surface text-text-primary font-label-prominent text-label-prominent hover:bg-surface-soft shadow-sm transition-colors"
                    >
                      Pelajari Fitur
                    </a>
                  </div>
                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-y-2 gap-x-4 text-text-secondary font-caption text-caption">
                    <div className="flex items-center gap-1.5">
                      {ms("check_circle", "text-success text-[16px]")}
                      <span>Gratis tanpa kartu kredit</span>
                    </div>
                    <div className="hidden sm:inline text-border-hover">•</div>
                    <div className="flex items-center gap-1.5">
                      {ms("storefront", "text-success text-[16px]")}
                      <span>Harga warung &amp; pasar lokal</span>
                    </div>
                    <div className="hidden sm:inline text-border-hover">•</div>
                    <div className="flex items-center gap-1.5">
                      {ms("savings", "text-success text-[16px]")}
                      <span>Hemat s/d 50% uang makan</span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 relative w-full">
                  <div className="relative bg-surface rounded-[20px] p-5 shadow-md transition-all hover:shadow-xl">
                    <div className="relative h-56 rounded-xl overflow-hidden mb-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        className="w-full h-full object-cover"
                        alt="Paket makan seimbang anak kos: nasi merah, orek tempe, telur dadar, dan bayam bening"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuBokQLhEQWdFQEUKYxOEU0xQFL3oCeoNFNdGe_usjBbttsrxtpew1Pqgp9cx0BLxFG4JtUeYzbTjDRdGAHm0ad_EXNGCXa4DUxujemnLLSfCCaSUijRovreC-DbrW3F4cxT2GUih9-2oDZ72hBUaImFP1D1zU06mxNGUTWvjmpjYxXtdWGYyKRKg2Ifs37nqcGSWm0YOIejyICcqd-d9_FqfpEN2nhTexZKhAATIJY"
                      />
                      <div className="absolute top-3 left-3 bg-surface/90 backdrop-blur-md px-3 py-1 rounded-full font-micro text-micro text-primary-container font-bold flex items-center gap-1 shadow-sm">
                        {ms("star", "text-[14px] text-warning")}
                        Rekomendasi Siang Ini
                      </div>
                      <div className="absolute bottom-3 right-3 bg-success-soft text-success-accessible font-micro text-micro font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                        {ms("trending_down", "text-[14px]")}
                        Hemat 52%
                      </div>
                    </div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <h3 className="font-h3 text-h3 text-text-primary">
                          Paket Komplit Anak Kos
                        </h3>
                        <p className="font-caption text-caption text-text-secondary mt-0.5">
                          Nasi Merah, Orek Tempe, Telur Dadar &amp; Bayam Bening
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-primary-soft text-primary font-caption text-caption font-semibold whitespace-nowrap">
                        Rice Cooker Ready
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-surface-soft mb-3">
                      <div className="flex flex-col">
                        <span className="font-caption text-caption text-text-secondary">
                          Estimasi Biaya
                        </span>
                        <span className="font-h3 text-h3 text-success-accessible font-bold">
                          Rp 8.500
                          <span className="font-caption text-caption text-text-secondary font-normal">
                            {" "}
                            /porsi
                          </span>
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-caption text-caption text-text-secondary">
                          Nutrisi Terpenuhi
                        </span>
                        <span className="text-[14px] leading-[22px] font-medium text-text-primary font-bold">
                          24g Prot • 580 kkal
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1 pt-1">
                      <div className="flex items-center justify-between text-caption font-caption text-text-secondary px-1">
                        <span>Rencana Jadwal Harian</span>
                        <span className="text-secondary font-semibold">
                          Tersinkronisasi
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        <div className="p-2 rounded-lg bg-surface-alt flex flex-col items-center text-center">
                          <span className="font-micro text-micro text-text-secondary">
                            07.30 Pagi
                          </span>
                          <span className="font-caption text-caption text-text-primary font-semibold truncate w-full">
                            Oatmeal Pisang
                          </span>
                          <span className="font-micro text-micro text-success">
                            Rp 4.500
                          </span>
                        </div>
                        <div className="p-2 rounded-lg bg-secondary text-white flex flex-col items-center text-center shadow-sm">
                          <span className="font-micro text-micro text-white/80">
                            12.30 Siang
                          </span>
                          <span className="font-caption text-caption font-semibold truncate w-full">
                            Paket Komplit
                          </span>
                          <span className="font-micro text-micro text-white">
                            Rp 8.500
                          </span>
                        </div>
                        <div className="p-2 rounded-lg bg-surface-alt flex flex-col items-center text-center">
                          <span className="font-micro text-micro text-text-secondary">
                            19.00 Malam
                          </span>
                          <span className="font-caption text-caption text-text-primary font-semibold truncate w-full">
                            Tahu Tumis Toge
                          </span>
                          <span className="font-micro text-micro text-success">
                            Rp 6.000
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="absolute -bottom-4 -left-6 bg-surface p-3 rounded-[16px] shadow-lg items-center gap-2 hidden sm:flex">
                    <div className="w-10 h-10 rounded-full bg-success-soft flex items-center justify-center">
                      {ms("bolt", "text-success text-[20px]")}
                    </div>
                    <div>
                      <p className="font-caption text-caption text-text-secondary">
                        Pengeluaran Hari Ini
                      </p>
                      <p className="font-label-prominent text-label-prominent text-text-primary font-bold">
                        Rp 19.000{" "}
                        <span className="font-micro text-micro text-success font-medium">
                          (Sisa Budget: Rp 16.000)
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* 2. MASALAH */}
          <section className="w-full bg-surface-soft py-10">
            <div className="max-w-7xl mx-auto px-6 lg:px-12">
              <div className="text-center max-w-2xl mx-auto mb-7">
                <Label>Kenyataan Anak Kost</Label>
                <h2 className="font-h1 text-h1 text-text-primary mt-2">
                  Sering Bingung Mau Makan Apa Saat Akhir Bulan?
                </h2>
                <p className="font-body-default text-body-default text-text-secondary mt-1">
                  Tantangan nyata setiap mahasiswa dan anak kost perantau dalam
                  mengatur konsumsi harian tanpa harus jatuh sakit.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {MASALAH.map((m) => (
                  <div
                    key={m.judul}
                    className="bg-surface rounded-[20px] p-5 shadow-sm hover:shadow-md transition-all flex flex-col"
                  >
                    <div
                      className={`w-12 h-12 rounded-xl ${m.wadah} flex items-center justify-center mb-4`}
                    >
                      {ms(m.ikon, "text-[26px]")}
                    </div>
                    <h3 className="font-h3 text-h3 text-text-primary mb-1">
                      {m.judul}
                    </h3>
                    <p className="font-body-default text-body-default text-text-secondary leading-relaxed flex-1">
                      {m.isi}
                    </p>
                    <div
                      className={`mt-3 pt-2 bg-surface-alt rounded-lg p-2.5 flex items-center gap-2 ${m.sorot} font-caption text-caption`}
                    >
                      {ms(m.sorotIkon, "text-[18px]")}
                      <span>{m.sorotTeks}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 3. SOLUSI */}
          <section className="max-w-7xl mx-auto px-6 lg:px-12 py-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 flex flex-col gap-3">
                <span className="font-micro text-micro uppercase tracking-wider text-secondary font-bold px-3 py-1 bg-primary-soft rounded-full w-fit">
                  Solusi Cerdas
                </span>
                <h2 className="font-h1 text-h1 text-text-primary">
                  Kenalan dengan NutriKos: Asisten Pribadi Meja Makanmu
                </h2>
                <p className="font-body-default text-body-default text-text-secondary">
                  Asisten pintar yang membantu kamu makan lebih terencana, hemat
                  hingga 50%, dan tetap memperhatikan kebutuhan makronutrisi
                  harian tanpa ribet menghitung rumus manual.
                </p>
                <div className="space-y-3 pt-1">
                  {SOLUSI.map((s) => (
                    <div key={s.judul} className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary-soft text-primary flex items-center justify-center shrink-0 mt-0.5">
                        {ms(s.ikon, "text-[18px]")}
                      </div>
                      <div>
                        <h4 className="font-h4 text-h4 text-text-primary">
                          {s.judul}
                        </h4>
                        <p className="font-body-default text-body-default text-text-secondary text-sm">
                          {s.isi}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7 bg-surface-soft rounded-[24px] p-5">
                <div className="bg-surface rounded-[20px] p-4 shadow-sm">
                  <div className="flex items-center justify-between pb-3 mb-3 bg-surface-alt -mx-4 -mt-4 p-3 rounded-t-[20px]">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-danger" />
                      <div className="w-3 h-3 rounded-full bg-warning" />
                      <div className="w-3 h-3 rounded-full bg-success" />
                      <span className="font-micro text-micro text-text-secondary ml-2">
                        NutriKos AI Engine v2.4
                      </span>
                    </div>
                    <span className="font-caption text-caption text-primary font-bold">
                      Optimasi Real-time
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4">
                    <div className="p-2 rounded-xl bg-surface-soft">
                      <span className="font-caption text-caption text-text-secondary block">
                        Budget Harian
                      </span>
                      <span className="font-h4 text-h4 text-primary font-bold">
                        Rp 30.000
                      </span>
                    </div>
                    <div className="p-2 rounded-xl bg-surface-soft">
                      <span className="font-caption text-caption text-text-secondary block">
                        Alat Masak
                      </span>
                      <span className="font-h4 text-h4 text-text-primary font-bold">
                        Rice Cooker
                      </span>
                    </div>
                    <div className="p-2 rounded-xl bg-surface-soft">
                      <span className="font-caption text-caption text-text-secondary block">
                        Target Protein
                      </span>
                      <span className="font-h4 text-h4 text-success-accessible font-bold">
                        Min. 50g
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-caption text-caption font-semibold text-text-primary">
                        Rekomendasi Menu AI (Total Rp 28.500)
                      </span>
                      <span className="font-micro text-micro text-success bg-success-soft px-2 py-0.5 rounded-full font-bold">
                        Surplus Tabungan Rp 1.500
                      </span>
                    </div>
                    {SIMULASI.map((s) => (
                      <div
                        key={s.no}
                        className="flex items-center justify-between gap-2 p-3 rounded-xl bg-surface-alt hover:bg-surface-soft transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-surface flex items-center justify-center text-primary font-bold text-xs shadow-sm shrink-0">
                            {s.no}
                          </div>
                          <div>
                            <h4 className="font-caption text-caption font-bold text-text-primary">
                              {s.nama}
                            </h4>
                            <p className="font-micro text-micro text-text-secondary">
                              {s.info}
                            </p>
                          </div>
                        </div>
                        <span className="font-label-prominent text-label-prominent text-text-primary whitespace-nowrap">
                          {s.harga}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 pt-2 flex items-center justify-between gap-2 text-caption font-caption text-text-secondary">
                    <span>Total Makro: 56g Protein (Tercapai 112%)</span>
                    <span className="text-secondary font-semibold whitespace-nowrap">
                      Terapkan ke Jadwal →
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4. FITUR */}
          <section
            id="fitur"
            className="w-full bg-surface-soft py-10 scroll-mt-16"
          >
            <div className="max-w-7xl mx-auto px-6 lg:px-12">
              <div className="text-center max-w-2xl mx-auto mb-7">
                <Label>Fitur Lengkap</Label>
                <h2 className="font-h1 text-h1 text-text-primary mt-2">
                  Semua Solusi Makan Bergizi &amp; Hemat dalam Satu Aplikasi
                </h2>
                <p className="font-body-default text-body-default text-text-secondary mt-1">
                  Didesain secara khusus untuk menjawab setiap dinamika
                  kehidupan perantau dan anak kost mandiri.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {FITUR.map((f) => (
                  <div
                    key={f.judul}
                    className="bg-surface rounded-[20px] p-5 shadow-sm hover:shadow-md transition-all flex flex-col group"
                  >
                    <div
                      className={`w-12 h-12 rounded-xl ${f.wadah} flex items-center justify-center mb-3 transition-colors`}
                    >
                      {ms(f.ikon, "text-[24px]")}
                    </div>
                    <h3 className="font-h3 text-h3 text-text-primary mb-1">
                      {f.judul}
                    </h3>
                    <p className="font-body-default text-body-default text-text-secondary">
                      {f.isi}
                    </p>
                    <div className="mt-3 pt-1 flex items-center gap-1 text-secondary font-caption text-caption font-semibold">
                      <span>{f.tautan}</span>
                      {ms("chevron_right", "text-[16px]")}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 5. CARA KERJA */}
          <section
            id="cara-kerja"
            className="max-w-7xl mx-auto px-6 lg:px-12 py-10 scroll-mt-16"
          >
            <div className="text-center max-w-2xl mx-auto mb-7">
              <Label>Alur Penggunaan</Label>
              <h2 className="font-h1 text-h1 text-text-primary mt-2">
                Mulai Hidup Lebih Teratur dalam 3 Langkah
              </h2>
              <p className="font-body-default text-body-default text-text-secondary mt-1">
                Tanpa setup rumit. Mulai hari pertamamu dengan rencana makan
                yang pasti dan terjangkau.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 relative">
              {LANGKAH.map((l) => (
                <div
                  key={l.no}
                  className="bg-surface rounded-[20px] p-5 shadow-sm hover:shadow-md transition-all relative flex flex-col"
                >
                  <div
                    className={`w-10 h-10 rounded-full ${l.bulat} text-white font-bold flex items-center justify-center font-caption text-caption mb-4 shadow-sm`}
                  >
                    {l.no}
                  </div>
                  <h3 className="font-h3 text-h3 text-text-primary mb-1">
                    {l.judul}
                  </h3>
                  <p className="font-body-default text-body-default text-text-secondary leading-relaxed mb-4 flex-1">
                    {l.isi}
                  </p>
                  <div className="p-3 rounded-xl bg-surface-soft">
                    <div className="flex items-center justify-between gap-2 text-caption font-caption text-text-secondary">
                      <span>{l.label}</span>
                      <span className={`${l.warna} font-bold text-right`}>
                        {l.nilai}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 6. DASHBOARD */}
          <section className="w-full bg-surface-soft py-10 overflow-hidden">
            <div className="max-w-7xl mx-auto px-6 lg:px-12">
              <div className="text-center max-w-3xl mx-auto mb-7">
                <Label>Dashboard Experience</Label>
                <h2 className="font-h1 text-h1 text-text-primary mt-2">
                  Semua Kebutuhan Makanmu dalam Satu Dashboard
                </h2>
                <p className="font-body-default text-body-default text-text-secondary mt-1">
                  Dirancang dengan sistem navigasi dual-rail dan tata letak
                  analitis yang bersih untuk memastikan pemantauan nutrisi dan
                  rupiah tetap menyenangkan.
                </p>
              </div>
              <div className="bg-surface rounded-[24px] shadow-2xl p-2 sm:p-4 lg:p-6 transition-all">
                <div className="h-10 bg-surface-soft rounded-xl px-4 flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-[#E5484D]" />
                    <div className="w-3 h-3 rounded-full bg-[#F59E0B]" />
                    <div className="w-3 h-3 rounded-full bg-[#22A06B]" />
                    <span className="font-micro text-micro text-text-secondary ml-3 hidden sm:inline">
                      app.nutrikos.id/dashboard/meal-analytics
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-caption text-caption text-text-secondary">
                      Periode: Minggu ke-3 Maret
                    </span>
                    <div className="w-6 h-6 rounded-full bg-[#dce1ff] flex items-center justify-center text-primary text-xs font-bold">
                      N
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 bg-[#f8f9ff] p-4 rounded-xl">
                  <div className="hidden xl:flex lg:col-span-3 gap-2">
                    <div className="w-14 bg-rail-blue rounded-xl py-4 flex flex-col items-center gap-4 text-white">
                      <div className="w-9 h-9 rounded-lg bg-surface/20 flex items-center justify-center">
                        {ms("restaurant", "text-[18px]")}
                      </div>
                      <div className="w-8 h-8 rounded-lg bg-surface/20 flex items-center justify-center">
                        {ms("pie_chart", "text-[16px]")}
                      </div>
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center opacity-70">
                        {ms("calendar_today", "text-[16px]")}
                      </div>
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center opacity-70">
                        {ms("shopping_bag", "text-[16px]")}
                      </div>
                    </div>
                    <div className="flex-1 bg-primary-container rounded-xl p-3 text-white flex flex-col gap-2">
                      <div className="bg-logo-block p-2 rounded-lg font-caption text-caption font-bold">
                        NutriKos Workspace
                      </div>
                      <div className="space-y-1 pt-2 font-caption text-caption">
                        <div className="p-2 rounded-lg bg-[#f1f3fa] text-primary-container font-semibold">
                          Analitik Gizi &amp; Biaya
                        </div>
                        <div className="p-2 rounded-lg hover:bg-surface/10 opacity-80">
                          Jadwal Makan
                        </div>
                        <div className="p-2 rounded-lg hover:bg-surface/10 opacity-80">
                          Stok Kulkas Bersama
                        </div>
                        <div className="p-2 rounded-lg hover:bg-surface/10 opacity-80">
                          Daftar Belanja Pasar
                        </div>
                      </div>
                      <div className="mt-auto p-2 bg-surface/10 rounded-lg text-micro font-micro">
                        <span className="text-[#dce1ff]">
                          Status: Kost Kartini No. 4
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="col-span-12 xl:col-span-9 grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-6 flex flex-col gap-4">
                      <div className="bg-surface rounded-xl p-4 shadow-sm flex items-center justify-between gap-2">
                        <div>
                          <h4 className="font-h4 text-h4 text-text-primary">
                            Halo, Rizky Pratama! 👋
                          </h4>
                          <p className="font-caption text-caption text-text-secondary">
                            Uang makan aman: sisa Rp 145.000 minggu ini
                          </p>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-success-soft text-success-accessible font-micro text-micro font-bold whitespace-nowrap">
                          Hemat 18%
                        </span>
                      </div>
                      <div className="bg-surface rounded-xl p-4 shadow-sm flex-1 flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-2 gap-2">
                          <span className="font-caption text-caption font-bold text-text-primary">
                            Grafik Pengeluaran vs Asupan Kalori
                          </span>
                          <span className="font-micro text-micro text-text-secondary whitespace-nowrap">
                            7 Hari Terakhir
                          </span>
                        </div>
                        <div className="h-36 w-full flex items-end justify-between pt-4 px-2 gap-2">
                          {GRAFIK.map((g) => (
                            <div
                              key={g.hari}
                              className="flex-1 flex flex-col items-center gap-1 h-full justify-end"
                            >
                              <div
                                style={{ height: `${g.luar}%` }}
                                className={`w-full max-w-[20px] ${g.aktif ? "bg-secondary shadow-sm" : "bg-secondary-container"} rounded-t-sm flex flex-col justify-end`}
                              >
                                <div
                                  style={{ height: `${g.dalam}%` }}
                                  className={`w-full ${g.aktif ? "bg-primary" : "bg-primary-container"}`}
                                />
                              </div>
                              <span
                                className={`font-micro text-micro ${g.aktif ? "text-primary font-bold" : "text-text-secondary"}`}
                              >
                                {g.hari}
                              </span>
                            </div>
                          ))}
                        </div>
                        <div className="flex items-center justify-center gap-4 pt-3 text-micro font-micro text-text-secondary flex-wrap">
                          <div className="flex items-center gap-1.5">
                            <div className="w-2.5 h-2.5 rounded-sm bg-primary-container" />
                            <span>Anggaran Realisasi</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="w-2.5 h-2.5 rounded-sm bg-secondary-container" />
                            <span>Pemenuhan Gizi Harian</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-3 flex flex-col gap-4">
                      <div className="bg-surface rounded-xl p-4 shadow-sm flex flex-col items-center justify-center text-center">
                        <span className="font-caption text-caption font-bold text-text-primary mb-2">
                          Skor Nutrisi Harian
                        </span>
                        <div className="relative w-28 h-28 my-1 flex items-center justify-center">
                          <svg
                            className="w-full h-full -rotate-90"
                            viewBox="0 0 36 36"
                          >
                            <path
                              className="text-track-chart stroke-current"
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              fill="none"
                              strokeWidth="3.5"
                            />
                            <path
                              className="text-secondary stroke-current"
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              fill="none"
                              strokeDasharray="88, 100"
                              strokeLinecap="round"
                              strokeWidth="3.5"
                            />
                          </svg>
                          <div className="absolute flex flex-col items-center">
                            <span className="font-metric-donut text-metric-donut text-text-primary">
                              88%
                            </span>
                            <span className="font-micro text-micro text-text-secondary">
                              Sangat Baik
                            </span>
                          </div>
                        </div>
                        <p className="font-micro text-micro text-success-accessible mt-1">
                          Protein harian tercapai!
                        </p>
                      </div>
                      <div className="bg-surface rounded-xl p-4 shadow-sm flex flex-col justify-between flex-1 space-y-2">
                        {MAKRO.map((m) => (
                          <div key={m.label}>
                            <div className="flex justify-between gap-2 font-caption text-caption text-text-secondary mb-1">
                              <span>{m.label}</span>
                              <span className="text-text-primary font-bold">
                                {m.nilai}
                              </span>
                            </div>
                            <div className="w-full bg-track-chart h-2 rounded-full overflow-hidden">
                              <div
                                style={{ width: m.lebar }}
                                className={`${m.warna} h-full rounded-full`}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="md:col-span-3 bg-surface rounded-xl p-4 shadow-sm flex flex-col gap-3">
                      <div className="flex items-center justify-between pb-1">
                        <span className="font-caption text-caption font-bold text-text-primary">
                          Timeline Hari Ini
                        </span>
                        <span className="font-micro text-micro text-secondary font-bold">
                          3 Sesi
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-surface-alt flex flex-col gap-0.5">
                        <span className="font-micro text-micro text-text-secondary">
                          07:00 • Selesai
                        </span>
                        <span className="font-caption text-caption font-semibold text-text-primary">
                          Roti Telur Panggang
                        </span>
                        <span className="font-micro text-micro text-success">
                          Rp 5.000
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-secondary text-white flex flex-col gap-0.5 shadow-sm">
                        <span className="font-micro text-micro text-white/80">
                          12:30 • Berlangsung
                        </span>
                        <span className="font-caption text-caption font-semibold">
                          Nasi Merah + Orek Tempe
                        </span>
                        <span className="font-micro text-micro text-white">
                          Rp 8.500
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-surface-alt flex flex-col gap-0.5">
                        <span className="font-micro text-micro text-text-secondary">
                          19:30 • Nanti Malam
                        </span>
                        <span className="font-caption text-caption font-semibold text-text-primary">
                          Capcay Kuah Bakso Tahu
                        </span>
                        <span className="font-micro text-micro text-text-secondary">
                          Estimasi Rp 8.000
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 7. DAMPAK */}
          <section className="max-w-7xl mx-auto px-6 lg:px-12 py-10">
            <div className="text-center max-w-2xl mx-auto mb-7">
              <Label>Dampak Positif</Label>
              <h2 className="font-h1 text-h1 text-text-primary mt-2">
                Kenapa Memilih NutriKos?
              </h2>
              <p className="font-body-default text-body-default text-text-secondary mt-1">
                Bukan sekadar buku catatan, melainkan partner setia menjaga
                dompet dan kesehatan fisikmu selama merantau.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {DAMPAK.map((d) => (
                <div
                  key={d.judul}
                  className="bg-surface rounded-[20px] p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div
                      className={`w-12 h-12 rounded-xl ${d.wadah} flex items-center justify-center mb-3`}
                    >
                      {ms(d.ikon, "text-[24px]")}
                    </div>
                    <div
                      className={`font-h1 text-h1 ${d.warna} font-bold mb-1`}
                    >
                      {d.angka}
                    </div>
                    <h4 className="font-h4 text-h4 text-text-primary mb-1">
                      {d.judul}
                    </h4>
                    <p className="font-body-default text-body-default text-text-secondary text-sm">
                      {d.isi}
                    </p>
                  </div>
                  <div
                    className={`mt-3 pt-1 text-micro font-micro ${d.warna} font-semibold`}
                  >
                    {d.catatan}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 8. FAQ */}
          <section
            id="faq"
            className="w-full bg-surface-soft py-10 scroll-mt-16"
          >
            <div className="max-w-4xl mx-auto px-6 lg:px-12">
              <div className="text-center max-w-2xl mx-auto mb-7">
                <Label>Tanya Jawab</Label>
                <h2 className="font-h1 text-h1 text-text-primary mt-2">
                  Pertanyaan yang Sering Diajukan
                </h2>
                <p className="font-body-default text-body-default text-text-secondary mt-1">
                  Semua yang perlu kamu ketahui tentang cara kerja platform
                  NutriKos.
                </p>
              </div>
              <div className="space-y-3">
                {FAQ.map((f, i) => {
                  const terbuka = buka === i;
                  return (
                    <div
                      key={f.t}
                      className="bg-surface rounded-[16px] p-4 shadow-sm"
                    >
                      <button
                        type="button"
                        aria-expanded={terbuka}
                        onClick={() => setBuka(terbuka ? -1 : i)}
                        className="w-full flex items-center justify-between text-left gap-4 focus:outline-none"
                      >
                        <h4 className="font-h4 text-h4 text-text-primary">
                          {f.t}
                        </h4>
                        <span
                          className="material-symbols-outlined text-secondary transition-transform duration-200"
                          style={{
                            transform: terbuka
                              ? "rotate(180deg)"
                              : "rotate(0deg)",
                          }}
                        >
                          expand_more
                        </span>
                      </button>
                      {terbuka && (
                        <div className="mt-2 pt-1 text-text-secondary font-body-default text-body-default">
                          {f.j}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 9. CTA AKHIR */}
          <section
            id="daftar"
            className="max-w-7xl mx-auto px-6 lg:px-12 py-10 w-full scroll-mt-16"
          >
            <div className="relative bg-primary-container rounded-[24px] p-8 sm:p-12 lg:p-16 text-center text-white overflow-hidden shadow-xl">
              <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-logo-block rounded-full opacity-40 pointer-events-none" />
              <div className="absolute -left-20 -top-20 w-80 h-80 bg-secondary rounded-full opacity-30 pointer-events-none" />
              <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center gap-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface/10 text-[#dce1ff] text-caption font-caption mb-1">
                  {ms("celebration", "text-[16px]")}
                  <span>Gabung 12.000+ Anak Kost Cerdas</span>
                </div>
                <h2 className="text-[40px] leading-[48px] font-bold tracking-[-0.02em] text-white">
                  Yuk, Mulai Makan Lebih Hemat &amp; Terencana!
                </h2>
                <p className="font-body-default text-body-default text-[#dce1ff] text-base max-w-xl">
                  Jangan tunggu sampai akhir bulan untuk mulai mengatur pola
                  makanmu. Bergabunglah dengan ribuan mahasiswa lainnya hari ini
                  dan rasakan kemudahan makan sehat tanpa bikin kantong bolong.
                </p>
                <div className="pt-2 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                  <Link
                    href="/register"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-secondary hover:bg-surface hover:text-primary-container text-white font-label-prominent text-base shadow-lg transition-all duration-200"
                  >
                    <span>Daftar Sekarang — Gratis</span>
                    {ms("arrow_forward", "text-[20px]")}
                  </Link>
                  <a
                    href="#fitur"
                    className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-surface/10 hover:bg-surface/20 text-white font-label-prominent text-base transition-colors"
                  >
                    Jelajahi Demo
                  </a>
                </div>
                <div className="pt-1 flex flex-wrap justify-center items-center gap-x-4 gap-y-1 text-[#dce1ff] font-caption text-caption">
                  <div className="flex items-center gap-1.5">
                    {ms("verified", "text-[16px]")}
                    <span>Tanpa biaya langganan</span>
                  </div>
                  <span>•</span>
                  <div className="flex items-center gap-1.5">
                    {ms("timer", "text-[16px]")}
                    <span>Registrasi cepat 1 menit</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full bg-surface-soft border-t border-border-subtle mt-auto">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-7">
            <div className="lg:col-span-2 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                  {ms("restaurant", "text-white text-[18px]")}
                </div>
                <span className="font-h4 text-h4 text-text-primary">
                  NutriKos
                </span>
              </div>
              <p className="font-body-default text-body-default text-text-secondary max-w-sm">
                Strategi makan sehat, pemenuhan gizi seimbang, dan perencanaan
                anggaran hemat khusus anak kos dan perantau independen.
              </p>
              <div className="flex items-center gap-2 pt-1">
                {[
                  ["Instagram", "photo_camera"],
                  ["Community", "group"],
                  ["Email", "mail"],
                ].map(([label, ikon]) => (
                  <a
                    key={label}
                    href="#"
                    aria-label={label}
                    className="w-9 h-9 rounded-full bg-surface border border-border-subtle flex items-center justify-center text-[#454651] hover:text-primary hover:border-border-hover transition-colors"
                  >
                    {ms(ikon, "text-[18px]")}
                  </a>
                ))}
              </div>
            </div>
            {FOOTER_KOLOM.map((k) => (
              <div key={k.judul}>
                <h4 className="font-h4 text-h4 text-text-primary mb-3">
                  {k.judul}
                </h4>
                <ul className="space-y-2">
                  {k.item.map(([label, href]) => (
                    <li
                      key={label}
                      className="font-body-default text-body-default"
                    >
                      <a
                        href={href}
                        className="text-[#454651] hover:text-primary transition-colors"
                      >
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="pt-5 border-t border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="font-caption text-caption text-text-secondary">
              © 2026 NutriKos. Seluruh hak cipta dilindungi undang-undang.
            </p>
            <p className="font-caption text-caption text-text-secondary">
              Dirancang untuk ketahanan gizi anak kost Indonesia.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
