"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { login } from "@/lib/auth";
import { DEFAULT_PROFILE } from "@/lib/data";

const ms = (nama, kelas = "") => (
  <span className={`material-symbols-outlined ${kelas}`}>{nama}</span>
);

export default function Login() {
  const router = useRouter();
  const { profile, setProfile } = useApp();
  const [f, setF] = useState({ email: "", sandi: "" });
  const [lihat, setLihat] = useState(false);
  const [ingat, setIngat] = useState(false);
  const [hintEmail, setHintEmail] = useState(false);
  const [loading, setLoading] = useState(false);
  // banner: { tipe: "error" | "sukses" | "info", teks }
  const [banner, setBanner] = useState(null);

  const kirim = async (e) => {
    e.preventDefault();
    if (!f.email || !f.email.includes("@")) {
      setHintEmail(true);
      document.getElementById("email")?.focus();
      return;
    }
    setHintEmail(false);
    setBanner(null);
    setLoading(true);
    try {
      const u = await login(f);
      setProfile({
        email: u.email,
        ...(u.nama && profile.nama === DEFAULT_PROFILE.nama
          ? { nama: u.nama }
          : {}),
      });
      setBanner({
        tipe: "sukses",
        teks: "Autentikasi berhasil! Mengarahkan ke Dashboard NutriKos...",
      });
      router.replace("/beranda");
    } catch (x) {
      setBanner({ tipe: "error", teks: x.message });
      setLoading(false);
    }
  };

  const gaya = {
    error: "bg-danger-soft text-danger-accessible",
    sukses: "bg-success-soft text-success-accessible",
    info: "bg-primary-soft text-primary",
  };

  return (
    <div className="bg-[#f8f9ff] font-body-default text-body-default text-on-surface antialiased min-h-screen flex flex-col justify-between selection:bg-primary-soft selection:text-primary">
      <header className="w-full py-5 px-4 md:px-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-logo-block flex items-center justify-center text-white shadow-[0_1px_2px_rgba(27,33,80,0.04),0_4px_16px_rgba(27,33,80,0.04)]">
            {ms("nutrition", "text-[22px]")}
          </div>
          <span className="font-h4 text-h4 text-text-primary tracking-tight">
            NutriKos
          </span>
        </div>
        <div className="flex items-center gap-1 text-text-secondary font-caption text-caption">
          <span className="w-2 h-2 rounded-full bg-success" />
          <span>AI Budget &amp; Nutrition Engine</span>
        </div>
      </header>

      <main className="w-full flex-1 flex items-center justify-center px-4 md:px-10 py-5">
        <div className="flex flex-col w-full">
          <div className="w-full max-w-[1440px] mx-auto min-h-[calc(100vh-140px)] flex flex-col lg:flex-row rounded-3xl overflow-hidden shadow-2xl bg-surface">
            {/* KIRI: brand & social proof */}
            <section className="lg:w-[55%] bg-gradient-to-br from-surface-alt via-primary-soft to-[#eceef5] p-6 sm:p-10 lg:p-14 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute -top-24 -left-24 w-96 h-96 bg-secondary-container/20 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 right-0 w-[420px] h-[420px] bg-primary/10 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-primary-container text-white flex items-center justify-center shadow-md shadow-primary/20">
                    {ms("restaurant_menu", "text-[24px]")}
                  </div>
                  <div>
                    <span className="font-h3 text-h3 text-text-primary tracking-tight block leading-none">
                      NutriKos
                    </span>
                    <span className="font-micro text-micro text-text-secondary uppercase tracking-wider">
                      Smart Kost Nutrition
                    </span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface/90 text-primary font-caption text-caption shadow-sm backdrop-blur-sm">
                  <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                  Platform Nutrisi &amp; Hemat Anak Kost
                </span>
              </div>

              <div className="relative z-10 my-8 lg:my-10 space-y-6">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pill-active-bg text-secondary font-label-prominent text-xs mb-3">
                    {ms("spark", "text-[16px]")}
                    Presisi AI Budget Mahasiswa
                  </div>
                  <h1 className="text-h1 lg:text-[40px] lg:leading-[48px] lg:tracking-[-0.02em] font-bold text-text-primary leading-tight">
                    Selamat Datang{" "}
                    <span className="text-primary-container">Kembali!</span>
                  </h1>
                  <p className="font-body-default text-body-default text-text-secondary mt-2 max-w-xl leading-relaxed">
                    Lanjutkan perjalananmu menuju pola makan yang lebih hemat,
                    terencana, dan bergizi seimbang tanpa bikin kantong jebol di
                    akhir bulan.
                  </p>
                </div>

                <div className="relative pt-4">
                  <div className="absolute -top-1 right-2 sm:right-6 z-20 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface text-success-accessible shadow-lg shadow-text-primary/10 transition-transform hover:-translate-y-0.5 duration-200">
                    <span className="w-5 h-5 rounded-full bg-success-soft flex items-center justify-center">
                      {ms("check", "text-[14px] font-bold text-success")}
                    </span>
                    <span className="font-caption text-caption font-semibold">
                      Target Hemat Bulan Ini:{" "}
                      <span className="font-bold text-text-primary">
                        Tercapai Rp 412.000
                      </span>
                    </span>
                  </div>
                  <div className="bg-surface rounded-2xl p-4 sm:p-5 shadow-xl shadow-text-primary/5 transition-all duration-300 hover:shadow-2xl">
                    <div className="flex flex-col sm:flex-row gap-4 items-center">
                      <div className="relative w-full sm:w-44 h-36 rounded-xl overflow-hidden shrink-0 group">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          alt="Paket Hemat Komplit Anak Kost"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          src="https://lh3.googleusercontent.com/aida-public/AB6AXuCk_JDgxBZazDVaPtdrIPCpHir5VGwDbdorjYZm02Vvl5gVk_VQgvG5HrJCWT2ltY8hJgA5BrXKrZ4Gkzf8omJw_7GZLS6pWhfaW9Th3W9hgFFARiOxcI8xfqKlmeciazXsrQ0I4X2v_5xwnAcjDM0ZF-tkvV3uZGrv9BDs2hVNxXENJlSUPGSi2ESu8Rn3pD33nDLYjuTBiyMmCRu4j4ZoDg-2vL29pzUplA-oNho"
                        />
                        <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-[#2d3136]/80 text-inverse-on-surface font-micro text-micro flex items-center gap-1 backdrop-blur-sm">
                          {ms("skillet", "text-[12px]")}
                          Wajan Tunggal
                        </span>
                      </div>
                      <div className="flex-1 min-w-0 w-full">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-full bg-success-soft text-success-accessible font-micro text-micro font-bold uppercase tracking-wider">
                            Hemat 52% vs Makan Luar
                          </span>
                          <div className="flex items-center gap-1 text-text-primary font-h4 text-h4">
                            <span>Rp 8.500</span>
                            <span className="font-caption text-caption text-text-secondary font-normal">
                              / porsi
                            </span>
                          </div>
                        </div>
                        <h3
                          className="font-h4 text-h4 text-text-primary mt-1.5 truncate"
                          title="Paket Hemat Komplit Anak Kost"
                        >
                          Paket Hemat Komplit Nasi Merah &amp; Tempe
                        </h3>
                        <p className="font-caption text-caption text-text-secondary line-clamp-1 mt-0.5">
                          Nasi Merah, Orek Tempe Manis, Telur Dadar Daun Bawang
                          &amp; Sayur Bening Bayam Jagung.
                        </p>
                        <div className="grid grid-cols-3 gap-2 mt-3 pt-3 bg-surface-soft p-2.5 rounded-xl">
                          <div className="text-center">
                            <span className="block font-micro text-micro text-text-secondary uppercase">
                              Protein
                            </span>
                            <span className="font-label-prominent text-label-prominent text-primary font-bold">
                              24g
                            </span>
                          </div>
                          <div className="text-center">
                            <span className="block font-micro text-micro text-text-secondary uppercase">
                              Energi
                            </span>
                            <span className="font-label-prominent text-label-prominent text-text-primary font-bold">
                              580 kkal
                            </span>
                          </div>
                          <div className="text-center">
                            <span className="block font-micro text-micro text-text-secondary uppercase">
                              Serat
                            </span>
                            <span className="font-label-prominent text-label-prominent text-success font-bold">
                              Tinggi
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative z-10 pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 bg-surface/75 px-4 py-2.5 rounded-2xl backdrop-blur-sm max-w-md shadow-sm">
                  <div className="w-9 h-9 rounded-full bg-pill-active-bg flex items-center justify-center text-primary shrink-0">
                    {ms("format_quote", "text-[20px]")}
                  </div>
                  <div className="min-w-0">
                    <p className="font-caption text-caption text-text-primary font-medium italic line-clamp-2">
                      “Makan sehat dan kenyang di kos sekarang cuma Rp 25.000
                      sehari berkat NutriKos!”
                    </p>
                    <p className="font-micro text-micro text-text-secondary mt-0.5 font-bold">
                      Sahal — Mahasiswa UGM
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-rail-blue" />
                  <span className="font-caption text-caption text-primary font-semibold tracking-wide">
                    Makan sehat nggak harus mahal.
                  </span>
                </div>
              </div>
            </section>

            {/* KANAN: form */}
            <section className="lg:w-[45%] bg-surface flex flex-col justify-center px-6 sm:px-12 lg:px-14 py-10 relative">
              <div className="w-full max-w-[420px] mx-auto mb-6">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 font-caption text-caption text-text-secondary hover:text-primary transition-colors group"
                >
                  {ms(
                    "arrow_back",
                    "text-[16px] transition-transform group-hover:-translate-x-1",
                  )}
                  <span>Kembali ke Beranda</span>
                </Link>
              </div>

              <div className="w-full max-w-[420px] mx-auto">
                <div className="mb-7">
                  <h2 className="text-[22px] leading-[30px] tracking-[-0.01em] text-text-primary font-bold">
                    Masuk ke NutriKos
                  </h2>
                  <p className="font-body-default text-body-default text-text-secondary mt-1.5">
                    Masuk untuk melanjutkan perencanaan menu dan memantau
                    anggaran makanmu.
                  </p>
                </div>

                {banner && (
                  <div
                    role={banner.tipe === "error" ? "alert" : "status"}
                    className={`mb-4 p-3 rounded-xl ${gaya[banner.tipe]} font-caption text-caption flex items-center gap-2`}
                  >
                    {ms(
                      banner.tipe === "error"
                        ? "error"
                        : banner.tipe === "sukses"
                          ? "check_circle"
                          : "info",
                      "text-[18px]",
                    )}
                    <span>{banner.teks}</span>
                  </div>
                )}

                <form className="space-y-4" onSubmit={kirim} noValidate>
                  <div>
                    <label
                      className="block font-label-prominent text-label-prominent text-text-primary mb-1.5"
                      htmlFor="email"
                    >
                      Email Kampus atau Pribadi
                    </label>
                    <div className="relative flex items-center">
                      {ms(
                        "mail",
                        "absolute left-3.5 text-text-disabled text-[20px] pointer-events-none",
                      )}
                      <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={f.email}
                        onChange={(e) => setF({ ...f, email: e.target.value })}
                        placeholder="nama@kampus.ac.id atau email@kamu.com"
                        className="w-full h-12 pl-11 pr-4 bg-surface-soft hover:bg-surface focus:bg-surface text-text-primary font-body-default text-body-default rounded-xl transition-all outline-none focus:ring-2 focus:ring-secondary/40 placeholder:text-text-disabled"
                      />
                    </div>
                    {hintEmail && (
                      <p className="mt-1 font-micro text-micro text-danger">
                        Masukkan alamat email yang valid.
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        className="block font-label-prominent text-label-prominent text-text-primary"
                        htmlFor="password"
                      >
                        Password
                      </label>
                    </div>
                    <div className="relative flex items-center">
                      {ms(
                        "lock",
                        "absolute left-3.5 text-text-disabled text-[20px] pointer-events-none",
                      )}
                      <input
                        id="password"
                        type={lihat ? "text" : "password"}
                        autoComplete="current-password"
                        required
                        minLength={8}
                        value={f.sandi}
                        onChange={(e) => setF({ ...f, sandi: e.target.value })}
                        placeholder="Masukkan minimal 8 karakter"
                        className="w-full h-12 pl-11 pr-11 bg-surface-soft hover:bg-surface focus:bg-surface text-text-primary font-body-default text-body-default rounded-xl transition-all outline-none focus:ring-2 focus:ring-secondary/40 placeholder:text-text-disabled"
                      />
                      <button
                        type="button"
                        aria-label="Toggle password visibility"
                        onClick={() => setLihat((v) => !v)}
                        className="absolute right-3.5 text-text-secondary hover:text-text-primary p-1 rounded-lg transition-colors flex items-center justify-center focus:outline-none"
                      >
                        {ms(
                          lihat ? "visibility_off" : "visibility",
                          "text-[20px]",
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        id="rememberMe"
                        type="checkbox"
                        checked={ingat}
                        onChange={(e) => setIngat(e.target.checked)}
                        className="w-4 h-4 rounded text-secondary focus:ring-secondary/30 accent-secondary cursor-pointer"
                      />
                      <span className="font-caption text-caption text-text-secondary hover:text-text-primary transition-colors">
                        Ingat saya di perangkat ini
                      </span>
                    </label>
                    <Link
                      href="/lupa-sandi"
                      className="font-caption text-caption text-primary hover:text-primary-hover font-semibold transition-colors"
                    >
                      Lupa password?
                    </Link>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 mt-2 bg-rail-blue hover:bg-primary-container active:bg-primary text-white font-label-prominent text-label-prominent rounded-xl flex items-center justify-center gap-2 shadow-sm shadow-rail-blue/30 hover:shadow-md transition-all group cursor-pointer disabled:opacity-60"
                  >
                    <span>
                      {loading ? "Memverifikasi..." : "Masuk ke Akun"}
                    </span>
                    {ms(
                      "arrow_forward",
                      "text-[18px] transition-transform group-hover:translate-x-1",
                    )}
                  </button>
                </form>

                <div className="relative my-6 flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full h-[1px] bg-border-subtle" />
                  </div>
                  <span className="relative px-3 bg-surface font-caption text-caption text-text-secondary">
                    atau masuk dengan
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setBanner({
                      tipe: "info",
                      teks: "Menghubungkan layanan Google SSO...",
                    })
                  }
                  className="w-full h-12 bg-surface-soft hover:bg-[#f1f3fa] text-text-primary font-label-prominent text-label-prominent rounded-xl flex items-center justify-center gap-3 transition-colors shadow-sm cursor-pointer"
                >
                  <svg
                    aria-hidden="true"
                    className="w-5 h-5 shrink-0"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      fill="#EA4335"
                    />
                  </svg>
                  <span>Lanjutkan dengan Google</span>
                </button>

                <p className="text-center font-caption text-caption text-text-secondary mt-6">
                  Belum punya akun NutriKos?{" "}
                  <Link
                    href="/register"
                    className="font-bold text-primary hover:text-primary-hover underline underline-offset-4 decoration-secondary/40 ml-1"
                  >
                    Daftar Sekarang — Gratis
                  </Link>
                </p>

                <div className="mt-8 pt-4 flex items-center justify-center gap-1.5 text-text-secondary font-micro text-micro">
                  {ms("lock_open_right", "text-[16px] text-success")}
                  <span>
                    Data akun &amp; preferensi tersimpan aman dan terenkripsi
                    AES-256.
                  </span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      <footer className="w-full py-4 px-4 md:px-10 text-center font-caption text-caption text-text-secondary flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-border-subtle bg-surface/50 backdrop-blur-xl">
        <p>© 2025 NutriKos. Smart nutrition for student budgets.</p>
        <div className="flex items-center gap-4">
          <a className="hover:text-primary transition-colors" href="#">
            Privacy Policy
          </a>
          <a className="hover:text-primary transition-colors" href="#">
            Terms of Service
          </a>
          <a className="hover:text-primary transition-colors" href="#">
            Support
          </a>
        </div>
      </footer>
    </div>
  );
}
