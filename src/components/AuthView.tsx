import { FormEvent, useState } from 'react';
import { ArrowRight, Sparkles, UserCheck } from 'lucide-react';
import { StudentProfile } from '../types/playgrid';
import { getInitials } from '../utils/matching';

interface AuthViewProps {
  demoPlayers: StudentProfile[];
  onFirebaseGoogleSignIn: () => Promise<string | null>;
  onDemoGoogleSignIn: (email: string, name: string) => void;
  onSelectDemoPlayer: (playerId: string) => void;
}

export function AuthView({
  demoPlayers,
  onFirebaseGoogleSignIn,
  onDemoGoogleSignIn,
  onSelectDemoPlayer,
}: AuthViewProps) {
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showCustomDemo, setShowCustomDemo] = useState(false);
  const [demoName, setDemoName] = useState('');
  const [demoEmail, setDemoEmail] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  const handleGoogleClick = async () => {
    setAuthError(null);
    setLoadingGoogle(true);
    try {
      const err = await onFirebaseGoogleSignIn();
      if (err) {
        setAuthError(err);
      }
    } finally {
      setLoadingGoogle(false);
    }
  };

  const handleCustomDemoSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = demoEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) return;
    const cleanName =
      demoName.trim() ||
      cleanEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
    onDemoGoogleSignIn(cleanEmail, cleanName);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-6 px-4 sm:px-6">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Campus Hero */}
        <div className="lg:col-span-6 bg-slate-900 text-white rounded-3xl overflow-hidden relative min-h-[220px] lg:min-h-[540px] flex flex-col justify-between p-6 sm:p-8 border border-slate-800">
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
              Match with players around Dehradun for Cricket, Football, Badminton, Basketball, Volleyball, and Table Tennis. Sign in with any Google account—no campus ID required.
            </p>
          </div>
        </div>

        {/* Right Google Sign-In Card */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-emerald-700">
                Open to Any Google Account
              </p>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Sign in to PlayGrid
              </h2>
              <p className="text-sm text-slate-600">
                Use your Google account to create games, join open rosters, and sync your sports profile.
              </p>
            </div>

            {/* Primary Firebase Sign in with Google */}
            <button
              type="button"
              onClick={handleGoogleClick}
              disabled={loadingGoogle}
              className="w-full min-h-[52px] px-5 py-3 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-3 transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
              </span>
              {loadingGoogle ? 'Connecting to Google...' : 'Sign in with Google'}
            </button>

            {authError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2"
              >
                <p className="text-xs font-medium text-amber-900">{authError}</p>
                <button
                  type="button"
                  onClick={() =>
                    onDemoGoogleSignIn('barihasarandeepsingh@gmail.com', 'Sarandeep Singh')
                  }
                  className="min-h-[38px] px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors"
                >
                  Continue with Demo Google Account Sign-In →
                </button>
              </div>
            )}

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-200" />
              <span className="shrink mx-3 text-xs font-medium text-slate-400">
                or preview without popup
              </span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            {/* Instant Demo Google Account Sign-In */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={() =>
                  onDemoGoogleSignIn('barihasarandeepsingh@gmail.com', 'Sarandeep Singh')
                }
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <UserCheck className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                Demo Google Account Sign-In
              </button>

              {!showCustomDemo ? (
                <button
                  type="button"
                  onClick={() => setShowCustomDemo(true)}
                  className="w-full text-center text-xs font-medium text-slate-500 hover:text-slate-900 py-1"
                >
                  Use a custom Google name & email in demo mode
                </button>
              ) : (
                <form
                  onSubmit={handleCustomDemoSubmit}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                >
                  <input
                    type="text"
                    value={demoName}
                    onChange={(e) => setDemoName(e.target.value)}
                    placeholder="Your Display Name"
                    aria-label="Demo Google display name"
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <input
                    type="email"
                    required
                    value={demoEmail}
                    onChange={(e) => setDemoEmail(e.target.value)}
                    placeholder="yourname@gmail.com"
                    aria-label="Demo Google email"
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <button
                    type="submit"
                    className="w-full min-h-[42px] px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    Enter PlayGrid
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Pre-populated Demo Player Profiles */}
          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              Sample Dehradun Player Accounts
            </p>
            <div className="grid grid-cols-2 gap-2">
              {demoPlayers.slice(0, 4).map((player) => (
                <button
                  key={player.id}
                  type="button"
                  onClick={() => onSelectDemoPlayer(player.id)}
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-left flex items-center gap-2.5 transition-colors"
                >
                  <span className="w-7 h-7 rounded-full bg-emerald-600 text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
                    {getInitials(player.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {player.name}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {player.preferredSports[0]} · {player.skillLevel}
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
