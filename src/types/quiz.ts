export type QuizGenre = 'quest' | 'idea' | 'brand';

export type ArchetypeId =
  | 'disruptor'
  | 'visionary'
  | 'connector'
  | 'innovator'
  | 'guardian'
  | 'creator'
  | 'strategist'
  | 'explorer';

export type CheckpointLandmarkId =
  | 'gateway'
  | 'village'
  | 'market'
  | 'bridge'
  | 'garden'
  | 'station'
  | 'tower'
  | 'forest'
  | 'workshop'
  | 'summit';

export type QuestOptionLetter = 'A' | 'B' | 'C' | 'D';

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
  personality: string;
  brandAttitude: string;
  brandVoice: string;
  description: string;
  keywords: [string, string, string];
  coreStrength: string;
  creativeDirection: string;
  nextStep: string;
  palette: ArchetypePalette;
  motif: ArchetypeId;
}

export interface QuestOption {
  letter: QuestOptionLetter;
  text: string;
  archetype: ArchetypeId;
}

export interface QuestCheckpoint {
  index: number;
  numberLabel: string;
  id: string;
  landmark: CheckpointLandmarkId;
  title: string;
  subtitle: string;
  question: string;
  options: [QuestOption, QuestOption, QuestOption, QuestOption];
}

export type QuestAnswers = Record<string, QuestOptionLetter>;

export interface BrandDnaQuestResult {
  primary: PersonalityArchetype;
  secondary: PersonalityArchetype;
  scores: Record<ArchetypeId, number>;
  lastSelectedOrder: Record<ArchetypeId, number>;
  encodedAnswers: string;
  definingCharacteristics: [string, string, string];
  brandVoice: string;
  brandAttitude: string;
  coreStrength: string;
  suggestedCreativeDirection: string;
  practicalNextStep: string;
  personalizedHeadline: string;
  personalizedSummary: string;
}

export type ShareFormat = 'story' | 'feed' | 'linkedin';

export type GameState = 'title' | 'playing' | 'paused' | 'completing' | 'result' | 'admin';

export type AmbassadorMilestoneId =
  | 'none'
  | 'the_spark'
  | 'the_amplifier'
  | 'the_brand_ambassador'
  | 'the_growth_catalyst'
  | 'the_legend_maker';

export interface AmbassadorMilestone {
  id: AmbassadorMilestoneId;
  title: string;
  threshold: number;
  subtitle: string;
  accentBg: string;
  accentText: string;
}

export type AnalyticsEventType =
  | 'page_view'
  | 'journey_started'
  | 'checkpoint_reached'
  | 'answer_selected'
  | 'brand_spark_collected'
  | 'quest_completed'
  | 'archetype_revealed'
  | 'result_shared'
  | 'result_downloaded'
  | 'referral_visit'
  | 'referral_quest_completed'
  | 'jammie_section_viewed'
  | 'jammie_website_clicked'
  | 'waitlist_clicked';

export interface AnalyticsEventRecord {
  id: string;
  sessionId: string;
  visitorId: string;
  eventType: AnalyticsEventType;
  genre: QuizGenre | 'none';
  referralId: string;
  campaignSource: string;
  resultCategory: string;
  createdAtMs: number;
}

export interface LeaderboardEntry {
  participantId: string;
  alias: string;
  isPublic: boolean;
  latestGenre: QuizGenre | 'none';
  latestResultTitle: string;
  ideaCompletions: number;
  brandCompletions: number;
  verifiedReferrals: number;
  highestMilestone: AmbassadorMilestoneId;
  lastVerifiedVisitorId: string;
  createdAtMs: number;
  updatedAtMs: number;
}
