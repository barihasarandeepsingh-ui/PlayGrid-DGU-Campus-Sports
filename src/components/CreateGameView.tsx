import { FormEvent, useState } from 'react';
import { Check, Copy, Minus, Plus } from 'lucide-react';
import {
  CAMPUS_SPOT_PRESETS,
  DEFAULT_PLAYERS_BY_SPORT,
  PLAY_WINDOWS,
  SKILL_LEVELS,
  SPORTS,
  TIME_SLOT_PRESETS,
} from '../data/seedData';
import { GameSession, PlayWindow, SkillLevel, Sport, StudentProfile } from '../types/playgrid';
import { buildWhatsAppInvite } from '../utils/matching';
import { SportIcon } from './SportIcon';

interface CreateGameViewProps {
  activeStudent: StudentProfile;
  onCreateGame: (newGame: GameSession) => void;
  onGoToFeed: () => void;
}

export function CreateGameView({
  activeStudent,
  onCreateGame,
  onGoToFeed,
}: CreateGameViewProps) {
  const initialSport: Sport = activeStudent.preferredSports[0] ?? 'Football';

  const [sport, setSport] = useState<Sport>(initialSport);
  const [title, setTitle] = useState('');
  const [skillLevel, setSkillLevel] = useState<SkillLevel>(activeStudent.skillLevel);
  const [playWindow, setPlayWindow] = useState<PlayWindow>(
    activeStudent.preferredWindows[0] ?? 'Evenings'
  );
  const [timeLabel, setTimeLabel] = useState('Today · 5:30 PM');
  const [spotLabel, setSpotLabel] = useState('Main Ground');
  const [totalPlayersNeeded, setTotalPlayersNeeded] = useState<number>(
    DEFAULT_PLAYERS_BY_SPORT[initialSport]
  );
  const [note, setNote] = useState('');
  const [publishedGame, setPublishedGame] = useState<GameSession | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSelectSport = (nextSport: Sport) => {
    setSport(nextSport);
    setTotalPlayersNeeded(DEFAULT_PLAYERS_BY_SPORT[nextSport]);
    if (nextSport === 'Badminton') setSpotLabel('Badminton Court');
    else if (nextSport === 'Basketball') setSpotLabel('Basketball Half-Court');
    else if (nextSport === 'Table Tennis') setSpotLabel('Indoor TT Room');
    else if (nextSport === 'Volleyball') setSpotLabel('Volleyball Sand Court');
    else setSpotLabel('Main Ground');
  };

  const handleSelectTimePreset = (preset: { label: string; window: PlayWindow }) => {
    setTimeLabel(preset.label);
    setPlayWindow(preset.window);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const resolvedTitle =
      title.trim() || `${playWindow === 'Free Periods' ? 'Free Slot' : playWindow} ${sport} Session`;
    const now = new Date().toISOString();

    const created: GameSession = {
      id: `game-${Date.now()}`,
      title: resolvedTitle,
      sport,
      skillLevel,
      playWindow,
      timeLabel: timeLabel.trim() || `${playWindow} · Flexible`,
      spotLabel: spotLabel.trim() || 'Dehradun Ground',
      totalPlayersNeeded,
      note: note.trim(),
      creatorId: activeStudent.id,
      creatorName: activeStudent.name,
      startsSoon: playWindow !== 'Weekends',
      createdAt: now,
      players: [
        {
          id: activeStudent.id,
          name: activeStudent.name,
          email: activeStudent.email,
          skillLevel: activeStudent.skillLevel,
          joinedAt: now,
        },
      ],
    };

    onCreateGame(created);
    setPublishedGame(created);
  };

  const handleCopyPublished = async () => {
    if (!publishedGame) return;
    try {
      await navigator.clipboard.writeText(buildWhatsAppInvite(publishedGame));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  if (publishedGame) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-emerald-700">
            Published to Live Feed
          </p>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Your game is live and you’re on the roster
          </h1>
          <p className="text-sm text-slate-600">
            {publishedGame.title} · {publishedGame.timeLabel} · {publishedGame.spotLabel}
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
          <p className="text-xs font-semibold text-slate-500">
            WhatsApp Group Invite Preview
          </p>
          <pre className="text-xs text-slate-800 whitespace-pre-wrap font-sans leading-relaxed">
            {buildWhatsAppInvite(publishedGame)}
          </pre>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={handleCopyPublished}
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-900 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                Copied for WhatsApp
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-500" aria-hidden="true" />
                Copy WhatsApp Invite
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setPublishedGame(null);
              onGoToFeed();
            }}
            className="flex-1 min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
          >
            View Live Feed
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="space-y-1">
        <p className="text-xs font-medium text-emerald-700">
          Host as {activeStudent.name} · {activeStudent.email}
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          Organize a Game
        </h1>
        <p className="text-sm text-slate-600">
          Takes under 20 seconds. You’re automatically added as the first player on the roster.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-6"
      >
        {/* Sport Picker */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-900">
            1. Pick a sport
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {SPORTS.map((item) => {
              const selected = sport === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleSelectSport(item)}
                  className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap ${
                    selected
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <SportIcon
                    sport={item}
                    className={`w-4 h-4 shrink-0 ${selected ? 'text-white' : 'text-emerald-700'}`}
                  />
                  <span className="truncate">{item}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Game Title */}
        <div className="space-y-1.5">
          <label
            htmlFor="game-title"
            className="block text-sm font-semibold text-slate-900"
          >
            2. Game title <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <input
            id="game-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={`e.g. 6v6 Turf Kickabout or Lunch Break ${sport}`}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        {/* Skill Level */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-900">
            3. Skill level
          </label>
          <div className="grid grid-cols-3 gap-2">
            {SKILL_LEVELS.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setSkillLevel(level)}
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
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

        {/* Date & Time Window */}
        <div className="space-y-2.5">
          <label className="block text-sm font-semibold text-slate-900">
            4. Date & time slot
          </label>
          <div className="grid grid-cols-3 gap-2">
            {PLAY_WINDOWS.map((win) => (
              <button
                key={win}
                type="button"
                onClick={() => setPlayWindow(win)}
                className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                  playWindow === win
                    ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {win}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {TIME_SLOT_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => handleSelectTimePreset(preset)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  timeLabel === preset.label
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={timeLabel}
            onChange={(e) => setTimeLabel(e.target.value)}
            placeholder="e.g. Today · 5:30 PM"
            aria-label="Custom date and time label"
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        {/* Spot / Ground Label */}
        <div className="space-y-2">
          <label
            htmlFor="spot-label"
            className="block text-sm font-semibold text-slate-900"
          >
            5. Spot / ground label
          </label>
          <div className="flex flex-wrap gap-1.5">
            {CAMPUS_SPOT_PRESETS.map((spot) => (
              <button
                key={spot}
                type="button"
                onClick={() => setSpotLabel(spot)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  spotLabel === spot
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {spot}
              </button>
            ))}
          </div>
          <input
            id="spot-label"
            type="text"
            value={spotLabel}
            onChange={(e) => setSpotLabel(e.target.value)}
            placeholder="e.g. Main Ground or Badminton Court"
            required
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        {/* Total Players Needed */}
        <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Total players needed
            </p>
            <p className="text-xs text-slate-600 tabular-nums">
              Including you ({totalPlayersNeeded - 1} more spots open)
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTotalPlayersNeeded((n) => Math.max(2, n - 1))}
              className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-800 transition-colors"
              aria-label="Decrease total players"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-10 text-center font-display text-lg font-bold text-slate-900 tabular-nums">
              {totalPlayersNeeded}
            </span>
            <button
              type="button"
              onClick={() => setTotalPlayersNeeded((n) => Math.min(22, n + 1))}
              className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-800 transition-colors"
              aria-label="Increase total players"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Optional Note */}
        <div className="space-y-1.5">
          <label
            htmlFor="game-note"
            className="block text-sm font-semibold text-slate-900"
          >
            6. Quick note for players <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <textarea
            id="game-note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Need 3 more players for 6v6 football, bring dark/light shirt."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        <button
          type="submit"
          className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          Publish Game to Feed
        </button>
      </form>
    </div>
  );
}
