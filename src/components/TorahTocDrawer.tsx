import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, ListTree, Pin, X } from 'lucide-react';
import {
  FavoriteItem,
  PinnedVerse,
  TorahReading,
  VerseProgress,
} from '../types/torah';
import { CurrentWeeklyParshaInfo } from '../utils/currentParsha';
import { HolidayReadingEntry } from '../utils/holidayReadings';
import {
  findParshaContextForReading,
  parseTorahRef,
  toSimpleHebrewChapter,
} from '../utils/wholeTorah';
import { TorahTocTree } from './TorahTocTree';

interface TorahTocDrawerProps {
  isOpen: boolean;
  activeReading: TorahReading;
  activeVerseIndex: number;
  currentParsha: CurrentWeeklyParshaInfo;
  favorites: FavoriteItem[];
  pinnedVerses: PinnedVerse[];
  progress: Record<string, VerseProgress>;
  onJumpToVerseIndex: (verseIdx: number) => void;
  onSelectReading: (reading: TorahReading) => void;
  onOpenHolidayReading?: (entry: HolidayReadingEntry, part?: 'primary' | 'secondary') => void;
  onToggleFavorite: (item: FavoriteItem) => void;
  onJumpToCurrentParsha: () => void;
  onClose: () => void;
}

export const TorahTocDrawer: React.FC<TorahTocDrawerProps> = ({
  isOpen,
  activeReading,
  activeVerseIndex,
  currentParsha,
  favorites,
  pinnedVerses,
  progress,
  onJumpToVerseIndex,
  onSelectReading,
  onOpenHolidayReading,
  onToggleFavorite,
  onJumpToCurrentParsha,
  onClose,
}) => {
  const [tab, setTab] = useState<'reading' | 'whole-torah'>('whole-torah');

  const parshaCtx = useMemo(
    () => findParshaContextForReading(activeReading),
    [activeReading]
  );

  const pinnedKeySet = useMemo(
    () => new Set(pinnedVerses.map((p) => p.id)),
    [pinnedVerses]
  );

  // Group verses of the active reading by Chapter for instant TOC outline jumping
  const chapterGroups = useMemo(() => {
    const groups: Array<{
      chapter: number;
      verses: Array<{ index: number; verse: number; key: string }>;
    }> = [];
    const byCh = new Map<number, { chapter: number; verses: Array<{ index: number; verse: number; key: string }> }>();

    activeReading.verses.forEach((v, idx) => {
      let g = byCh.get(v.chapter);
      if (!g) {
        g = { chapter: v.chapter, verses: [] };
        byCh.set(v.chapter, g);
        groups.push(g);
      }
      g.verses.push({
        index: idx,
        verse: v.verse,
        key: `${activeReading.id}:${v.chapter}:${v.verse}`,
      });
    });
    return groups;
  }, [activeReading]);

  // Map each of the 7 Aliyot in the current parsha to its starting verse index in activeReading
  const aliyahJumps = useMemo(() => {
    if (!parshaCtx?.parsha.aliyot) return [];
    return parshaCtx.parsha.aliyot
      .map((aliyah, idx) => {
        const parsed = parseTorahRef(aliyah.ref);
        if (!parsed) return null;
        const startIdx = activeReading.verses.findIndex(
          (v) => v.chapter === parsed.startChapter && v.verse === parsed.startVerse
        );
        return {
          idx,
          label: aliyah.label,
          hebrewLabel: aliyah.hebrewLabel,
          ref: aliyah.ref.replace(/^[A-Za-z]+\s+/, ''),
          startIdx,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null && x.startIdx >= 0);
  }, [parshaCtx, activeReading.verses]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-start bg-black/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="torah-toc-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="flex h-full w-full max-w-md flex-col border-e border-[#E4DCCB] bg-[#FAF7F0] shadow-2xl dark:border-[#332E27] dark:bg-[#141311]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#E4DCCB] bg-[#FFFFFF] px-4 py-3.5 dark:border-[#332E27] dark:bg-[#1E1C19]">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1E3A8A]/10 text-[#1E3A8A] dark:bg-[#60A5FA]/15 dark:text-[#60A5FA]">
              <ListTree className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="torah-toc-drawer-title"
                className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2ECE1]"
              >
                Table of Contents
              </h2>
              <p className="text-[11px] text-[#696054] dark:text-[#A69C8E]">
                Browse Books, Parshiyot, Aliyot, Chapters &amp; Holidays
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Table of Contents"
            className="rounded-lg p-1.5 text-[#696054] transition-colors hover:bg-[#F3EDE1] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1]"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="border-b border-[#E4DCCB] bg-[#FAF7F0] px-4 py-2.5 dark:border-[#332E27] dark:bg-[#141311]">
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#1E1C19]">
            <button
              type="button"
              onClick={() => setTab('whole-torah')}
              className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                tab === 'whole-torah'
                  ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                  : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E]'
              }`}
            >
              Whole Torah TOC
            </button>
            <button
              type="button"
              onClick={() => setTab('reading')}
              className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                tab === 'reading'
                  ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                  : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E]'
              }`}
            >
              This Reading ({activeReading.verses.length}v)
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {tab === 'whole-torah' ? (
            <TorahTocTree
              compact
              currentParsha={currentParsha}
              activeReadingId={activeReading.id}
              favorites={favorites}
              onSelectReading={(reading) => {
                onSelectReading(reading);
                onClose();
              }}
              onOpenHolidayReading={(entry, part) => {
                if (onOpenHolidayReading) {
                  onOpenHolidayReading(entry, part);
                  onClose();
                }
              }}
              onToggleFavorite={onToggleFavorite}
              onJumpToCurrentParsha={() => {
                onJumpToCurrentParsha();
                onClose();
              }}
            />
          ) : (
            <div className="space-y-4">
              {/* Active Reading Banner */}
              <div className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] px-3.5 py-3 dark:border-[#332E27] dark:bg-[#1E1C19]">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="font-display text-sm font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                    {activeReading.title}
                  </div>
                  <span
                    dir="rtl"
                    className="font-hebrew-study text-base text-[#696054] dark:text-[#A69C8E]"
                  >
                    {activeReading.hebrewTitle}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#696054] dark:text-[#A69C8E]">
                  {chapterGroups.length} {chapterGroups.length === 1 ? 'chapter' : 'chapters'} ·{' '}
                  {activeReading.verses.length} verses
                </p>
              </div>

              {/* Aliyot Outline (when inside a Parsha) */}
              {aliyahJumps.length > 0 && (
                <div className="overflow-hidden rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] dark:border-[#332E27] dark:bg-[#1E1C19]">
                  <div className="flex items-center gap-1.5 border-b border-[#E4DCCB] bg-[#FAF7F0] px-3.5 py-2 text-[11px] font-semibold text-[#696054] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E]">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Aliyot in {parshaCtx?.parsha.name}</span>
                  </div>
                  <div className="divide-y divide-[#E4DCCB]/70 dark:divide-[#332E27]/70">
                    {aliyahJumps.map((a, i) => {
                      const nextStart = aliyahJumps[i + 1]?.startIdx ?? activeReading.verses.length;
                      const isCurrentAliyah =
                        activeVerseIndex >= a.startIdx && activeVerseIndex < nextStart;
                      return (
                        <button
                          key={a.idx}
                          type="button"
                          onClick={() => {
                            onJumpToVerseIndex(a.startIdx);
                            onClose();
                          }}
                          className={`flex w-full items-baseline gap-2 px-3.5 py-2 text-start text-xs transition-colors ${
                            isCurrentAliyah
                              ? 'bg-[#1E3A8A]/8 font-semibold text-[#1E3A8A] dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]'
                              : 'text-[#1C1917] hover:bg-[#FAF7F0] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]'
                          }`}
                        >
                          <span className="w-4 font-mono-tabular text-[11px] text-[#696054] dark:text-[#A69C8E]">
                            {a.idx + 1}.
                          </span>
                          <span>{a.label}</span>
                          <span
                            dir="rtl"
                            className="font-hebrew-study text-xs text-[#696054] dark:text-[#A69C8E]"
                          >
                            {a.hebrewLabel}
                          </span>
                          <span
                            aria-hidden="true"
                            className="mx-1 flex-1 border-b border-dotted border-[#D8CCB7] dark:border-[#3A342C]"
                          />
                          <span className="font-mono-tabular text-[11px] text-[#696054] dark:text-[#A69C8E]">
                            {a.ref}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Chapters & Verses Jump Outline */}
              <div className="space-y-2.5">
                {chapterGroups.map((group) => (
                  <div
                    key={group.chapter}
                    className="overflow-hidden rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] dark:border-[#332E27] dark:bg-[#1E1C19]"
                  >
                    <div className="flex items-center justify-between border-b border-[#E4DCCB] bg-[#FAF7F0] px-3.5 py-2 dark:border-[#332E27] dark:bg-[#141311]">
                      <span className="font-display text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                        Chapter {group.chapter}
                      </span>
                      <span
                        dir="rtl"
                        className="font-hebrew-study text-xs text-[#696054] dark:text-[#A69C8E]"
                      >
                        פרק {toSimpleHebrewChapter(group.chapter)} · {group.verses.length} פסוקים
                      </span>
                    </div>
                    <div className="grid grid-cols-6 gap-1.5 p-3">
                      {group.verses.map((item) => {
                        const isCurrent = item.index === activeVerseIndex;
                        const isMastered = progress[item.key]?.status === 'mastered';
                        const isPinned = pinnedKeySet.has(item.key);
                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => {
                              onJumpToVerseIndex(item.index);
                              onClose();
                            }}
                            title={`Jump to ${group.chapter}:${item.verse}${
                              isMastered ? ' (Mastered)' : ''
                            }${isPinned ? ' (Pinned)' : ''}`}
                            className={`relative flex h-8 items-center justify-center rounded-md border font-mono-tabular text-xs font-medium transition-colors ${
                              isCurrent
                                ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white dark:border-[#60A5FA] dark:bg-[#60A5FA] dark:text-[#141311]'
                                : isMastered
                                  ? 'border-[#166534]/40 bg-[#166534]/8 text-[#166534] hover:border-[#166534] dark:border-[#4ADE80]/40 dark:bg-[#4ADE80]/12 dark:text-[#86EFAC]'
                                  : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#1C1917] hover:border-[#1E3A8A] hover:text-[#1E3A8A] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:border-[#60A5FA] dark:hover:text-[#60A5FA]'
                            }`}
                          >
                            <span>{item.verse}</span>
                            {isPinned && (
                              <Pin
                                className="absolute top-0.5 right-0.5 h-2.5 w-2.5 text-[#9A6B26] dark:text-[#FCD34D]"
                                aria-hidden="true"
                              />
                            )}
                            {isMastered && !isCurrent && !isPinned && (
                              <CheckCircle2
                                className="absolute top-0.5 right-0.5 h-2.5 w-2.5 text-[#166534] dark:text-[#4ADE80]"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
