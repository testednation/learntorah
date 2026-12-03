import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Eye,
  EyeOff,
  Flag,
  Hash,
  Layers,
  Loader2,
  ScrollText,
  Volume2,
} from 'lucide-react';
import { AppSettings, TorahReading, VerseProgress } from '../types/torah';
import { getHebrewFontClass, parseHebrewVerse } from '../utils/hebrewParser';
import {
  AnnotatedAmudColumn,
  AnnotatedColumnWord,
  buildSeferTorahColumnBundle,
  SEFER_TORAH_LINES_PER_COLUMN,
  SeferTorahColumnBundle,
} from '../utils/seferTorahColumn';
import { toSimpleHebrewChapter } from '../utils/wholeTorah';
import { HebrewRichWord } from './HebrewRichWord';

interface SeferTorahColumnViewProps {
  activeReading: TorahReading;
  activeVerseIndex: number;
  rangeLimit: { start: number; end: number } | null;
  settings: AppSettings;
  progress?: Record<string, VerseProgress>;
  onSelectVerseIndex: (verseIdx: number) => void;
  onClickWordInReading?: (verseIdx: number, wordIdx: number) => void;
}

export const SeferTorahColumnView: React.FC<SeferTorahColumnViewProps> = ({
  activeReading,
  activeVerseIndex,
  rangeLimit,
  settings,
  progress = {},
  onSelectVerseIndex,
  onClickWordInReading,
}) => {
  const [bundle, setBundle] = useState<SeferTorahColumnBundle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Interactive Column Orientation Controls
  const [showStartMarker, setShowStartMarker] = useState(true);
  const [showLineNumbers, setShowLineNumbers] = useState(true);
  const [showSirtut, setShowSirtut] = useState(true);
  const [plainScrollTest, setPlainScrollTest] = useState(false);
  const [showStudyPeekBar, setShowStudyPeekBar] = useState(true);
  const [showAllColumns, setShowAllColumns] = useState(false);
  const [selectedColumnIdx, setSelectedColumnIdx] = useState(0);

  // Word clicked for quick vocalized peek (works for both reading & surrounding context words)
  const [peekedWord, setPeekedWord] = useState<AnnotatedColumnWord | null>(null);
  const [pulseStart, setPulseStart] = useState(false);

  const startMarkerRef = useRef<HTMLSpanElement | null>(null);
  const activeVerseAnchorRef = useRef<HTMLButtonElement | null>(null);

  // Load & paginate the full Sefer Torah column(s) offline
  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    setPeekedWord(null);

    buildSeferTorahColumnBundle(activeReading, rangeLimit)
      .then((built) => {
        if (cancelled) return;
        setBundle(built);
        setSelectedColumnIdx(built.startColumnLocalIndex);
        setIsLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Unable to build Sefer Torah column.');
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeReading, rangeLimit]);

  const activeVerse = activeReading.verses[activeVerseIndex] ?? activeReading.verses[0];
  const scrollFontClass = getHebrewFontClass(settings.scrollFont);
  const studyFontClass = 'font-hebrew-study-classic';

  // Compute readable parchment font size that preserves authentic 42-line Sefer Torah column feel
  const columnFontPx = Math.round(21 * Math.max(0.8, Math.min(1.35, settings.hebrewFontScale)));

  // Auto-switch active column if user navigates verses in PracticeStudio and Single-Column mode is on
  useEffect(() => {
    if (!bundle || showAllColumns || !activeVerse) return;
    const matchIdx = bundle.columns.findIndex((col) =>
      col.lines.some((l) =>
        l.tokens.some(
          (t) =>
            t.kind === 'word' &&
            t.chapter === activeVerse.chapter &&
            t.verse === activeVerse.verse
        )
      )
    );
    if (matchIdx >= 0 && matchIdx !== selectedColumnIdx) {
      setSelectedColumnIdx(matchIdx);
    }
  }, [activeVerse, bundle, showAllColumns, selectedColumnIdx]);

  const visibleColumns = useMemo<AnnotatedAmudColumn[]>(() => {
    if (!bundle) return [];
    if (showAllColumns) return bundle.columns;
    const col = bundle.columns[selectedColumnIdx] ?? bundle.columns[0];
    return col ? [col] : [];
  }, [bundle, showAllColumns, selectedColumnIdx]);

  const handleJumpToStart = () => {
    if (!bundle) return;
    if (!showAllColumns && selectedColumnIdx !== bundle.startColumnLocalIndex) {
      setSelectedColumnIdx(bundle.startColumnLocalIndex);
    }
    setPulseStart(true);
    window.setTimeout(() => {
      startMarkerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    window.setTimeout(() => setPulseStart(false), 1800);
  };

  const handleWordSelect = (word: AnnotatedColumnWord) => {
    setPeekedWord(word);
    if (word.readingVerseIndex !== null) {
      onSelectVerseIndex(word.readingVerseIndex);
      if (onClickWordInReading) {
        onClickWordInReading(word.readingVerseIndex, word.wordIndex);
      }
    }
  };

  const effectiveShowMarkers = showStartMarker && !plainScrollTest;
  const effectiveShowLineNums = showLineNumbers && !plainScrollTest;
  const effectiveHighlightMastery = settings.highlightMasteryVerses && !plainScrollTest;

  const getWordMasteryProgress = (chapter: number, verse: number): VerseProgress | undefined =>
    progress[`${activeReading.id}:${chapter}:${verse}`];

  const activeVerseProgress = activeVerse
    ? getWordMasteryProgress(activeVerse.chapter, activeVerse.verse)
    : undefined;

  const studyPeekWords = useMemo(() => {
    if (!activeVerse) return [];
    return parseHebrewVerse(activeVerse.hebrew);
  }, [activeVerse]);

  if (isLoading) {
    return (
      <section className="flex min-h-[420px] flex-col items-center justify-center rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-8 text-center dark:border-[#332E27] dark:bg-[#1E1C19]">
        <Loader2 className="h-6 w-6 animate-spin text-[#1E3A8A] dark:text-[#60A5FA]" aria-hidden="true" />
        <p className="mt-3 text-sm font-medium text-[#1C1917] dark:text-[#F2ECE1]">
          Formatting 42-line Sefer Torah Column…
        </p>
        <p className="mt-1 text-xs text-[#696054] dark:text-[#A69C8E]">
          Loading surrounding parchment context offline
        </p>
      </section>
    );
  }

  if (error || !bundle) {
    return (
      <section className="rounded-xl border border-[#991B1B]/30 bg-[#FFFFFF] p-6 text-sm text-[#991B1B] dark:border-[#FCA5A5]/30 dark:bg-[#1E1C19] dark:text-[#FCA5A5]">
        {error ?? 'Unable to display Sefer Torah column.'}
      </section>
    );
  }

  const totalShownAmudim = bundle.columns.length;

  return (
    <section className="overflow-hidden rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] dark:border-[#332E27] dark:bg-[#1E1C19]">
      {/* Column Orientation Header */}
      <div className="border-b border-[#E4DCCB] bg-[#FAF7F0]/75 px-5 py-4 dark:border-[#332E27] dark:bg-[#141311]/75">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#696054] dark:text-[#A69C8E]">
              <span dir="rtl" className="font-hebrew-study-classic text-sm font-semibold text-[#854D0E] dark:text-[#FCD34D]">
                עמוד ספר תורה
              </span>
              <span aria-hidden="true">·</span>
              <span>{bundle.bookLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {SEFER_TORAH_LINES_PER_COLUMN} Lines / Amud
              </span>
            </div>
            <h1 className="mt-0.5 font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              {activeReading.title}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
              <span className="font-semibold text-[#854D0E] dark:text-[#FCD34D]">
                Starts: Amud {bundle.startColumnNumber} of {bundle.totalColumnsInBook}
              </span>
              <span aria-hidden="true">·</span>
              <span>{bundle.startLandmark}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {bundle.startRef} – {bundle.endRef}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleJumpToStart}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#9A6B26] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#7F561D] whitespace-nowrap shrink-0 dark:bg-[#E2B365] dark:text-[#141311] dark:hover:bg-[#FCD34D]"
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Find Start (Line {bundle.startLineNumber})</span>
            </button>
          </div>
        </div>

        {/* Visual Orientation Controls */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E4DCCB]/75 pt-3 dark:border-[#332E27]">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setPlainScrollTest(false);
                setShowStartMarker((v) => !v);
              }}
              aria-pressed={effectiveShowMarkers}
              title="Highlight where your reading begins and subtly mute surrounding context lines"
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                effectiveShowMarkers
                  ? 'border-[#9A6B26]/50 bg-[#9A6B26]/12 text-[#854D0E] dark:border-[#E2B365]/50 dark:bg-[#E2B365]/18 dark:text-[#FCD34D]'
                  : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E]'
              }`}
            >
              <Flag className="h-3 w-3" aria-hidden="true" />
              <span>Start &amp; Aliyot Markers</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPlainScrollTest(false);
                setShowLineNumbers((v) => !v);
              }}
              aria-pressed={effectiveShowLineNums}
              title="Show 1–42 column line numbers in the margin"
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                effectiveShowLineNums
                  ? 'border-[#1E3A8A]/45 bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#60A5FA]/45 dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]'
                  : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E]'
              }`}
            >
              <Hash className="h-3 w-3" aria-hidden="true" />
              <span>Lines 1–42</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSirtut((v) => !v)}
              aria-pressed={showSirtut}
              title="Toggle subtle scribal ruling lines (Sirtut) across the parchment"
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                showSirtut
                  ? 'border-[#1E3A8A]/45 bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#60A5FA]/45 dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]'
                  : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E]'
              }`}
            >
              <ScrollText className="h-3 w-3" aria-hidden="true" />
              <span>Sirtut Lines</span>
            </button>

            <button
              type="button"
              onClick={() => setPlainScrollTest((v) => !v)}
              aria-pressed={plainScrollTest}
              title="Hide all markers and shading to test finding your place on bare parchment"
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                plainScrollTest
                  ? 'border-[#1C1917] bg-[#1C1917] text-[#FAF7F0] dark:border-[#F2ECE1] dark:bg-[#F2ECE1] dark:text-[#141311]'
                  : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E]'
              }`}
            >
              {plainScrollTest ? (
                <EyeOff className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Eye className="h-3 w-3" aria-hidden="true" />
              )}
              <span>{plainScrollTest ? 'Plain Scroll Test: On' : 'Plain Scroll Test'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowStudyPeekBar((v) => !v)}
              aria-pressed={showStudyPeekBar}
              title="Show vocalized & cantillated study bar for the selected verse"
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                showStudyPeekBar
                  ? 'border-[#1E3A8A]/45 bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#60A5FA]/45 dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]'
                  : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E]'
              }`}
            >
              <Volume2 className="h-3 w-3" aria-hidden="true" />
              <span>Vocalized Peek Bar</span>
            </button>
          </div>

          {/* Amud Pagination Controls when reading spans multiple columns */}
          {totalShownAmudim > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowAllColumns((v) => !v)}
                aria-pressed={showAllColumns}
                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  showAllColumns
                    ? 'border-[#1E3A8A]/45 bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#60A5FA]/45 dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]'
                    : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E]'
                }`}
              >
                <Layers className="h-3 w-3" aria-hidden="true" />
                <span>
                  {showAllColumns ? `All ${totalShownAmudim} Columns` : `1 of ${totalShownAmudim} Columns`}
                </span>
              </button>

              {!showAllColumns && (
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    disabled={selectedColumnIdx <= 0}
                    onClick={() => setSelectedColumnIdx((i) => Math.max(0, i - 1))}
                    aria-label="Previous column"
                    className="rounded-md border border-[#E4DCCB] bg-[#FFFFFF] p-1 text-[#1C1917] hover:bg-[#F3EDE1] disabled:opacity-40 dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1]"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <select
                    aria-label="Select Sefer Torah Column"
                    value={selectedColumnIdx}
                    onChange={(e) => setSelectedColumnIdx(Number(e.target.value))}
                    className="rounded-md border border-[#E4DCCB] bg-[#FFFFFF] px-2 py-1 font-mono-tabular text-xs font-medium text-[#1C1917] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1]"
                  >
                    {bundle.columns.map((col, idx) => (
                      <option key={col.columnNumber} value={idx}>
                        Amud {col.columnNumber} ({col.startChapter}:{col.startVerse}–{col.endChapter}:
                        {col.endVerse}){col.containsReadingStart ? ' ★ Start' : ''}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={selectedColumnIdx >= totalShownAmudim - 1}
                    onClick={() =>
                      setSelectedColumnIdx((i) => Math.min(totalShownAmudim - 1, i + 1))
                    }
                    aria-label="Next column"
                    className="rounded-md border border-[#E4DCCB] bg-[#FFFFFF] p-1 text-[#1C1917] hover:bg-[#F3EDE1] disabled:opacity-40 dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1]"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Optional Vocalized Peek Bar for Active / Clicked Word */}
      {showStudyPeekBar && (
        <div className="border-b border-[#E4DCCB] bg-[#FFFFFF] px-5 py-3 dark:border-[#332E27] dark:bg-[#1E1C19]">
          {peekedWord && peekedWord.role !== 'reading' ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[#696054] dark:text-[#A69C8E]">
                <span className="font-semibold text-[#854D0E] dark:text-[#FCD34D]">
                  Surrounding Context ({peekedWord.role === 'before' ? 'Before Reading' : 'After Reading'})
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {activeReading.book} {peekedWord.chapter}:{peekedWord.verse}
                </span>
              </div>
              <span
                dir="rtl"
                className={`${studyFontClass} text-2xl font-medium text-[#1C1917] dark:text-[#F2ECE1]`}
              >
                <HebrewRichWord
                  text={peekedWord.fullText}
                  showIshMatzliach={settings.ishMatzliachMarks}
                  highlightBegedkefet={settings.highlightBegedkefet}
                  highContrastNikud={settings.clearNikud}
                  nikudContrastStyle={settings.nikudContrastStyle}
                />
              </span>
            </div>
          ) : activeVerse ? (
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#696054] dark:text-[#A69C8E]">
                <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <strong className="font-semibold text-[#1E3A8A] dark:text-[#60A5FA]">
                    Selected Verse ({activeReading.book} {activeVerse.chapter}:{activeVerse.verse})
                  </strong>
                  {effectiveHighlightMastery && activeVerseProgress?.status === 'review' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#854D0E] dark:text-[#FCD34D]">
                        <Flag className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>
                          Needs Review
                          {activeVerseProgress.practiceCount > 0
                            ? ` (${activeVerseProgress.practiceCount}×)`
                            : ''}
                        </span>
                      </span>
                    </>
                  )}
                  {effectiveHighlightMastery && activeVerseProgress?.status === 'learning' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#1E3A8A] dark:text-[#93C5FD]">
                        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>
                          {activeVerseProgress.practiceCount >= 3
                            ? `High Learning (${activeVerseProgress.practiceCount}×)`
                            : `Learning${activeVerseProgress.practiceCount > 0 ? ` (${activeVerseProgress.practiceCount}×)` : ''}`}
                        </span>
                      </span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>Click any word in the scroll column below to peek its nikud &amp; hear its trope</span>
                </span>
                {peekedWord && peekedWord.role === 'reading' && (
                  <span
                    dir="rtl"
                    className={`${studyFontClass} text-base font-semibold text-[#1E3A8A] dark:text-[#93C5FD]`}
                  >
                    {peekedWord.fullText}
                  </span>
                )}
              </div>
              <p
                dir="rtl"
                className={`${studyFontClass} text-lg leading-[1.9] text-[#1C1917] dark:text-[#F2ECE1]`}
              >
                {studyPeekWords.map((w, idx) => (
                  <React.Fragment key={idx}>
                    {idx > 0 && ' '}
                    <span
                      className={
                        peekedWord &&
                        peekedWord.chapter === activeVerse.chapter &&
                        peekedWord.verse === activeVerse.verse &&
                        peekedWord.wordIndex === idx
                          ? 'rounded bg-[#9A6B26]/18 px-1 text-[#854D0E] dark:bg-[#E2B365]/22 dark:text-[#FCD34D]'
                          : ''
                      }
                    >
                      <HebrewRichWord
                        text={w.full}
                        showIshMatzliach={settings.ishMatzliachMarks}
                        highlightBegedkefet={settings.highlightBegedkefet}
                        highContrastNikud={settings.clearNikud}
                        nikudContrastStyle={settings.nikudContrastStyle}
                      />
                    </span>
                  </React.Fragment>
                ))}
              </p>
            </div>
          ) : null}
        </div>
      )}

      {/* Parchment Amud Stage */}
      <div className="space-y-8 bg-[#F4EEE1]/75 px-3 py-6 sm:px-6 dark:bg-[#12110F]">
        {visibleColumns.map((col) => (
          <div
            key={col.columnNumber}
            className="mx-auto max-w-[660px] overflow-hidden rounded-lg border border-[#D8CCB7] bg-[#FBF6EA] shadow-sm dark:border-[#3A342B] dark:bg-[#191713]"
          >
            {/* Amud Top Margin (Traditional Sefer Torah Header Strip) */}
            <div className="flex items-center justify-between gap-3 border-b border-[#E4DCCB] bg-[#F6EFE0]/80 px-5 py-2.5 text-[11px] text-[#696054] dark:border-[#332E27] dark:bg-[#14120F] dark:text-[#A69C8E]">
              <span className="font-mono-tabular">
                Amud {col.columnNumber} / {col.totalColumnsInBook} · {col.startChapter}:
                {col.startVerse} – {col.endChapter}:{col.endVerse}
              </span>
              <span dir="rtl" className="font-hebrew-study-classic text-xs font-medium text-[#854D0E] dark:text-[#FCD34D]">
                {bundle.bookHebrewLabel} · עמוד {toSimpleHebrewChapter(col.columnNumber)}
                {col.containsReadingStart && effectiveShowMarkers ? ' · ★ תחילת הקריאה' : ''}
              </span>
            </div>

            {/* 42-Line Klaf (Parchment) Column Body */}
            <div className="px-4 py-6 sm:px-8">
              <div className="mx-auto border-x border-[#DFD3BC]/75 px-3 py-1 sm:px-5 dark:border-[#332E27]">
                {col.lines.map((line) => {
                  const isStartLine = line.containsReadingStart && effectiveShowMarkers;

                  return (
                    <div
                      key={line.lineNumber}
                      className={`group relative flex items-baseline gap-3 ${
                        showSirtut
                          ? 'border-b border-[#E5DAC4]/65 dark:border-[#2B2620]'
                          : ''
                      } ${
                        isStartLine
                          ? 'bg-[#9A6B26]/10 dark:bg-[#E2B365]/12'
                          : ''
                      } ${
                        isStartLine && pulseStart
                          ? 'ring-2 ring-[#9A6B26] dark:ring-[#E2B365]'
                          : ''
                      }`}
                    >
                      {/* Right-hand Hebrew Line Content (RTL) */}
                      <div
                        dir="rtl"
                        style={{
                          fontSize: `${columnFontPx}px`,
                          lineHeight: 1.62,
                          textAlign: line.justified ? 'justify' : 'right',
                          textAlignLast: line.justified ? 'justify' : 'right',
                        }}
                        className={`${scrollFontClass} min-w-0 flex-1 py-0.5 select-text ${
                          line.isBlankPetucha ? 'h-[1.62em]' : ''
                        }`}
                      >
                        {line.isBlankPetucha ? (
                          <span aria-label="Petucha blank line" className="sr-only">
                            Petucha break
                          </span>
                        ) : (
                          line.tokens.map((tok, tIdx) => {
                            if (tok.kind === 'setuma-gap') {
                              return (
                                <span
                                  key={tok.id}
                                  aria-label="Setuma break"
                                  className="inline-block w-[4.2em] align-baseline"
                                />
                              );
                            }

                            const isCurrentActiveVerse =
                              activeVerse &&
                              tok.role === 'reading' &&
                              tok.chapter === activeVerse.chapter &&
                              tok.verse === activeVerse.verse;

                            const isMutedContext =
                              !plainScrollTest &&
                              effectiveShowMarkers &&
                              tok.role !== 'reading';

                            const showStartBadgeHere =
                              tok.isReadingStart && effectiveShowMarkers;
                            const showEndBadgeHere =
                              tok.isReadingEnd && effectiveShowMarkers;
                            const showAliyahBadgeHere =
                              tok.aliyahStart &&
                              effectiveShowMarkers &&
                              !tok.isReadingStart;

                            const tokProgress =
                              effectiveHighlightMastery && tok.role === 'reading'
                                ? getWordMasteryProgress(tok.chapter, tok.verse)
                                : undefined;
                            const isReviewWord = tokProgress?.status === 'review';
                            const isHighLearningWord =
                              tokProgress?.status === 'learning' && tokProgress.practiceCount >= 3;
                            const isLearningWord =
                              tokProgress?.status === 'learning' && tokProgress.practiceCount < 3;

                            const masteryTooltipNote = isReviewWord
                              ? ' · Needs Review'
                              : isHighLearningWord
                                ? ` · High Learning (${tokProgress?.practiceCount}×)`
                                : isLearningWord
                                  ? ' · Learning'
                                  : '';

                            return (
                              <React.Fragment key={tok.id}>
                                {tIdx > 0 && line.tokens[tIdx - 1]?.kind === 'word' && ' '}

                                {showStartBadgeHere && (
                                  <span
                                    ref={startMarkerRef}
                                    dir="ltr"
                                    title={`Reading begins here (${bundle.startRef})`}
                                    className="mx-1 inline-flex items-center gap-0.5 rounded bg-[#9A6B26] px-1.5 py-0.5 align-middle font-sans text-[10px] font-bold tracking-wide text-white shadow-xs dark:bg-[#E2B365] dark:text-[#141311]"
                                  >
                                    <span>START</span>
                                    <span aria-hidden="true">◀</span>
                                  </span>
                                )}

                                {showAliyahBadgeHere && tok.aliyahStart && (
                                  <span
                                    dir="rtl"
                                    title={`${tok.aliyahStart.label} (${tok.chapter}:${tok.verse})`}
                                    className="mx-0.5 inline-block rounded border border-[#1E3A8A]/35 bg-[#1E3A8A]/10 px-1 align-middle font-hebrew-study-classic text-[11px] font-semibold leading-tight text-[#1E3A8A] dark:border-[#60A5FA]/40 dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]"
                                  >
                                    {tok.aliyahStart.hebrewLabel}
                                  </span>
                                )}

                                <button
                                  ref={
                                    isCurrentActiveVerse && tok.wordIndex === 0
                                      ? activeVerseAnchorRef
                                      : undefined
                                  }
                                  type="button"
                                  onClick={() => handleWordSelect(tok)}
                                  title={`${activeReading.book} ${tok.chapter}:${tok.verse}${masteryTooltipNote} — Click to peek vowels & trope`}
                                  className={`inline cursor-pointer rounded px-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                                    showStartBadgeHere
                                      ? 'bg-[#9A6B26]/22 font-semibold text-[#1C1917] underline decoration-[#9A6B26] decoration-2 underline-offset-4 dark:bg-[#E2B365]/25 dark:text-[#FFFFFF] dark:decoration-[#E2B365]'
                                      : isCurrentActiveVerse && !plainScrollTest
                                        ? 'bg-[#1E3A8A]/16 text-[#1E3A8A] ring-1 ring-inset ring-[#1E3A8A]/35 dark:bg-[#60A5FA]/24 dark:text-[#93C5FD] dark:ring-[#60A5FA]/40'
                                        : isReviewWord
                                          ? 'bg-[#9A6B26]/16 text-[#141210] underline decoration-dotted decoration-[#9A6B26]/75 underline-offset-4 dark:bg-[#E2B365]/20 dark:text-[#FFFFFF] dark:decoration-[#FCD34D]/80'
                                          : isHighLearningWord
                                            ? 'bg-[#1E3A8A]/14 text-[#141210] underline decoration-[#1E3A8A]/60 underline-offset-4 dark:bg-[#60A5FA]/20 dark:text-[#FFFFFF] dark:decoration-[#93C5FD]/70'
                                            : isLearningWord
                                              ? 'bg-[#1E3A8A]/8 text-[#141210] dark:bg-[#60A5FA]/12 dark:text-[#F5EFE4]'
                                              : isMutedContext
                                                ? 'text-[#1C1917]/38 hover:text-[#1C1917]/80 dark:text-[#F2ECE1]/32 dark:hover:text-[#F2ECE1]/75'
                                                : 'text-[#141210] hover:bg-[#9A6B26]/12 dark:text-[#F5EFE4] dark:hover:bg-[#E2B365]/15'
                                  }`}
                                >
                                  {tok.scrollText}
                                </button>

                                {showEndBadgeHere && (
                                  <span
                                    dir="ltr"
                                    title={`Reading ends here (${bundle.endRef})`}
                                    className="mx-1 inline-flex items-center rounded border border-[#9A6B26]/50 bg-[#FAF7F0] px-1 py-0.5 align-middle font-sans text-[9px] font-bold tracking-wide text-[#854D0E] dark:border-[#E2B365]/50 dark:bg-[#1E1C19] dark:text-[#FCD34D]"
                                  >
                                    END
                                  </span>
                                )}
                              </React.Fragment>
                            );
                          })
                        )}
                      </div>

                      {/* Subtle Margin Line Number (1..42) */}
                      {effectiveShowLineNums && (
                        <span
                          className={`w-6 shrink-0 text-right font-mono-tabular text-[10px] select-none ${
                            isStartLine
                              ? 'font-bold text-[#9A6B26] dark:text-[#FCD34D]'
                              : line.containsReading
                                ? 'text-[#696054] dark:text-[#A69C8E]'
                                : 'text-[#696054]/45 dark:text-[#A69C8E]/40'
                          }`}
                        >
                          {line.lineNumber}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Amud Bottom Margin Legend */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4DCCB] bg-[#F6EFE0]/60 px-5 py-2 text-[11px] text-[#696054] dark:border-[#332E27] dark:bg-[#14120F] dark:text-[#A69C8E]">
              <span>
                {plainScrollTest
                  ? 'Plain Scroll Test active — click any word to peek its vocalization'
                  : 'Muted lines = surrounding context on the Amud · Full ink = your active reading'}
              </span>
              <span className="font-mono-tabular">
                {col.lines.length} lines shown
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
