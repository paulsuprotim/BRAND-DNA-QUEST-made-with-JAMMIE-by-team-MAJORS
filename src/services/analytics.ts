import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
  isFirebaseConfigured,
} from '../firebase';
import {
  AnalyticsEventRecord,
  AnalyticsEventType,
  LeaderboardEntry,
  QuizGenre,
} from '../types/quiz';
import { canQualifyReferral, getAmbassadorMilestone } from '../utils/achievements';

const VISITOR_KEY = 'brand_dna_visitor_id';
const SESSION_KEY = 'brand_dna_session_id';
const OPT_OUT_KEY = 'brand_dna_analytics_opt_out';
const CLAIMED_REFS_KEY = 'brand_dna_claimed_referrers';
const LOCAL_PROFILE_KEY = 'brand_dna_local_profile';

export interface LocalParticipantState {
  participantId: string;
  alias: string;
  isPublic: boolean;
  ideaCompletions: number;
  brandCompletions: number;
  verifiedReferrals: number;
  latestGenre: QuizGenre | 'none';
  latestResultTitle: string;
}

const DEFAULT_ADJECTIVES = [
  'Berry',
  'Warm',
  'Marmalade',
  'Crisp',
  'Bold',
  'Toast',
  'Velvet',
  'Bright',
];
const DEFAULT_NOUNS = [
  'Builder',
  'Spark',
  'Studio',
  'Maker',
  'Compass',
  'Canvas',
  'Scout',
  'Founder',
];

function generateRandomId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 18)}`;
  }
  const rand = Math.random().toString(36).slice(2, 12);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}${rand}`.replace(/[^a-zA-Z0-9_\-]/g, '');
}

function generateDefaultAlias(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const adj = DEFAULT_ADJECTIVES[hash % DEFAULT_ADJECTIVES.length];
  const noun = DEFAULT_NOUNS[(hash >>> 3) % DEFAULT_NOUNS.length];
  const num = (hash % 89) + 10;
  return `${adj} ${noun} ${num}`;
}

export function sanitizeTextToken(value: string, maxLen: number): string {
  return value
    .replace(/[^a-zA-Z0-9_.:\- ]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function sanitizeAlias(raw: string): string {
  const cleaned = raw.replace(/[<>]/g, '').trim().slice(0, 36);
  return cleaned.length >= 2 ? cleaned : 'Anonymous Maker';
}

export function isAnalyticsBackendConfigured(): boolean {
  return isFirebaseConfigured;
}

export function isAnalyticsOptedOut(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(OPT_OUT_KEY) === '1';
  } catch {
    return false;
  }
}

export function setAnalyticsOptOut(optedOut: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(OPT_OUT_KEY, optedOut ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
}

export function getVisitorId(): string {
  if (typeof window === 'undefined') return 'server_visitor_001';
  try {
    const existing = window.localStorage.getItem(VISITOR_KEY);
    if (existing && /^[a-zA-Z0-9_\-]{8,64}$/.test(existing)) {
      return existing;
    }
    const created = generateRandomId('vis');
    window.localStorage.setItem(VISITOR_KEY, created);
    return created;
  } catch {
    return generateRandomId('vis');
  }
}

export function getSessionId(): string {
  if (typeof window === 'undefined') return 'server_session_001';
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing && /^[a-zA-Z0-9_\-]{8,64}$/.test(existing)) {
      return existing;
    }
    const created = generateRandomId('ses');
    window.sessionStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return generateRandomId('ses');
  }
}

export function getLocalParticipantProfile(): LocalParticipantState {
  const participantId = getVisitorId();
  if (typeof window === 'undefined') {
    return {
      participantId,
      alias: generateDefaultAlias(participantId),
      isPublic: false,
      ideaCompletions: 0,
      brandCompletions: 0,
      verifiedReferrals: 0,
      latestGenre: 'none',
      latestResultTitle: '',
    };
  }
  try {
    const raw = window.localStorage.getItem(LOCAL_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalParticipantState>;
      return {
        participantId,
        alias: parsed.alias ? sanitizeAlias(parsed.alias) : generateDefaultAlias(participantId),
        isPublic: Boolean(parsed.isPublic),
        ideaCompletions: Number(parsed.ideaCompletions || 0),
        brandCompletions: Number(parsed.brandCompletions || 0),
        verifiedReferrals: Number(parsed.verifiedReferrals || 0),
        latestGenre:
          parsed.latestGenre === 'idea' || parsed.latestGenre === 'brand'
            ? parsed.latestGenre
            : 'none',
        latestResultTitle: String(parsed.latestResultTitle || '').slice(0, 80),
      };
    }
  } catch {
    // Ignore parse error
  }
  const initial: LocalParticipantState = {
    participantId,
    alias: generateDefaultAlias(participantId),
    isPublic: false,
    ideaCompletions: 0,
    brandCompletions: 0,
    verifiedReferrals: 0,
    latestGenre: 'none',
    latestResultTitle: '',
  };
  saveLocalParticipantProfile(initial);
  return initial;
}

