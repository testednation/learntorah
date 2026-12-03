import React, { useEffect, useRef } from 'react';
import { AlertCircle, Bookmark, Check, Sparkles, Volume2, X } from 'lucide-react';
import { TROPE_BY_ID } from '../data/tropes';
import {
  MasteryStatus,
  NusachTradition,
  ParsedWord,
  ScrollFont,
  TorahReading,
  VocalRegister,
} from '../types/torah';
import { getHebrewFontClass } from '../utils/hebrewParser';
import { getScribalNoteForWord } from '../utils/trickyWordScanner';
import { NUSACH_OPTIONS } from '../utils/tropeAudio';
import { HebrewRichWord } from './HebrewRichWord';

export interface WordPopoverAnchor {
  x: number;
  y: number;
  bottom: number;
  top: number;
}

interface InlineWordPopoverProps {
  word: ParsedWord;
  anchor: WordPopoverAnchor;
  readingBook: TorahReading['book'];
  chapter: number;
  verse: number;
  scrollFont: ScrollFont;
  clearNikud: boolean;
  nikudContrastStyle: 'vivid' | 'cobalt' | 'extra-clear' | 'monochrome';
  ishMatzliachMarks: boolean;
  highlightBegedkefet: boolean;
  nusach: NusachTradition;
  vocalRegister: VocalRegister;
  verseStatus: MasteryStatus;
  isPinned: boolean;
  onPlayWord: (word: ParsedWord) => void;
  onSetVerseStatus: (status: MasteryStatus) => void;
  onTogglePin: () => void;
  onClose: () => void;
}

