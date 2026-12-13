import { AmbassadorMilestone, AmbassadorMilestoneId } from '../types/quiz';

export const AMBASSADOR_MILESTONES: AmbassadorMilestone[] = [
  {
    id: 'the_spark',
    title: 'THE SPARK',
    threshold: 5,
    subtitle: '5 verified referral quiz completions',
    accentBg: '#FFF4E2',
    accentText: '#1E1412',
  },
  {
    id: 'the_amplifier',
    title: 'THE AMPLIFIER',
    threshold: 10,
    subtitle: '10 verified referral quiz completions',
    accentBg: '#FFB3C4',
    accentText: '#1E1412',
  },
  {
    id: 'the_brand_ambassador',
    title: 'THE BRAND AMBASSADOR',
    threshold: 15,
    subtitle: '15 verified referral quiz completions',
    accentBg: '#F28C1B',
    accentText: '#1E1412',
  },
  {
    id: 'the_growth_catalyst',
    title: 'THE GROWTH CATALYST',
    threshold: 25,
    subtitle: '25 verified referral quiz completions',
    accentBg: '#D7192F',
    accentText: '#FFF4E2',
  },
  {
    id: 'the_legend_maker',
    title: 'THE LEGEND MAKER',
    threshold: 50,
    subtitle: '50 verified referral quiz completions',
    accentBg: '#3A1B4A',
    accentText: '#FFF4E2',
  },
];

export function getAmbassadorMilestone(verifiedReferrals: number): AmbassadorMilestoneId {
  const safeCount = Math.max(0, Math.floor(verifiedReferrals));
  if (safeCount >= 50) return 'the_legend_maker';
  if (safeCount >= 25) return 'the_growth_catalyst';
  if (safeCount >= 15) return 'the_brand_ambassador';
  if (safeCount >= 10) return 'the_amplifier';
  if (safeCount >= 5) return 'the_spark';
  return 'none';
}

export function getUnlockedAmbassadorMilestones(verifiedReferrals: number): AmbassadorMilestone[] {
  const safeCount = Math.max(0, Math.floor(verifiedReferrals));
  return AMBASSADOR_MILESTONES.filter((m) => safeCount >= m.threshold);
}

export function getNextAmbassadorMilestone(
  verifiedReferrals: number
): AmbassadorMilestone | null {
  const safeCount = Math.max(0, Math.floor(verifiedReferrals));
  return AMBASSADOR_MILESTONES.find((m) => safeCount < m.threshold) ?? null;
}

export function parseReferralParam(search: string): string | null {
  const params = new URLSearchParams(search);
  const raw = params.get('ref');
  if (!raw) return null;
  const cleaned = raw.trim();
  return /^[a-zA-Z0-9_\-]{8,64}$/.test(cleaned) ? cleaned : null;
}

export function parseCampaignSourceParam(search: string): string {
  const params = new URLSearchParams(search);
  const raw = params.get('utm_source') || params.get('source') || '';
  const cleaned = raw.trim().slice(0, 64);
  return /^[a-zA-Z0-9_.\- ]*$/.test(cleaned) ? cleaned : '';
}

/**
 * Prevents self-referrals and duplicate completions by the same visitor for the same referrer.
 */
export function canQualifyReferral(params: {
  referrerId: string | null;
  visitorId: string;
  alreadyClaimedReferrers: string[];
}): boolean {
  const { referrerId, visitorId, alreadyClaimedReferrers } = params;
  if (!referrerId || !visitorId) return false;
  if (!/^[a-zA-Z0-9_\-]{8,64}$/.test(referrerId)) return false;
  if (referrerId === visitorId) return false;
  if (alreadyClaimedReferrers.includes(referrerId)) return false;
  return true;
}
