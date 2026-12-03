import React from 'react';
import { MasteryStatus, TorahVerse, VerseProgress } from '../types/torah';

export interface MinimapAliyahMarker {
  index: number; // verse index in visible stream
  shortHebrew: string; // e.g., א׳, ב׳
  label: string;
}

interface ReadingMinimapRailProps {
  readingId: string;
  verses: TorahVerse[];
  startOffset: number;
  currentVerseIndex: number;
  progressMap: Record<string, VerseProgress>;
  pinnedVerseIds: Set<string>;
  aliyahMarkers: MinimapAliyahMarker[];
  onJumpToVerse: (absoluteIndex: number) => void;
}

export const ReadingMinimapRail: React.FC<ReadingMinimapRailProps> = ({
  readingId,
  verses,
  startOffset,
  currentVerseIndex,
  progressMap,
  pinnedVerseIds,
  aliyahMarkers,
  onJumpToVerse,
}) => {
  const total = verses.length;
  if (total < 3) return null;

  const activeRelative = Math.max(0, Math.min(total - 1, currentVerseIndex - startOffset));
  const activePct = total > 1 ? (activeRelative / (total - 1)) * 100 : 0;

  let reviewCount = 0;
  let learningCount = 0;
  let masteredCount = 0;

  const verseMarkers = verses.map((v, relIdx) => {
    const absIdx = startOffset + relIdx;
    const key = `${readingId}:${v.chapter}:${v.verse}`;
    const status: MasteryStatus = progressMap[key]?.status ?? 'not_started';
    const isPinned = pinnedVerseIds.has(key);
    if (status === 'review') reviewCount += 1;
    else if (status === 'learning') learningCount += 1;
    else if (status === 'mastered') masteredCount += 1;

    return {
      absIdx,
      relIdx,
      pct: total > 1 ? (relIdx / (total - 1)) * 100 : 0,
      ref: `${v.chapter}:${v.verse}`,
      status,
      isPinned,
    };
  });

  return (
    <aside
      aria-label="Reading progress and mastery minimap"
      className="sticky top-20 hidden w-12 shrink-0 flex-col items-center rounded-xl border border-[#E4DCCB] bg-[#FFFFFF]/90 py-3 px-1.5 shadow-xs backdrop-blur-xs lg:flex dark:border-[#332E27] dark:bg-[#191714]/90"
      style={{ height: 'min(520px, calc(100vh - 7.5rem))' }}
    >
      <div className="mb-2 text-center font-mono-tabular text-[10px] font-semibold text-[#696054] dark:text-[#A69C8E]">
        {activeRelative + 1}/{total}
      </div>

      {/* Vertical Track */}
      <div className="relative my-1 w-full flex-1">
        {/* Center hairline */}
        <div
          aria-hidden="true"
          className="absolute top-0 bottom-0 left-1/2 w-[2px] -translate-x-1/2 rounded-full bg-[#E4DCCB] dark:bg-[#332E27]"
        />

        {/* Progress fill up to active verse */}
        <div
          aria-hidden="true"
          style={{ height: `${activePct}%` }}
          className="absolute top-0 left-1/2 w-[2px] -translate-x-1/2 rounded-full bg-[#1E3A8A]/45 transition-all dark:bg-[#60A5FA]/45"
        />

        {/* Mastery & Pin dots */}
        {verseMarkers.map((m) => {
          const isCurrent = m.absIdx === currentVerseIndex;
          const hasSignal =
            m.status === 'review' ||
            m.status === 'learning' ||
            m.status === 'mastered' ||
            m.isPinned;

          if (!hasSignal && !isCurrent) return null;

          let dotColor = 'bg-[#1E3A8A] dark:bg-[#60A5FA]';
          let statusLabel = 'Current verse';
          if (m.status === 'review') {
            dotColor = 'bg-[#D97706] dark:bg-[#F59E0B]';
            statusLabel = 'Needs Review';
          } else if (m.status === 'learning') {
            dotColor = 'bg-[#2563EB] dark:bg-[#60A5FA]';
            statusLabel = 'Learning';
          } else if (m.status === 'mastered') {
            dotColor = 'bg-[#15803D] dark:bg-[#4ADE80]';
            statusLabel = 'Mastered';
          } else if (m.isPinned) {
            dotColor = 'bg-[#9A6B26] dark:bg-[#E2B365]';
            statusLabel = 'Pinned';
          }

          return (
            <button
              key={m.absIdx}
              type="button"
              onClick={() => onJumpToVerse(m.absIdx)}
              title={`Verse ${m.ref} · ${statusLabel}${m.isPinned ? ' · Pinned' : ''}`}
              aria-label={`Jump to verse ${m.ref} (${statusLabel})`}
              style={{ top: `${m.pct}%` }}
              className={`group absolute left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform hover:scale-125 focus-visible:outline-2 focus-visible:outline-[#1E3A8A] dark:focus-visible:outline-[#60A5FA] ${
                isCurrent
                  ? 'z-20 h-3 w-3 ring-2 ring-[#1E3A8A] ring-offset-2 ring-offset-[#FFFFFF] dark:ring-[#60A5FA] dark:ring-offset-[#191714]'
                  : 'z-10 h-2 w-2'
              } ${dotColor}`}
            />
          );
        })}

        {/* Aliyah boundary ticks on the right edge of the rail */}
        {aliyahMarkers.map((al) => {
          const relIdx = al.index - startOffset;
          if (relIdx < 0 || relIdx >= total) return null;
          const pct = total > 1 ? (relIdx / (total - 1)) * 100 : 0;
          return (
            <button
              key={`${al.label}-${al.index}`}
              type="button"
              onClick={() => onJumpToVerse(al.index)}
              title={`Jump to ${al.label}`}
              aria-label={`Jump to ${al.label}`}
              style={{ top: `${pct}%` }}
              className="absolute right-0 z-10 -translate-y-1/2 rounded px-0.5 text-[9px] font-bold leading-none text-[#9A6B26] transition-colors hover:bg-[#9A6B26]/15 dark:text-[#E2B365] dark:hover:bg-[#E2B365]/15"
            >
              {al.shortHebrew}
            </button>
          );
        })}
      </div>

      {/* Compact Legend Counts */}
      <div className="mt-2 flex flex-col items-center gap-1 border-t border-[#E4DCCB] pt-2 font-mono-tabular text-[9px] text-[#696054] dark:border-[#332E27] dark:text-[#A69C8E]">
        {reviewCount > 0 && (
          <span
            title={`${reviewCount} verse${reviewCount === 1 ? '' : 's'} needing review`}
            className="flex items-center gap-1"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#D97706] dark:bg-[#F59E0B]" />
            <span>{reviewCount}</span>
          </span>
        )}
        {learningCount > 0 && (
          <span
            title={`${learningCount} learning verse${learningCount === 1 ? '' : 's'}`}
            className="flex items-center gap-1"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB] dark:bg-[#60A5FA]" />
            <span>{learningCount}</span>
          </span>
        )}
        {masteredCount > 0 && (
          <span
            title={`${masteredCount} mastered verse${masteredCount === 1 ? '' : 's'}`}
            className="flex items-center gap-1"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#15803D] dark:bg-[#4ADE80]" />
            <span>{masteredCount}</span>
          </span>
        )}
        {reviewCount === 0 && learningCount === 0 && masteredCount === 0 && (
          <span className="text-[9px] opacity-70">Map</span>
        )}
      </div>
    </aside>
  );
};
