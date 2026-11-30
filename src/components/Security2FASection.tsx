import { FormEvent, useState } from 'react';
import { Check, Copy, LogOut, RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { StudentProfile } from '../types/playgrid';
import { generateTotpSetup, TotpSetupData, verifyTotpCode } from '../utils/totp';

interface Security2FASectionProps {
  activeStudent: StudentProfile;
  onEnable2FA: (secretBase32: string) => void;
  onDisable2FA: () => void;
  onSignOutToTest2FA: () => void;
}

export function Security2FASection({
  activeStudent,
  onEnable2FA,
  onDisable2FA,
  onSignOutToTest2FA,
}: Security2FASectionProps) {
  const [setupData, setSetupData] = useState<TotpSetupData | null>(null);
  const [verifyCode, setVerifyCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);

  const accountLabel = activeStudent.email;

  const handleStartSetup = () => {
    setError(null);
    setVerifyCode('');
    setSetupData(generateTotpSetup(accountLabel));
  };

  const handleCopyKey = async () => {
    if (!setupData) return;
    try {
      await navigator.clipboard.writeText(setupData.secretBase32);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    } catch {
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    }
  };

  const handleConfirmEnable = (e: FormEvent) => {
    e.preventDefault();
    if (!setupData) return;
    setError(null);

    const cleaned = verifyCode.replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setError('Enter the 6-digit code shown in Google Authenticator.');
      return;
    }

    if (!verifyTotpCode(setupData.secretBase32, cleaned)) {
      setError('Code did not match. Make sure your phone clock is synced and enter the latest 6-digit code.');
      return;
    }

    onEnable2FA(setupData.secretBase32);
    setSetupData(null);
    setVerifyCode('');
  };

  const handleToggleSwitch = () => {
    if (activeStudent.twoFactorEnabled) {
      onDisable2FA();
      setSetupData(null);
      setError(null);
    } else if (setupData) {
      setSetupData(null);
      setError(null);
    } else {
      handleStartSetup();
    }
  };

  return (
    <section
      className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4"
      aria-labelledby="security-2fa-heading"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {activeStudent.twoFactorEnabled ? (
              <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-slate-500 shrink-0" aria-hidden="true" />
            )}
            <h2
              id="security-2fa-heading"
              className="font-display text-lg font-semibold text-slate-900"
            >
              Security & Google Authenticator (2FA)
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600">
            {activeStudent.twoFactorEnabled
              ? `Protected with TOTP 2FA for ${accountLabel}. Subsequent logins require a 6-digit code.`
              : 'Protect your PlayGrid account by linking the Google Authenticator mobile app.'}
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={activeStudent.twoFactorEnabled || Boolean(setupData)}
          onClick={handleToggleSwitch}
          className="min-h-[44px] px-2 flex items-center gap-2.5 self-start sm:self-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-xl"
        >
          <span
            className={`text-xs font-semibold whitespace-nowrap ${
              activeStudent.twoFactorEnabled ? 'text-emerald-700' : 'text-slate-600'
            }`}
          >
            {activeStudent.twoFactorEnabled ? 'Enabled' : setupData ? 'Setting up' : 'Disabled'}
          </span>
          <span
            aria-hidden="true"
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              activeStudent.twoFactorEnabled
                ? 'bg-emerald-600'
                : setupData
                ? 'bg-emerald-400'
                : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                activeStudent.twoFactorEnabled || setupData
                  ? 'translate-x-6'
                  : 'translate-x-1'
              }`}
            />
          </span>
        </button>
      </div>

      {activeStudent.twoFactorEnabled ? (
        <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-3">
          <p className="text-xs sm:text-sm text-emerald-900">
            Google Authenticator is verified and active. Sign out to test the 6-digit login challenge with your phone.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onSignOutToTest2FA}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Sign Out & Test 2FA Login
            </button>
            <button
              type="button"
              onClick={onDisable2FA}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
            >
              Disable 2FA
            </button>
          </div>
        </div>
      ) : !setupData ? (
        <div className="pt-1">
          <button
            type="button"
            onClick={handleStartSetup}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
          >
            Set Up Google Authenticator (2FA)
          </button>
        </div>
      ) : (
        <div className="border-t border-slate-100 pt-4 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            <div className="md:col-span-5 flex flex-col items-center justify-center p-4 bg-white border border-slate-200 rounded-2xl space-y-2.5">
              <QRCodeSVG
                value={setupData.otpauthUri}
                size={180}
                level="M"
                includeMargin={true}
              />
              <p className="text-[11px] text-slate-500 text-center">
                Scan with Google Authenticator app
              </p>
            </div>

            <div className="md:col-span-7 space-y-4">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-700">
                  1. Scan QR code or enter manual setup key
                </p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-900 break-all select-all">
                    {setupData.secretBase32}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyKey}
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 flex items-center gap-1.5 shrink-0"
                  >
                    {copiedKey ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-slate-500" aria-hidden="true" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500">
                  Account: PlayGrid:{accountLabel} · Time-based (30s)
                </p>
              </div>

              <form onSubmit={handleConfirmEnable} className="space-y-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="setup-totp-code"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    2. Enter the 6-digit code to activate 2FA
                  </label>
                  <input
                    id="setup-totp-code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={verifyCode}
                    onChange={(e) => {
                      setVerifyCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                      setError(null);
                    }}
                    placeholder="123456"
                    className="w-full min-h-[48px] px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 font-display text-xl font-bold tracking-[0.25em] text-slate-900 tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                    {error}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="submit"
                    className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
                  >
                    Confirm & Enable 2FA
                  </button>

                  <button
                    type="button"
                    onClick={handleStartSetup}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-medium flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    New Key
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSetupData(null);
                      setError(null);
                    }}
                    className="min-h-[44px] px-3 py-2 text-xs font-medium text-slate-500 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
