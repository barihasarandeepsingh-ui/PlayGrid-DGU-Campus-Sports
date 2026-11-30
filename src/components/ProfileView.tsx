import { FormEvent, useEffect, useState } from 'react';
import { Check, LogOut, MessageSquarePlus, RotateCcw } from 'lucide-react';
import { PLAY_WINDOWS, SKILL_LEVELS, SPORTS } from '../data/seedData';
import { PlayWindow, SkillLevel, Sport, StudentProfile } from '../types/playgrid';
import { getInitials } from '../utils/matching';

interface ProfileViewProps {
  students: StudentProfile[];
  activeStudent: StudentProfile;
  onSelectStudent: (studentId: string) => void;
  onUpdateProfile: (updated: StudentProfile) => void;
  onSignOut: () => void;
  onResetDemoData: () => void;
  onOpenFeedback: () => void;
}

export function ProfileView({
  students,
  activeStudent,
  onSelectStudent,
  onUpdateProfile,
  onSignOut,
  onResetDemoData,
  onOpenFeedback,
}: ProfileViewProps) {
  const [name, setName] = useState(activeStudent.name);
  const [preferredSports, setPreferredSports] = useState<Sport[]>(
    activeStudent.preferredSports
  );
  const [skillLevel, setSkillLevel] = useState<SkillLevel>(activeStudent.skillLevel);
  const [preferredWindows, setPreferredWindows] = useState<PlayWindow[]>(
    activeStudent.preferredWindows
  );
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    setName(activeStudent.name);
    setPreferredSports(activeStudent.preferredSports);
    setSkillLevel(activeStudent.skillLevel);
    setPreferredWindows(activeStudent.preferredWindows);
  }, [activeStudent]);

  const toggleSport = (sport: Sport) => {
    setPreferredSports((prev) => {
      if (prev.includes(sport)) {
        return prev.length > 1 ? prev.filter((s) => s !== sport) : prev;
      }
      return [...prev, sport];
    });
  };

  const toggleWindow = (win: PlayWindow) => {
    setPreferredWindows((prev) => {
      if (prev.includes(win)) {
        return prev.length > 1 ? prev.filter((w) => w !== win) : prev;
      }
      return [...prev, win];
    });
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onUpdateProfile({
      ...activeStudent,
      name: name.trim(),
      preferredSports,
      skillLevel,
      preferredWindows,
      profileCompleted: true,
    });

    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2200);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-emerald-700">
            Signed in via {activeStudent.authProvider === 'firebase-google' ? 'Google Auth (Firebase)' : 'Demo Google Account'} · {activeStudent.email}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Player Sports Profile
          </h1>
          <p className="text-sm text-slate-600">
            Customize your sports, skill level, and play windows to power Smart Player Matching.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start">
          <button
            type="button"
            onClick={onOpenFeedback}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <MessageSquarePlus className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            Pilot Feedback
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-slate-700 text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Sports Profile Editor Form */}
      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="profile-name" className="block text-xs font-semibold text-slate-700">
              Display Name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aarav Bisht"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-700">Google Account Email</p>
            <div className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-100 text-sm text-slate-600 flex items-center truncate">
              {activeStudent.email}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-700">
            Preferred Sports (used for Smart Match)
          </p>
          <div className="flex flex-wrap gap-2">
            {SPORTS.map((sport) => {
              const selected = preferredSports.includes(sport);
              return (
                <button
                  key={sport}
                  type="button"
                  onClick={() => toggleSport(sport)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-colors ${
                    selected
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {sport}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700">Skill Level</p>
            <div className="grid grid-cols-3 gap-2">
              {SKILL_LEVELS.map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setSkillLevel(level)}
                  className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap ${
                    skillLevel === level
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700">Preferred Play Windows</p>
            <div className="grid grid-cols-3 gap-2">
              {PLAY_WINDOWS.map((win) => {
                const selected = preferredWindows.includes(win);
                return (
                  <button
                    key={win}
                    type="button"
                    onClick={() => toggleWindow(win)}
                    className={`min-h-[44px] px-2 py-2 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap ${
                      selected
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {win}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          {activeStudent.authProvider === 'demo-google' ? (
            <button
              type="button"
              onClick={onResetDemoData}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 flex items-center justify-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Demo Data
            </button>
          ) : (
            <span className="text-xs text-slate-500">
              Synced with Cloud Firestore
            </span>
          )}

          <button
            type="submit"
            className="min-h-[44px] px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            {savedBanner ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                Saved & Feed Updated
              </>
            ) : (
              'Save Sports Preferences'
            )}
          </button>
        </div>
      </form>

      {/* Demo Account Switcher */}
      {activeStudent.authProvider === 'demo-google' && (
        <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3.5">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Switch Demo Google Account
            </h2>
            <p className="text-xs text-slate-500">
              Test Smart Match cues and multi-player joining across sample profiles.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {students.map((student) => {
              const isSelected = student.id === activeStudent.id;
              return (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => onSelectStudent(student.id)}
                  className={`min-h-[56px] p-3.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors ${
                    isSelected
                      ? 'bg-emerald-50/80 border-emerald-600'
                      : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100/80'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-full text-xs font-semibold flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {getInitials(student.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {student.name}
                      </p>
                      <p className="text-xs text-slate-600 truncate">
                        {student.email} · {student.preferredSports[0]}
                      </p>
                    </div>
                  </div>

                  {isSelected && (
                    <Check className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
