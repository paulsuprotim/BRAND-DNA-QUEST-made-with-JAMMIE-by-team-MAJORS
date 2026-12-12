/**
 * Official Jammie Waitlist Configuration
 *
 * Set JAMMIE_WAITLIST_URL to the official Jammie waitlist URL before deployment.
 * Leave as "" while unconfigured so no invented URL is ever used.
 */
export const JAMMIE_WAITLIST_URL = '';

export function isJammieWaitlistConfigured(url: string = JAMMIE_WAITLIST_URL): boolean {
  return /^https?:\/\/.+/.test(url.trim());
}

/**
 * Configurable outbound click hook for waitlist attribution.
 * Only tracks outbound link clicks; never claims confirmed waitlist signups.
 */
export interface WaitlistClickEvent {
  archetypeId: string;
  timestamp: string;
  destinationConfigured: boolean;
}

export function trackWaitlistOutboundClick(
  archetypeId: string,
  onTrack?: (event: WaitlistClickEvent) => void
): WaitlistClickEvent {
  const event: WaitlistClickEvent = {
    archetypeId,
    timestamp: new Date().toISOString(),
    destinationConfigured: isJammieWaitlistConfigured(),
  };

  if (onTrack) {
    onTrack(event);
  }

  return event;
}
