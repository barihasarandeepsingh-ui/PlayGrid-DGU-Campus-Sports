import { useState } from 'react';
import { Check, Copy, MapPin, ShieldCheck, Users, X } from 'lucide-react';
import { GameSession, StudentProfile } from '../types/playgrid';
import {
  buildWhatsAppInvite,
  evaluateGameMatch,
  getInitials,
  getSpotsLeft,
  isAlmostFull,
} from '../utils/matching';
import { SportIcon } from './SportIcon';

interface GameDetailSheetProps {
  game: GameSession | null;
  activeStudent: StudentProfile;
  onClose: () => void;
  onToggleJoin: (gameId: string) => void;
  onDeleteGame: (gameId: string) => void;
}

export function GameDetailSheet({
  game,
  activeStudent,
  onClose,
  onToggleJoin,
  onDeleteGame,
}: GameDetailSheetProps) {
  const [copied, setCopied] = useState(false);

  if (!game) return null;

  const spotsLeft = getSpotsLeft(game);
  const almostFull = isAlmostFull(game);
  const isJoined = game.players.some((p) => p.id === activeStudent.id);
  const isCreator = game.creatorId === activeStudent.id;
  const isFull = spotsLeft === 0;
  const match = evaluateGameMatch(game, activeStudent);

  const handleCopyInvite = async () => {
    const summary = buildWhatsAppInvite(game);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-detail-title"
    >
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl max-h-[88vh] flex flex-col overflow-hidden border border-slate-200 shadow-xl">
        <div className="sm:hidden w-10 h-1.5 bg-slate-300 rounded-full mx-auto mt-3 shrink-0" />

        <div className="px-5 pt-4 pb-3 border-b border-slate-100 flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <SportIcon sport={game.sport} className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{game.sport}</span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className={almostFull ? 'text-amber-700 font-semibold' : 'text-emerald-700 font-semibold'}>
                {isFull
                  ? 'Roster full'
                  : spotsLeft === 1
                  ? '1 spot left'
                  : `${spotsLeft} spots left`}
              </span>
            </div>
            <h2
              id="game-detail-title"
              className="font-display text-xl font-bold text-slate-900 leading-snug"
            >
              {game.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            aria-label="Close game details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-4 overflow-y-auto space-y-5">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <p className="text-xs text-slate-500">Time & Window</p>
              <p className="font-semibold text-slate-900 mt-0.5">{game.timeLabel}</p>
              <p className="text-xs text-slate-600 mt-0.5">{game.playWindow}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                Campus Spot
              </p>
              <p className="font-semibold text-slate-900 mt-0.5">{game.spotLabel}</p>
              <p className="text-xs text-slate-600 mt-0.5">Skill: {game.skillLevel}</p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 space-y-1">
            <p className="text-xs font-semibold text-emerald-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              Compatibility for {activeStudent.name.split(' ')[0]}: {match.label}
            </p>
            <p className="text-xs text-emerald-800">
              {match.reasons.length > 0
                ? `Matches your ${match.reasons.join(', ')}.`
                : 'Different sport/window from your profile — still open for players nearby.'}
            </p>
          </div>

          {game.note && (
            <div className="space-y-1">
              <h3 className="text-xs font-semibold text-slate-500">Host Note</h3>
              <p className="text-sm text-slate-700 bg-slate-50 border border-slate-200/70 rounded-xl p-3">
                {game.note}
              </p>
            </div>
          )}

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-slate-500" aria-hidden="true" />
                Joined Roster
              </h3>
              <span className="text-xs font-semibold text-slate-600 tabular-nums">
                {game.players.length} of {game.totalPlayersNeeded} players
              </span>
            </div>

            <ul className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {game.players.map((player) => {
                const isHost = player.id === game.creatorId;
                const isSelf = player.id === activeStudent.id;
                return (
                  <li
                    key={player.id}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-3 bg-white"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-full text-xs font-semibold flex items-center justify-center shrink-0 ${
                          isSelf
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {getInitials(player.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {player.name}
                          {isSelf ? ' (You)' : ''}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {player.email || `${player.skillLevel} player`}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-slate-600 whitespace-nowrap shrink-0">
                      {isHost ? 'Host · ' : ''}
                      {player.skillLevel}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 bg-white flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopyInvite}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-sm font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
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

          {isCreator ? (
            <button
              type="button"
              onClick={() => {
                onDeleteGame(game.id);
                onClose();
              }}
              className="flex-1 min-h-[44px] px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 text-sm font-semibold flex items-center justify-center transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
            >
              Cancel Game
            </button>
          ) : (
            <button
              type="button"
              disabled={isFull && !isJoined}
              onClick={() => onToggleJoin(game.id)}
              className={`flex-1 min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                isJoined
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                  : isFull
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-slate-900 text-white hover:bg-emerald-700'
              }`}
            >
              {isJoined ? 'Leave Game' : isFull ? 'Roster Full' : 'Join Game Now'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
