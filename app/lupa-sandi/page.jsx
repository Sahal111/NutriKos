"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { kirimResetSandi } from "@/lib/auth";

const ms = (nama, kelas = "", style) => (
  <span className={`material-symbols-outlined ${kelas}`} style={style}>
    {nama}
  </span>
);

const WAKTU_KIRIM_ULANG = 59;

export default function LupaSandi() {
  const [email, setEmail] = useState("");
  const [err, setErr] = useState("");
  const [terkirim, setTerkirim] = useState(false);
  const [loading, setLoading] = useState(false);
  const [detik, setDetik] = useState(0); // hitung mundur kirim ulang

  useEffect(() => {
    if (detik <= 0) return;
    const t = setTimeout(() => setDetik((d) => d - 1), 1000);
    return () => clearTimeout(t);
  }, [detik]);

  const kirim = async (e) => {
    e?.preventDefault();
    if (!email) return;
    setErr("");
    setLoading(true);
    try {
      await kirimResetSandi(email);
      setTerkirim(true);
      setDetik(WAKTU_KIRIM_ULANG);
    } catch (x) {
      setErr(x.message);
    }
    setLoading(false);
  };

  const bisaKirimUlang = detik <= 0;

  return (
    <div className="bg-inverse-on-surface font-body-default text-body-default text-on-surface min-h-screen flex flex-col justify-between selection:bg-pill-active-bg selection:text-text-primary">
      <header className="w-full flex items-center justify-between py-5 px-4 md:px-10 max-w-7xl mx-auto">
        <Link
          href="/login"
          className="flex items-center gap-2 group focus:outline-none focus:ring-2 focus:ring-primary-container focus:ring-offset-2 rounded-lg transition-transform"
        >
          <div className="w-10 h-10 rounded-xl bg-logo-block flex items-center justify-center text-white shadow-[0_1px_4px_rgba(27,33,80,0.08)] group-hover:bg-primary transition-colors">
            {ms("local_dining", "text-[22px]")}
          </div>
          <div className="flex flex-col">
            <span className="font-h4 text-h4 text-text-primary tracking-tight leading-none">
              NutriKos
            </span>
            <span className="font-micro text-micro text-text-secondary uppercase tracking-widest mt-0.5">
              Nutrition &amp; Budget AI
            </span>
          </div>
        </Link>
        <div className="flex items-center gap-1 text-text-secondary">
          {ms("verified_user", "text-[18px] text-success")}
          <span className="font-caption text-caption text-text-secondary hidden sm:inline-block">
            Encrypted Auth Session
          </span>
        </div>
      </header>

      <main className="w-full flex-1 flex items-center justify-center px-4 py-5 max-w-7xl mx-auto">
        <div className="flex flex-col w-full items-center justify-center py-2 sm:py-4">
          <div className="w-full max-w-[520px] bg-surface rounded-[24px] shadow-[0_4px_24px_rgba(27,33,80,0.06)] p-6 sm:p-10 relative overflow-hidden transition-all duration-300">
            <div className="flex items-center justify-between w-full mb-6">
              <Link
                href="/login"
                className="inline-flex items-center gap-1 text-secondary hover:text-primary transition-colors text-caption font-caption group"
              >
                {ms(
                  "arrow_back",
                  "text-[18px] transition-transform group-hover:-translate-x-1",
                )}
                <span>Kembali ke Masuk</span>
              </Link>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-soft text-primary-container text-micro font-micro tracking-wide">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
                <span>Pemulihan Akses Akun</span>
              </div>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="relative w-16 h-16 rounded-2xl bg-primary-soft flex items-center justify-center text-primary-container shadow-sm mb-4">
                {ms("lock_reset", "text-[32px]")}
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-surface flex items-center justify-center shadow-sm">
                  {ms("vpn_key", "text-[14px] text-secondary")}
                </div>
              </div>
              <h1 className="text-[22px] leading-[30px] font-bold text-text-primary mb-1 tracking-tight">
                Lupa Password?
              </h1>
              <p className="font-body-default text-body-default text-text-secondary max-w-[420px] leading-relaxed">
                Jangan khawatir! Masukkan alamat email yang terdaftar pada akun
                NutriKos kamu. Kami akan mengirimkan tautan aman untuk mengatur
                ulang password.
              </p>
            </div>

            {terkirim && (
              <div
                role="status"
                className="mt-5 p-4 rounded-2xl bg-success-soft text-success-accessible transition-all duration-300"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-surface flex-shrink-0 flex items-center justify-center text-success shadow-sm">
                    {ms("check_circle", "text-[20px]", {
                      fontVariationSettings: "'FILL' 1",
                    })}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-h4 text-h4 text-text-primary leading-tight">
                      Tautan Berhasil Dikirim!
                    </h4>
                    <p className="font-body-default text-body-default text-text-secondary mt-1 text-xs">
                      Periksa folder{" "}
                      <strong className="text-text-primary font-semibold">
                        Kotak Masuk
                      </strong>{" "}
                      atau{" "}
                      <strong className="text-text-primary font-semibold">
                        Spam
                      </strong>{" "}
                      pada email kamu. Tautan verifikasi ini kedaluwarsa dalam
                      30 menit.
                    </p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2 bg-surface-soft p-3 rounded-xl">
                      <span className="font-caption text-caption text-text-secondary flex items-center gap-1">
                        {ms("timer", "text-[15px] text-text-disabled")}
                        Kirim ulang tersedia dalam:
                      </span>
                      <button
                        type="button"
                        disabled={!bisaKirimUlang || loading}
                        onClick={() => kirim()}
                        className={`font-caption text-caption font-semibold transition-colors flex items-center gap-1 ${
                          bisaKirimUlang
                            ? "text-secondary cursor-pointer hover:underline"
                            : "text-text-disabled cursor-not-allowed"
                        }`}
                      >
                        <span>
                          {bisaKirimUlang
                            ? "Kirim Ulang Sekarang"
                            : `${detik} detik`}
                        </span>
                        {ms("refresh", "text-[14px]")}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {err && (
              <div
                role="alert"
                className="mt-5 p-3 rounded-xl bg-danger-soft text-danger-accessible font-caption text-caption flex items-center gap-2"
              >
                {ms("error", "text-[18px]")}
                <span>{err}</span>
              </div>
            )}

            <form
              className="mt-5 flex flex-col gap-4"
              onSubmit={kirim}
              noValidate
            >
              <div className="flex flex-col gap-1.5">
                <label
                  className="font-label-prominent text-label-prominent text-text-primary flex items-center justify-between"
                  htmlFor="recoveryEmail"
                >
                  <span>Email Kampus atau Pribadi</span>
                  <span className="font-micro text-micro text-text-secondary font-normal uppercase tracking-wider">
                    Wajib Diisi
                  </span>
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 flex items-center pointer-events-none text-text-secondary">
                    {ms("alternate_email", "text-[20px]")}
                  </div>
                  <input
                    id="recoveryEmail"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@kampus.ac.id atau email@kamu.com"
                    className="w-full h-12 pl-11 pr-4 rounded-xl bg-surface-soft text-text-primary placeholder:text-text-disabled font-body-default text-body-default focus:bg-surface focus:outline-none focus:ring-2 focus:ring-secondary focus:ring-offset-1 transition-all"
                  />
                </div>
                <p className="font-caption text-caption text-text-secondary mt-0.5 flex items-center gap-1">
                  {ms("info", "text-[13px] text-text-secondary")}
                  Pastikan email aktif dan sesuai dengan yang digunakan saat
                  mendaftar NutriKos.
                </p>
              </div>
              <button
                type="submit"
                disabled={loading}
                className={`w-full h-12 px-6 rounded-xl bg-secondary hover:bg-primary-hover active:bg-primary-container text-white font-label-prominent text-label-prominent flex items-center justify-center gap-2 shadow-[0_2px_8px_rgba(91,123,224,0.25)] hover:shadow-[0_4px_16px_rgba(91,123,224,0.32)] transition-all cursor-pointer ${
                  loading ? "opacity-80 cursor-not-allowed" : ""
                }`}
              >
                {loading ? (
                  <>
                    <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Mengirim Instruksi...</span>
                  </>
                ) : (
                  <>
                    <span>
                      {terkirim
                        ? "Kirim Ulang Tautan"
                        : "Kirim Tautan Reset Password"}
                    </span>
                    {ms("send", "text-[18px]")}
                  </>
                )}
              </button>
            </form>

            <div className="mt-5 p-3 rounded-2xl bg-surface-soft flex items-start gap-2 text-text-secondary">
              <div className="p-1 rounded-lg bg-surface flex-shrink-0 text-text-secondary shadow-sm">
                {ms("verified", "text-[18px]")}
              </div>
              <div className="flex flex-col">
                <span className="font-micro text-micro uppercase tracking-wider text-text-primary font-bold">
                  Privasi &amp; Keamanan Akun
                </span>
                <p className="font-caption text-caption text-text-secondary mt-0.5 leading-relaxed">
                  Demi menjaga keamanan akun mahasiswa &amp; anak kos, NutriKos
                  tidak akan menampilkan apakah email terdaftar atau tidak di
                  sistem publik. Jika akun ditemukan, instruksi reset akan
                  langsung dikirim ke kotak masuk email kamu.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 flex flex-col items-center gap-3 text-center">
              <div className="font-body-default text-body-default text-text-secondary">
                Ingat kembali password kamu?{" "}
                <Link
                  href="/login"
                  className="text-primary-container font-semibold hover:text-primary transition-colors ml-1 inline-flex items-center group"
                >
                  <span>Masuk Sekarang</span>
                  {ms(
                    "chevron_right",
                    "text-[16px] group-hover:translate-x-0.5 transition-transform",
                  )}
                </Link>
              </div>
              <div className="flex items-center gap-2 text-micro font-micro text-text-secondary">
                <span>Butuh bantuan lebih lanjut?</span>
                <a
                  href="#"
                  className="text-secondary font-semibold hover:text-primary transition-colors underline decoration-dotted underline-offset-4"
                >
                  Hubungi Tim Bantuan NutriKos
                </a>
              </div>
            </div>

            <div className="absolute -top-12 -right-12 w-28 h-28 bg-primary-soft/50 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-24 h-24 bg-pill-active-bg/40 rounded-full blur-xl pointer-events-none" />
          </div>
        </div>
      </main>

      <footer className="w-full py-5 px-4 md:px-10 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <p className="font-caption text-caption text-text-secondary">
            © 2025 NutriKos Technologies Inc. All rights reserved.
          </p>
          <div className="flex items-center gap-5 text-text-secondary">
            <a
              href="#"
              className="font-caption text-caption text-text-secondary hover:text-text-primary transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href="#"
              className="font-caption text-caption text-text-secondary hover:text-text-primary transition-colors"
            >
              Terms of Service
            </a>
            <a
              href="#"
              className="font-caption text-caption text-text-secondary hover:text-text-primary transition-colors"
            >
              Support
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
