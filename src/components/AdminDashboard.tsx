import { useCallback, useEffect, useMemo, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { ArrowLeft, Download, Lock, LogOut, RefreshCw } from 'lucide-react';
import { ADMIN_BOOTSTRAP_EMAIL, auth, googleProvider } from '../firebase';
import {
  aggregateAdminMetrics,
  buildAnalyticsCsv,
  fetchAdminAnalyticsEvents,
  fetchAdminLeaderboardEntries,
} from '../services/analytics';
import { AnalyticsEventRecord, LeaderboardEntry } from '../types/quiz';
import { AMBASSADOR_MILESTONES } from '../utils/achievements';
import { playActionClickSound } from '../utils/soundEffects';

interface AdminDashboardProps {
  onGoHome: () => void;
}

type DatePreset = 'all' | 'today' | '7d' | '30d' | 'custom';

export function AdminDashboard({ onGoHome }: AdminDashboardProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [events, setEvents] = useState<AnalyticsEventRecord[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadAdminData = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    setDataError(null);
    try {
      const [evts, lb] = await Promise.all([
        fetchAdminAnalyticsEvents(),
        fetchAdminLeaderboardEntries(),
      ]);
      setEvents(evts);
      setLeaderboard(lb);
    } catch {
      setDataError(
        `Access denied or failed to load analytics. Ensure you are signed in with verified admin account (${ADMIN_BOOTSTRAP_EMAIL}).`
      );
    } finally {
      setLoadingData(false);
    }
  }, [user]);

  useEffect(() => {
    if (authReady && user) {
      void loadAdminData();
    }
  }, [authReady, user, loadAdminData]);

  async function handleGoogleSignIn() {
    playActionClickSound();
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Sign-in could not be completed.'
      );
    }
  }

  async function handleSignOut() {
    playActionClickSound();
    await signOut(auth);
    setEvents([]);
    setLeaderboard([]);
  }

  const filteredEvents = useMemo(() => {
    const now = Date.now();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    return events.filter((evt) => {
      if (datePreset === 'today') return evt.createdAtMs >= startOfToday.getTime();
      if (datePreset === '7d') return evt.createdAtMs >= now - 7 * 86400 * 1000;
      if (datePreset === '30d') return evt.createdAtMs >= now - 30 * 86400 * 1000;
      if (datePreset === 'custom') {
        const minMs = startDate ? new Date(`${startDate}T00:00:00`).getTime() : 0;
        const maxMs = endDate
          ? new Date(`${endDate}T23:59:59`).getTime()
          : Number.MAX_SAFE_INTEGER;
        return evt.createdAtMs >= minMs && evt.createdAtMs <= maxMs;
      }
      return true;
    });
  }, [events, datePreset, startDate, endDate]);

  const metrics = useMemo(
    () => aggregateAdminMetrics(filteredEvents),
    [filteredEvents]
  );

  function handleExportCsv() {
    playActionClickSound();
    const csv = buildAnalyticsCsv(filteredEvents);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `brand-dna-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  if (!authReady) {
    return (
      <main className="relative z-10 mx-auto max-w-4xl px-4 py-16 text-center text-sm text-[#57403B]">
        Verifying admin session…
      </main>
    );
  }

  if (!user) {
    return (
      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-56px)] max-w-md flex-col justify-center px-4 py-12">
        <section className="rounded-3xl border border-[#1E1412]/12 bg-[#FFFCF7] p-8 shadow-xl">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#3A1B4A] text-[#FFF4E2]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="mt-5 font-mono-label text-xs font-medium uppercase text-[#D7192F]">
            Protected Admin Portal
          </p>
          <h1 className="mt-1.5 font-display text-4xl font-black leading-none text-[#1E1412]">
            Analytics Sign-In Required
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#4E3B36]">
            Hackathon funnel telemetry, referral logs, and conversion reports are protected by
            Firebase Authentication and Firestore security rules.
          </p>

          {authError && (
            <p role="alert" className="mt-4 rounded-xl bg-[#D7192F]/10 p-3 text-xs font-semibold text-[#D7192F]">
              {authError}
            </p>
          )}

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#D7192F] px-6 py-3 text-sm font-bold text-[#FFF4E2] cursor-pointer hover:bg-[#BC1427]"
            >
              <span>Sign in with Google</span>
            </button>

            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full border border-[#1E1412]/20 bg-[#FFF4E2] px-5 py-2 text-xs font-bold text-[#1E1412] cursor-pointer hover:bg-[#1E1412]/5"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to Brand DNA Quest</span>
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="relative z-10 mx-auto max-w-6xl space-y-6 px-4 pb-16 pt-8 sm:px-6">
      {/* Top Admin Header */}
      <div className="flex flex-col gap-4 border-b border-[#1E1412]/12 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono-label text-xs font-medium uppercase text-[#D7192F]">
            Protected Hackathon Console · Signed in as {user.email}
          </p>
          <h1 className="mt-1 font-display text-4xl font-black leading-none text-[#1E1412] sm:text-5xl">
            Brand DNA Quest Analytics Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadAdminData()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#1E1412]/20 bg-[#FFFCF7] px-4 py-2 text-xs font-bold text-[#1E1412] cursor-pointer hover:bg-[#1E1412]/5"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredEvents.length === 0}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#1E1412] px-4 py-2 text-xs font-bold text-[#FFF4E2] cursor-pointer hover:bg-[#3A1B4A] disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#D7192F]/30 bg-[#FFFCF7] px-4 py-2 text-xs font-bold text-[#D7192F] cursor-pointer hover:bg-[#D7192F]/10"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Date Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#1E1412]/12 bg-[#FFFCF7] p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['all', 'All Time'],
              ['today', 'Today'],
              ['7d', 'Last 7 Days'],
              ['30d', 'Last 30 Days'],
              ['custom', 'Custom'],
            ] as Array<[DatePreset, string]>
          ).map(([preset, label]) => (
            <button
              key={preset}
              type="button"
              onClick={() => setDatePreset(preset)}
              className={`min-h-[34px] rounded-full px-3.5 py-1 text-xs font-bold cursor-pointer ${
                datePreset === preset
                  ? 'bg-[#D7192F] text-[#FFF4E2]'
                  : 'bg-[#FFF4E2] text-[#1E1412] hover:bg-[#1E1412]/10'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {datePreset === 'custom' && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="font-semibold">
              From{' '}
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="ml-1 rounded-lg border border-[#1E1412]/20 bg-[#FFF4E2] px-2 py-1"
              />
            </label>
            <label className="font-semibold">
              To{' '}
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="ml-1 rounded-lg border border-[#1E1412]/20 bg-[#FFF4E2] px-2 py-1"
              />
            </label>
          </div>
        )}

        <p className="font-mono-label text-xs tabular-nums text-[#57403B]">
          Filtered Events: {filteredEvents.length}
        </p>
      </div>

      {dataError ? (
        <div role="alert" className="rounded-2xl border border-[#D7192F]/30 bg-[#FFFCF7] p-6 text-sm text-[#D7192F]">
          {dataError}
        </div>
      ) : loadingData ? (
        <div className="rounded-2xl border border-[#1E1412]/12 bg-[#FFFCF7] p-8 text-center text-sm text-[#57403B]">
          Loading persisted analytics records…
        </div>
      ) : (
        <div className="space-y-6">
          {/* A. TRAFFIC */}
          <section className="rounded-3xl border border-[#1E1412]/12 bg-[#FFFCF7] p-6">
            <h2 className="font-mono-label text-xs font-bold uppercase text-[#D7192F]">
              A. Traffic
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatTile label="Total Unique Visitors" value={metrics.totalUniqueVisitors} />
              <StatTile label="Total Sessions" value={metrics.totalSessions} />
              <StatTile label="Active Days Tracked" value={metrics.dailyVisitors.length} />
              <StatTile
                label="Top Traffic Source"
                value={metrics.trafficSources[0]?.source || 'No visits yet'}
              />
            </div>

            {metrics.dailyVisitors.length > 0 && (
              <div className="mt-5 grid gap-4 border-t border-[#1E1412]/10 pt-4 md:grid-cols-2">
                <div>
                  <p className="font-mono-label text-[11px] uppercase text-[#57403B]">
                    Daily Visitors
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs">
                    {metrics.dailyVisitors.map((day) => (
                      <li key={day.date} className="flex justify-between font-mono-label tabular-nums">
                        <span>{day.date}</span>
                        <span className="font-bold">{day.visitors} visitors</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="font-mono-label text-[11px] uppercase text-[#57403B]">
                    Traffic Sources
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs">
                    {metrics.trafficSources.map((src) => (
                      <li key={src.source} className="flex justify-between font-mono-label tabular-nums">
                        <span>{src.source}</span>
                        <span className="font-bold">{src.count}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </section>

          {/* B. QUEST PERFORMANCE */}
          <section className="rounded-3xl border border-[#1E1412]/12 bg-[#FFFCF7] p-6">
            <h2 className="font-mono-label text-xs font-bold uppercase text-[#3A1B4A]">
              B. Quest Performance &amp; Archetype Distribution
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatTile label="Journeys Started" value={metrics.journeysStarted} />
              <StatTile label="Brand Sparks Collected" value={metrics.sparksCollected} />
              <StatTile label="Quests Completed" value={metrics.questsCompleted} />
              <StatTile label="Completion Rate" value={`${metrics.completionRatePct}%`} />
            </div>

            <div className="mt-5 border-t border-[#1E1412]/10 pt-4">
              <p className="font-mono-label text-[11px] uppercase text-[#57403B]">
                Archetype Distribution
              </p>
              {metrics.archetypeDistribution.length === 0 ? (
                <p className="mt-2 text-xs text-[#57403B]">No quest completions recorded yet.</p>
              ) : (
                <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {metrics.archetypeDistribution.map((item) => (
                    <div
                      key={item.archetype}
                      className="flex items-center justify-between rounded-xl border border-[#1E1412]/10 bg-[#FFF4E2]/45 px-3 py-2 text-xs"
                    >
                      <span className="font-bold text-[#1E1412]">{item.archetype}</span>
                      <span className="font-mono-label tabular-nums text-[#D7192F]">
                        {item.count}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* C. SHARING */}
          <section className="rounded-3xl border border-[#1E1412]/12 bg-[#FFFCF7] p-6">
            <h2 className="font-mono-label text-xs font-bold uppercase text-[#F28C1B]">
              C. Sharing &amp; Verified Referrals
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatTile label="Share Button Clicks" value={metrics.shareClicks} />
              <StatTile label="Result Downloads" value={metrics.resultDownloads} />
              <StatTile label="Referral Visits" value={metrics.referralVisits} />
              <StatTile
                label="Verified Referral Completions"
                value={metrics.verifiedReferralCompletions}
              />
            </div>

            {metrics.topReferralSources.length > 0 && (
              <div className="mt-5 border-t border-[#1E1412]/10 pt-4">
                <p className="font-mono-label text-[11px] uppercase text-[#57403B]">
                  Top Referral Sources
                </p>
                <ul className="mt-2 space-y-1.5 text-xs">
                  {metrics.topReferralSources.map((ref) => (
                    <li key={ref.referralId} className="flex justify-between font-mono-label tabular-nums">
                      <span>{ref.referralId}</span>
                      <span className="font-bold">{ref.completions} verified</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* D. JAMMIE CONVERSION */}
          <section className="rounded-3xl border border-[#1E1412]/12 bg-[#FFFCF7] p-6">
            <h2 className="font-mono-label text-xs font-bold uppercase text-[#1E1412]">
              D. Jammie Discovery &amp; Outbound Engagement
            </h2>
            <p className="mt-1.5 text-xs text-[#57403B]">
              Tracks views on the Jammie Discovery section and outbound clicks to jammie.ai and
              the official waitlist CTA.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <StatTile label="Jammie Section Views" value={metrics.jammieSectionViews} />
              <StatTile label="Jammie Website Clicks" value={metrics.jammieWebsiteClicks} />
              <StatTile label="Waitlist CTA Clicks" value={metrics.waitlistClicks} />
            </div>
          </section>

          {/* E. PARTICIPANTS & REFERRAL MILESTONES */}
          <section className="rounded-3xl border border-[#1E1412]/12 bg-[#FFFCF7] p-6">
            <h2 className="font-mono-label text-xs font-bold uppercase text-[#3A1B4A]">
              E. Participant Profiles &amp; Referral Milestones
            </h2>
            {leaderboard.length === 0 ? (
              <p className="mt-3 text-xs text-[#57403B]">No participant records yet.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#1E1412]/12 font-mono-label uppercase text-[#57403B]">
                      <th className="py-2 pr-3">Alias</th>
                      <th className="py-2 pr-3">Latest Result</th>
                      <th className="py-2 pr-3 text-right tabular-nums">Quest Completions</th>
                      <th className="py-2 pr-3 text-right tabular-nums">Verified Referrals</th>
                      <th className="py-2">Milestone</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.map((row) => {
                      const milestone =
                        AMBASSADOR_MILESTONES.find((m) => m.id === row.highestMilestone)?.title ||
                        'None';
                      return (
                        <tr
                          key={row.participantId}
                          className="border-b border-[#1E1412]/8 last:border-b-0"
                        >
                          <td className="py-2.5 pr-3 font-bold text-[#1E1412]">{row.alias}</td>
                          <td className="py-2.5 pr-3 text-[#57403B]">
                            {row.latestResultTitle || '—'}
                          </td>
                          <td className="py-2.5 pr-3 text-right font-mono-label tabular-nums">
                            {row.brandCompletions + row.ideaCompletions}
                          </td>
                          <td className="py-2.5 pr-3 text-right font-mono-label tabular-nums font-bold text-[#D7192F]">
                            {row.verifiedReferrals}
                          </td>
                          <td className="py-2.5 font-mono-label">{milestone}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}

function StatTile({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-[#1E1412]/10 bg-[#FFF4E2]/45 p-4">
      <p className="font-mono-label text-[10px] font-medium uppercase text-[#57403B]">{label}</p>
      <p className="mt-1.5 font-display text-3xl font-black leading-none tabular-nums text-[#1E1412]">
        {value}
      </p>
    </div>
  );
}