export function saveLocalParticipantProfile(profile: LocalParticipantState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage errors
  }
}

function getClaimedReferrers(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CLAIMED_REFS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function addClaimedReferrer(referrerId: string): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = getClaimedReferrers();
    if (!existing.includes(referrerId)) {
      window.localStorage.setItem(CLAIMED_REFS_KEY, JSON.stringify([...existing, referrerId]));
    }
  } catch {
    // Ignore
  }
}

export interface TrackEventParams {
  eventType: AnalyticsEventType;
  genre?: QuizGenre | 'none';
  referralId?: string | null;
  campaignSource?: string | null;
  resultCategory?: string | null;
}

export async function trackEvent(params: TrackEventParams): Promise<boolean> {
  if (isAnalyticsOptedOut() || !isFirebaseConfigured) {
    return false;
  }

  const eventId = generateRandomId('evt');
  const path = `analytics_events/${eventId}`;

  const payload = {
    sessionId: getSessionId(),
    visitorId: getVisitorId(),
    eventType: params.eventType,
    genre: params.genre ?? 'quest',
    referralId: sanitizeTextToken(params.referralId || '', 64),
    campaignSource: sanitizeTextToken(params.campaignSource || '', 64),
    resultCategory: sanitizeTextToken(params.resultCategory || '', 80),
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'analytics_events', eventId), payload);
    return true;
  } catch (error) {
    console.warn('Analytics write failed:', error);
    return false;
  }
}

