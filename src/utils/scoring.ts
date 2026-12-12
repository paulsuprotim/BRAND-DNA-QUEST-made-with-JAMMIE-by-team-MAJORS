import { ARCHETYPE_ORDER, ARCHETYPES, QUIZ_QUESTIONS } from '../data/brandDna';
import { ArchetypeId, PersonalityArchetype, QuizAnswers } from '../types/quiz';

export interface ScoreResult {
  archetype: PersonalityArchetype;
  scores: Record<ArchetypeId, number>;
}

/**
 * Deterministically calculates the Brand DNA archetype from quiz answers.
 * Never uses randomness or external APIs.
 * Ties are resolved deterministically by:
 *   1) Higher total score
 *   2) Number of questions that directly contributed primary weight (>= 2) to the archetype
 *   3) Canonical ARCHETYPE_ORDER position
 */
export function calculateBrandDna(answers: QuizAnswers): ScoreResult {
  const scores: Record<ArchetypeId, number> = {
    disruptor: 0,
    visionary: 0,
    connector: 0,
    innovator: 0,
    guardian: 0,
    creator: 0,
    strategist: 0,
    explorer: 0,
  };

  const primaryHits: Record<ArchetypeId, number> = {
    disruptor: 0,
    visionary: 0,
    connector: 0,
    innovator: 0,
    guardian: 0,
    creator: 0,
    strategist: 0,
    explorer: 0,
  };

  for (const question of QUIZ_QUESTIONS) {
    const selectedOptionId = answers[question.id];
    if (!selectedOptionId) continue;

    const option = question.options.find((opt) => opt.id === selectedOptionId);
    if (!option) continue;

    for (const archetypeId of ARCHETYPE_ORDER) {
      const weight = option.weights[archetypeId] ?? 0;
      if (weight > 0) {
        scores[archetypeId] += weight;
        if (weight >= 2) {
          primaryHits[archetypeId] += 1;
        }
      }
    }
  }

  let winner: ArchetypeId = ARCHETYPE_ORDER[0];
  for (const candidate of ARCHETYPE_ORDER) {
    const candidateScore = scores[candidate];
    const winnerScore = scores[winner];

    if (candidateScore > winnerScore) {
      winner = candidate;
    } else if (
      candidateScore === winnerScore &&
      primaryHits[candidate] > primaryHits[winner]
    ) {
      winner = candidate;
    }
  }

  return {
    archetype: ARCHETYPES[winner],
    scores,
  };
}

export function isQuizComplete(answers: QuizAnswers): boolean {
  return QUIZ_QUESTIONS.every((question) => {
    const selected = answers[question.id];
    return Boolean(selected && question.options.some((opt) => opt.id === selected));
  });
}

export function parseSharedResultParam(search: string): ArchetypeId | null {
  const params = new URLSearchParams(search);
  const raw = params.get('result');
  if (!raw) return null;
  const normalized = raw.trim().toLowerCase() as ArchetypeId;
  return normalized in ARCHETYPES ? normalized : null;
}

export function buildShareUrl(archetypeId: ArchetypeId, originAndPath?: string): string {
  const base =
    originAndPath ??
    (typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://brand-dna.app/');
  const url = new URL(base, 'https://brand-dna.app/');
  url.searchParams.set('result', archetypeId);
  return url.toString();
}
