import { useState } from 'react';
import { Check, Copy, MessageSquarePlus, Trash2, Users } from 'lucide-react';
import { GameSession, PilotFeedbackEntry, StudentProfile } from '../types/playgrid';
import { buildWhatsAppInvite, getSpotsLeft } from '../utils/matching';
import { SportIcon } from './SportIcon';

interface MyGamesViewProps {
  games: GameSession[];
  activeStudent: StudentProfile;
  feedbackList: PilotFeedbackEntry[];
  onToggleJoin: (gameId: string) => void;
  onDeleteGame: (gameId: string) => void;
  onOpenDetail: (game: GameSession) => void;
  onOpenFeedback: () => void;
  onGoFeed: () => void;
  onGoOrganize: () => void;
}

export function MyGamesView({
  games,
  activeStudent,
  feedbackList,
  onToggleJoin,
  onDeleteGame,
  onOpenDetail,
  onOpenFeedback,
  onGoFeed,
  onGoOrganize,
}: MyGamesViewProps) {
  const [subTab, setSubTab] = useState<'all' | 'created' | 'joined'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showResponses, setShowResponses] = useState(false);

  const createdGames = games.filter((g) => g.creatorId === activeStudent.id);
  const joinedGames = games.filter(
    (g) =>
      g.creatorId !== activeStudent.id &&
      g.players.some((p) => p.id === activeStudent.id)
  );

  const visibleGames =
    subTab === 'created'
      ? createdGames
      : subTab === 'joined'
      ? joinedGames
      : [...createdGames, ...joinedGames];

  const handleCopyInvite = async (game: GameSession) => {
    try {
      await navigator.clipboard.writeText(buildWhatsAppInvite(game));
      setCopiedId(game.id);
      setTimeout(() => setCopiedId(null), 2200);
    } catch {
      setCopiedId(game.id);
      setTimeout(() => setCopiedId(null), 2200);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-emerald-700">
            {activeStudent.name} · {activeStudent.email}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            My Games & Quick Share
          </h1>
          <p className="text-sm text-slate-600">
            Track your rosters and copy formatted game summaries for WhatsApp groups.
          </p>
        </div>

        <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200/80 self-start">
          <button
            type="button"
            onClick={() => setSubTab('all')}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap tabular-nums ${
              subTab === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All ({createdGames.length + joinedGames.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('created')}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap tabular-nums ${
              subTab === 'created'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Created ({createdGames.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('joined')}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap tabular-nums ${
              subTab === 'joined'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Joined ({joinedGames.length})
          </button>
        </div>
      </div>

      {visibleGames.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <p className="font-display text-lg font-semibold text-slate-900">
            No games in this list yet
          </p>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Join an open game from the feed or create your own session to start filling a roster.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onGoFeed}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-sm font-medium text-slate-800 transition-colors"
            >
              Browse Feed
            </button>
            <button
              type="button"
              onClick={onGoOrganize}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
            >
              Organize a Game
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {visibleGames.map((game) => {
            const isCreator = game.creatorId === activeStudent.id;
            const spotsLeft = getSpotsLeft(game);
            const isCopied = copiedId === game.id;

            return (
              <article
                key={game.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-medium">
                      <SportIcon sport={game.sport} className="w-4 h-4 text-emerald-700" />
                      <span className="text-slate-800">{game.sport}</span>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <span className="text-emerald-700 font-semibold">
                        {isCreator ? 'Created by you' : 'Joined'}
                      </span>
                    </div>

                    <span className="text-xs font-semibold text-slate-700 tabular-nums flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      {game.players.length}/{game.totalPlayersNeeded}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenDetail(game)}
                    className="text-left block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded"
                  >
                    <h2 className="font-display text-lg font-semibold text-slate-900 hover:text-emerald-700 transition-colors">
                      {game.title}
                    </h2>
                  </button>

                  <p className="text-xs sm:text-sm text-slate-600">
                    {game.timeLabel} · {game.spotLabel} · {game.skillLevel}
                  </p>

                  <p className="text-xs font-medium text-slate-700 tabular-nums">
                    Roster status:{' '}
                    <span className={spotsLeft <= 2 && spotsLeft > 0 ? 'text-amber-700' : 'text-emerald-700'}>
                      {spotsLeft === 0
                        ? 'Full roster ready'
                        : spotsLeft === 1
                        ? 'Need 1 more player'
                        : `Need ${spotsLeft} more players`}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleCopyInvite(game)}
                    className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        Copied Invite Summary
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        Copy Game Invite Summary
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenDetail(game)}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
                  >
                    Roster
                  </button>

                  {isCreator ? (
                    <button
                      type="button"
                      onClick={() => onDeleteGame(game.id)}
                      aria-label={`Cancel ${game.title}`}
                      className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 flex items-center justify-center transition-colors"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onToggleJoin(game.id)}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
                    >
                      Leave
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Lightweight Campus Pilot Feedback Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Pilot Feedback
            </h2>
            <p className="text-sm text-slate-600">
              Testing PlayGrid with players around Dehradun? Capture quick willingness-to-use reactions here.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenFeedback}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
              Give Pilot Feedback
            </button>

            {feedbackList.length > 0 && (
              <button
                type="button"
                onClick={() => setShowResponses((v) => !v)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap tabular-nums"
              >
                {showResponses ? 'Hide' : 'View'} ({feedbackList.length})
              </button>
            )}
          </div>
        </div>

        {showResponses && feedbackList.length > 0 && (
          <div className="pt-3 border-t border-slate-100 space-y-2.5">
            {feedbackList.map((entry) => (
              <div
                key={entry.id}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-900">
                    {entry.playerName}
                    {entry.email ? ` · ${entry.email}` : ''}
                  </span>
                  <span className="text-emerald-700 font-semibold tabular-nums">
                    {entry.willingness} · {entry.easeRating}/5 ease
                  </span>
                </div>
                {entry.comment && (
                  <p className="text-xs sm:text-sm text-slate-700">{entry.comment}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
