import { useMemo, useState } from 'react';
import { ArrowRight, Flame, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { PLAY_WINDOWS, SKILL_LEVELS, SPORTS } from '../data/seedData';
import { GameSession, PlayWindow, SkillLevel, Sport, StudentProfile } from '../types/playgrid';
import {
  evaluateGameMatch,
  getSpotsLeft,
  isAlmostFull,
  isNeedsPlayersSoon,
} from '../utils/matching';
import { GameCard } from './GameCard';

interface GameFeedViewProps {
  games: GameSession[];
  activeStudent: StudentProfile;
  onToggleJoin: (gameId: string) => void;
  onOpenDetail: (game: GameSession) => void;
  onGoOrganize: () => void;
}

export function GameFeedView({
  games,
  activeStudent,
  onToggleJoin,
  onOpenDetail,
  onGoOrganize,
}: GameFeedViewProps) {
  const [selectedSport, setSelectedSport] = useState<Sport | 'All'>('All');
  const [selectedSkill, setSelectedSkill] = useState<SkillLevel | 'All'>('All');
  const [selectedWindow, setSelectedWindow] = useState<PlayWindow | 'All'>('All');
  const [spotsFilter, setSpotsFilter] = useState<'all' | 'almost-full' | 'open-only'>('all');
  const [sortBy, setSortBy] = useState<'match' | 'urgent'>('match');
  const [imgFailed, setImgFailed] = useState(false);

  const urgentGames = useMemo(() => {
    return games
      .filter((g) => isNeedsPlayersSoon(g) && getSpotsLeft(g) > 0)
      .sort((a, b) => getSpotsLeft(a) - getSpotsLeft(b));
  }, [games]);

  const openGamesCount = useMemo(
    () => games.filter((g) => getSpotsLeft(g) > 0).length,
    [games]
  );

  const strongMatchesCount = useMemo(
    () =>
      games.filter(
        (g) =>
          getSpotsLeft(g) > 0 &&
          evaluateGameMatch(g, activeStudent).label === 'Strong Match'
      ).length,
    [games, activeStudent]
  );

  const filteredGames = useMemo(() => {
    const list = games.filter((game) => {
      if (selectedSport !== 'All' && game.sport !== selectedSport) return false;
      if (selectedSkill !== 'All' && game.skillLevel !== selectedSkill) return false;
      if (selectedWindow !== 'All' && game.playWindow !== selectedWindow) return false;

      const spotsLeft = getSpotsLeft(game);
      if (spotsFilter === 'almost-full' && !isAlmostFull(game)) return false;
      if (spotsFilter === 'open-only' && spotsLeft === 0) return false;

      return true;
    });

    return list.sort((a, b) => {
      const aFull = getSpotsLeft(a) === 0 ? 1 : 0;
      const bFull = getSpotsLeft(b) === 0 ? 1 : 0;
      if (aFull !== bFull) return aFull - bFull;

      if (sortBy === 'urgent') {
        const aLeft = getSpotsLeft(a);
        const bLeft = getSpotsLeft(b);
        if (aLeft !== bLeft) return aLeft - bLeft;
      }

      const matchA = evaluateGameMatch(a, activeStudent).score;
      const matchB = evaluateGameMatch(b, activeStudent).score;
      return matchB - matchA;
    });
  }, [games, selectedSport, selectedSkill, selectedWindow, spotsFilter, sortBy, activeStudent]);

  const hasActiveFilters =
    selectedSport !== 'All' ||
    selectedSkill !== 'All' ||
    selectedWindow !== 'All' ||
    spotsFilter !== 'all';

  const resetFilters = () => {
    setSelectedSport('All');
    setSelectedSkill('All');
    setSelectedWindow('All');
    setSpotsFilter('all');
  };

  return (
    <div className="space-y-7">
      {/* Hero Overview Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <p className="text-xs font-medium text-emerald-700">
              Dehradun & Nearby Campuses
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-[1.15] [text-wrap:balance]">
              Find local teammates and fill your next game in seconds.
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
              Skip the scattered WhatsApp groups. Match with players by sport, skill level, and free time slots around Dehradun.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onGoOrganize}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              Organize a Game
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-4 text-xs sm:text-sm text-slate-600 px-1">
              <span className="tabular-nums">
                <strong className="text-slate-900 font-semibold">{openGamesCount}</strong> open games
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="tabular-nums">
                <strong className="text-emerald-700 font-semibold">{strongMatchesCount}</strong> strong matches for {activeStudent.name.split(' ')[0]}
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-slate-200 min-h-[170px] sm:min-h-[210px] bg-slate-900">
          {!imgFailed ? (
            <img
              src="/src/assets/images/dgu_campus_sports_hero_1796056944423.jpg"
              alt="Students playing football and badminton on the Dehradun campus ground"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-emerald-800 via-emerald-900 to-slate-900 flex items-center justify-center p-6 text-emerald-100 text-sm font-medium">
              Main Ground & Courts · Dehradun
            </div>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent"
          />
          <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 text-white">
            <p className="text-xs font-medium text-emerald-300">
              Matched for {activeStudent.name}
            </p>
            <p className="text-sm font-medium text-white/95 mt-0.5 truncate">
              {activeStudent.preferredSports.join(' · ')} · {activeStudent.skillLevel}
            </p>
          </div>
        </div>
      </section>

      {/* Needs Players Soon / Almost Full Spotlight */}
      {urgentGames.length > 0 && (
        <section className="space-y-3" aria-labelledby="urgent-heading">
          <div className="flex items-center justify-between gap-4">
            <h2
              id="urgent-heading"
              className="font-display text-lg font-semibold text-slate-900 flex items-center gap-2"
            >
              <Flame className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
              Needs players soon
            </h2>
            <button
              type="button"
              onClick={() =>
                setSpotsFilter((prev) =>
                  prev === 'almost-full' ? 'all' : 'almost-full'
                )
              }
              className="text-xs font-semibold text-amber-700 hover:text-amber-800 min-h-[44px] px-2 flex items-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 rounded"
            >
              {spotsFilter === 'almost-full' ? 'Show all games' : 'Filter almost full'}
            </button>
          </div>

          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 snap-x">
            {urgentGames.slice(0, 4).map((game) => {
              const left = getSpotsLeft(game);
              const isJoined = game.players.some((p) => p.id === activeStudent.id);
              return (
                <div
                  key={game.id}
                  className="snap-start shrink-0 w-[275px] sm:w-[300px] bg-amber-50/70 border border-amber-200/90 rounded-2xl p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-amber-800 tabular-nums">
                      {game.sport} · {left === 1 ? '1 spot left' : `${left} spots left`}
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenDetail(game)}
                      className="text-left font-display text-base font-semibold text-slate-900 hover:text-emerald-700 transition-colors line-clamp-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded"
                    >
                      {game.title}
                    </button>
                    <p className="text-xs text-slate-600 truncate">
                      {game.timeLabel} · {game.spotLabel}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-700 tabular-nums">
                      {game.players.length}/{game.totalPlayersNeeded} joined
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleJoin(game.id)}
                      className={`min-h-[44px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                        isJoined
                          ? 'bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-50'
                          : 'bg-slate-900 text-white hover:bg-emerald-700'
                      }`}
                    >
                      {isJoined ? 'Joined' : 'Quick Join'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Filter Bar & Live Game Feed */}
      <section className="space-y-4" aria-labelledby="feed-heading">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2
              id="feed-heading"
              className="font-display text-xl font-bold text-slate-900"
            >
              Campus Game Feed
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Showing {filteredGames.length} of {games.length} campus games · Sorted by{' '}
              {sortBy === 'match' ? 'smart match' : 'spots left'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200/70">
              <button
                type="button"
                onClick={() => setSortBy('match')}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  sortBy === 'match'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Best Match
              </button>
              <button
                type="button"
                onClick={() => setSortBy('urgent')}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  sortBy === 'urgent'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Soonest / Fewest Spots
              </button>
            </div>
          </div>
        </div>

        {/* Sport Horizontal Filter Strip */}
        <div className="space-y-2.5 bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setSelectedSport('All')}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                selectedSport === 'All'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
              }`}
            >
              All Sports
            </button>
            {SPORTS.map((sport) => (
              <button
                key={sport}
                type="button"
                onClick={() => setSelectedSport(sport)}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedSport === sport
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                }`}
              >
                {sport}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
            <span className="text-xs font-medium text-slate-500 flex items-center gap-1 mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              Filters:
            </span>

            <label className="sr-only" htmlFor="filter-skill">
              Filter by skill level
            </label>
            <select
              id="filter-skill"
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value as SkillLevel | 'All')}
              className="min-h-[44px] px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <option value="All">All Skill Levels</option>
              {SKILL_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="filter-window">
              Filter by play window
            </label>
            <select
              id="filter-window"
              value={selectedWindow}
              onChange={(e) => setSelectedWindow(e.target.value as PlayWindow | 'All')}
              className="min-h-[44px] px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <option value="All">All Time Windows</option>
              {PLAY_WINDOWS.map((win) => (
                <option key={win} value={win}>
                  {win}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="filter-spots">
              Filter by spots left
            </label>
            <select
              id="filter-spots"
              value={spotsFilter}
              onChange={(e) =>
                setSpotsFilter(e.target.value as 'all' | 'almost-full' | 'open-only')
              }
              className="min-h-[44px] px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <option value="all">Any Spots Left</option>
              <option value="almost-full">Almost Full (1–2 spots)</option>
              <option value="open-only">Open Spots Only</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[44px] px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 flex items-center gap-1 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Game Cards Grid */}
        {filteredGames.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-slate-900">
              No games match those exact filters yet
            </p>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Clear your filters to see all open sessions, or post a new game and let nearby players join your roster.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-sm font-medium text-slate-800 transition-colors"
              >
                Reset Filters
              </button>
              <button
                type="button"
                onClick={onGoOrganize}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
              >
                Post This Game
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredGames.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                activeStudent={activeStudent}
                onToggleJoin={onToggleJoin}
                onOpenDetail={onOpenDetail}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
