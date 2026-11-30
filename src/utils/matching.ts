import { GameSession, MatchEvaluation, SkillLevel, StudentProfile } from '../types/playgrid';

const SKILL_ORDER: Record<SkillLevel, number> = {
  Beginner: 0,
  Intermediate: 1,
  Competitive: 2,
};

export function getSpotsLeft(game: GameSession): number {
  return Math.max(0, game.totalPlayersNeeded - game.players.length);
}

export function isAlmostFull(game: GameSession): boolean {
  const left = getSpotsLeft(game);
  return left > 0 && left <= 2;
}

export function isNeedsPlayersSoon(game: GameSession): boolean {
  const left = getSpotsLeft(game);
  return left > 0 && (left <= 2 || Boolean(game.startsSoon));
}

export function evaluateGameMatch(
  game: GameSession,
  profile: StudentProfile
): MatchEvaluation {
  const sportMatches = profile.preferredSports.includes(game.sport);
  const skillDiff = Math.abs(
    SKILL_ORDER[game.skillLevel] - SKILL_ORDER[profile.skillLevel]
  );
  const skillCompatible = skillDiff <= 1;
  const exactSkill = skillDiff === 0;
  const windowMatches = profile.preferredWindows.includes(game.playWindow);

  let score = 0;
  const reasons: string[] = [];

  if (sportMatches) {
    score += 45;
    reasons.push(game.sport);
  }
  if (exactSkill) {
    score += 30;
    reasons.push(`${game.skillLevel} level`);
  } else if (skillCompatible) {
    score += 18;
    reasons.push(`Near your ${profile.skillLevel} level`);
  }
  if (windowMatches) {
    score += 25;
    reasons.push(`${game.playWindow} window`);
  }

  let label: MatchEvaluation['label'] = 'Open Invite';
  if (score >= 70 || (sportMatches && (exactSkill || windowMatches))) {
    label = 'Strong Match';
  } else if (score >= 40) {
    label = 'Good Match';
  }

  return {
    score,
    label,
    reasons,
    sportMatches,
    skillCompatible,
    windowMatches,
  };
}

export function buildWhatsAppInvite(game: GameSession): string {
  const spotsLeft = getSpotsLeft(game);
  const statusLine =
    spotsLeft === 0
      ? 'Roster Full (Waitlist / Check PlayGrid)'
      : spotsLeft === 1
      ? 'Need 1 last player!'
      : `Need ${spotsLeft} more players!`;

  const lines = [
    `*PlayGrid @ Dehradun — ${game.sport}*`,
    `${game.title}`,
    `When: ${game.timeLabel} (${game.playWindow})`,
    `Where: ${game.spotLabel}`,
    `Skill: ${game.skillLevel}`,
    `Roster: ${game.players.length}/${game.totalPlayersNeeded} joined · ${statusLine}`,
    `Host: ${game.creatorName}`,
  ];

  if (game.note.trim()) {
    lines.push(`Note: ${game.note.trim()}`);
  }

  lines.push('Join on PlayGrid to lock your spot.');

  return lines.join('\n');
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
