import { useEffect, useState, type FormEvent } from 'react';
import { Eye, EyeOff, KeyRound, RotateCcw, ShieldCheck } from 'lucide-react';
import {
  AdminApiError,
  resetAdminCredentialsApi,
  updateAdminCredentialsApi,
} from '../../services/adminApiClient';
import type { AdminAccountInfo, AdminSession } from '../../types/admin';

interface AdminAccountPanelProps {
  token: string;
  account: AdminAccountInfo | null;
  onSessionRefreshed: (nextSession: AdminSession, message: string) => void;
  onCredentialsReset: (message: string) => void;
  onSessionExpired: (message: string) => void;
}

const INPUT_CLASS =
  'w-full min-h-[42px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] placeholder:text-[#666B68] focus:border-[#B5F71E] focus:outline-none';
const LABEL_CLASS = 'mb-1.5 block font-mono text-[10px] tracking-widest text-[#8B908C] uppercase';

function formatModeLabel(mode: AdminAccountInfo['mode'] | undefined): string {
  switch (mode) {
    case 'env':
      return 'Kredensial Environment (.env)';
    case 'claimed':
      return 'Kredensial Kustom (Terenkripsi)';
    default:
      return 'Belum Ditetapkan';
  }
}

export function AdminAccountPanel({
  token,
  account,
  onSessionRefreshed,
  onCredentialsReset,
  onSessionExpired,
}: AdminAccountPanelProps) {
  // Update credentials form state
  const [currentPasscode, setCurrentPasscode] = useState('');
  const [newUsername, setNewUsername] = useState(account?.username ?? 'admin');
  const [newPasscode, setNewPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  // Reset credentials form state (2-step inline confirmation — never window.confirm)
  const [resetCurrentPasscode, setResetCurrentPasscode] = useState('');
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  useEffect(() => {
    if (account?.username) {
      setNewUsername(account.username);
    }
  }, [account?.username]);

  const handleUpdateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setUpdateError(null);

    const trimmedUser = newUsername.trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,32}$/.test(trimmedUser)) {
      setUpdateError(
        'Username harus 3–32 karakter (huruf kecil, angka, titik, garis bawah, atau strip).',
      );
      return;
    }

    if (!currentPasscode.trim()) {
      setUpdateError('Masukkan kata sandi saat ini untuk verifikasi.');
      return;
    }

    if (newPasscode && newPasscode.length < 8) {
      setUpdateError('Kata sandi baru minimal 8 karakter.');
      return;
    }

    if (newPasscode && newPasscode !== confirmPasscode) {
      setUpdateError('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }

    setIsUpdating(true);
    try {
      const { message, session } = await updateAdminCredentialsApi(token, {
        currentPasscode: currentPasscode.trim(),
        newUsername: trimmedUser,
        newPasscode: newPasscode.trim() || undefined,
      });
      setCurrentPasscode('');
      setNewPasscode('');
      setConfirmPasscode('');
      onSessionRefreshed(session, message);
    } catch (err) {
      if (err instanceof AdminApiError && err.statusCode === 401) {
        onSessionExpired(err.message);
        return;
      }
      setUpdateError(err instanceof Error ? err.message : 'Gagal memperbarui akun admin.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleResetConfirm = async () => {
    setResetError(null);
    if (!resetCurrentPasscode.trim()) {
      setResetError('Masukkan kata sandi saat ini sebelum melakukan reset.');
      setConfirmingReset(false);
      return;
    }

    setIsResetting(true);
    try {
      const result = await resetAdminCredentialsApi(token, resetCurrentPasscode.trim());
      setResetCurrentPasscode('');
      setConfirmingReset(false);
      onCredentialsReset(result.message);
    } catch (err) {
      if (err instanceof AdminApiError && err.statusCode === 401) {
        onSessionExpired(err.message);
        return;
      }
      setResetError(err instanceof Error ? err.message : 'Gagal mereset akun admin.');
      setConfirmingReset(false);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Current Account Summary */}
      <section className="grid gap-4 border border-white/[0.09] bg-[#0F1110] p-5 sm:grid-cols-3">
        <div>
          <p className="font-mono text-[10px] tracking-widest text-[#7E8380] uppercase">
            Username Aktif
          </p>
          <p className="mt-2 font-mono text-sm text-[#B5F71E]">{account?.username ?? 'admin'}</p>
        </div>
        <div>
          <p className="font-mono text-[10px] tracking-widest text-[#7E8380] uppercase">
            Status Kredensial
          </p>
          <p className="mt-2 text-xs text-[#E6E8E6]">{formatModeLabel(account?.mode)}</p>
        </div>
        <div>
          <p className="font-mono text-[10px] tracking-widest text-[#7E8380] uppercase">
            Terakhir Diperbarui
          </p>
          <p className="mt-2 font-mono text-xs text-[#9A9E9B]">
            {account?.updatedAt
              ? new Date(account.updatedAt).toLocaleString('id-ID')
              : 'Menggunakan konfigurasi awal'}
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Form 1: Change Username & Password */}
        <section className="border border-white/[0.09] bg-[#0F1110] p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
            <div className="flex items-center gap-2.5">
              <KeyRound className="h-4 w-4 text-[#B5F71E]" />
              <div>
                <h2 className="font-display text-sm text-[#F4F5F4]">
                  Ubah Username & Kata Sandi
                </h2>
                <p className="mt-0.5 text-xs text-[#8B908C]">
                  Kata sandi dienkripsi menggunakan scrypt dan sesi token baru otomatis diterbitkan.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords((prev) => !prev)}
              className="inline-flex h-8 w-8 items-center justify-center border border-white/[0.12] text-[#9A9E9B] hover:text-[#F4F5F4]"
              aria-label={showPasswords ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
            >
              {showPasswords ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          </div>

          <form onSubmit={handleUpdateSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="acc-current-pass" className={LABEL_CLASS}>
                Kata Sandi Saat Ini (Wajib)
              </label>
              <input
                id="acc-current-pass"
                type={showPasswords ? 'text' : 'password'}
                value={currentPasscode}
                onChange={(e) => setCurrentPasscode(e.target.value)}
                autoComplete="current-password"
                placeholder="Masukkan kata sandi admin saat ini"
                className={INPUT_CLASS}
                required
              />
            </div>

            <div>
              <label htmlFor="acc-new-user" className={LABEL_CLASS}>
                Username Baru
              </label>
              <input
                id="acc-new-user"
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                autoComplete="username"
                placeholder="admin"
                className={INPUT_CLASS}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="acc-new-pass" className={LABEL_CLASS}>
                  Kata Sandi Baru (Opsional jika hanya ganti username)
                </label>
                <input
                  id="acc-new-pass"
                  type={showPasswords ? 'text' : 'password'}
                  value={newPasscode}
                  onChange={(e) => setNewPasscode(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Minimal 8 karakter"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="acc-confirm-pass" className={LABEL_CLASS}>
                  Ulangi Kata Sandi Baru
                </label>
                <input
                  id="acc-confirm-pass"
                  type={showPasswords ? 'text' : 'password'}
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Ketik ulang sandi baru"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            {updateError ? (
              <p
                role="alert"
                className="border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
              >
                {updateError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={isUpdating}
              className="inline-flex min-h-[42px] items-center gap-2 bg-[#B5F71E] px-5 text-xs font-semibold tracking-wide text-[#080909] uppercase transition-colors hover:bg-[#c8ff4d] disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{isUpdating ? 'Menyimpan...' : 'Simpan Kredensial Baru'}</span>
            </button>
          </form>
        </section>

        {/* Form 2: Reset User & Password */}
        <section className="border border-red-500/25 bg-[#0F1110] p-6 lg:col-span-5">
          <div className="flex items-center gap-2.5 border-b border-white/[0.08] pb-4">
            <RotateCcw className="h-4 w-4 text-red-300" />
            <div>
              <h2 className="font-display text-sm text-[#F4F5F4]">Reset User & Password</h2>
              <p className="mt-0.5 text-xs text-[#8B908C]">
                Hapus kredensial tersimpan dan kembalikan halaman login ke mode aktivasi/default.
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <p className="text-xs leading-relaxed text-[#9A9E9B]">
              Setelah direset, sesi Anda akan segera ditutup dan Anda dapat menetapkan username
              serta kata sandi baru dari layar Aktivasi Akses Admin (atau kembali menggunakan{' '}
              <code className="text-[#E6E8E6]">ADMIN_PASSCODE</code> dari server jika diatur).
            </p>

            <div>
              <label htmlFor="acc-reset-pass" className={LABEL_CLASS}>
                Verifikasi Kata Sandi Saat Ini
              </label>
              <input
                id="acc-reset-pass"
                type={showPasswords ? 'text' : 'password'}
                value={resetCurrentPasscode}
                onChange={(e) => setResetCurrentPasscode(e.target.value)}
                placeholder="Masukkan kata sandi untuk konfirmasi"
                className={INPUT_CLASS}
              />
            </div>

            {resetError ? (
              <p
                role="alert"
                className="border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
              >
                {resetError}
              </p>
            ) : null}

            {confirmingReset ? (
              <div className="space-y-3 border border-red-500/35 bg-red-500/10 p-4">
                <p className="text-xs text-red-200">
                  Konfirmasi: Yakin ingin mereset username & password admin sekarang?
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isResetting}
                    onClick={handleResetConfirm}
                    className="min-h-[38px] bg-red-500 px-4 font-mono text-[11px] font-semibold text-white uppercase hover:bg-red-400 disabled:opacity-60"
                  >
                    {isResetting ? 'Mereset...' : 'Ya, Reset Sekarang'}
                  </button>
                  <button
                    type="button"
                    disabled={isResetting}
                    onClick={() => setConfirmingReset(false)}
                    className="min-h-[38px] border border-white/15 px-4 font-mono text-[11px] text-[#C6CAC7] uppercase hover:text-white"
                  >
                    Batal
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setResetError(null);
                  if (!resetCurrentPasscode.trim()) {
                    setResetError('Masukkan kata sandi saat ini terlebih dahulu.');
                    return;
                  }
                  setConfirmingReset(true);
                }}
                className="inline-flex min-h-[42px] items-center gap-2 border border-red-500/45 bg-red-500/10 px-4 text-xs font-semibold tracking-wide text-red-200 uppercase transition-colors hover:bg-red-500/20"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset User & Password</span>
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
