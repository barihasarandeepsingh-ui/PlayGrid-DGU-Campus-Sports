export type Sport =
  | 'Cricket'
  | 'Football'
  | 'Badminton'
  | 'Basketball'
  | 'Volleyball'
  | 'Table Tennis';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Competitive';

export type PlayWindow = 'Free Periods' | 'Evenings' | 'Weekends';

export type AppTab = 'feed' | 'organize' | 'my-games' | 'profile';

export type AuthProvider = 'email' | 'demo';

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  preferredSports: Sport[];
  skillLevel: SkillLevel;
  preferredWindows: PlayWindow[];
  authProvider: AuthProvider;
  twoFactorEnabled: boolean;
  totpSecret?: string;
  profileCompleted: boolean;
}

export interface RosterPlayer {
  id: string;
  name: string;
  email: string;
  skillLevel: SkillLevel;
  joinedAt: string;
}

export interface GameSession {
  id: string;
  title: string;
  sport: Sport;
  skillLevel: SkillLevel;
  playWindow: PlayWindow;
  timeLabel: string;
  spotLabel: string;
  totalPlayersNeeded: number;
  note: string;
  creatorId: string;
  creatorName: string;
  players: RosterPlayer[];
  createdAt: string;
  startsSoon?: boolean;
}

export interface MatchEvaluation {
  score: number;
  label: 'Strong Match' | 'Good Match' | 'Open Invite';
  reasons: string[];
  sportMatches: boolean;
  skillCompatible: boolean;
  windowMatches: boolean;
}

export type WillingnessOption = 'Yes, definitely' | 'Maybe' | 'Probably not';

export interface PilotFeedbackEntry {
  id: string;
  playerName: string;
  email: string;
  willingness: WillingnessOption;
  easeRating: number;
  comment: string;
  submittedAt: string;
}
