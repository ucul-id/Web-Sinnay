import { useState, type FormEvent } from 'react';
import { ArrowLeft, Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import { AdminApiError, claimAdminPasscode, loginAdmin } from '../../services/adminApiClient';
import type { AdminAuthStatus, AdminSession } from '../../types/admin';

interface AdminAuthGateProps {
  authStatus: AdminAuthStatus | null;
  isCheckingStatus: boolean;
  statusError: string | null;
  onRetryStatus: () => void;
  onAuthenticated: (session: AdminSession) => void;
  onBackToSite: () => void;
}

export function AdminAuthGate({
  authStatus,
  isCheckingStatus,
  statusError,
  onRetryStatus,
  onAuthenticated,
  onBackToSite,
}: AdminAuthGateProps) {
  const [username, setUsername] = useState('admin');
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isSetupMode = authStatus?.requiresSetup === true;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedUser = username.trim().toLowerCase();
    const trimmedPass = passcode.trim();

    if (isSetupMode) {
      if (!/^[a-z0-9._-]{3,32}$/.test(trimmedUser)) {
        setErrorMessage('Username harus 3–32 karakter (huruf kecil, angka, titik, _, atau -).');
        return;
      }
      if (trimmedPass.length < 8) {
        setErrorMessage('Kata sandi admin minimal 8 karakter.');
        return;
      }
      if (trimmedPass !== confirmPasscode.trim()) {
        setErrorMessage('Konfirmasi kata sandi tidak cocok.');
        return;
      }
    } else if (!trimmedPass) {
      setErrorMessage('Masukkan kata sandi admin.');
      return;
    }

    setSubmitting(true);
    try {
      const session = isSetupMode
        ? await claimAdminPasscode(trimmedPass, trimmedUser)
        : await loginAdmin(trimmedPass, trimmedUser);
      setPasscode('');
      setConfirmPasscode('');
      onAuthenticated(session);
    } catch (err) {
      if (err instanceof AdminApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Gagal memproses autentikasi admin.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#080909] px-5 py-8 text-[#F4F5F4] sm:px-10">
      <header className="mx-auto flex w-full max-w-[1280px] items-center justify-between">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex min-h-[40px] items-center gap-2 font-mono text-xs tracking-wider text-[#9A9E9B] uppercase transition-colors hover:text-[#B5F71E]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke Website</span>
        </button>
        <span className="font-mono text-[11px] tracking-widest text-[#9A9E9B] uppercase">
          Sinnay Event Creation
        </span>
      </header>

      <main className="mx-auto my-12 w-full max-w-[440px]">
        <div className="border border-white/[0.1] bg-[#0F1110] p-7 sm:p-9">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center border border-[#B5F71E]/30 bg-[#B5F71E]/10 text-[#B5F71E]">
              {isSetupMode ? <ShieldCheck className="h-4 w-4" /> : <KeyRound className="h-4 w-4" />}
            </span>
            <div>
              <p className="font-mono text-[10px] tracking-widest text-[#B5F71E] uppercase">
                Panel Pengelola
              </p>
              <h1 className="font-display text-lg tracking-tight text-[#F4F5F4]">
                {isSetupMode ? 'Aktivasi Akses Admin' : 'Masuk Admin'}
              </h1>
            </div>
          </div>

          {isCheckingStatus ? (
            <div className="mt-8 space-y-3">
              <div className="h-10 animate-pulse bg-white/[0.05]" />
              <div className="h-10 animate-pulse bg-white/[0.05]" />
            </div>
          ) : statusError ? (
            <div className="mt-6 space-y-4">
              <p className="border border-red-500/30 bg-red-500/10 p-3.5 text-xs leading-relaxed text-red-200">
                {statusError}
              </p>
              <button
                type="button"
                onClick={onRetryStatus}
                className="w-full min-h-[44px] border border-white/15 bg-[#161918] px-4 text-xs font-medium tracking-wider text-[#F4F5F4] uppercase transition-colors hover:border-[#B5F71E] hover:text-[#B5F71E]"
              >
                Coba Hubungkan Ulang
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <p className="text-xs leading-relaxed text-[#9A9E9B]">
                {isSetupMode
                  ? 'Tetapkan username dan kata sandi utama (minimal 8 karakter) untuk mengamankan akses panel admin.'
                  : 'Masukkan username dan kata sandi admin untuk mengelola konten, SEO, layout, proyek, dan inquiry.'}
              </p>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-username"
                  className="block font-mono text-[10px] tracking-wider text-[#9A9E9B] uppercase"
                >
                  Username Admin
                </label>
                <input
                  id="admin-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="w-full min-h-[44px] border border-white/[0.12] bg-[#080909] px-3.5 font-mono text-sm text-[#F4F5F4] placeholder:text-[#666B68] focus:border-[#B5F71E] focus:outline-none"
                  disabled={submitting}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-passcode"
                  className="block font-mono text-[10px] tracking-wider text-[#9A9E9B] uppercase"
                >
                  {isSetupMode ? 'Kata Sandi Admin Baru' : 'Kata Sandi Admin'}
                </label>
                <div className="relative">
                  <input
                    id="admin-passcode"
                    type={showPasscode ? 'text' : 'password'}
                    autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder={isSetupMode ? 'Minimal 8 karakter' : 'Masukkan kata sandi'}
                    className="w-full min-h-[44px] border border-white/[0.12] bg-[#080909] pr-11 pl-3.5 text-sm text-[#F4F5F4] placeholder:text-[#666B68] focus:border-[#B5F71E] focus:outline-none"
                    disabled={submitting}
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode((prev) => !prev)}
                    aria-label={showPasscode ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-[#8B908C] transition-colors hover:text-[#F4F5F4]"
                  >
                    {showPasscode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {isSetupMode ? (
                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-passcode-confirm"
                    className="block font-mono text-[10px] tracking-wider text-[#9A9E9B] uppercase"
                  >
                    Ulangi Kata Sandi
                  </label>
                  <input
                    id="admin-passcode-confirm"
                    type={showPasscode ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    placeholder="Ketik ulang kata sandi"
                    className="w-full min-h-[44px] border border-white/[0.12] bg-[#080909] px-3.5 text-sm text-[#F4F5F4] placeholder:text-[#666B68] focus:border-[#B5F71E] focus:outline-none"
                    disabled={submitting}
                  />
                </div>
              ) : null}

              {errorMessage ? (
                <p
                  role="alert"
                  className="border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
                >
                  {errorMessage}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[46px] bg-[#B5F71E] px-5 text-xs font-semibold tracking-wider text-[#080909] uppercase transition-colors hover:bg-[#c8ff4d] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting
                  ? 'Memverifikasi...'
                  : isSetupMode
                    ? 'Tetapkan Akun & Masuk'
                    : 'Masuk Dashboard'}
              </button>
            </form>
          )}
        </div>
      </main>

      <footer className="mx-auto flex w-full max-w-[1280px] items-center justify-between font-mono text-[10px] text-[#666B68] uppercase">
        <span>Sesi Aktif 8 Jam</span>
        <span>Akses Terproteksi</span>
      </footer>
    </div>
  );
}
