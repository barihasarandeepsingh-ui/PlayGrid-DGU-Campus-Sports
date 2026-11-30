import { Check, Users } from 'lucide-react';
import { GameSession, StudentProfile } from '../types/playgrid';
import {
  evaluateGameMatch,
  getInitials,
  getSpotsLeft,
  isAlmostFull,
} from '../utils/matching';
import { SportIcon } from './SportIcon';

interface GameCardProps {
  game: GameSession;
  activeStudent: StudentProfile;
  onToggleJoin: (gameId: string) => void;
  onOpenDetail: (game: GameSession) => void;
}

export function GameCard({
  game,
  activeStudent,
  onToggleJoin,
  onOpenDetail,
}: GameCardProps) {
  const spotsLeft = getSpotsLeft(game);
  const almostFull = isAlmostFull(game);
  const isJoined = game.players.some((p) => p.id === activeStudent.id);
  const isCreator = game.creatorId === activeStudent.id;
  const isFull = spotsLeft === 0;
  const match = evaluateGameMatch(game, activeStudent);

  const fillPercent = Math.min(
    100,
    Math.round((game.players.length / game.totalPlayersNeeded) * 100)
  );

  const spotsText = isFull
    ? 'Roster full'
    : spotsLeft === 1
    ? '1 spot left'
    : `${spotsLeft} spots left`;

  const visibleAvatars = game.players.slice(0, 4);
  const extraCount = Math.max(0, game.players.length - visibleAvatars.length);

  return (
    <article className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors hover:border-slate-300">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0 text-xs font-medium">
            <span className="text-slate-800 flex items-center gap-1.5 shrink-0">
              <SportIcon sport={game.sport} className="w-4 h-4 text-emerald-700" />
              {game.sport}
            </span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span
              className={`tabular-nums truncate ${
                almostFull
                  ? 'text-amber-700 font-semibold'
                  : isFull
                  ? 'text-slate-500'
                  : 'text-emerald-700 font-semibold'
              }`}
            >
              {spotsText}
              {almostFull ? ' — Almost full' : ''}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onOpenDetail(game)}
            className="text-xs font-medium text-slate-500 hover:text-slate-900 min-h-[44px] -my-2 px-1 flex items-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded"
          >
            Roster & info
          </button>
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(game)}
          className="text-left block w-full group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-md"
        >
          <h3 className="font-display text-lg font-semibold text-slate-900 leading-snug group-hover:text-emerald-700 transition-colors">
            {game.title}
          </h3>
        </button>

        <p className="text-[13px] text-slate-600 leading-relaxed">
          <span>{game.skillLevel}</span>
          <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
          <span>{game.timeLabel}</span>
          <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
          <span className="text-slate-800 font-medium">{game.spotLabel}</span>
        </p>

        <p className="text-xs leading-relaxed">
          <span
            className={
              match.label === 'Strong Match'
                ? 'text-emerald-700 font-semibold'
                : match.label === 'Good Match'
                ? 'text-slate-800 font-medium'
                : 'text-slate-500'
            }
          >
            {match.label}
          </span>
          {match.reasons.length > 0 && (
            <span className="text-slate-500">
              {' '}
              — Matches {match.reasons.join(' · ')}
            </span>
          )}
        </p>

        {game.note && (
          <p className="text-xs text-slate-600 line-clamp-2 pt-0.5">
            “{game.note}”
          </p>
        )}
      </div>

      <div className="space-y-3 pt-2 border-t border-slate-100">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex -space-x-1.5 shrink-0" aria-hidden="true">
                {visibleAvatars.map((player) => (
                  <span
                    key={player.id}
                    className={`w-6 h-6 rounded-full border-2 border-white text-[10px] font-semibold flex items-center justify-center ${
                      player.id === activeStudent.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {getInitials(player.name)}
                  </span>
                ))}
                {extraCount > 0 && (
                  <span className="w-6 h-6 rounded-full border-2 border-white bg-slate-100 text-slate-600 text-[10px] font-semibold flex items-center justify-center tabular-nums">
                    +{extraCount}
                  </span>
                )}
              </div>
              <span className="text-slate-600 truncate">
                Host: {isCreator ? 'You' : game.creatorName}
              </span>
            </div>

            <span className="font-medium text-slate-700 tabular-nums shrink-0 flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              {game.players.length}/{game.totalPlayersNeeded}
            </span>
          </div>

          <div
            className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden"
            aria-hidden="true"
          >
            <div
              className={`h-full rounded-full transition-all duration-200 ${
                almostFull
                  ? 'bg-amber-500'
                  : isFull
                  ? 'bg-slate-400'
                  : 'bg-emerald-600'
              }`}
              style={{ width: `${fillPercent}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isFull && !isJoined}
            onClick={() => onToggleJoin(game.id)}
            className={`flex-1 min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
              isJoined
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                : isFull
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-slate-900 text-white hover:bg-emerald-700 active:scale-[0.99]'
            }`}
          >
            {isJoined ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                {isCreator ? 'Hosting · Joined' : 'Joined · Leave'}
              </>
            ) : isFull ? (
              'Game Full'
            ) : (
              'Join Game'
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
