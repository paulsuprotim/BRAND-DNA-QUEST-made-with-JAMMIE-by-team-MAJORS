import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canQualifyReferral,
  getAmbassadorMilestone,
  getNextAmbassadorMilestone,
  getUnlockedAmbassadorMilestones,
  parseReferralParam,
} from './achievements';

test('referral milestones unlock accurately at 5, 10, 15, 25, and 50 verified completions', () => {
  assert.equal(getAmbassadorMilestone(0), 'none');
  assert.equal(getAmbassadorMilestone(4), 'none');
  assert.equal(getAmbassadorMilestone(5), 'the_spark');
  assert.equal(getAmbassadorMilestone(9), 'the_spark');
  assert.equal(getAmbassadorMilestone(10), 'the_amplifier');
  assert.equal(getAmbassadorMilestone(15), 'the_brand_ambassador');
  assert.equal(getAmbassadorMilestone(25), 'the_growth_catalyst');
  assert.equal(getAmbassadorMilestone(50), 'the_legend_maker');

  assert.equal(getUnlockedAmbassadorMilestones(15).length, 3);
  assert.equal(getNextAmbassadorMilestone(15)?.id, 'the_growth_catalyst');
  assert.equal(getNextAmbassadorMilestone(50), null);
});

test('canQualifyReferral blocks self-referrals, invalid IDs, and duplicate visitor claims', () => {
  assert.equal(
    canQualifyReferral({
      referrerId: 'vis_referrer_1',
      visitorId: 'vis_referrer_1',
      alreadyClaimedReferrers: [],
    }),
    false
  );

  assert.equal(
    canQualifyReferral({
      referrerId: 'vis_referrer_1',
      visitorId: 'vis_visitor_2',
      alreadyClaimedReferrers: ['vis_referrer_1'],
    }),
    false
  );

  assert.equal(
    canQualifyReferral({
      referrerId: 'vis_referrer_1',
      visitorId: 'vis_visitor_2',
      alreadyClaimedReferrers: [],
    }),
    true
  );

  assert.equal(parseReferralParam('?ref=vis_abc12345'), 'vis_abc12345');
  assert.equal(parseReferralParam('?ref=bad'), null);
});
