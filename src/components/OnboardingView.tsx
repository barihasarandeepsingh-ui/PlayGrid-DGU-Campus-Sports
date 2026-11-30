import { FormEvent, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PLAY_WINDOWS, SKILL_LEVELS, SPORTS } from '../data/seedData';
import { PlayWindow, SkillLevel, Sport, StudentProfile } from '../types/playgrid';

interface OnboardingViewProps {
  student: StudentProfile;
  onComplete: (updated: StudentProfile) => void;
}

export function OnboardingView({ student, onComplete }: OnboardingViewProps) {
  const [name, setName] = useState(student.name);
  const [preferredSports, setPreferredSports] = useState<Sport[]>(
    student.preferredSports.length > 0 ? student.preferredSports : ['Football', 'Badminton']
  );
  const [skillLevel, setSkillLevel] = useState<SkillLevel>(student.skillLevel);
  const [preferredWindows, setPreferredWindows] = useState<PlayWindow[]>(
    student.preferredWindows.length > 0 ? student.preferredWindows : ['Evenings']
  );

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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onComplete({
      ...student,
      name: name.trim() || student.name,
      preferredSports,
      skillLevel,
      preferredWindows,
      profileCompleted: true,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 py-8">
      <div className="max-w-xl w-full bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-emerald-700">
            Welcome to PlayGrid · {student.email}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Set up your sports profile
          </h1>
          <p className="text-sm text-slate-600">
            Tell us what you play and when you’re free so we can surface the best-matching games around Dehradun.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1">
            <label htmlFor="onboard-name" className="block text-xs font-semibold text-slate-700">
              Display Name
            </label>
            <input
              id="onboard-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aarav Bisht"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700">Preferred Sports</p>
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

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700">Skill Level</p>
            <div className="grid grid-cols-3 gap-2">
              {SKILL_LEVELS.map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setSkillLevel(level)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-colors ${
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
                    className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-colors ${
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

          <button
            type="submit"
            className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            Save & Find Games
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
