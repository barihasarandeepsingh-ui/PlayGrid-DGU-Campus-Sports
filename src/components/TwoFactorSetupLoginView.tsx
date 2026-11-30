import { FormEvent, useState } from 'react';
import { ArrowLeft, Check, Copy, KeyRound, RefreshCw, ShieldCheck } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { generateTotpSetup, TotpSetupData, verifyTotpCode } from '../utils/totp';

interface TwoFactorSetupLoginViewProps {
  email: string;
  onCompleteSetup: (secretBase32: string) => void;
  onCancel: () => void;
}

export function TwoFactorSetupLoginView({
  email,
  onCompleteSetup,
  onCancel,
}: TwoFactorSetupLoginViewProps) {
  const [setupData, setSetupData] = useState<TotpSetupData>(() =>
    generateTotpSetup(email)
  );
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);

  const handleCopyKey = async () => {
    try {
      await navigator.clipboard.writeText(setupData.secretBase32);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    } catch {
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    }
  };

  const handleRegenerate = () => {
    setSetupData(generateTotpSetup(email));
    setCode('');
    setError(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleaned = code.replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setError('Enter the 6-digit code shown in your Google Authenticator app.');
      return;
    }

    if (!verifyTotpCode(setupData.secretBase32, cleaned)) {
      setError('Code did not match. Ensure your phone clock is automatic and enter the latest 6 digits.');
      return;
    }

    onCompleteSetup(setupData.secretBase32);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 py-8">
      <div className="max-w-lg w-full bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            </div>
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Change Email
            </button>
          </div>
          <p className="text-xs font-semibold text-emerald-700">
            First-Time Setup · {email}
          </p>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Link Google Authenticator
          </h1>
          <p className="text-sm text-slate-600">
            Scan this QR code in Google Authenticator (or paste the setup key), then enter the 6-digit code to finish signing in.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <div className="p-2.5 bg-white border border-slate-200 rounded-2xl shrink-0">
            <QRCodeSVG
              value={setupData.otpauthUri}
              size={164}
              level="M"
              includeMargin={true}
            />
          </div>

          <div className="space-y-2.5 w-full min-w-0">
            <p className="text-xs font-semibold text-slate-700">
              Manual Setup Key (Base32)
            </p>
            <code className="block px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-mono text-slate-900 break-all select-all">
              {setupData.secretBase32}
            </code>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyKey}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800 flex items-center gap-1.5"
              >
                {copiedKey ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    Copied Key
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                    Copy Key
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleRegenerate}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                New Key
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              PlayGrid:{email} · 30s TOTP
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="setup-login-code" className="block text-xs font-semibold text-slate-700">
              Enter 6-digit code from Google Authenticator
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                id="setup-login-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                  setError(null);
                }}
                placeholder="123456"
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
            Verify Code & Complete Login
          </button>
        </form>
      </div>
    </div>
  );
}
