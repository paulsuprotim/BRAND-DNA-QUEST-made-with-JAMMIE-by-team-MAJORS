import { ARCHETYPE_ORDER, ARCHETYPES, QUEST_CHECKPOINTS } from '../data/brandDna';
import {
  ArchetypeId,
  BrandDnaQuestResult,
  PersonalityArchetype,
  QuestAnswers,
  QuestOptionLetter,
} from '../types/quiz';

export interface QuestScoreSummary {
  primary: PersonalityArchetype;
  secondary: PersonalityArchetype;
  ranked: ArchetypeId[];
  scores: Record<ArchetypeId, number>;
  lastSelectedOrder: Record<ArchetypeId, number>;
}

const VALID_LETTERS: QuestOptionLetter[] = ['A', 'B', 'C', 'D'];

export function createZeroScoreRecord(): Record<ArchetypeId, number> {
  return {
    disruptor: 0,
    visionary: 0,
    connector: 0,
    innovator: 0,
    guardian: 0,
    creator: 0,
    strategist: 0,
    explorer: 0,
  };
}

/**
 * Deterministic scoring engine:
 * - Each answer awards 1 point to its mapped archetype.
 * - Tie-breaker: the archetype associated with the most recently selected
 *   checkpoint answer ranks higher.
 * - Zero randomness.
 */
export function calculateQuestBrandDna(answers: QuestAnswers): QuestScoreSummary {
  const scores = createZeroScoreRecord();
  const lastSelectedOrder = createZeroScoreRecord();

  for (const checkpoint of QUEST_CHECKPOINTS) {
    const selectedLetter = answers[checkpoint.id];
    if (!selectedLetter) continue;
    const option = checkpoint.options.find((opt) => opt.letter === selectedLetter);
    if (!option) continue;

    scores[option.archetype] += 1;
    lastSelectedOrder[option.archetype] = checkpoint.index;
  }

  const ranked = [...ARCHETYPE_ORDER].sort((a, b) => {
    if (scores[b] !== scores[a]) {
      return scores[b] - scores[a];
    }
    if (lastSelectedOrder[b] !== lastSelectedOrder[a]) {
      return lastSelectedOrder[b] - lastSelectedOrder[a];
    }
    return ARCHETYPE_ORDER.indexOf(a) - ARCHETYPE_ORDER.indexOf(b);
  });

  return {
    primary: ARCHETYPES[ranked[0]],
    secondary: ARCHETYPES[ranked[1]],
    ranked,
    scores,
    lastSelectedOrder,
  };
}

export function isQuestComplete(answers: QuestAnswers): boolean {
  return QUEST_CHECKPOINTS.every((cp) => {
    const letter = answers[cp.id];
    return Boolean(letter && VALID_LETTERS.includes(letter));
  });
}

export function encodeQuestAnswers(answers: QuestAnswers): string {
  if (!isQuestComplete(answers)) return '';
  return QUEST_CHECKPOINTS.map((cp) => answers[cp.id]).join('');
}

export function decodeQuestAnswers(raw: string | null): QuestAnswers | null {
  if (!raw) return null;
  const cleaned = raw.trim().toUpperCase();
  if (cleaned.length !== QUEST_CHECKPOINTS.length) return null;

  const decoded: QuestAnswers = {};
  for (let i = 0; i < QUEST_CHECKPOINTS.length; i++) {
    const ch = cleaned[i] as QuestOptionLetter;
    if (!VALID_LETTERS.includes(ch)) return null;
    decoded[QUEST_CHECKPOINTS[i].id] = ch;
  }
  return decoded;
}

function getChoiceText(checkpointId: string, answers: QuestAnswers): string {
  const cp = QUEST_CHECKPOINTS.find((item) => item.id === checkpointId);
  if (!cp) return '';
  const letter = answers[checkpointId];
  return cp.options.find((o) => o.letter === letter)?.text ?? '';
}

