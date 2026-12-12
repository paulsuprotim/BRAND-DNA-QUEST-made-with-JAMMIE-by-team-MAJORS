import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { LandingView } from './components/LandingView';
import { QuizView } from './components/QuizView';
import { ResultView } from './components/ResultView';
import { ThreeBackdrop } from './components/ThreeBackdrop';
import { TopNav } from './components/TopNav';
import { ARCHETYPES, QUIZ_QUESTIONS } from './data/brandDna';
import { ArchetypeId, PersonalityArchetype, QuizAnswers } from './types/quiz';
import { calculateBrandDna, parseSharedResultParam } from './utils/scoring';
import {
  isSoundMuted,
  playOptionSelectSound,
  playRevealSound,
  playTransitionSound,
  toggleSoundMuted,
} from './utils/soundEffects';

type AppView = 'landing' | 'quiz' | 'result';

function getInitialView(): {
  view: AppView;
  resultArchetype: PersonalityArchetype | null;
  isSharedEntry: boolean;
} {
  if (typeof window === 'undefined') {
    return { view: 'landing', resultArchetype: null, isSharedEntry: false };
  }

  const sharedId = parseSharedResultParam(window.location.search);
  if (sharedId) {
    return {
      view: 'result',
      resultArchetype: ARCHETYPES[sharedId],
      isSharedEntry: true,
    };
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') {
    return { view: 'quiz', resultArchetype: null, isSharedEntry: false };
  }

  return { view: 'landing', resultArchetype: null, isSharedEntry: false };
}

export default function App() {
  const initial = getInitialView();
  const [view, setView] = useState<AppView>(initial.view);
  const [questionIndex, setQuestionIndex] = useState<number>(0);
  const [quizDirection, setQuizDirection] = useState<1 | -1>(1);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [resultArchetype, setResultArchetype] = useState<PersonalityArchetype | null>(
    initial.resultArchetype
  );
  const [isSharedEntry, setIsSharedEntry] = useState<boolean>(initial.isSharedEntry);
  const [muted, setMuted] = useState<boolean>(() => isSoundMuted());

  useEffect(() => {
    const handlePopState = () => {
      const sharedId = parseSharedResultParam(window.location.search);
      if (sharedId) {
        setResultArchetype(ARCHETYPES[sharedId]);
        setIsSharedEntry(true);
        setView('result');
      } else {
        setResultArchetype(null);
        setIsSharedEntry(false);
        setView('landing');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  function syncUrlResult(archetypeId: ArchetypeId | null) {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.delete('autostart');
    if (archetypeId) {
      url.searchParams.set('result', archetypeId);
    } else {
      url.searchParams.delete('result');
    }
    window.history.replaceState({}, '', url.toString());
  }

  function handleToggleMute() {
    const nextMuted = toggleSoundMuted();
    setMuted(nextMuted);
  }

  function startQuiz() {
    playTransitionSound('forward');
    setAnswers({});
    setQuestionIndex(0);
    setQuizDirection(1);
    setResultArchetype(null);
    setIsSharedEntry(false);
    syncUrlResult(null);
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goHome() {
    if (view !== 'landing') {
      playTransitionSound('back');
    }
    setAnswers({});
    setQuestionIndex(0);
    setQuizDirection(-1);
    setResultArchetype(null);
    setIsSharedEntry(false);
    syncUrlResult(null);
    setView('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function previewArchetype(id: ArchetypeId) {
    playTransitionSound('forward');
    const target = ARCHETYPES[id];
    setResultArchetype(target);
    setIsSharedEntry(true);
    syncUrlResult(id);
    setView('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSelectAnswer(questionId: string, optionId: string) {
    playOptionSelectSound();
    const updatedAnswers: QuizAnswers = {
      ...answers,
      [questionId]: optionId,
    };
    setAnswers(updatedAnswers);
  }

  function handleNextQuestion() {
    const currentQuestion = QUIZ_QUESTIONS[questionIndex];
    if (!answers[currentQuestion.id]) return;

    if (questionIndex < QUIZ_QUESTIONS.length - 1) {
      playTransitionSound('forward');
      setQuizDirection(1);
      setQuestionIndex((prev) => prev + 1);
    } else {
      playRevealSound();
      const { archetype } = calculateBrandDna(answers);
      setResultArchetype(archetype);
      setIsSharedEntry(false);
      syncUrlResult(archetype.id);
      setView('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function handlePreviousQuestion() {
    if (questionIndex > 0) {
      playTransitionSound('back');
      setQuizDirection(-1);
      setQuestionIndex((prev) => prev - 1);
    } else {
      goHome();
    }
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#FFF4E2] text-[#1E1412]">
      <ThreeBackdrop mode={view} questionIndex={questionIndex} />

      <div className="relative z-10">
        <TopNav
          mode={view}
          muted={muted}
          onToggleMute={handleToggleMute}
          onGoHome={goHome}
          onStartQuiz={startQuiz}
        />

        <div style={{ perspective: '1400px' }}>
          <AnimatePresence mode="wait">
            {view === 'landing' && (
              <motion.div
                key="view-landing"
                initial={{ opacity: 0, rotateX: 4, scale: 0.985 }}
                animate={{ opacity: 1, rotateX: 0, scale: 1 }}
                exit={{ opacity: 0, rotateX: -4, scale: 0.985 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                <LandingView
                  onStartQuiz={startQuiz}
                  onPreviewArchetype={previewArchetype}
                />
              </motion.div>
            )}

            {view === 'quiz' && (
              <motion.div
                key="view-quiz"
                initial={{ opacity: 0, rotateY: 12, scale: 0.97 }}
                animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                exit={{ opacity: 0, rotateY: -12, scale: 0.97 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                <QuizView
                  currentIndex={questionIndex}
                  direction={quizDirection}
                  answers={answers}
                  onSelectAnswer={handleSelectAnswer}
                  onNext={handleNextQuestion}
                  onBack={handlePreviousQuestion}
                />
              </motion.div>
            )}

            {view === 'result' && resultArchetype && (
              <motion.div
                key={`view-result-${resultArchetype.id}`}
                initial={{ opacity: 0, rotateY: -14, scale: 0.96 }}
                animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                exit={{ opacity: 0, rotateY: 14, scale: 0.96 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <ResultView
                  archetype={resultArchetype}
                  isSharedEntry={isSharedEntry}
                  onRetakeQuiz={startQuiz}
                  onStartOwnQuiz={startQuiz}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
