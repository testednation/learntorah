import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Calendar, Flame, ListTree, Loader2, Search, Star, X } from 'lucide-react';
import { PARSHA_CATALOG } from '../data/parshaCatalog';
import { FavoriteItem, ParshaCatalogEntry, TorahReading } from '../types/torah';
import { CurrentWeeklyParshaInfo } from '../utils/currentParsha';
import { HolidayReadingEntry, loadHolidayTorahReading } from '../utils/holidayReadings';
import {
  CHUMASH_BOOKS,
  ChumashBookKey,
  loadParshaReading,
  loadTorahChapter,
  loadTorahReadingFromRef,
  parseTorahRef,
  TOTAL_TORAH_CHAPTERS,
  TOTAL_TORAH_VERSES,
} from '../utils/wholeTorah';
import { HolidayReadingsBrowser } from './HolidayReadingsBrowser';
import { TorahTocTree } from './TorahTocTree';

interface WholeTorahPickerModalProps {
  isOpen: boolean;
  initialBrowseMode?: BrowseMode;
  activeReadingId?: string;
  currentParsha: CurrentWeeklyParshaInfo;
  favorites: FavoriteItem[];
  onSelectReading: (reading: TorahReading) => void;
  onOpenHolidayReading?: (entry: HolidayReadingEntry, part?: 'primary' | 'secondary') => void;
  onOpenFavorite: (fav: FavoriteItem) => void;
  onToggleFavorite: (item: FavoriteItem) => void;
  onJumpToCurrentParsha: () => void;
  onClose: () => void;
}

export type BrowseMode = 'toc' | 'parshiyot' | 'holidays' | 'chapters' | 'favorites';