export function buildBrandDnaQuestResult(
  answers: QuestAnswers,
  fallbackPrimaryId?: ArchetypeId,
  fallbackSecondaryId?: ArchetypeId
): BrandDnaQuestResult {
  const complete = isQuestComplete(answers);
  const scored = calculateQuestBrandDna(answers);

  const primary = complete
    ? scored.primary
    : fallbackPrimaryId && fallbackPrimaryId in ARCHETYPES
      ? ARCHETYPES[fallbackPrimaryId]
      : scored.primary;

  const secondary = complete
    ? scored.secondary
    : fallbackSecondaryId &&
        fallbackSecondaryId in ARCHETYPES &&
        fallbackSecondaryId !== primary.id
      ? ARCHETYPES[fallbackSecondaryId]
      : ARCHETYPES[
          ARCHETYPE_ORDER.find((id) => id !== primary.id) || 'visionary'
        ];

  const firstMove = getChoiceText('q1', answers);
  const emotionalPromise = getChoiceText('q5', answers);
  const legacyGoal = getChoiceText('q10', answers);

  const personalizedHeadline = `${primary.name} with ${secondary.name} Edge`;

  const personalizedSummary = complete && firstMove && legacyGoal
    ? `Your path through all 10 checkpoints pairs ${primary.name} energy (${primary.keywords.join(', ').toLowerCase()}) with a ${secondary.name} secondary spark. From choosing to "${firstMove.replace(/\.$/, '')}" at The Gateway to aiming at "${legacyGoal.replace(/\.$/, '')}" at The Legacy Summit, your brand stands out by uniting bold conviction with real follow-through.`
    : `${primary.description} Supported by a ${secondary.name} secondary influence, your brand balances ${primary.keywords[0].toLowerCase()} clarity with ${secondary.keywords[1].toLowerCase()} momentum.`;

  const suggestedCreativeDirection =
    complete && emotionalPromise
      ? `${primary.creativeDirection} Anchor campaigns around how customers feel (“${emotionalPromise.replace(/\.$/, '')}”) while borrowing ${secondary.name.toLowerCase()} contrast in your storytelling.`
      : `${primary.creativeDirection} Accentuate this with a ${secondary.name.toLowerCase()} creative edge.`;

  const coreStrength = `${primary.coreStrength} Reinforced by ${secondary.name}: ${secondary.coreStrength.charAt(0).toLowerCase()}${secondary.coreStrength.slice(1)}`;

  const practicalNextStep = complete
    ? `${primary.nextStep} Pair it with one ${secondary.name.toLowerCase()} touchpoint this week.`
    : primary.nextStep;

  return {
    primary,
    secondary,
    scores: scored.scores,
    lastSelectedOrder: scored.lastSelectedOrder,
    encodedAnswers: encodeQuestAnswers(answers),
    definingCharacteristics: primary.keywords,
    brandVoice: `${primary.brandVoice} (with a ${secondary.keywords[0].toLowerCase()} ${secondary.name} undertone)`,
    brandAttitude: primary.brandAttitude,
    coreStrength,
    suggestedCreativeDirection,
    practicalNextStep,
    personalizedHeadline,
    personalizedSummary,
  };
}

export function parseSharedResultParam(search: string): ArchetypeId | null {
  const params = new URLSearchParams(search);
  const raw = params.get('result');
  if (!raw) return null;
  const normalized = raw.trim().toLowerCase() as ArchetypeId;
  return normalized in ARCHETYPES ? normalized : null;
}

export function parseSharedSecondaryParam(search: string): ArchetypeId | null {
  const params = new URLSearchParams(search);
  const raw = params.get('secondary');
  if (!raw) return null;
  const normalized = raw.trim().toLowerCase() as ArchetypeId;
  return normalized in ARCHETYPES ? normalized : null;
}

export function buildQuestShareUrl(options: {
  primaryId: ArchetypeId;
  secondaryId: ArchetypeId;
  encodedAnswers?: string;
  referralId?: string;
  campaignSource?: string;
  originAndPath?: string;
}): string {
  const base =
    options.originAndPath ??
    (typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://brand-dna-quest.app/');
  const url = new URL(base, 'https://brand-dna-quest.app/');
  url.searchParams.set('result', options.primaryId);
  url.searchParams.set('secondary', options.secondaryId);
  if (options.encodedAnswers) {
    url.searchParams.set('answers', options.encodedAnswers);
  }
  if (options.referralId) {
    url.searchParams.set('ref', options.referralId);
  }
  if (options.campaignSource) {
    url.searchParams.set('utm_source', options.campaignSource);
  }
  return url.toString();
}
