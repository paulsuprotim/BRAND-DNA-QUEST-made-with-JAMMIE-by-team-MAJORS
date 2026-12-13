import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AdventureWorld } from './components/AdventureWorld';
import { BrandDNAResult } from './components/BrandDNAResult';
import { HomeScreen } from './components/HomeScreen';
import { PrivacyModal } from './components/PrivacyModal';
import { QuestCompletion } from './components/QuestCompletion';
import { QUEST_CHECKPOINTS } from './data/brandDna';
import { testFirestoreConnection } from './firebase';
import {
  getVisitorId,
  recordVerifiedReferralCompletion,
  syncSelfCompletionProfile,
  trackEvent,
} from './services/analytics';
import { BrandDnaQuestResult, GameState, QuestAnswers, QuestOptionLetter } from './types/quiz';
import { parseCampaignSourceParam, parseReferralParam } from './utils/achievements';
import {
  buildBrandDnaQuestResult,
  decodeQuestAnswers,
  encodeQuestAnswers,
  parseSharedResultParam,
  parseSharedSecondaryParam,
} from './utils/scoring';
import {
  isSoundMuted,
  playOptionSelectSound,
  playRevealSound,
  playSparkCollectSound,
  playTransitionSound,
  toggleSoundMuted,
} from './utils/soundEffects';

const QUEST_PROGRESS_STORAGE_KEY = 'brand_dna_quest_progress_v1';

interface SavedQuestProgress {
  activeIndex: number;
  answers: QuestAnswers;
  started: boolean;
}

function readSavedProgress(): SavedQuestProgress | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(QUEST_PROGRESS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedQuestProgress>;
    if (!parsed || typeof parsed.activeIndex !== 'number' || !parsed.answers) return null;
    const safeIndex = Math.max(0, Math.min(QUEST_CHECKPOINTS.length - 1, parsed.activeIndex));
    return {
      activeIndex: safeIndex,
      answers: parsed.answers,
      started: Boolean(parsed.started),
    };
  } catch {
    return null;
  }
}

