import test from 'node:test';
import assert from 'node:assert/strict';
import { aggregateAdminMetrics, escapeCsvCell } from '../services/analytics';
import { AnalyticsEventRecord } from '../types/quiz';

test('aggregateAdminMetrics accurately computes Quest visitors, completion rate, shares, referrals, and Jammie clicks', () => {
  const now = Date.now();
  const sample: AnalyticsEventRecord[] = [
    {
      id: '1',
      sessionId: 'sess_aaa111',
      visitorId: 'vis_11111111',
      eventType: 'page_view',
      genre: 'quest',
      referralId: '',
      campaignSource: 'Direct',
      resultCategory: '',
      createdAtMs: now,
    },
    {
      id: '2',
      sessionId: 'sess_aaa111',
      visitorId: 'vis_11111111',
      eventType: 'journey_started',
      genre: 'quest',
      referralId: '',
      campaignSource: '',
      resultCategory: '',
      createdAtMs: now,
    },
    {
      id: '3',
      sessionId: 'sess_aaa111',
      visitorId: 'vis_11111111',
      eventType: 'brand_spark_collected',
      genre: 'quest',
      referralId: '',
      campaignSource: '',
      resultCategory: 'q1:A',
      createdAtMs: now,
    },
    {
      id: '4',
      sessionId: 'sess_aaa111',
      visitorId: 'vis_11111111',
      eventType: 'quest_completed',
      genre: 'quest',
      referralId: '',
      campaignSource: '',
      resultCategory: 'DISRUPTOR',
      createdAtMs: now,
    },
    {
      id: '5',
      sessionId: 'sess_aaa111',
      visitorId: 'vis_11111111',
      eventType: 'result_shared',
      genre: 'quest',
      referralId: 'vis_11111111',
      campaignSource: 'linkedin',
      resultCategory: 'DISRUPTOR',
      createdAtMs: now,
    },
    {
      id: '6',
      sessionId: 'sess_aaa111',
      visitorId: 'vis_11111111',
      eventType: 'jammie_website_clicked',
      genre: 'quest',
      referralId: '',
      campaignSource: '',
      resultCategory: 'DISRUPTOR',
      createdAtMs: now,
    },
    {
      id: '7',
      sessionId: 'sess_aaa111',
      visitorId: 'vis_11111111',
      eventType: 'waitlist_clicked',
      genre: 'quest',
      referralId: '',
      campaignSource: '',
      resultCategory: 'DISRUPTOR',
      createdAtMs: now,
    },
    {
      id: '8',
      sessionId: 'sess_bbb222',
      visitorId: 'vis_22222222',
      eventType: 'referral_quest_completed',
      genre: 'quest',
      referralId: 'vis_11111111',
      campaignSource: '',
      resultCategory: 'VISIONARY',
      createdAtMs: now,
    },
  ];

  const metrics = aggregateAdminMetrics(sample);
  assert.equal(metrics.totalUniqueVisitors, 2);
  assert.equal(metrics.journeysStarted, 1);
  assert.equal(metrics.sparksCollected, 1);
  assert.equal(metrics.questsCompleted, 1);
  assert.equal(metrics.completionRatePct, 100);
  assert.equal(metrics.archetypeDistribution[0].archetype, 'DISRUPTOR');
  assert.equal(metrics.shareClicks, 1);
  assert.equal(metrics.jammieWebsiteClicks, 1);
  assert.equal(metrics.waitlistClicks, 1);
  assert.equal(metrics.verifiedReferralCompletions, 1);
});

test('CSV export neutralizes formula injection prefixes', () => {
  assert.equal(escapeCsvCell('=CMD()'), "'=CMD()");
  assert.equal(escapeCsvCell('+1+1'), "'+1+1");
  assert.equal(escapeCsvCell('safe'), 'safe');
});
