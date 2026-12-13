import test from 'node:test';
import assert from 'node:assert/strict';
import { ARCHETYPE_ORDER, QUEST_CHECKPOINTS } from '../data/brandDna';
import { ArchetypeId, QuestAnswers, QuestOptionLetter } from '../types/quiz';
import {
  buildBrandDnaQuestResult,
  buildQuestShareUrl,
  calculateQuestBrandDna,
  decodeQuestAnswers,
  encodeQuestAnswers,
  isQuestComplete,
} from './scoring';

test('each of the 8 archetypes appears in exactly 5 answer mappings across all 10 checkpoints', () => {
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

  assert.equal(QUEST_CHECKPOINTS.length, 10);
  for (const cp of QUEST_CHECKPOINTS) {
    assert.equal(cp.options.length, 4);
    for (const opt of cp.options) {
      counts[opt.archetype] += 1;
    }
  }

  for (const id of ARCHETYPE_ORDER) {
    assert.equal(counts[id], 5, `${id} should appear exactly 5 times`);
  }
});

test('all 8 archetypes are obtainable as primary archetype with tailored answer combinations', () => {
  const combinations: Record<ArchetypeId, QuestAnswers> = {
    disruptor: { q1: 'A', q2: 'A', q3: 'A', q4: 'B', q5: 'D', q6: 'A', q7: 'A', q8: 'C', q9: 'D', q10: 'A' },
    visionary: { q1: 'B', q2: 'B', q3: 'C', q4: 'A', q5: 'A', q6: 'C', q7: 'B', q8: 'D', q9: 'C', q10: 'B' },
    connector: { q1: 'C', q2: 'C', q3: 'D', q4: 'D', q5: 'A', q6: 'D', q7: 'C', q8: 'A', q9: 'B', q10: 'C' },
    innovator: { q1: 'D', q2: 'D', q3: 'B', q4: 'B', q5: 'B', q6: 'D', q7: 'D', q8: 'C', q9: 'A', q10: 'D' },
    guardian: { q1: 'A', q2: 'A', q3: 'B', q4: 'C', q5: 'B', q6: 'C', q7: 'B', q8: 'A', q9: 'C', q10: 'C' },
    creator: { q1: 'B', q2: 'B', q3: 'B', q4: 'C', q5: 'C', q6: 'D', q7: 'D', q8: 'A', q9: 'A', q10: 'B' },
    strategist: { q1: 'C', q2: 'C', q3: 'C', q4: 'A', q5: 'A', q6: 'A', q7: 'C', q8: 'B', q9: 'B', q10: 'D' },
    explorer: { q1: 'D', q2: 'D', q3: 'A', q4: 'D', q5: 'C', q6: 'B', q7: 'B', q8: 'B', q9: 'D', q10: 'C' },
  };

  for (const target of ARCHETYPE_ORDER) {
    const res = calculateQuestBrandDna(combinations[target]);
    assert.equal(res.primary.id, target, `expected ${target} as primary`);
    assert.notEqual(res.secondary.id, res.primary.id);
  }
});

test('tie-breaking uses the most recently selected answer associated with tied archetypes', () => {
  // Tie 2-2 between Guardian (Q2A, Q9C -> last=9) and Innovator (Q1D, Q10D -> last=10)
  // Other points max 1 each.
  const answersInnovatorWins: QuestAnswers = {
    q1: 'D', // innovator (1, last=1)
    q2: 'A', // guardian (1, last=2)
    q3: 'B', // creator (1)
    q4: 'D', // explorer (1)
    q5: 'A', // connector (1)
    q6: 'A', // strategist (1)
    q7: 'A', // disruptor (1)
    q8: 'D', // visionary (1)
    q9: 'C', // guardian (2, last=9)
    q10: 'D', // innovator (2, last=10)
  };
  const r1 = calculateQuestBrandDna(answersInnovatorWins);
  assert.equal(r1.scores.innovator, 2);
  assert.equal(r1.scores.guardian, 2);
  assert.equal(r1.primary.id, 'innovator');
  assert.equal(r1.secondary.id, 'guardian');

  // Now reverse last-selected order: Guardian at Q9C (2, last=9) vs Connector at Q8A & Q1C (2, last=8)
  const answersGuardianWins: QuestAnswers = {
    q1: 'C', // connector (1, last=1)
    q2: 'A', // guardian (1, last=2)
    q3: 'B', // creator (1)
    q4: 'D', // explorer (1)
    q5: 'D', // disruptor (1)
    q6: 'A', // strategist (1)
    q7: 'D', // creator (2, wait make q7='C' strategist=2? No, keep unique max 2)
    q8: 'A', // connector (2, last=8)
    q9: 'C', // guardian (2, last=9)
    q10: 'B', // visionary (1)
  };
  // Use q7: 'A' (disruptor=2 last=7) so connector=2(last 8), guardian=2(last 9), disruptor=2(last 7)
  answersGuardianWins.q7 = 'A';
  const r2 = calculateQuestBrandDna(answersGuardianWins);
  assert.equal(r2.primary.id, 'guardian');
  assert.equal(r2.secondary.id, 'connector');
});

test('scoring is completely deterministic and URL codec round-trips all 10 answers', () => {
  const letters: QuestOptionLetter[] = ['A', 'B', 'C', 'D', 'A', 'B', 'C', 'D', 'A', 'B'];
  const answers: QuestAnswers = {};
  QUEST_CHECKPOINTS.forEach((cp, idx) => {
    answers[cp.id] = letters[idx];
  });

  assert.equal(isQuestComplete(answers), true);
  const encoded = encodeQuestAnswers(answers);
  assert.equal(encoded, 'ABCDABCDAB');
  const decoded = decodeQuestAnswers(encoded);
  assert.deepEqual(decoded, answers);

  const reportA = buildBrandDnaQuestResult(answers);
  const reportB = buildBrandDnaQuestResult(answers);
  assert.equal(reportA.primary.id, reportB.primary.id);
  assert.equal(reportA.secondary.id, reportB.secondary.id);
  assert.equal(reportA.personalizedSummary, reportB.personalizedSummary);

  const shareUrl = buildQuestShareUrl({
    primaryId: reportA.primary.id,
    secondaryId: reportA.secondary.id,
    encodedAnswers: encoded,
    referralId: 'vis_test1234',
  });
  assert.ok(shareUrl.includes(`result=${reportA.primary.id}`));
  assert.ok(shareUrl.includes(`secondary=${reportA.secondary.id}`));
  assert.ok(shareUrl.includes('answers=ABCDABCDAB'));
});
