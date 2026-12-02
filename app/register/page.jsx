"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { register } from "@/lib/auth";

const ms = (nama, kelas = "") => (
  <span className={`material-symbols-outlined ${kelas}`}>{nama}</span>
);

const INPUT =
  "w-full h-11 pl-11 pr-4 bg-surface-soft rounded-xl font-body-default text-body-default text-text-primary placeholder:text-text-disabled focus:outline-none focus:ring-2 focus:ring-rail-blue/40 transition-all";

// Kekuatan sandi 0–3: panjang ≥ 8, huruf besar & kecil, angka.
function kekuatan(s) {
  if (!s) return 0;
  let n = 0;
  if (s.length >= 8) n++;
  if (/[a-z]/.test(s) && /[A-Z]/.test(s)) n++;
  if (/\d/.test(s)) n++;
  return Math.max(n, 1);
}

export default function Register() {
  const router = useRouter();
  const { setProfile } = useApp();
  const [f, setF] = useState({ nama: "", email: "", sandi: "", ulang: "" });
  const [lihat1, setLihat1] = useState(false);
  const [lihat2, setLihat2] = useState(false);
  const [setuju, setSetuju] = useState(true);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const ubah = (patch) => setF((s) => ({ ...s, ...patch }));

  const skor = kekuatan(f.sandi);
  const label = ["", "Lemah", "Sedang", "Kuat"][skor];
  const warnaBar =
    skor === 3 ? "bg-success" : skor === 2 ? "bg-warning" : "bg-danger";
  const cocok = f.ulang && f.sandi === f.ulang;
  const beda = f.ulang && f.sandi !== f.ulang;

  const kirim = async (e) => {
    e.preventDefault();
    setErr("");
    if (f.sandi !== f.ulang)
      return setErr("Kata sandi dan pengulangannya tidak sama.");
    setLoading(true);
    try {
      const u = await register(f);
      setProfile({ nama: u.nama, email: u.email });
      router.replace("/profil-kos"); // akun baru langsung atur profil kos
    } catch (x) {
      setErr(x.message);
      setLoading(false);
    }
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
        <div className="flex flex-col w-full max-w-[1280px] mx-auto my-auto items-center justify-center p-2 sm:p-3">
          <div className="w-full bg-surface rounded-[28px] shadow-[0_1px_2px_rgba(27,33,80,0.04),0_8px_32px_rgba(27,33,80,0.06)] overflow-hidden flex flex-col lg:flex-row">
            {/* KIRI */}
            <div className="w-full lg:w-[54%] bg-surface-soft p-6 sm:p-10 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-primary-soft/60 pointer-events-none" />
              <div className="absolute -bottom-20 -right-20 w-72 h-72 rounded-full bg-pill-active-bg/40 pointer-events-none" />
              <div className="relative z-10 flex flex-col gap-5">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1 bg-primary-container text-white px-3 py-1.5 rounded-full shadow-sm">
                    {ms("verified_user", "text-[16px]")}
                    <span className="font-micro text-micro tracking-wide uppercase">
                      NutriKos • Smart Kost Nutrition
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 bg-success-soft text-success-accessible font-caption text-caption px-3 py-1 rounded-full font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-success" />
                    Gratis untuk Mahasiswa &amp; Anak Kost
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="inline-block bg-pill-active-bg text-primary-container px-3 py-1 rounded-full font-micro text-micro font-semibold uppercase tracking-wider">
                    Presisi AI Budget Mahasiswa
                  </div>
                  <h1 className="text-[32px] leading-[40px] lg:text-[40px] lg:leading-[48px] font-bold text-text-primary tracking-tight">
                    Mulai Perjalanan <br className="hidden sm:inline" />
                    <span className="text-primary-container">
                      Makan Sehatmu!
                    </span>
                  </h1>
                  <p className="font-body-default text-body-default text-text-secondary max-w-xl">
                    Buat akun NutriKos sekarang dan mulai rencanakan menu
                    bergizi, pantau pengeluaran harian, serta optimalkan bahan
                    makanan tanpa ribet.
                  </p>
                </div>

                <div className="bg-surface rounded-[20px] p-5 shadow-[0_1px_2px_rgba(27,33,80,0.04),0_6px_20px_rgba(27,33,80,0.06)] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-xl bg-primary-soft text-primary-container flex items-center justify-center shrink-0">
                        {ms("savings", "text-[22px]")}
                      </div>
                      <div>
                        <p className="font-micro text-micro text-text-secondary uppercase">
                          Efisiensi Keuangan Kos
                        </p>
                        <p className="font-h4 text-h4 text-text-primary">
                          Estimasi Hemat Rp 412.000 / Bulan
                        </p>
                      </div>
                    </div>
                    <span className="bg-success-soft text-success-accessible font-micro text-micro font-bold px-2 py-1 rounded-full whitespace-nowrap">
                      +46% Surplus
                    </span>
                  </div>
                  <div className="bg-surface-alt rounded-xl p-2 flex items-center gap-3">
                    <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 shadow-inner">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        alt="Nasi liwet magic com dan omelet sayur"
                        className="w-full h-full object-cover"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuBivRO_YBWKXm4vnG1hqDQ-izAZ3y0VqWdYLsjUwyjnWYIU-v063vhUwkuhsQvmjUXybgdR8nAW07GSX2AAx7dCGR_aAlVIIqgUuCnUXye4WSNVjnPoB4OunJsmMiaw1kgJ8ZhtjFO949KLPFGwQ-zFnPE37EZ_s-WrZ_HG8rofYsMFOII_LXxJxjgej32wmGreIGdy7XU8Xx-zSSdpDQ9yvQqXeYquvPn2Po-CHmQ"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        {ms("menu_book", "text-primary-container text-[16px]")}
                        <span className="font-micro text-micro text-text-secondary font-semibold uppercase">
                          Menu Mingguan Otomatis
                        </span>
                      </div>
                      <p className="font-label-prominent text-label-prominent text-text-primary truncate">
                        Nasi Liwet Magic Com &amp; Omelet Sayur
                      </p>
                      <div className="flex items-center gap-1 mt-0.5 text-text-secondary font-caption text-caption flex-wrap">
                        {ms(
                          "local_fire_department",
                          "text-[13px] text-warning",
                        )}
                        <span>540 kkal</span>
                        <span className="text-[#c5c5d3]">•</span>
                        <span className="text-success-accessible font-medium">
                          Rp 9.500 / porsi
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="bg-primary-soft text-primary-container font-micro text-micro px-2 py-1 rounded-full font-semibold flex items-center gap-1">
                      {ms("check_circle", "text-[13px]")} Protein Terpenuhi 100%
                    </span>
                    <span className="bg-warning-soft text-warning-accessible font-micro text-micro px-2 py-1 rounded-full font-semibold flex items-center gap-1">
                      {ms("shield", "text-[13px]")} Anti Kantong Kering
                    </span>
                    <span className="bg-[#eceef5] text-text-secondary font-micro text-micro px-2 py-1 rounded-full font-semibold flex items-center gap-1">
                      {ms("store", "text-[13px]")} Bahan Warung Lokal
                    </span>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  {[
                    [
                      "Rekomendasi resep pas",
                      " dengan budget harian & alat masak kos (panci listrik & rice cooker).",
                    ],
                    [
                      "Kalkulator nutrisi otomatis",
                      " untuk kalori presisi, protein harian, serta asupan serat seimbang.",
                    ],
                    [
                      "Otomatisasi daftar belanja",
                      " hemat di pasar tradisional & warung sayur terdekat.",
                    ],
                  ].map(([tebal, sisa]) => (
                    <div key={tebal} className="flex items-start gap-2">
                      <div className="w-5 h-5 rounded-full bg-success-soft text-success-accessible flex items-center justify-center shrink-0 mt-0.5">
                        {ms("check", "text-[14px]")}
                      </div>
                      <p className="font-body-default text-body-default text-text-primary">
                        <strong className="font-semibold">{tebal}</strong>
                        {sisa}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative z-10 mt-6 pt-3 bg-surface/70 rounded-xl p-3 flex items-center gap-3 shadow-sm">
                <div className="flex -space-x-2 shrink-0">
                  <div className="w-8 h-8 rounded-full bg-secondary text-white flex items-center justify-center font-caption text-caption font-bold shadow-sm ring-2 ring-surface">
                    SK
                  </div>
                  <div className="w-8 h-8 rounded-full bg-primary-container text-white flex items-center justify-center font-caption text-caption font-bold shadow-sm ring-2 ring-surface">
                    NA
                  </div>
                  <div className="w-8 h-8 rounded-full bg-logo-block text-white flex items-center justify-center font-caption text-caption font-bold shadow-sm ring-2 ring-surface">
                    RD
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="font-caption text-caption text-text-primary font-medium leading-snug">
                    <span className="font-bold text-primary-container">
                      Hemat hingga 52%
                    </span>{" "}
                    biaya makan per bulan.
                  </p>
                  <p className="font-micro text-micro text-text-secondary">
                    Dipercaya oleh 12.000+ anak kost &amp; mahasiswa perantau.
                  </p>
                </div>
              </div>
            </div>

            {/* KANAN */}
            <div className="w-full lg:w-[46%] bg-surface p-6 sm:p-10 flex flex-col justify-center">
              <div className="w-full max-w-md mx-auto space-y-4">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-text-secondary hover:text-primary transition-colors font-caption text-caption group"
                >
                  {ms(
                    "arrow_back",
                    "text-[16px] group-hover:-translate-x-0.5 transition-transform",
                  )}
                  <span>Kembali ke Beranda</span>
                </Link>

                <div className="space-y-1">
                  <h2 className="text-[22px] leading-[30px] font-bold text-text-primary tracking-tight">
                    Buat Akun NutriKos
                  </h2>
                  <p className="font-body-default text-body-default text-text-secondary">
                    Daftar gratis dalam 1 menit dan mulai nikmati rekomendasi
                    menu pintar.
                  </p>
                </div>

                {err && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-danger-soft text-danger-accessible font-caption text-caption flex items-center gap-2"
                  >
                    {ms("error", "text-[18px]")}
                    <span>{err}</span>
                  </div>
                )}

                <form className="space-y-3" onSubmit={kirim} noValidate>
                  <div className="space-y-1.5">
                    <label
                      className="block font-label-prominent text-label-prominent text-text-primary"
                      htmlFor="reg-name"
                    >
                      Nama Lengkap
                    </label>
                    <div className="relative flex items-center">
                      {ms(
                        "person",
                        "absolute left-3.5 text-text-disabled text-[20px] pointer-events-none",
                      )}
                      <input
                        id="reg-name"
                        type="text"
                        autoComplete="name"
                        required
                        value={f.nama}
                        onChange={(e) => ubah({ nama: e.target.value })}
                        placeholder="Contoh: Sahal Anwar"
                        className={INPUT}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label
                        className="block font-label-prominent text-label-prominent text-text-primary"
                        htmlFor="reg-email"
                      >
                        Email Kampus atau Pribadi
                      </label>
                      <span className="font-micro text-micro text-primary-container bg-primary-soft px-2 py-0.5 rounded-full font-semibold">
                        Direkomendasikan
                      </span>
                    </div>
                    <div className="relative flex items-center">
                      {ms(
                        "mail",
                        "absolute left-3.5 text-text-disabled text-[20px] pointer-events-none",
                      )}
                      <input
                        id="reg-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={f.email}
                        onChange={(e) => ubah({ email: e.target.value })}
                        placeholder="nama@kampus.ac.id atau email@kamu.com"
                        className={INPUT}
                      />
                    </div>
                    <p className="font-caption text-caption text-text-secondary flex items-center gap-1">
                      {ms("school", "text-[14px] text-logo-block")}
                      Gunakan email kampus jika ingin sinkronisasi komunitas
                      kost.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      className="block font-label-prominent text-label-prominent text-text-primary"
                      htmlFor="reg-password"
                    >
                      Password
                    </label>
                    <div className="relative flex items-center">
                      {ms(
                        "lock",
                        "absolute left-3.5 text-text-disabled text-[20px] pointer-events-none",
                      )}
                      <input
                        id="reg-password"
                        type={lihat1 ? "text" : "password"}
                        autoComplete="new-password"
                        required
                        value={f.sandi}
                        onChange={(e) => ubah({ sandi: e.target.value })}
                        placeholder="Minimal 8 karakter (kombinasi huruf & angka)"
                        className={`${INPUT} pr-11`}
                      />
                      <button
                        type="button"
                        aria-label="Tampilkan atau sembunyikan password"
                        onClick={() => setLihat1((v) => !v)}
                        className="absolute right-3.5 text-text-secondary hover:text-text-primary transition-colors focus:outline-none"
                      >
                        {ms(
                          lihat1 ? "visibility_off" : "visibility",
                          "text-[20px]",
                        )}
                      </button>
                    </div>
                    <div className="pt-1 space-y-1">
                      <div className="flex items-center gap-1.5 w-full">
                        {[1, 2, 3].map((i) => (
                          <div
                            key={i}
                            className={`h-1.5 flex-1 rounded-full ${skor >= i ? warnaBar : "bg-[#e6e8ef]"}`}
                          />
                        ))}
                      </div>
                      <div className="flex items-center justify-between font-caption text-caption">
                        {skor === 3 ? (
                          <span className="text-success-accessible font-medium flex items-center gap-1">
                            {ms("check_circle", "text-[14px]")}
                            Kombinasi huruf besar, kecil &amp; angka terpenuhi
                          </span>
                        ) : (
                          <span className="text-text-secondary">
                            Minimal 8 karakter, huruf besar &amp; kecil, serta
                            angka
                          </span>
                        )}
                        {skor > 0 && (
                          <span
                            className={`${skor === 3 ? "text-success-accessible" : skor === 2 ? "text-warning-accessible" : "text-danger-accessible"} font-bold`}
                          >
                            {label}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label
                        className="block font-label-prominent text-label-prominent text-text-primary"
                        htmlFor="reg-confirm-password"
                      >
                        Konfirmasi Password
                      </label>
                      {cocok && (
                        <span className="font-micro text-micro text-success-accessible bg-success-soft px-2 py-0.5 rounded-full font-semibold flex items-center gap-0.5">
                          {ms("check", "text-[12px]")} Password cocok
                        </span>
                      )}
                      {beda && (
                        <span className="font-micro text-micro text-danger-accessible bg-danger-soft px-2 py-0.5 rounded-full font-semibold">
                          Password belum cocok
                        </span>
                      )}
                    </div>
                    <div className="relative flex items-center">
                      {ms(
                        "lock_reset",
                        "absolute left-3.5 text-text-disabled text-[20px] pointer-events-none",
                      )}
                      <input
                        id="reg-confirm-password"
                        type={lihat2 ? "text" : "password"}
                        autoComplete="new-password"
                        required
                        value={f.ulang}
                        onChange={(e) => ubah({ ulang: e.target.value })}
                        placeholder="Ketik ulang password"
                        className={`${INPUT} pr-11`}
                      />
                      <button
                        type="button"
                        aria-label="Tampilkan atau sembunyikan konfirmasi password"
                        onClick={() => setLihat2((v) => !v)}
                        className="absolute right-3.5 text-text-secondary hover:text-text-primary transition-colors focus:outline-none"
                      >
                        {ms(
                          lihat2 ? "visibility_off" : "visibility",
                          "text-[20px]",
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="pt-1">
                    <label className="flex items-start gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={setuju}
                        onChange={(e) => setSetuju(e.target.checked)}
                        className="mt-1 w-4 h-4 rounded text-rail-blue focus:ring-rail-blue/40 bg-surface-soft cursor-pointer"
                      />
                      <span className="font-caption text-caption text-text-secondary leading-snug">
                        Saya menyetujui{" "}
                        <a
                          href="#"
                          className="text-primary-container font-semibold hover:underline"
                        >
                          Syarat &amp; Ketentuan
                        </a>{" "}
                        serta{" "}
                        <a
                          href="#"
                          className="text-primary-container font-semibold hover:underline"
                        >
                          Kebijakan Privasi
                        </a>{" "}
                        NutriKos.
                      </span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-11 bg-rail-blue hover:bg-primary-hover active:bg-primary text-white font-label-prominent text-label-prominent rounded-xl shadow-[0_2px_8px_rgba(91,116,214,0.3)] transition-all flex items-center justify-center gap-1 group disabled:opacity-60"
                  >
                    <span>
                      {loading ? "Memproses..." : "Buat Akun NutriKos"}
                    </span>
                    {ms(
                      "arrow_forward",
                      "text-[18px] group-hover:translate-x-1 transition-transform",
                    )}
                  </button>
                </form>

                <div className="relative flex items-center justify-center">
                  <div className="w-full h-px bg-[#e6e8ef]" />
                  <span className="absolute px-3 bg-surface font-caption text-caption text-text-secondary">
                    atau daftar dengan
                  </span>
                </div>

                <button
                  type="button"
                  className="w-full h-11 bg-surface-soft hover:bg-surface-variant/70 text-text-primary font-label-prominent text-label-prominent rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <svg
                    className="w-5 h-5"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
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
                  <span>Daftar dengan Google</span>
                </button>

                <div className="text-center pt-1 font-body-default text-body-default text-text-secondary">
                  Sudah punya akun?
                  <Link
                    href="/login"
                    className="font-semibold text-primary-container hover:text-primary transition-colors ml-1 underline decoration-primary-soft underline-offset-4 hover:decoration-primary"
                  >
                    Masuk Sekarang
                  </Link>
                </div>

                <div className="bg-surface-soft rounded-lg p-2 flex items-center justify-center gap-1 text-text-secondary font-caption text-caption">
                  {ms("lock", "text-[16px] text-success")}
                  <span>
                    Data diri aman &amp; preferensi gizi terenkripsi. Tidak
                    dipungut biaya.
                  </span>
                </div>
              </div>
            </div>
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