export const WholeTorahPickerModal: React.FC<WholeTorahPickerModalProps> = ({
  isOpen,
  initialBrowseMode = 'toc',
  activeReadingId,
  currentParsha,
  favorites,
  onSelectReading,
  onOpenHolidayReading,
  onOpenFavorite,
  onToggleFavorite,
  onJumpToCurrentParsha,
  onClose,
}) => {
  const [browseMode, setBrowseMode] = useState<BrowseMode>(initialBrowseMode);
  const [selectedBook, setSelectedBook] = useState<'All' | ParshaCatalogEntry['book']>('All');
  const [chapterBookKey, setChapterBookKey] = useState<ChumashBookKey>('bereshit');
  const [searchQuery, setSearchQuery] = useState('');
  const [quickRef, setQuickRef] = useState('');
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setBrowseMode(initialBrowseMode);
    }
  }, [isOpen, initialBrowseMode]);

  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.readingId)), [favorites]);

  const filteredParshiyot = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PARSHA_CATALOG.filter((p) => {
      if (selectedBook !== 'All' && p.book !== selectedBook) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.hebrewName.includes(q) ||
        p.ref.toLowerCase().includes(q) ||
        p.book.toLowerCase().includes(q)
      );
    });
  }, [selectedBook, searchQuery]);

  if (!isOpen) return null;

  const activeChapterBook =
    CHUMASH_BOOKS.find((b) => b.key === chapterBookKey) ?? CHUMASH_BOOKS[0];

  const handleOpenParsha = async (parsha: ParshaCatalogEntry, aliyahIdx?: number) => {
    const key = typeof aliyahIdx === 'number' ? `${parsha.id}-${aliyahIdx}` : parsha.id;
    setError(null);
    setLoadingId(key);
    try {
      const reading = await loadParshaReading(parsha, aliyahIdx);
      onSelectReading(reading);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load Torah passage.');
    } finally {
      setLoadingId(null);
    }
  };

  const handleOpenChapter = async (bookKey: ChumashBookKey, chapter: number) => {
    const key = `ch-${bookKey}-${chapter}`;
    setError(null);
    setLoadingId(key);
    try {
      const reading = await loadTorahChapter(bookKey, chapter);
      onSelectReading(reading);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load chapter.');
    } finally {
      setLoadingId(null);
    }
  };

  const handleQuickRefSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickRef.trim();
    if (!trimmed) return;
    if (!parseTorahRef(trimmed)) {
      setError('Enter a Torah reference like "Genesis 22:1-19", "Exodus 15:1-21", or "Deuteronomy 6:4-9".');
      return;
    }
    setError(null);
    setLoadingId('quick-ref');
    try {
      const reading = await loadTorahReadingFromRef(trimmed);
      onSelectReading(reading);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load that Torah reference.');
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="whole-torah-picker-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#E4DCCB] bg-[#FAF7F0] shadow-2xl dark:border-[#332E27] dark:bg-[#1E1C19]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E4DCCB] bg-[#FFFFFF] px-6 py-4 dark:border-[#332E27] dark:bg-[#141311]">
          <div>
            <h2
              id="whole-torah-picker-title"
              className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2ECE1]"
            >
              Complete Torah Browser (Chumash)
            </h2>
            <p className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
              5 Books · 54 Parshiyot · {TOTAL_TORAH_CHAPTERS} Chapters · {TOTAL_TORAH_VERSES.toLocaleString()} Verses · 100% Built-in Offline
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onJumpToCurrentParsha();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#9A6B26]/45 bg-[#9A6B26]/10 px-3 py-1.5 text-xs font-semibold text-[#854D0E] transition-colors hover:bg-[#9A6B26]/18 whitespace-nowrap dark:border-[#E2B365]/45 dark:bg-[#E2B365]/15 dark:text-[#FCD34D]"
            >
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>This Week: {currentParsha.displayName.replace(/^Parashat\s+/, '')}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Torah browser"
              className="rounded-lg p-2 text-[#696054] transition-colors hover:bg-[#F3EDE1] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Mode Switcher + Quick Reference Jump */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#E4DCCB] bg-[#FAF7F0] px-6 py-3.5 sm:flex-row sm:items-center dark:border-[#332E27] dark:bg-[#1E1C19]">
          <div className="inline-flex flex-wrap rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#141311]">
            <button
              type="button"
              onClick={() => setBrowseMode('toc')}
              className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                browseMode === 'toc'
                  ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                  : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E]'
              }`}
            >
              <ListTree className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Table of Contents</span>
            </button>
            <button
              type="button"
              onClick={() => setBrowseMode('parshiyot')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                browseMode === 'parshiyot'
                  ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                  : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E]'
              }`}
            >
              54 Parshiyot &amp; Aliyot
            </button>
            <button
              type="button"
              onClick={() => setBrowseMode('holidays')}
              className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                browseMode === 'holidays'
                  ? 'bg-[#FFFFFF] text-[#854D0E] shadow-xs dark:bg-[#26231F] dark:text-[#FCD34D]'
                  : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E]'
              }`}
            >
              <Flame className="h-3 w-3" aria-hidden="true" />
              <span>Holidays &amp; Yom Tov</span>
            </button>
            <button
              type="button"
              onClick={() => setBrowseMode('chapters')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                browseMode === 'chapters'
                  ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                  : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E]'
              }`}
            >
              5 Books &amp; 187 Chapters
            </button>
            <button
              type="button"
              onClick={() => setBrowseMode('favorites')}
              className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                browseMode === 'favorites'
                  ? 'bg-[#FFFFFF] text-[#854D0E] shadow-xs dark:bg-[#26231F] dark:text-[#FCD34D]'
                  : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E]'
              }`}
            >
              <Star className="h-3 w-3" aria-hidden="true" />
              <span>Favorites ({favorites.length})</span>
            </button>
          </div>

          <form onSubmit={(e) => void handleQuickRefSubmit(e)} className="flex gap-2">
            <input
              type="text"
              value={quickRef}
              onChange={(e) => setQuickRef(e.target.value)}
              placeholder="Jump to ref (e.g., Exodus 15:1-19)"
              aria-label="Jump to Torah reference"
              className="w-full min-w-[200px] rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-3 py-1.5 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
            />
            <button
              type="submit"
              disabled={!quickRef.trim() || loadingId === 'quick-ref'}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#172E6E] disabled:opacity-45 whitespace-nowrap dark:bg-[#60A5FA] dark:text-[#141311]"
            >
              {loadingId === 'quick-ref' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Open</span>
            </button>
          </form>
        </div>

        {error && (
          <div className="mx-6 mt-3 rounded-lg border border-[#991B1B]/30 bg-[#991B1B]/8 px-3.5 py-2 text-xs text-[#991B1B] dark:text-[#FCA5A5]">
            {error}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {browseMode === 'toc' && (
            <TorahTocTree
              currentParsha={currentParsha}
              activeReadingId={activeReadingId}
              favorites={favorites}
              onSelectReading={(reading) => {
                onSelectReading(reading);
                onClose();
              }}
              onOpenHolidayReading={
                onOpenHolidayReading
                  ? (entry, part) => {
                      onOpenHolidayReading(entry, part);
                      onClose();
                    }
                  : undefined
              }
              onToggleFavorite={onToggleFavorite}
            />
          )}

          {browseMode === 'holidays' && (
            <HolidayReadingsBrowser
              currentParsha={currentParsha}
              favorites={favorites}
              onToggleFavorite={onToggleFavorite}
              onOpenHoliday={async (entry, part) => {
                if (onOpenHolidayReading) {
                  onOpenHolidayReading(entry, part);
                  onClose();
                  return;
                }
                const reading = await loadHolidayTorahReading(entry, part);
                onSelectReading(reading);
                onClose();
              }}
            />
          )}

          {browseMode === 'parshiyot' && (
            <div className="space-y-4">
              {/* Book Filter + Search */}
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#141311]">
                  {(['All', 'Bereshit', 'Shemot', 'Vayikra', 'Bamidbar', 'Devarim'] as const).map(
                    (book) => (
                      <button
                        key={book}
                        type="button"
                        onClick={() => setSelectedBook(book)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                          selectedBook === book
                            ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                            : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E]'
                        }`}
                      >
                        {book}
                      </button>
                    )
                  )}
                </div>

                <div className="relative w-full sm:w-56">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#696054] dark:text-[#A69C8E]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search 54 parshiyot..."
                    className="w-full rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] py-1.5 pr-3 pl-8 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                  />
                </div>
              </div>

              {/* 54-Parsha List with all 7 Aliyot & Favorite Star */}
              <div className="divide-y divide-[#E4DCCB] rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] dark:divide-[#332E27] dark:border-[#332E27] dark:bg-[#141311]">
                {filteredParshiyot.map((parsha) => {
                  const parshaReadingId = `torah-parsha-${parsha.id}`;
                  const isFav = favoriteIds.has(parshaReadingId);
                  const isThisWeek = currentParsha.entries.some((e) => e.id === parsha.id);
                  return (
                    <div
                      key={parsha.id}
                      className={`p-4 ${
                        isThisWeek ? 'bg-[#9A6B26]/[0.05] dark:bg-[#E2B365]/[0.07]' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-baseline gap-2.5">
                          <span className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                            {parsha.name}
                          </span>
                          <span
                            dir="rtl"
                            className="font-hebrew-study text-lg text-[#696054] dark:text-[#A69C8E]"
                          >
                            {parsha.hebrewName}
                          </span>
                          <span className="font-mono-tabular text-xs text-[#696054] dark:text-[#A69C8E]">
                            · {parsha.ref}
                          </span>
                          {isThisWeek && (
                            <span className="text-xs font-semibold text-[#854D0E] dark:text-[#FCD34D]">
                              · This Week ({currentParsha.shabbatDateLabel})
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label={isFav ? `Remove ${parsha.name} from favorites` : `Favorite ${parsha.name}`}
                            aria-pressed={isFav}
                            onClick={() =>
                              onToggleFavorite({
                                readingId: parshaReadingId,
                                title: `Parashat ${parsha.name}`,
                                hebrewTitle: parsha.hebrewName,
                                book: parsha.book,
                                sefariaRef: parsha.ref,
                                verseCount: 0,
                                addedAt: new Date().toISOString(),
                              })
                            }
                            className={`rounded-lg border p-1.5 transition-colors ${
                              isFav
                                ? 'border-[#9A6B26]/50 bg-[#9A6B26]/12 text-[#9A6B26] dark:border-[#E2B365]/50 dark:bg-[#E2B365]/15 dark:text-[#FCD34D]'
                                : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#696054] hover:text-[#9A6B26] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E] dark:hover:text-[#FCD34D]'
                            }`}
                          >
                            <Star
                              className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`}
                              aria-hidden="true"
                            />
                          </button>

                          <button
                            type="button"
                            disabled={!!loadingId}
                            onClick={() => void handleOpenParsha(parsha)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#172E6E] disabled:opacity-45 whitespace-nowrap dark:bg-[#60A5FA] dark:text-[#141311]"
                          >
                            {loadingId === parsha.id ? (
                              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                            ) : (
                              <BookOpen className="h-3 w-3" aria-hidden="true" />
                            )}
                            <span>Full Parsha</span>
                          </button>
                        </div>
                      </div>

                      {parsha.aliyot && parsha.aliyot.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {parsha.aliyot.map((aliyah, idx) => (
                            <button
                              key={aliyah.ref}
                              type="button"
                              disabled={!!loadingId}
                              onClick={() => void handleOpenParsha(parsha, idx)}
                              title={aliyah.ref}
                              className="rounded-md border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1 text-[11px] font-medium text-[#1C1917] transition-colors hover:border-[#1E3A8A] hover:text-[#1E3A8A] disabled:opacity-45 dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:border-[#60A5FA] dark:hover:text-[#60A5FA]"
                            >
                              {idx + 1}. {aliyah.hebrewLabel}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {browseMode === 'chapters' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {CHUMASH_BOOKS.map((b) => {
                  const active = b.key === chapterBookKey;
                  return (
                    <button
                      key={b.key}
                      type="button"
                      onClick={() => setChapterBookKey(b.key)}
                      className={`rounded-xl border p-3 text-left transition-colors ${
                        active
                          ? 'border-[#1E3A8A] bg-[#1E3A8A]/8 dark:border-[#60A5FA] dark:bg-[#60A5FA]/15'
                          : 'border-[#E4DCCB] bg-[#FFFFFF] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#141311] dark:hover:bg-[#26231F]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-1">
                        <span className="font-display text-sm font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                          {b.book}
                        </span>
                        <span
                          dir="rtl"
                          className="font-hebrew-study text-sm text-[#696054] dark:text-[#A69C8E]"
                        >
                          {b.hebrewName}
                        </span>
                      </div>
                      <div className="mt-1 font-mono-tabular text-[11px] text-[#696054] dark:text-[#A69C8E]">
                        {b.chapters} ch · {b.verses.toLocaleString()} v
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-5 dark:border-[#332E27] dark:bg-[#141311]">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                    {activeChapterBook.book} ({activeChapterBook.englishName}) — Select Chapter
                  </h3>
                  <span
                    dir="rtl"
                    className="font-hebrew-study text-lg text-[#696054] dark:text-[#A69C8E]"
                  >
                    {activeChapterBook.hebrewName}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
                  {Array.from({ length: activeChapterBook.chapters }, (_, i) => i + 1).map(
                    (ch) => {
                      const key = `ch-${activeChapterBook.key}-${ch}`;
                      return (
                        <button
                          key={ch}
                          type="button"
                          disabled={!!loadingId}
                          onClick={() => void handleOpenChapter(activeChapterBook.key, ch)}
                          className="flex h-10 items-center justify-center rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] font-mono-tabular text-sm font-medium text-[#1C1917] transition-colors hover:border-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-white disabled:opacity-45 dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:border-[#60A5FA] dark:hover:bg-[#60A5FA] dark:hover:text-[#141311]"
                        >
                          {loadingId === key ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            ch
                          )}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            </div>
          )}

          {browseMode === 'favorites' && (
            <div className="space-y-3">
              {favorites.length === 0 ? (
                <div className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-8 text-center text-sm text-[#696054] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E]">
                  No favorites yet. Click the star icon on any parsha, chapter, or active reading to pin it here for instant daily access.
                </div>
              ) : (
                <div className="divide-y divide-[#E4DCCB] rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] dark:divide-[#332E27] dark:border-[#332E27] dark:bg-[#141311]">
                  {favorites.map((fav) => (
                    <div
                      key={fav.readingId}
                      className="flex flex-wrap items-center justify-between gap-3 p-4"
                    >
                      <div>
                        <div className="flex items-baseline gap-2.5">
                          <span className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                            {fav.title}
                          </span>
                          <span
                            dir="rtl"
                            className="font-hebrew-study text-lg text-[#696054] dark:text-[#A69C8E]"
                          >
                            {fav.hebrewTitle}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
                          <span>{fav.book}</span>
                          {fav.sefariaRef && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span className="font-mono-tabular">{fav.sefariaRef}</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Remove ${fav.title} from favorites`}
                          onClick={() => onToggleFavorite(fav)}
                          className="rounded-lg border border-[#9A6B26]/50 bg-[#9A6B26]/12 p-1.5 text-[#9A6B26] dark:border-[#E2B365]/50 dark:bg-[#E2B365]/15 dark:text-[#FCD34D]"
                        >
                          <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onOpenFavorite(fav);
                            onClose();
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#172E6E] whitespace-nowrap dark:bg-[#60A5FA] dark:text-[#141311]"
                        >
                          <BookOpen className="h-3 w-3" aria-hidden="true" />
                          <span>Practice</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
