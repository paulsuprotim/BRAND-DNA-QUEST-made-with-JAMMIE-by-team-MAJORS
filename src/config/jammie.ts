import { ArchetypeId } from '../types/quiz';

/**
 * Official Jammie Discovery & Waitlist Configuration
 *
 * JAMMIE_WEBSITE_URL points to Jammie's public site.
 * Set JAMMIE_WAITLIST_URL to the official tracked waitlist URL supplied
 * by the hackathon organisers. Never invent a waitlist URL.
 */
export const JAMMIE_WEBSITE_URL = 'https://jammie.ai/';
export const JAMMIE_WAITLIST_URL = '';

export const JAMMIE_CAMPAIGN_PARAM = 'utm_source';
export const JAMMIE_CAMPAIGN_SOURCE = 'brand_dna_quest';
export const JAMMIE_REFERRAL_PARAM = 'ref';

export function isJammieWaitlistConfigured(url: string = JAMMIE_WAITLIST_URL): boolean {
  return /^https?:\/\/.+/.test(url.trim());
}

export function buildJammieWebsiteUrl(options?: {
  archetypeId?: ArchetypeId;
  referralId?: string;
}): string {
  try {
    const dest = new URL(JAMMIE_WEBSITE_URL);
    dest.searchParams.set(JAMMIE_CAMPAIGN_PARAM, JAMMIE_CAMPAIGN_SOURCE);
    if (options?.archetypeId) {
      dest.searchParams.set('archetype', options.archetypeId);
    }
    if (options?.referralId) {
      dest.searchParams.set(JAMMIE_REFERRAL_PARAM, options.referralId);
    }
    return dest.toString();
  } catch {
    return JAMMIE_WEBSITE_URL;
  }
}

export function buildJammieWaitlistUrl(options?: {
  archetypeId?: ArchetypeId;
  referralId?: string;
}): string {
  if (!isJammieWaitlistConfigured()) {
    return '';
  }
  try {
    const dest = new URL(JAMMIE_WAITLIST_URL);
    if (JAMMIE_CAMPAIGN_SOURCE.trim()) {
      dest.searchParams.set(JAMMIE_CAMPAIGN_PARAM, JAMMIE_CAMPAIGN_SOURCE.trim());
    }
    if (options?.archetypeId) {
      dest.searchParams.set('archetype', options.archetypeId);
    }
    if (options?.referralId) {
      dest.searchParams.set(JAMMIE_REFERRAL_PARAM, options.referralId);
    }
    return dest.toString();
  } catch {
    return '';
  }
}

export interface WaitlistClickEvent {
  resultCategory: string;
  timestamp: string;
  destinationConfigured: boolean;
}

export function trackWaitlistOutboundClick(
  resultCategory: string,
  onTrack?: (event: WaitlistClickEvent) => void
): WaitlistClickEvent {
  const event: WaitlistClickEvent = {
    resultCategory,
    timestamp: new Date().toISOString(),
    destinationConfigured: isJammieWaitlistConfigured(),
  };

  if (onTrack) {
    onTrack(event);
  }

  return event;
}