export const InlineWordPopover: React.FC<InlineWordPopoverProps> = ({
  word,
  anchor,
  readingBook,
  chapter,
  verse,
  scrollFont,
  clearNikud,
  nikudContrastStyle,
  ishMatzliachMarks,
  highlightBegedkefet,
  nusach,
  verseStatus,
  isPinned,
  onPlayWord,
  onSetVerseStatus,
  onTogglePin,
  onClose,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    // Delay listener registration by one frame so the opening click doesn't immediately dismiss
    const frame = requestAnimationFrame(() => {
      document.addEventListener('mousedown', handlePointerDown);
      document.addEventListener('keydown', handleKeyDown);
    });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const primaryTrope = word.primaryTropeId ? TROPE_BY_ID[word.primaryTropeId] : null;
  const secondaryTropes = word.tropeIds
    .filter((id) => id !== word.primaryTropeId)
    .map((id) => TROPE_BY_ID[id])
    .filter(Boolean);
  const scribalNote = getScribalNoteForWord(readingBook, chapter, verse, word.full);
  const nusachLabel = NUSACH_OPTIONS.find((n) => n.id === nusach)?.shortLabel ?? 'Ashkenaz';

  // Compute smart viewport-clamped position
  const cardWidth = 310;
  const estimatedHeight = scribalNote ? 270 : 220;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 768;

  const left = Math.max(12, Math.min(vw - cardWidth - 12, anchor.x - cardWidth / 2));
  const preferBelow = anchor.bottom + estimatedHeight + 16 < vh;
  const top = preferBelow
    ? Math.min(vh - estimatedHeight - 12, anchor.bottom + 10)
    : Math.max(12, anchor.top - estimatedHeight - 10);

  return (
    <div
      ref={cardRef}
      role="dialog"
      aria-label={`Word inspector for ${word.scroll}`}
      style={{ top: `${Math.round(top)}px`, left: `${Math.round(left)}px`, width: `${cardWidth}px` }}
      className="fixed z-50 rounded-xl border border-[#D6C9B0] bg-[#FFFFFF] p-3.5 shadow-2xl ring-1 ring-black/5 dark:border-[#3D362C] dark:bg-[#191714] dark:ring-white/10"
    >
      {/* Top Row: Vocalized Word + Scroll Form + Close */}
      <div className="flex items-start justify-between gap-2 border-b border-[#EFE8DA] pb-2.5 dark:border-[#2C2721]">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-2">
            <span
              dir="rtl"
              className={`text-2xl leading-snug text-[#1C1917] dark:text-[#F2ECE1] ${getHebrewFontClass(
                scrollFont,
                'study'
              )}`}
            >
              <HebrewRichWord
                text={word.full}
                showIshMatzliach={ishMatzliachMarks}
                highlightBegedkefet={highlightBegedkefet}
                highContrastNikud={clearNikud}
                nikudContrastStyle={nikudContrastStyle}
              />
            </span>
            <span
              dir="rtl"
              className={`text-base text-[#696054] dark:text-[#A69C8E] ${getHebrewFontClass(
                scrollFont,
                'scroll'
              )}`}
              title="Unvocalized Sefer Torah scroll form"
            >
              {word.scroll}
            </span>
          </div>
          <div className="mt-0.5 font-mono-tabular text-[11px] text-[#696054] dark:text-[#A69C8E]">
            {chapter}:{verse} · Word {word.index + 1} · {nusachLabel}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close word inspector"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#696054] transition-colors hover:bg-[#F3EDE1] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Trope Details + Play Button */}
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          {primaryTrope ? (
            <>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                <span aria-hidden="true">{primaryTrope.familyGlyph}</span>
                <span className="truncate">{primaryTrope.ashkenazName}</span>
                <span dir="rtl" className="font-normal text-[#696054] dark:text-[#A69C8E]">
                  {primaryTrope.hebrewName}
                </span>
              </div>
              <div className="mt-0.5 text-[11px] text-[#696054] dark:text-[#A69C8E]">
                {primaryTrope.pauseStrength}
                {secondaryTropes.length > 0
                  ? ` · + ${secondaryTropes.map((t) => t.ashkenazName).join(', ')}`
                  : ''}
              </div>
            </>
          ) : (
            <div className="text-xs text-[#696054] dark:text-[#A69C8E]">
              Unaccented / Maqaf-linked word
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onPlayWord(word)}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#1E3A8A] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#172E6E] whitespace-nowrap dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
        >
          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Chant</span>
        </button>
      </div>

      {/* Trope tip or Scribal / Keri-Ketiv Note */}
      {scribalNote && (
        <div className="mt-2.5 rounded-lg border border-[#9A6B26]/35 bg-[#9A6B26]/8 px-2.5 py-2 text-[11px] leading-snug text-[#1C1917] dark:border-[#E2B365]/35 dark:bg-[#E2B365]/10 dark:text-[#F2ECE1]">
          <div className="flex items-center gap-1 font-semibold text-[#9A6B26] dark:text-[#E2B365]">
            <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{scribalNote.title}</span>
          </div>
          <p className="mt-0.5 text-[#575046] dark:text-[#CFC5B5]">{scribalNote.explanation}</p>
        </div>
      )}

      {primaryTrope?.chabadTip && (
        <p className="mt-2 text-[11px] leading-snug text-[#575046] dark:text-[#BDB3A3]">
          {primaryTrope.chabadTip}
        </p>
      )}

      {word.pronunciationHints.length > 0 && (
        <div className="mt-2 space-y-0.5 border-t border-[#EFE8DA] pt-2 text-[11px] text-[#696054] dark:border-[#2C2721] dark:text-[#A69C8E]">
          {word.pronunciationHints.slice(0, 2).map((hint, i) => (
            <div key={i} className="leading-snug">
              · {hint}
            </div>
          ))}
        </div>
      )}

      {/* Quick Mastery & Pin Actions */}
      <div className="mt-3 flex items-center justify-between gap-1.5 border-t border-[#EFE8DA] pt-2.5 dark:border-[#2C2721]">
        <button
          type="button"
          onClick={() =>
            onSetVerseStatus(verseStatus === 'review' ? 'learning' : 'review')
          }
          className={`inline-flex flex-1 items-center justify-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
            verseStatus === 'review'
              ? 'border-[#B45309] bg-[#B45309]/12 text-[#92400E] dark:border-[#F59E0B] dark:bg-[#F59E0B]/15 dark:text-[#FBBF24]'
              : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#575046] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#BDB3A3] dark:hover:bg-[#26231F]'
          }`}
        >
          <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{verseStatus === 'review' ? 'Flagged' : 'Flag Review'}</span>
        </button>

        <button
          type="button"
          onClick={() =>
            onSetVerseStatus(verseStatus === 'mastered' ? 'learning' : 'mastered')
          }
          className={`inline-flex flex-1 items-center justify-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
            verseStatus === 'mastered'
              ? 'border-[#15803D] bg-[#15803D]/12 text-[#166534] dark:border-[#4ADE80] dark:bg-[#4ADE80]/15 dark:text-[#4ADE80]'
              : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#575046] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#BDB3A3] dark:hover:bg-[#26231F]'
          }`}
        >
          <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{verseStatus === 'mastered' ? 'Mastered' : 'Master'}</span>
        </button>

        <button
          type="button"
          onClick={onTogglePin}
          aria-label={isPinned ? 'Unpin verse' : 'Pin verse'}
          className={`inline-flex items-center justify-center rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
            isPinned
              ? 'border-[#9A6B26] bg-[#9A6B26]/12 text-[#9A6B26] dark:border-[#E2B365] dark:bg-[#E2B365]/15 dark:text-[#E2B365]'
              : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#575046] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#BDB3A3] dark:hover:bg-[#26231F]'
          }`}
        >
          <Bookmark className={`h-3 w-3 ${isPinned ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
