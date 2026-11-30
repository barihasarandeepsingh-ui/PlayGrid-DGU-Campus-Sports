import { FormEvent, useState } from 'react';
import { ArrowLeft, KeyRound, RotateCcw, ShieldCheck } from 'lucide-react';
import { StudentProfile } from '../types/playgrid';
import { verifyTotpCode } from '../utils/totp';

interface TwoFactorVerifyViewProps {
  student: StudentProfile;
  onVerified: () => void;
  onResetAuthenticator: (studentId: string) => void;
  onCancel: () => void;
}

export function TwoFactorVerifyView({
  student,
  onVerified,
  onResetAuthenticator,
  onCancel,
}: TwoFactorVerifyViewProps) {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleaned = code.replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setError('Enter the 6-digit code from Google Authenticator.');
      return;
    }

    if (!student.totpSecret || !verifyTotpCode(student.totpSecret, cleaned)) {
      setError('Invalid or expired 6-digit code. Check Google Authenticator and try again.');
      return;
    }

    onVerified();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <p className="text-xs font-semibold text-emerald-700">
            Google Authenticator Verification
          </p>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Enter 6-digit code
          </h1>
          <p className="text-sm text-slate-600">
            Signing in with <strong className="text-slate-900">{student.email}</strong>. Open Google Authenticator and enter the live 6-digit code for PlayGrid.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="totp-login-code" className="block text-xs font-semibold text-slate-700">
              6-Digit Verification Code
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                id="totp-login-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                autoFocus
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                  setError(null);
                }}
                placeholder="000000"
                className="w-full min-h-[52px] pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-display text-2xl font-bold tracking-[0.3em] text-slate-900 tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
          >
            Verify & Sign In
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 space-y-3">
          {!confirmReset ? (
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onCancel}
                className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Change Email
              </button>

              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold text-amber-700 hover:bg-amber-50 flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset Authenticator for testing
              </button>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2.5">
              <p className="text-xs text-amber-900">
                Lost access during testing? Resetting clears the saved Authenticator key for this email so you can sign in or set up a fresh QR code.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onResetAuthenticator(student.id)}
                  className="flex-1 min-h-[40px] px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors"
                >
                  Reset & Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[40px] px-3 py-1.5 rounded-lg border border-amber-300 bg-white text-amber-900 text-xs font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
