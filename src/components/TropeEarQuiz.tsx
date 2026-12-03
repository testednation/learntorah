import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Headphones,
  RefreshCw,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { TROPE_FAMILY_META, TROPES } from '../data/tropes';
import { AppSettings, TropeInfo } from '../types/torah';
import { NUSACH_OPTIONS, tropeAudio } from '../utils/tropeAudio';
import { SingleTropeContour } from './MelodicContour';

interface TropeEarQuizProps {
  settings: AppSettings;
}

type QuizScope = 'core' | 'all' | 'rare';
type QuizMode = 'ear' | 'symbol';

const CORE_TROPE_IDS = new Set([
  'sof_pasuk',
  'etnachta',
  'tipcha',
  'mercha',
  'munach',
  'zakef_katon',
  'pashta',
  'mahpach',
  'revia',
  'katma',
  'tevir',
  'darga',
]);

const RARE_TROPE_IDS = new Set([
  'shalshelet',
  'pazer',
  'telisha_gedolah',
  'telisha_ketanah',
  'zarka',
  'segol',
  'legarmeih',
  'gershayim',
  'geresh',
  'yetiv',
]);

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildQuestion(pool: TropeInfo[], excludeId?: string): { target: TropeInfo; choices: TropeInfo[] } {
  const candidates = pool.length > 1 && excludeId ? pool.filter((t) => t.id !== excludeId) : pool;
  const target = candidates[Math.floor(Math.random() * candidates.length)] ?? TROPES[0];
  const distractors = shuffleArray(pool.filter((t) => t.id !== target.id)).slice(0, 3);
  return {
    target,
    choices: shuffleArray([target, ...distractors]),
  };
}

