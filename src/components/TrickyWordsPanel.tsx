import React, { useMemo, useState } from 'react';
import { Flag, Sparkles, Volume2, X } from 'lucide-react';
import { TorahReading, VerseProgress } from '../types/torah';
import {
  scanReadingForTrickyWords,
  TrickyCategory,
  TrickyWordHit,
} from '../utils/trickyWordScanner';

interface TrickyWordsPanelProps {
  activeReading: TorahReading;
  visibleStart: number;
  visibleEnd: number;
  studyFontClass: string;
  progress: Record<string, VerseProgress>;
  onJumpToWord: (verseIndex: number, wordIndex: number, tropeId?: string) => void;
  onFlagVerseForReview: (verseKey: string) => void;
  onClose: () => void;
}

export const TrickyWordsPanel: React.FC<TrickyWordsPanelProps> = ({
  activeReading,
  visibleStart,
  visibleEnd,
  studyFontClass,
  progress,
  onJumpToWord,
  onFlagVerseForReview,
  onClose,
}) => {
  const [category, setCategory] = useState<'all' | TrickyCategory>('all');

  const allHits = useMemo(
    () => scanReadingForTrickyWords(activeReading, visibleStart, visibleEnd),
    [activeReading, visibleStart, visibleEnd]
  );

  const counts = useMemo(() => {
    let keri = 0;
    let rare = 0;
    let dikduk = 0;
    for (const h of allHits) {
      if (h.category === 'keri-ketiv') keri += 1;
      else if (h.category === 'rare-trope') rare += 1;
      else dikduk += 1;
    }
    return { all: allHits.length, keri, rare, dikduk };
  }, [allHits]);

  const filtered = useMemo<TrickyWordHit[]>(() => {
    if (category === 'all') return allHits;
    return allHits.filter((h) => h.category === category);
  }, [allHits, category]);

  return (
    <section
      aria-label="Tricky words, Keri/Ketiv and rare tropes scanner"
      className="mb-5 overflow-hidden rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] dark:border-[#332E27] dark:bg-[#1E1C19]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DCCB] bg-[#FAF7F0]/75 px-5 py-3 dark:border-[#332E27] dark:bg-[#141311]/75">
        <div className="flex flex-wrap items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#9A6B26] dark:text-[#E2B365]" aria-hidden="true" />
          <h2 className="font-display text-sm font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
            Tricky Words, Keri/Ketiv &amp; Rare Tropes
          </h2>
          <span className="font-mono-tabular text-[11px] text-[#696054] dark:text-[#A69C8E]">
            · {counts.all} found in current reading
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Filter tricky word categories"
            className="inline-flex items-center gap-0.5 rounded-lg bg-[#F3EDE1] p-0.5 dark:bg-[#1E1C19]"
          >
            {(
              [
                { id: 'all' as const, label: `All (${counts.all})` },
                { id: 'keri-ketiv' as const, label: `Keri & Letters (${counts.keri})` },
                { id: 'rare-trope' as const, label: `Rare Tropes (${counts.rare})` },
                { id: 'dikduk' as const, label: `Dikduk Traps (${counts.dikduk})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={category === tab.id}
                onClick={() => setCategory(tab.id)}
                className={`rounded-md px-2 py-1 font-mono-tabular text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  category === tab.id
                    ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs dark:bg-[#26231F] dark:text-[#F2ECE1]'
                    : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Tricky Words scanner"
            className="rounded-md p-1 text-[#696054] hover:bg-[#F3EDE1] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="px-5 py-6 text-center text-xs text-[#696054] dark:text-[#A69C8E]">
          No items matched this category in the currently loaded verses.
        </div>
      ) : (
        <div className="max-h-[300px] divide-y divide-[#E4DCCB] overflow-y-auto dark:divide-[#332E27]">
          {filtered.slice(0, 80).map((hit) => {
            const vKey = `${activeReading.id}:${hit.chapter}:${hit.verse}`;
            const isReview = progress[vKey]?.status === 'review';
            const catLabel =
              hit.category === 'keri-ketiv'
                ? 'Keri / Scribal'
                : hit.category === 'rare-trope'
                  ? 'Rare Trope'
                  : 'Dikduk Trap';
            const catColor =
              hit.category === 'keri-ketiv'
                ? 'text-[#854D0E] dark:text-[#FCD34D]'
                : hit.category === 'rare-trope'
                  ? 'text-[#1E3A8A] dark:text-[#93C5FD]'
                  : 'text-[#881337] dark:text-[#FDA4AF]';

            return (
              <div
                key={hit.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-2.5 transition-colors hover:bg-[#FAF7F0] dark:hover:bg-[#26231F]/45"
              >
                <button
                  type="button"
                  onClick={() => onJumpToWord(hit.verseIndex, hit.wordIndex, hit.tropeId)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-start"
                >
                  <span
                    dir="rtl"
                    className={`${studyFontClass} shrink-0 text-xl text-[#1C1917] dark:text-[#F2ECE1]`}
                  >
                    {hit.hebrewWord}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                      <span className={`font-semibold ${catColor}`}>{hit.title}</span>
                      <span aria-hidden="true" className="text-[#696054] dark:text-[#A69C8E]">
                        ·
                      </span>
                      <span className="font-mono-tabular text-[11px] text-[#696054] dark:text-[#A69C8E]">
                        {activeReading.book} {hit.chapter}:{hit.verse}
                      </span>
                      <span aria-hidden="true" className="text-[#696054] dark:text-[#A69C8E]">
                        ·
                      </span>
                      <span className="text-[11px] text-[#696054] dark:text-[#A69C8E]">
                        {catLabel}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-[#696054] dark:text-[#A69C8E]">
                      {hit.explanation}
                    </p>
                  </div>
                </button>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onJumpToWord(hit.verseIndex, hit.wordIndex, hit.tropeId)}
                    title="Jump to word and play trope"
                    className="inline-flex items-center gap-1 rounded-md border border-[#E4DCCB] bg-[#FAF7F0] px-2 py-1 text-[11px] font-medium text-[#1C1917] hover:bg-[#F3EDE1] whitespace-nowrap dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
                  >
                    <Volume2 className="h-3 w-3 text-[#1E3A8A] dark:text-[#60A5FA]" aria-hidden="true" />
                    <span>Jump</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onFlagVerseForReview(vKey)}
                    aria-pressed={isReview}
                    title={isReview ? 'Flagged for Review' : 'Flag verse for Review'}
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                      isReview
                        ? 'border-[#9A6B26]/50 bg-[#9A6B26]/14 text-[#854D0E] dark:border-[#E2B365]/45 dark:bg-[#E2B365]/18 dark:text-[#FCD34D]'
                        : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#696054] hover:text-[#854D0E] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E] dark:hover:text-[#FCD34D]'
                    }`}
                  >
                    <Flag
                      className={`h-3 w-3 ${isReview ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{isReview ? 'Flagged' : 'Flag'}</span>
                  </button>
                </div>
              </div>
            );
          })}
          {filtered.length > 80 && (
            <div className="px-5 py-2 text-center text-[11px] text-[#696054] dark:text-[#A69C8E]">
              Showing first 80 of {filtered.length} findings · Filter by category above to narrow results
            </div>
          )}
        </div>
      )}
    </section>
  );
};
