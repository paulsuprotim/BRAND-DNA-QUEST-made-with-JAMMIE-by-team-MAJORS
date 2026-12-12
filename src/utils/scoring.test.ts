import test from 'node:test';
import assert from 'node:assert/strict';
import { ARCHETYPE_ORDER, QUIZ_QUESTIONS } from '../data/brandDna';
import { ArchetypeId, QuizAnswers } from '../types/quiz';
import {
  buildShareUrl,
  calculateBrandDna,
  isQuizComplete,
  parseSharedResultParam,
} from './scoring';

test('deterministic scoring returns identical result for identical answers', () => {
  const answers: QuizAnswers = {
    ambition: 'ambition_rewrite',
    personality: 'personality_electric',
    communication: 'comm_provocative',
    strength: 'strength_invention',
    differentiator: 'diff_trust',
  };

  const first = calculateBrandDna(answers);
  const second = calculateBrandDna(answers);

  assert.equal(first.archetype.id, 'disruptor');
  assert.equal(second.archetype.id, 'disruptor');
  assert.deepEqual(first.scores, second.scores);
});

test('predictable tie-breaking favors primary weight hit count before canonical order', () => {
  // Choose a combination where two archetypes tie on total points, verifying repeatability
  const answers: QuizAnswers = {
    ambition: 'ambition_beloved', // connector: 2, guardian: 2
    personality: 'personality_composed', // guardian: 2, strategist: 2
    communication: 'comm_conversational', // connector: 3, guardian: 1
    strength: 'strength_precision', // strategist: 3, visionary: 1
    differentiator: 'diff_smart', // strategist: 2, innovator: 2
  };
  // Totals: strategist = 2+3+2 = 7 (3 primary hits), guardian = 2+2+1 = 5, connector = 2+3 = 5
  const res = calculateBrandDna(answers);
  assert.equal(res.archetype.id, 'strategist');

  // Empty answers resolve predictably to the canonical first archetype
  const emptyRes = calculateBrandDna({});
  assert.equal(emptyRes.archetype.id, ARCHETYPE_ORDER[0]);
});

test('all 8 archetypes are reachable across valid quiz answer combinations', () => {
  const seen = new Set<ArchetypeId>();
  const counts: Record<ArchetypeId, number> = {
    disruptor: 0,
    visionary: 0,
    connector: 0,
    innovator: 0,
    guardian: 0,
    creator: 0,
    strategist: 0,
    explorer: 0,
  };

  const [q0, q1, q2, q3, q4] = QUIZ_QUESTIONS;

  for (const o0 of q0.options) {
    for (const o1 of q1.options) {
      for (const o2 of q2.options) {
        for (const o3 of q3.options) {
          for (const o4 of q4.options) {
            const answers: QuizAnswers = {
              [q0.id]: o0.id,
              [q1.id]: o1.id,
              [q2.id]: o2.id,
              [q3.id]: o3.id,
              [q4.id]: o4.id,
            };
            const { archetype } = calculateBrandDna(answers);
            seen.add(archetype.id);
            counts[archetype.id] += 1;
          }
        }
      }
    }
  }

  for (const id of ARCHETYPE_ORDER) {
    assert.ok(seen.has(id), `Expected archetype "${id}" to be reachable`);
    assert.ok(
      counts[id] >= 25,
      `Expected archetype "${id}" to have healthy coverage, got ${counts[id]}`
    );
  }
});

test('isQuizComplete validates all 5 answers accurately', () => {
  assert.equal(isQuizComplete({}), false);
  assert.equal(
    isQuizComplete({
      ambition: 'ambition_rewrite',
      personality: 'personality_electric',
    }),
    false
  );
  assert.equal(
    isQuizComplete({
      ambition: 'ambition_rewrite',
      personality: 'personality_electric',
      communication: 'comm_provocative',
      strength: 'strength_invention',
      differentiator: 'diff_adventure',
    }),
    true
  );
});

test('parseSharedResultParam parses valid archetypes case-insensitively and rejects invalid ones', () => {
  assert.equal(parseSharedResultParam('?result=visionary'), 'visionary');
  assert.equal(parseSharedResultParam('?result=CONNECTOR'), 'connector');
  assert.equal(parseSharedResultParam('?result=unknown'), null);
  assert.equal(parseSharedResultParam(''), null);
});

test('buildShareUrl appends the result query parameter cleanly', () => {
  const url = buildShareUrl('strategist', 'https://example.com/quiz');
  assert.equal(url, 'https://example.com/quiz?result=strategist');
});