export const TropeEarQuiz: React.FC<TropeEarQuizProps> = ({ settings }) => {
  const [scope, setScope] = useState<QuizScope>('core');
  const [mode, setMode] = useState<QuizMode>('ear');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [missedIds, setMissedIds] = useState<string[]>([]);

  const isDark = settings.theme === 'dark';
  const activeNusachLabel =
    NUSACH_OPTIONS.find((n) => n.id === settings.nusach)?.label ?? 'Ashkenaz / Chabad';

  const pool = useMemo(() => {
    if (scope === 'core') {
      const core = TROPES.filter((t) => CORE_TROPE_IDS.has(t.id));
      return core.length >= 4 ? core : TROPES;
    }
    if (scope === 'rare') {
      const rare = TROPES.filter((t) => RARE_TROPE_IDS.has(t.id));
      return rare.length >= 4 ? rare : TROPES;
    }
    return TROPES;
  }, [scope]);

  const [question, setQuestion] = useState(() => buildQuestion(pool));

  const playTargetTrope = useCallback(
    (tropeId: string) => {
      setIsPlaying(true);
      tropeAudio.playTrope(tropeId, {
        tempo: settings.tempo,
        register: settings.vocalRegister,
        nusach: settings.nusach,
        onComplete: () => setIsPlaying(false),
      });
    },
    [settings.tempo, settings.vocalRegister, settings.nusach]
  );

  // Rebuild question cleanly when scope changes
  useEffect(() => {
    tropeAudio.stop();
    setIsPlaying(false);
    setSelectedId(null);
    setQuestion(buildQuestion(pool));
  }, [pool]);

  useEffect(() => {
    return () => {
      tropeAudio.stop();
    };
  }, []);

  const handleSelectChoice = (choice: TropeInfo) => {
    if (selectedId !== null) return;
    setSelectedId(choice.id);
    setTotalCount((n) => n + 1);
    if (choice.id === question.target.id) {
      setCorrectCount((n) => n + 1);
      setStreak((s) => s + 1);
      setMissedIds((prev) => prev.filter((id) => id !== choice.id));
    } else {
      setStreak(0);
      setMissedIds((prev) =>
        prev.includes(question.target.id) ? prev : [question.target.id, ...prev].slice(0, 8)
      );
    }
  };

  const handleNextQuestion = () => {
    const next = buildQuestion(pool, question.target.id);
    setQuestion(next);
    setSelectedId(null);
    playTargetTrope(next.target.id);
  };

  const handleResetScore = () => {
    setCorrectCount(0);
    setTotalCount(0);
    setStreak(0);
    setMissedIds([]);
    setSelectedId(null);
    setQuestion(buildQuestion(pool));
  };

  const isAnswered = selectedId !== null;
  const isCorrect = selectedId === question.target.id;
  const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : null;
  const famMeta = TROPE_FAMILY_META[question.target.family];

  const missedTropes = useMemo(
    () =>
      missedIds
        .map((id) => TROPES.find((t) => t.id === id))
        .filter((t): t is TropeInfo => Boolean(t)),
    [missedIds]
  );

  return (
    <section
      aria-label="Interactive Trope Ear-Training Quiz"
      className="space-y-6"
    >
      {/* Top Config & Score Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-4 dark:border-[#332E27] dark:bg-[#1E1C19]">
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Drill mode"
            className="inline-flex rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#141311]"
          >
            <button
              type="button"
              onClick={() => setMode('ear')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                mode === 'ear'
                  ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                  : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
              }`}
            >
              <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ear Only</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('symbol')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                mode === 'symbol'
                  ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                  : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
              }`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Symbol + Ear</span>
            </button>
          </div>

          <div
            role="group"
            aria-label="Trope difficulty set"
            className="inline-flex rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#141311]"
          >
            {(
              [
                { id: 'core' as QuizScope, label: 'Core 12' },
                { id: 'all' as QuizScope, label: `All (${TROPES.length})` },
                { id: 'rare' as QuizScope, label: 'Rare Tropes' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setScope(opt.id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  scope === opt.id
                    ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs dark:bg-[#26231F] dark:text-[#F2ECE1]'
                    : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-[#696054] dark:text-[#A69C8E]">
          <span className="font-mono-tabular">
            Score:{' '}
            <strong className="text-[#1C1917] dark:text-[#F2ECE1]">
              {correctCount}/{totalCount}
            </strong>
            {accuracy !== null ? ` (${accuracy}%)` : ''}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">
            Streak: <strong className="text-[#9A6B26] dark:text-[#E2B365]">{streak}</strong>
          </span>
          {totalCount > 0 && (
            <button
              type="button"
              onClick={handleResetScore}
              className="inline-flex items-center gap-1 font-medium text-[#1E3A8A] hover:underline dark:text-[#60A5FA]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Active Question Stage */}
      <div className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-6 sm:p-8 dark:border-[#332E27] dark:bg-[#1E1C19]">
        <div className="flex flex-col items-center text-center">
          <div className="text-xs font-medium text-[#696054] dark:text-[#A69C8E]">
            {mode === 'ear'
              ? `Listen to the ${activeNusachLabel} motif and identify the cantillation trope`
              : `Identify this trope symbol and melody (${activeNusachLabel})`}
          </div>

          {/* Visual Prompt (Symbol mode OR Revealed after answering) */}
          <div className="mt-5 flex min-h-[104px] flex-col items-center justify-center">
            {mode === 'symbol' || isAnswered ? (
              <div className="flex flex-col items-center gap-2">
                <div
                  dir="rtl"
                  className="font-hebrew-study-classic text-5xl leading-relaxed text-[#1C1917] dark:text-[#F2ECE1]"
                >
                  {mode === 'symbol' && !isAnswered
                    ? question.target.symbolSample
                    : question.target.exampleWord}
                </div>
                {isAnswered && (
                  <div className="text-xs text-[#696054] dark:text-[#A69C8E]">
                    {question.target.exampleRef} · {famMeta.glyph} {question.target.pauseStrength}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[#E4DCCB] bg-[#FAF7F0] text-[#1E3A8A] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#60A5FA]">
                <Headphones className="h-9 w-9" aria-hidden="true" />
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => playTargetTrope(question.target.id)}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#172E6E] whitespace-nowrap dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
          >
            <Volume2 className={`h-4 w-4 ${isPlaying ? 'animate-pulse' : ''}`} aria-hidden="true" />
            <span>{isPlaying ? 'Playing Trope…' : 'Play Trope Melody'}</span>
          </button>

          {/* 4 Multiple-Choice Cards */}
          <div className="mt-7 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
            {question.choices.map((choice) => {
              const isChosen = selectedId === choice.id;
              const isTargetChoice = choice.id === question.target.id;

              let btnClasses =
                'border-[#E4DCCB] bg-[#FAF7F0] text-[#1C1917] hover:border-[#1E3A8A]/50 hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:border-[#60A5FA]/50 dark:hover:bg-[#26231F]';

              if (isAnswered) {
                if (isTargetChoice) {
                  btnClasses =
                    'border-[#166534] bg-[#166534]/12 text-[#166534] dark:border-[#4ADE80] dark:bg-[#4ADE80]/16 dark:text-[#86EFAC]';
                } else if (isChosen && !isTargetChoice) {
                  btnClasses =
                    'border-[#B91C1C] bg-[#B91C1C]/10 text-[#991B1B] dark:border-[#F87171] dark:bg-[#F87171]/15 dark:text-[#FCA5A5]';
                } else {
                  btnClasses =
                    'border-[#E4DCCB]/70 bg-[#FAF7F0]/50 text-[#696054] opacity-60 dark:border-[#332E27]/70 dark:bg-[#141311]/50 dark:text-[#A69C8E]';
                }
              }

              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectChoice(choice)}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-start transition-colors ${btnClasses}`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold">{choice.ashkenazName}</div>
                    <div className="mt-0.5 text-[11px] opacity-80">
                      {choice.standardName !== choice.ashkenazName
                        ? `${choice.standardName} · `
                        : ''}
                      {choice.pauseStrength}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      dir="rtl"
                      className="font-hebrew-study-classic text-xl leading-none opacity-90"
                    >
                      {choice.symbolSample}
                    </span>
                    {isAnswered && isTargetChoice && (
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    {isAnswered && isChosen && !isTargetChoice && (
                      <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Feedback & Melodic Contour Reveal */}
          {isAnswered && (
            <div className="mt-6 w-full max-w-2xl rounded-xl border border-[#E4DCCB] bg-[#FAF7F0] p-4 text-start dark:border-[#332E27] dark:bg-[#141311]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div
                    className={`text-sm font-semibold ${
                      isCorrect
                        ? 'text-[#166534] dark:text-[#86EFAC]'
                        : 'text-[#854D0E] dark:text-[#FCD34D]'
                    }`}
                  >
                    {isCorrect
                      ? `Correct — ${question.target.ashkenazName} (${question.target.hebrewName})`
                      : `That was ${question.target.ashkenazName} (${question.target.hebrewName})`}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                    {question.target.chabadTip || question.target.shortSummary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#172E6E] whitespace-nowrap shrink-0 dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Next Question</span>
                </button>
              </div>

              <div className="mt-3">
                <SingleTropeContour
                  melody={question.target.melody}
                  strokeColor={isDark ? famMeta.strokeDark : famMeta.strokeLight}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Missed Tropes Quick Replay Shelf */}
      {missedTropes.length > 0 && (
        <div className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-4 dark:border-[#332E27] dark:bg-[#1E1C19]">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              Tropes to Review ({missedTropes.length})
            </h3>
            <span className="text-[11px] text-[#696054] dark:text-[#A69C8E]">
              Click any trope to hear it again
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {missedTropes.map((tr) => (
              <button
                key={tr.id}
                type="button"
                onClick={() => playTargetTrope(tr.id)}
                className="inline-flex items-center gap-2 rounded-lg border border-[#9A6B26]/40 bg-[#9A6B26]/8 px-3 py-1.5 text-xs font-medium text-[#854D0E] transition-colors hover:bg-[#9A6B26]/16 dark:border-[#E2B365]/40 dark:bg-[#E2B365]/12 dark:text-[#FCD34D]"
              >
                <Volume2 className="h-3 w-3" aria-hidden="true" />
                <span>{tr.ashkenazName}</span>
                <span dir="rtl" className="font-hebrew-study-classic text-sm">
                  {tr.symbolSample}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
