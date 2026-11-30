import { FormEvent, useState } from 'react';
import { ArrowRight, Mail, ShieldCheck } from 'lucide-react';
import { StudentProfile } from '../types/playgrid';
import { getInitials } from '../utils/matching';

interface AuthViewProps {
  demoPlayers: StudentProfile[];
  onContinueWithEmail: (email: string) => void;
  onDemoLogin: (playerId: string) => void;
}

export function AuthView({
  demoPlayers,
  onContinueWithEmail,
  onDemoLogin,
}: AuthViewProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Enter a valid email address.');
      return;
    }
    onContinueWithEmail(cleanEmail);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-6 px-4 sm:px-6">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Editorial / Campus Hero Column */}
        <div className="lg:col-span-6 bg-slate-900 text-white rounded-3xl overflow-hidden relative min-h-[210px] lg:min-h-[540px] flex flex-col justify-between p-6 sm:p-8 border border-slate-800">
          {!imgFailed && (
            <img
              src="/src/assets/images/dgu_campus_sports_hero_1796056944423.jpg"
              alt="Players playing football and badminton on a Dehradun campus ground"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-55"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/35"
          />

          <div className="relative z-10 flex items-center justify-between">
            <span className="font-display text-2xl font-bold tracking-tight text-white">
              PlayGrid
            </span>
            <span className="text-xs font-medium text-emerald-300">
              Dehradun & Nearby Campuses
            </span>
          </div>

          <div className="relative z-10 space-y-3 pt-10">
            <p className="text-xs font-semibold text-emerald-300">
              Casual Sports Player Matching
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-bold leading-[1.15] [text-wrap:balance]">
              From wanting to play to an active game roster in seconds.
            </h1>
            <p className="text-sm text-slate-200 max-w-md leading-relaxed">
              Find players around Dehradun for Cricket, Football, Badminton, Basketball, Volleyball, and Table Tennis. Sign in with any email and Google Authenticator—no passwords or campus IDs needed.
            </p>
          </div>
        </div>

        {/* Right Email + Google Authenticator Card */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Passwordless Email + Google Authenticator</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Sign in to PlayGrid
              </h2>
              <p className="text-sm text-slate-600">
                Enter any email address to link Google Authenticator or verify your 6-digit code.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError(null);
                    }}
                    placeholder="you@example.com"
                    className="w-full min-h-[48px] pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                Continue with Email
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </div>

          {/* Quick Demo Player Login */}
          <div className="pt-5 border-t border-slate-100 space-y-3">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500">
                Testing in AI Studio? Jump straight in:
              </p>
              {demoPlayers[0] && (
                <button
                  type="button"
                  onClick={() => onDemoLogin(demoPlayers[0].id)}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  Quick Demo Player Login ({demoPlayers[0].name})
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {demoPlayers.slice(0, 4).map((player) => (
                <button
                  key={player.id}
                  type="button"
                  onClick={() => onDemoLogin(player.id)}
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-left flex items-center gap-2.5 transition-colors"
                >
                  <span className="w-7 h-7 rounded-full bg-emerald-600 text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
                    {getInitials(player.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate flex items-center gap-1">
                      <span className="truncate">{player.name}</span>
                      {player.twoFactorEnabled && (
                        <ShieldCheck className="w-3 h-3 text-emerald-700 shrink-0" aria-hidden="true" />
                      )}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {player.twoFactorEnabled ? '2FA Active' : player.preferredSports[0]}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
