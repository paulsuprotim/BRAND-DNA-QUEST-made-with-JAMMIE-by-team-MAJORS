import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Info, Sparkles } from 'lucide-react';
import {
  JAMMIE_WEBSITE_URL,
  buildJammieWaitlistUrl,
  buildJammieWebsiteUrl,
  isJammieWaitlistConfigured,
  trackWaitlistOutboundClick,
} from '../config/jammie';
import { ArchetypeId } from '../types/quiz';
import { playActionClickSound } from '../utils/soundEffects';

interface JammieDiscoveryProps {
  archetypeId: ArchetypeId;
  archetypeName: string;
  referralId?: string;
  onViewed: () => void;
  onWebsiteClicked: () => void;
  onWaitlistClicked: () => void;
}

const JAMMIE_CAPABILITIES = [
  'Fresh campaign ideas matched to your brand tone',
  'Launch & seasonal promotion hooks for growing storefronts',
  'Scroll-stopping ad angle concepts',
  'Product storytelling angles for social & email',
  'Content calendar prompts ready for team editing',
  'Audience-specific messaging angles to test',
  'Consistent brand-voice phrasing suggestions',
  'Actionable creative briefs you review before publishing',
];

export function JammieDiscovery({
  archetypeId,
  archetypeName,
  referralId,
  onViewed,
  onWebsiteClicked,
  onWaitlistClicked,
}: JammieDiscoveryProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const viewedOnceRef = useRef(false);
  const [waitlistNotice, setWaitlistNotice] = useState<string | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || viewedOnceRef.current) return;

    if (typeof IntersectionObserver === 'undefined') {
      viewedOnceRef.current = true;
      onViewed();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && !viewedOnceRef.current) {
          viewedOnceRef.current = true;
          onViewed();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [onViewed]);

  const websiteUrl = buildJammieWebsiteUrl({ archetypeId, referralId });
  const waitlistConfigured = isJammieWaitlistConfigured();
  const waitlistUrl = buildJammieWaitlistUrl({ archetypeId, referralId });

  function handleExploreJammie() {
    playActionClickSound();
    onWebsiteClicked();
  }

  function handleJoinWaitlist() {
    playActionClickSound();
    onWaitlistClicked();
    trackWaitlistOutboundClick(archetypeName);

    if (!waitlistConfigured || !waitlistUrl) {
      setWaitlistNotice(
        'The official Jammie waitlist link is not configured yet (set JAMMIE_WAITLIST_URL in src/config/jammie.ts). Visit jammie.ai via Explore Jammie in the meantime.'
      );
      return;
    }

    try {
      window.open(waitlistUrl, '_blank', 'noopener,noreferrer');
    } catch {
      setWaitlistNotice(`Visit the official waitlist URL: ${waitlistUrl}`);
    }
  }

  return (
    <section
      ref={sectionRef}
      data-testid="jammie-discovery"
      aria-labelledby="jammie-discovery-heading"
      className="rounded-3xl border-2 border-[#3A1B4A]/15 bg-[#3A1B4A] p-6 text-[#FFF4E2] shadow-lg sm:p-8"
    >
      <div className="inline-flex items-center gap-2 font-mono-label text-[11px] font-medium uppercase tracking-wider text-[#F28C1B]">
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Next Move · Made with Jammie</span>
      </div>

      <h2
        id="jammie-discovery-heading"
        className="mt-2 font-display text-4xl font-black uppercase leading-[0.94] text-[#FFF4E2] sm:text-5xl"
      >
        YOU DISCOVERED YOUR BRAND. NOW GIVE IT THE RIGHT DIRECTION.
      </h2>

      <p className="mt-3 text-base font-semibold text-[#FFB3C4] sm:text-lg">
        Meet Jammie — fresh marketing ideas made for growing brands.
      </p>

      <p className="mt-3 text-sm leading-relaxed text-[#EADDF2]">
        Now that you know your <strong className="text-[#FFF4E2]">{archetypeName}</strong> Brand
        DNA, Jammie helps founders and ecommerce teams turn brand personality into fresh campaign
        concepts, creative hooks, and practical marketing direction—without starting from a blank
        page.
      </p>

      <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
        {JAMMIE_CAPABILITIES.map((cap) => (
          <div
            key={cap}
            className="flex items-start gap-2 rounded-2xl border border-[#FFF4E2]/12 bg-[#FFF4E2]/6 px-3.5 py-2.5 text-xs leading-snug text-[#FFF4E2]"
          >
            <CheckCircle2
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F28C1B]"
              aria-hidden="true"
            />
            <span>{cap}</span>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <a
          href={websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleExploreJammie}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#F28C1B] px-6 py-3 text-sm font-bold text-[#1E1412] cursor-pointer transition-colors hover:bg-[#FFF4E2]"
        >
          <span>EXPLORE JAMMIE</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>

        <button
          type="button"
          onClick={handleJoinWaitlist}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border-2 border-[#FFF4E2]/35 bg-transparent px-6 py-3 text-sm font-bold text-[#FFF4E2] cursor-pointer transition-colors hover:border-[#FFB3C4] hover:bg-[#FFF4E2]/10"
        >
          <span>JOIN THE WAITLIST</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {waitlistNotice && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2 rounded-2xl border border-[#F28C1B]/40 bg-[#1E1412]/65 p-3.5 text-xs leading-relaxed text-[#FFF4E2]"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#F28C1B]" aria-hidden="true" />
          <div>
            <p>{waitlistNotice}</p>
            <a
              href={JAMMIE_WEBSITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block font-bold text-[#F28C1B] underline"
            >
              Open jammie.ai
            </a>
          </div>
        </div>
      )}

      <p className="mt-5 border-t border-[#FFF4E2]/12 pt-4 text-[11px] leading-relaxed text-[#DFD2EA]">
        Honesty &amp; transparency: Brand DNA Quest is an independent hackathon project built by
        Team MAJORS for The Next Bet Hackathon 2026. Jammie ideas are drafts meant for human
        review and approval—no automatic publishing or guaranteed commercial growth is claimed.
      </p>
    </section>
  );
}