function writeSavedProgress(progress: SavedQuestProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(QUEST_PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

function clearSavedProgress(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(QUEST_PROGRESS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

interface InitialRouteState {
  gameState: GameState;
  activeIndex: number;
  answers: QuestAnswers;
  result: BrandDnaQuestResult | null;
  isSharedEntry: boolean;
  referrerId: string | null;
  campaignSource: string;
}

function getInitialRouteState(): InitialRouteState {
  if (typeof window === 'undefined') {
    return {
      gameState: 'title',
      activeIndex: 0,
      answers: {},
      result: null,
      isSharedEntry: false,
      referrerId: null,
      campaignSource: '',
    };
  }

  const { pathname, search } = window.location;
  const params = new URLSearchParams(search);
  const referrerId = parseReferralParam(search);
  const campaignSource = parseCampaignSourceParam(search);
  const viewParam = params.get('view');

  if (pathname === '/admin' || viewParam === 'admin') {
    return {
      gameState: 'admin',
      activeIndex: 0,
      answers: {},
      result: null,
      isSharedEntry: false,
      referrerId,
      campaignSource,
    };
  }

  const sharedPrimary = parseSharedResultParam(search);
  const sharedSecondary = parseSharedSecondaryParam(search);
  const decodedAnswers = decodeQuestAnswers(params.get('answers'));

  if (decodedAnswers || sharedPrimary) {
    const result = buildBrandDnaQuestResult(
      decodedAnswers ?? {},
      sharedPrimary ?? undefined,
      sharedSecondary ?? undefined
    );
    return {
      gameState: 'result',
      activeIndex: QUEST_CHECKPOINTS.length - 1,
      answers: decodedAnswers ?? {},
      result,
      isSharedEntry: true,
      referrerId,
      campaignSource,
    };
  }

  const autostart = params.get('autostart');
  if (autostart === '1' || autostart === 'true') {
    return {
      gameState: 'playing',
      activeIndex: 0,
      answers: {},
      result: null,
      isSharedEntry: false,
      referrerId,
      campaignSource,
    };
  }

  // Restore active mid-quest progress on refresh
  const saved = readSavedProgress();
  if (saved && saved.started && Object.keys(saved.answers).length > 0) {
    return {
      gameState: 'playing',
      activeIndex: saved.activeIndex,
      answers: saved.answers,
      result: null,
      isSharedEntry: false,
      referrerId,
      campaignSource,
    };
  }

  return {
    gameState: 'title',
    activeIndex: 0,
    answers: {},
    result: null,
    isSharedEntry: false,
    referrerId,
    campaignSource,
  };
}

export default function App() {
  const initial = useMemo(() => getInitialRouteState(), []);

  const [gameState, setGameState] = useState<GameState>(initial.gameState);
  const [activeIndex, setActiveIndex] = useState<number>(initial.activeIndex);
  const [answers, setAnswers] = useState<QuestAnswers>(initial.answers);
  const [questResult, setQuestResult] = useState<BrandDnaQuestResult | null>(initial.result);
  const [isSharedEntry, setIsSharedEntry] = useState<boolean>(initial.isSharedEntry);
  const [referrerId] = useState<string | null>(initial.referrerId);
  const [campaignSource] = useState<string>(initial.campaignSource);

  const [isWalking, setIsWalking] = useState<boolean>(false);
  const [sparkBurstActive, setSparkBurstActive] = useState<boolean>(false);
  const [questionOpen, setQuestionOpen] = useState<boolean>(true);
  const [muted, setMuted] = useState<boolean>(() => isSoundMuted());
  const [privacyOpen, setPrivacyOpen] = useState<boolean>(false);

  const participantId = useMemo(() => getVisitorId(), []);
  const initTrackedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const clearPendingTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => clearPendingTimers, [clearPendingTimers]);

  // Expose live game state on document.body for clarity & automated state inspection
  useEffect(() => {
    const mapped =
      gameState === 'completing' || gameState === 'result' ? 'gameover' : gameState;
    document.body.dataset.state = mapped;
  }, [gameState]);

  // Persist active mid-quest progress locally so refreshes preserve checkpoint & sparks
  useEffect(() => {
    if (gameState === 'playing' || gameState === 'paused') {
      writeSavedProgress({
        activeIndex,
        answers,
        started: true,
      });
    }
  }, [gameState, activeIndex, answers]);

  // Initial telemetry: connection test + page_view + referral_visit + archetype_revealed (if shared)
  useEffect(() => {
    if (initTrackedRef.current) return;
    initTrackedRef.current = true;

    void testFirestoreConnection();

    if (initial.gameState !== 'admin') {
      void trackEvent({
        eventType: 'page_view',
        genre: 'quest',
        referralId: initial.referrerId,
        campaignSource: initial.campaignSource || 'Direct',
        resultCategory: initial.result?.primary.name || '',
      });

      if (initial.referrerId && initial.referrerId !== participantId) {
        void trackEvent({
          eventType: 'referral_visit',
          genre: 'quest',
          referralId: initial.referrerId,
          campaignSource: initial.campaignSource,
          resultCategory: initial.result?.primary.name || '',
        });
      }

      if (initial.gameState === 'result' && initial.result) {
        void trackEvent({
          eventType: 'archetype_revealed',
          genre: 'quest',
          referralId: initial.referrerId,
          campaignSource: initial.campaignSource,
          resultCategory: initial.result.primary.name,
        });
      }
    }
  }, [initial, participantId]);

  useEffect(() => {
    const handlePopState = () => {
      const next = getInitialRouteState();
      clearPendingTimers();
      setGameState(next.gameState);
      setActiveIndex(next.activeIndex);
      setAnswers(next.answers);
      setQuestResult(next.result);
      setIsSharedEntry(next.isSharedEntry);
      setIsWalking(false);
      setSparkBurstActive(false);
      setQuestionOpen(true);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [clearPendingTimers]);

  function updateBrowserUrl(params: {
    state: GameState;
    primaryId?: string;
    secondaryId?: string;
    encoded?: string;
    ref?: string;
  }) {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.pathname = params.state === 'admin' ? '/admin' : '/';
    url.searchParams.delete('autostart');
    url.searchParams.delete('view');
    url.searchParams.delete('result');
    url.searchParams.delete('secondary');
    url.searchParams.delete('answers');

    if (params.state === 'result' && params.primaryId) {
      url.searchParams.set('result', params.primaryId);
      if (params.secondaryId) {
        url.searchParams.set('secondary', params.secondaryId);
      }
      if (params.encoded) {
        url.searchParams.set('answers', params.encoded);
      }
      if (params.ref) {
        url.searchParams.set('ref', params.ref);
      }
    }

    window.history.replaceState({}, '', url.toString());
  }

  const handleToggleMute = useCallback(() => {
    setMuted(toggleSoundMuted());
  }, []);

  const startFreshJourney = useCallback(() => {
    clearPendingTimers();
    clearSavedProgress();
    playTransitionSound('forward');

    setAnswers({});
    setActiveIndex(0);
    setQuestResult(null);
    setIsSharedEntry(false);
    setIsWalking(false);
    setSparkBurstActive(false);
    setQuestionOpen(true);
    updateBrowserUrl({ state: 'playing' });
    setGameState('playing');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    void trackEvent({
      eventType: 'journey_started',
      genre: 'quest',
      referralId: referrerId,
      campaignSource,
    });
    void trackEvent({
      eventType: 'checkpoint_reached',
      genre: 'quest',
      referralId: referrerId,
      campaignSource,
      resultCategory: QUEST_CHECKPOINTS[0].numberLabel,
    });
  }, [clearPendingTimers, referrerId, campaignSource]);

  const resumeSavedJourney = useCallback(() => {
    const saved = readSavedProgress();
    if (!saved) {
      startFreshJourney();
      return;
    }
    clearPendingTimers();
    playTransitionSound('forward');
    setAnswers(saved.answers);
    setActiveIndex(saved.activeIndex);
    setIsWalking(false);
    setSparkBurstActive(false);
    setQuestionOpen(true);
    setGameState('playing');
  }, [clearPendingTimers, startFreshJourney]);

  const exitToStart = useCallback(() => {
    clearPendingTimers();
    clearSavedProgress();
    playTransitionSound('back');
    setAnswers({});
    setActiveIndex(0);
    setQuestResult(null);
    setIsSharedEntry(false);
    setIsWalking(false);
    setSparkBurstActive(false);
    setQuestionOpen(true);
    updateBrowserUrl({ state: 'title' });
    setGameState('title');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [clearPendingTimers]);

  const openAdmin = useCallback(() => {
    clearPendingTimers();
    playTransitionSound('forward');
    updateBrowserUrl({ state: 'admin' });
    setGameState('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [clearPendingTimers]);

  const finalizeQuest = useCallback(
    async (finalAnswers: QuestAnswers) => {
      clearSavedProgress();
      const computed = buildBrandDnaQuestResult(finalAnswers);
      const encoded = encodeQuestAnswers(finalAnswers);

      playRevealSound();
      setQuestResult(computed);
      setIsSharedEntry(false);
      setIsWalking(false);
      setSparkBurstActive(false);
      setGameState('completing');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      void trackEvent({
        eventType: 'quest_completed',
        genre: 'quest',
        referralId: referrerId,
        campaignSource,
        resultCategory: computed.primary.name,
      });

      await syncSelfCompletionProfile({
        genre: 'quest',
        resultTitle: computed.primary.name,
      });

      await recordVerifiedReferralCompletion({
        referrerId,
        genre: 'quest',
        campaignSource,
        resultCategory: computed.primary.name,
      });
    },
    [referrerId, campaignSource]
  );

  const handleContinueFromCompletion = useCallback(() => {
    if (!questResult) return;
    updateBrowserUrl({
      state: 'result',
      primaryId: questResult.primary.id,
      secondaryId: questResult.secondary.id,
      encoded: questResult.encodedAnswers,
      ref: participantId,
    });
    setGameState('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    void trackEvent({
      eventType: 'archetype_revealed',
      genre: 'quest',
      referralId: referrerId,
      campaignSource,
      resultCategory: questResult.primary.name,
    });
  }, [questResult, participantId, referrerId, campaignSource]);

  const handleSelectAnswer = useCallback(
    (letter: QuestOptionLetter) => {
      if (isWalking || !questionOpen || gameState !== 'playing') return;

      const cp = QUEST_CHECKPOINTS[activeIndex];
      const nextAnswers: QuestAnswers = { ...answers, [cp.id]: letter };
      setAnswers(nextAnswers);

      playOptionSelectSound();

      void trackEvent({
        eventType: 'answer_selected',
        genre: 'quest',
        referralId: referrerId,
        campaignSource,
        resultCategory: `${cp.id}:${letter}`,
      });
      void trackEvent({
        eventType: 'brand_spark_collected',
        genre: 'quest',
        referralId: referrerId,
        campaignSource,
        resultCategory: cp.numberLabel,
      });

      // Step 1: Collect Brand Spark + burst celebration
      setSparkBurstActive(true);
      playSparkCollectSound();

      const t1 = window.setTimeout(() => {
        setQuestionOpen(false);
        setSparkBurstActive(false);

        const isLastCheckpoint = activeIndex >= QUEST_CHECKPOINTS.length - 1;
        if (isLastCheckpoint) {
          void finalizeQuest(nextAnswers);
          return;
        }

        // Step 2: Walk smoothly along the virtual road to the next checkpoint
        const nextIdx = activeIndex + 1;
        setIsWalking(true);
        setActiveIndex(nextIdx);
        playTransitionSound('forward');

        void trackEvent({
          eventType: 'checkpoint_reached',
          genre: 'quest',
          referralId: referrerId,
          campaignSource,
          resultCategory: QUEST_CHECKPOINTS[nextIdx].numberLabel,
        });

        // Step 3: Arrive & open next checkpoint question
        const t2 = window.setTimeout(() => {
          setIsWalking(false);
          setQuestionOpen(true);
        }, 620);
        timersRef.current.push(t2);
      }, 360);

      timersRef.current.push(t1);
    },
    [
      activeIndex,
      answers,
      campaignSource,
      finalizeQuest,
      gameState,
      isWalking,
      questionOpen,
      referrerId,
    ]
  );

  const savedDraft = useMemo(() => readSavedProgress(), []);
  const sparksCollectedCount = useMemo(() => {
    return QUEST_CHECKPOINTS.reduce((acc, cp) => (answers[cp.id] ? acc + 1 : acc), 0);
  }, [answers]);

  return (
    <>
      {gameState === 'title' && (
        <HomeScreen
          muted={muted}
          hasSavedProgress={Boolean(
            savedDraft && savedDraft.started && Object.keys(savedDraft.answers).length > 0
          )}
          savedCheckpointNumber={(savedDraft?.activeIndex ?? 0) + 1}
          onStartJourney={startFreshJourney}
          onResumeSavedJourney={resumeSavedJourney}
          onToggleMute={handleToggleMute}
          onOpenPrivacy={() => setPrivacyOpen(true)}
          onOpenAdmin={openAdmin}
        />
      )}

      {(gameState === 'playing' || gameState === 'paused') && (
        <AdventureWorld
          currentIndex={activeIndex}
          answers={answers}
          sparksCollected={sparksCollectedCount}
          isWalking={isWalking}
          sparkBurstActive={sparkBurstActive}
          questionOpen={questionOpen}
          isPaused={gameState === 'paused'}
          muted={muted}
          onSelectAnswer={handleSelectAnswer}
          onToggleMute={handleToggleMute}
          onPause={() => setGameState('paused')}
          onResume={() => setGameState('playing')}
          onRestart={startFreshJourney}
          onExitToStart={exitToStart}
        />
      )}

      {gameState === 'completing' && questResult && (
        <QuestCompletion
          result={questResult}
          onContinueToResult={handleContinueFromCompletion}
        />
      )}

      {gameState === 'result' && questResult && (
        <BrandDNAResult
          result={questResult}
          participantId={participantId}
          isSharedEntry={isSharedEntry}
          muted={muted}
          onToggleMute={handleToggleMute}
          onStartOwnJourney={exitToStart}
          onPlayAgain={startFreshJourney}
          onOpenPrivacy={() => setPrivacyOpen(true)}
          onOpenAdmin={openAdmin}
          onTrackShare={(channel) => {
            void trackEvent({
              eventType: 'result_shared',
              genre: 'quest',
              referralId: participantId,
              campaignSource: channel,
              resultCategory: questResult.primary.name,
            });
          }}
          onTrackDownload={() => {
            void trackEvent({
              eventType: 'result_downloaded',
              genre: 'quest',
              referralId: participantId,
              campaignSource,
              resultCategory: questResult.primary.name,
            });
          }}
          onTrackJammieViewed={() => {
            void trackEvent({
              eventType: 'jammie_section_viewed',
              genre: 'quest',
              referralId: referrerId,
              campaignSource,
              resultCategory: questResult.primary.name,
            });
          }}
          onTrackJammieWebsiteClick={() => {
            void trackEvent({
              eventType: 'jammie_website_clicked',
              genre: 'quest',
              referralId: referrerId,
              campaignSource,
              resultCategory: questResult.primary.name,
            });
          }}
          onTrackWaitlistClick={() => {
            void trackEvent({
              eventType: 'waitlist_clicked',
              genre: 'quest',
              referralId: referrerId,
              campaignSource,
              resultCategory: questResult.primary.name,
            });
          }}
        />
      )}

      {gameState === 'admin' && (
        <div className="min-h-screen bg-[#FFF4E2] text-[#1E1412]">
          <AdminDashboard onGoHome={exitToStart} />
        </div>
      )}

      <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </>
  );
}