export async function syncSelfCompletionProfile(params: {
  genre: QuizGenre;
  resultTitle: string;
  alias?: string;
  isPublic?: boolean;
}): Promise<LocalParticipantState> {
  const current = getLocalParticipantProfile();
  const next: LocalParticipantState = {
    ...current,
    alias: params.alias ? sanitizeAlias(params.alias) : current.alias,
    isPublic: typeof params.isPublic === 'boolean' ? params.isPublic : current.isPublic,
    ideaCompletions:
      params.genre === 'idea' ? current.ideaCompletions + 1 : current.ideaCompletions,
    brandCompletions:
      params.genre === 'brand' || params.genre === 'quest'
        ? current.brandCompletions + 1
        : current.brandCompletions,
    latestGenre: params.genre,
    latestResultTitle: params.resultTitle.slice(0, 80),
  };

  if (!isFirebaseConfigured) {
    saveLocalParticipantProfile(next);
    return next;
  }

  const refDoc = doc(db, 'leaderboard_entries', current.participantId);
  try {
    const snap = await getDoc(refDoc);
    if (!snap.exists()) {
      const serverIdea = params.genre === 'idea' ? 1 : 0;
      const serverBrand = params.genre === 'brand' ? 1 : 0;
      await setDoc(refDoc, {
        participantId: current.participantId,
        alias: next.alias,
        isPublic: next.isPublic,
        latestGenre: params.genre,
        latestResultTitle: next.latestResultTitle,
        ideaCompletions: serverIdea,
        brandCompletions: serverBrand,
        verifiedReferrals: 0,
        highestMilestone: 'none',
        lastVerifiedVisitorId: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      next.ideaCompletions = serverIdea;
      next.brandCompletions = serverBrand;
      next.verifiedReferrals = 0;
    } else {
      const data = snap.data();
      const prevIdea = Number(data.ideaCompletions || 0);
      const prevBrand = Number(data.brandCompletions || 0);
      const nextIdea = params.genre === 'idea' ? prevIdea + 1 : prevIdea;
      const nextBrand =
        params.genre === 'brand' || params.genre === 'quest' ? prevBrand + 1 : prevBrand;

      await updateDoc(refDoc, {
        alias: next.alias,
        isPublic: next.isPublic,
        latestGenre: params.genre,
        latestResultTitle: next.latestResultTitle,
        ideaCompletions: nextIdea,
        brandCompletions: nextBrand,
        updatedAt: serverTimestamp(),
      });
      next.ideaCompletions = nextIdea;
      next.brandCompletions = nextBrand;
      next.verifiedReferrals = Number(data.verifiedReferrals || 0);
    }
  } catch (error) {
    console.warn('Could not sync participant completion profile:', error);
  }

  saveLocalParticipantProfile(next);
  return next;
}

export async function updateParticipantLeaderboardPreferences(params: {
  alias: string;
  isPublic: boolean;
}): Promise<LocalParticipantState> {
  const current = getLocalParticipantProfile();
  const next: LocalParticipantState = {
    ...current,
    alias: sanitizeAlias(params.alias),
    isPublic: params.isPublic,
  };

  if (isFirebaseConfigured) {
    const refDoc = doc(db, 'leaderboard_entries', current.participantId);
    try {
      const snap = await getDoc(refDoc);
      if (!snap.exists()) {
        await setDoc(refDoc, {
          participantId: current.participantId,
          alias: next.alias,
          isPublic: next.isPublic,
          latestGenre: current.latestGenre,
          latestResultTitle: current.latestResultTitle,
          ideaCompletions: current.ideaCompletions,
          brandCompletions: current.brandCompletions,
          verifiedReferrals: 0,
          highestMilestone: 'none',
          lastVerifiedVisitorId: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        const data = snap.data();
        await updateDoc(refDoc, {
          alias: next.alias,
          isPublic: next.isPublic,
          latestGenre: data.latestGenre || current.latestGenre,
          latestResultTitle: data.latestResultTitle || current.latestResultTitle,
          ideaCompletions: Number(data.ideaCompletions || 0),
          brandCompletions: Number(data.brandCompletions || 0),
          updatedAt: serverTimestamp(),
        });
        next.verifiedReferrals = Number(data.verifiedReferrals || 0);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `leaderboard_entries/${current.participantId}`);
    }
  }

  saveLocalParticipantProfile(next);
  return next;
}

export async function fetchMyParticipantProfile(): Promise<LocalParticipantState> {
  const local = getLocalParticipantProfile();
  if (!isFirebaseConfigured) return local;
  try {
    const snap = await getDoc(doc(db, 'leaderboard_entries', local.participantId));
    if (snap.exists()) {
      const data = snap.data();
      const merged: LocalParticipantState = {
        participantId: local.participantId,
        alias: String(data.alias || local.alias),
        isPublic: Boolean(data.isPublic),
        ideaCompletions: Number(data.ideaCompletions || 0),
        brandCompletions: Number(data.brandCompletions || 0),
        verifiedReferrals: Number(data.verifiedReferrals || 0),
        latestGenre:
          data.latestGenre === 'quest' ||
          data.latestGenre === 'idea' ||
          data.latestGenre === 'brand'
            ? data.latestGenre
            : 'none',
        latestResultTitle: String(data.latestResultTitle || ''),
      };
      saveLocalParticipantProfile(merged);
      return merged;
    }
  } catch {
    // Return local fallback gracefully
  }
  return local;
}

/**
 * Verifies and records a referral completion ONLY when a new visitor
 * (visitorId !== referrerId, no prior claim) completes a quiz.
 */
export async function recordVerifiedReferralCompletion(params: {
  referrerId: string | null;
  genre: QuizGenre;
  campaignSource?: string | null;
  resultCategory: string;
}): Promise<{ credited: boolean; reason: string }> {
  const visitorId = getVisitorId();
  const claimed = getClaimedReferrers();

  if (
    !canQualifyReferral({
      referrerId: params.referrerId,
      visitorId,
      alreadyClaimedReferrers: claimed,
    })
  ) {
    return {
      credited: false,
      reason:
        params.referrerId === visitorId
          ? 'Self-referral ignored'
          : 'No new qualifying referral',
    };
  }

  const referrerId = params.referrerId as string;

  if (!isFirebaseConfigured) {
    return { credited: false, reason: 'Backend configuration required' };
  }

  const claimId = `${referrerId}__${visitorId}`;
  const claimRef = doc(db, 'referral_claims', claimId);
  const referrerRef = doc(db, 'leaderboard_entries', referrerId);

  try {
    const existingEntry = await getDoc(referrerRef);
    const batch = writeBatch(db);

    batch.set(claimRef, {
      referrerId,
      visitorId,
      genre: params.genre,
      createdAt: serverTimestamp(),
    });

    if (!existingEntry.exists()) {
      batch.set(referrerRef, {
        participantId: referrerId,
        alias: generateDefaultAlias(referrerId),
        isPublic: false,
        latestGenre: 'none',
        latestResultTitle: '',
        ideaCompletions: 0,
        brandCompletions: 0,
        verifiedReferrals: 1,
        highestMilestone: getAmbassadorMilestone(1),
        lastVerifiedVisitorId: visitorId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const data = existingEntry.data();
      const nextCount = Number(data.verifiedReferrals || 0) + 1;
      batch.update(referrerRef, {
        verifiedReferrals: nextCount,
        highestMilestone: getAmbassadorMilestone(nextCount),
        lastVerifiedVisitorId: visitorId,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    addClaimedReferrer(referrerId);

    await trackEvent({
      eventType: 'referral_quest_completed',
      genre: params.genre,
      referralId: referrerId,
      campaignSource: params.campaignSource,
      resultCategory: params.resultCategory,
    });

    return { credited: true, reason: 'Verified referral completion recorded' };
  } catch (error) {
    // Duplicate claim or rule rejection is expected if visitor replays referral
    addClaimedReferrer(referrerId);
    console.warn('Referral verification skipped or already claimed:', error);
    return { credited: false, reason: 'Duplicate or invalid referral completion' };
  }
}

function timestampToMs(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (ts && typeof ts === 'object' && 'toMillis' in ts && typeof (ts as { toMillis: () => number }).toMillis === 'function') {
    return (ts as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

function mapLeaderboardDoc(d: Record<string, unknown>, id: string): LeaderboardEntry {
  return {
    participantId: String(d.participantId || id),
    alias: String(d.alias || 'Anonymous Maker'),
    isPublic: Boolean(d.isPublic),
    latestGenre:
      d.latestGenre === 'quest' || d.latestGenre === 'idea' || d.latestGenre === 'brand'
        ? d.latestGenre
        : 'none',
    latestResultTitle: String(d.latestResultTitle || ''),
    ideaCompletions: Number(d.ideaCompletions || 0),
    brandCompletions: Number(d.brandCompletions || 0),
    verifiedReferrals: Number(d.verifiedReferrals || 0),
    highestMilestone:
      typeof d.highestMilestone === 'string'
        ? (d.highestMilestone as LeaderboardEntry['highestMilestone'])
        : getAmbassadorMilestone(Number(d.verifiedReferrals || 0)),
    lastVerifiedVisitorId: String(d.lastVerifiedVisitorId || ''),
    createdAtMs: timestampToMs(d.createdAt),
    updatedAtMs: timestampToMs(d.updatedAt),
  };
}

export async function fetchPublicLeaderboards(): Promise<LeaderboardEntry[]> {
  if (!isFirebaseConfigured) return [];
  const path = 'leaderboard_entries';
  try {
    const q = query(
      collection(db, path),
      where('isPublic', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => mapLeaderboardDoc(docSnap.data(), docSnap.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAdminAnalyticsEvents(): Promise<AnalyticsEventRecord[]> {
  if (!auth.currentUser) {
    throw new Error('Authentication required to view analytics events.');
  }
  const path = 'analytics_events';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(500));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        sessionId: String(data.sessionId || ''),
        visitorId: String(data.visitorId || ''),
        eventType: data.eventType as AnalyticsEventType,
        genre:
          data.genre === 'quest' || data.genre === 'idea' || data.genre === 'brand'
            ? data.genre
            : 'none',
        referralId: String(data.referralId || ''),
        campaignSource: String(data.campaignSource || ''),
        resultCategory: String(data.resultCategory || ''),
        createdAtMs: timestampToMs(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAdminLeaderboardEntries(): Promise<LeaderboardEntry[]> {
  if (!auth.currentUser) {
    throw new Error('Authentication required to view leaderboard entries.');
  }
  const path = 'leaderboard_entries';
  try {
    const q = query(collection(db, path), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => mapLeaderboardDoc(docSnap.data(), docSnap.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface AggregatedAdminMetrics {
  totalUniqueVisitors: number;
  totalSessions: number;
  dailyVisitors: Array<{ date: string; visitors: number; events: number }>;
  trafficSources: Array<{ source: string; count: number }>;

  journeysStarted: number;
  sparksCollected: number;
  questsCompleted: number;
  completionRatePct: number;
  archetypeDistribution: Array<{ archetype: string; count: number }>;

  shareClicks: number;
  resultDownloads: number;
  referralVisits: number;
  verifiedReferralCompletions: number;
  topReferralSources: Array<{ referralId: string; completions: number }>;

  jammieSectionViews: number;
  jammieWebsiteClicks: number;
  waitlistClicks: number;
}

export function aggregateAdminMetrics(
  events: AnalyticsEventRecord[]
): AggregatedAdminMetrics {
  const uniqueVisitors = new Set<string>();
  const uniqueSessions = new Set<string>();
  const dailyMap = new Map<string, Set<string>>();
  const dailyEventCount = new Map<string, number>();
  const sourceCounts = new Map<string, number>();
  const archetypeCounts = new Map<string, number>();
  const referralSourceCounts = new Map<string, number>();

  let journeysStarted = 0;
  let sparksCollected = 0;
  let questsCompleted = 0;
  let shareClicks = 0;
  let resultDownloads = 0;
  let referralVisits = 0;
  let verifiedReferralCompletions = 0;
  let jammieSectionViews = 0;
  let jammieWebsiteClicks = 0;
  let waitlistClicks = 0;

  for (const evt of events) {
    if (evt.visitorId) uniqueVisitors.add(evt.visitorId);
    if (evt.sessionId) uniqueSessions.add(evt.sessionId);

    const dayKey = new Date(evt.createdAtMs).toISOString().slice(0, 10);
    if (!dailyMap.has(dayKey)) dailyMap.set(dayKey, new Set());
    if (evt.visitorId) dailyMap.get(dayKey)?.add(evt.visitorId);
    dailyEventCount.set(dayKey, (dailyEventCount.get(dayKey) || 0) + 1);

    if (evt.eventType === 'page_view') {
      const sourceLabel = evt.campaignSource
        ? evt.campaignSource
        : evt.referralId
          ? 'Referral Link'
          : 'Direct';
      sourceCounts.set(sourceLabel, (sourceCounts.get(sourceLabel) || 0) + 1);
    }

    switch (evt.eventType) {
      case 'journey_started':
        journeysStarted += 1;
        break;
      case 'brand_spark_collected':
        sparksCollected += 1;
        break;
      case 'quest_completed':
        questsCompleted += 1;
        if (evt.resultCategory) {
          archetypeCounts.set(
            evt.resultCategory,
            (archetypeCounts.get(evt.resultCategory) || 0) + 1
          );
        }
        break;
      case 'result_shared':
        shareClicks += 1;
        break;
      case 'result_downloaded':
        resultDownloads += 1;
        break;
      case 'referral_visit':
        referralVisits += 1;
        break;
      case 'referral_quest_completed':
        verifiedReferralCompletions += 1;
        if (evt.referralId) {
          referralSourceCounts.set(
            evt.referralId,
            (referralSourceCounts.get(evt.referralId) || 0) + 1
          );
        }
        break;
      case 'jammie_section_viewed':
        jammieSectionViews += 1;
        break;
      case 'jammie_website_clicked':
        jammieWebsiteClicks += 1;
        break;
      case 'waitlist_clicked':
        waitlistClicks += 1;
        break;
    }
  }

  const dailyVisitors = Array.from(dailyMap.entries())
    .map(([date, set]) => ({
      date,
      visitors: set.size,
      events: dailyEventCount.get(date) || 0,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const trafficSources = Array.from(sourceCounts.entries())
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count);

  const archetypeDistribution = Array.from(archetypeCounts.entries())
    .map(([archetype, count]) => ({ archetype, count }))
    .sort((a, b) => b.count - a.count);

  const topReferralSources = Array.from(referralSourceCounts.entries())
    .map(([referralId, completions]) => ({ referralId, completions }))
    .sort((a, b) => b.completions - a.completions)
    .slice(0, 10);

  const completionRatePct =
    journeysStarted > 0 ? Math.round((questsCompleted / journeysStarted) * 1000) / 10 : 0;

  return {
    totalUniqueVisitors: uniqueVisitors.size,
    totalSessions: uniqueSessions.size,
    dailyVisitors,
    trafficSources,
    journeysStarted,
    sparksCollected,
    questsCompleted,
    completionRatePct,
    archetypeDistribution,
    shareClicks,
    resultDownloads,
    referralVisits,
    verifiedReferralCompletions,
    topReferralSources,
    jammieSectionViews,
    jammieWebsiteClicks,
    waitlistClicks,
  };
}

export function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  const formulaSafe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(formulaSafe)) {
    return `"${formulaSafe.replace(/"/g, '""')}"`;
  }
  return formulaSafe;
}

export function buildAnalyticsCsv(events: AnalyticsEventRecord[]): string {
  const headers = [
    'timestamp_iso',
    'event_type',
    'genre',
    'result_category',
    'campaign_source',
    'referral_id',
    'session_id',
    'visitor_id',
  ];
  const rows = events.map((e) =>
    [
      new Date(e.createdAtMs).toISOString(),
      e.eventType,
      e.genre,
      e.resultCategory,
      e.campaignSource,
      e.referralId,
      e.sessionId,
      e.visitorId,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}
