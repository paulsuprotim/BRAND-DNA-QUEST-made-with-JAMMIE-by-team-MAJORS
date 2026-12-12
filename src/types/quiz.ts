export type ArchetypeId =
  | 'disruptor'
  | 'visionary'
  | 'connector'
  | 'innovator'
  | 'guardian'
  | 'creator'
  | 'strategist'
  | 'explorer';

export interface ArchetypePalette {
  cardBg: string;
  cardAccent: string;
  cardSecondary: string;
  cardText: string;
  cardMutedText: string;
  badgeBg: string;
  badgeText: string;
  surfaceTint: string;
}

export interface PersonalityArchetype {
  id: ArchetypeId;
  name: string;
  tagline: string;
  description: string;
  keywords: [string, string, string];
  palette: ArchetypePalette;
  motif: ArchetypeId;
}

export type ScoreWeights = Partial<Record<ArchetypeId, number>>;

export interface QuizOption {
  id: string;
  label: string;
  detail: string;
  weights: ScoreWeights;
}

export interface QuizQuestion {
  id: string;
  topic: string;
  prompt: string;
  options: QuizOption[];
}

export type QuizAnswers = Record<string, string>;
