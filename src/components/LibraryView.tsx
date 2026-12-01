import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  CloudDownload,
  FilePlus2,
  Flame,
  ListTree,
  Loader2,
  Search,
  Star,
  Trash2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { PARSHA_CATALOG } from '../data/parshaCatalog';
import { useI18n } from '../i18n/I18nContext';
import {
  AppSettings,
  FavoriteItem,
  ParshaCatalogEntry,
  TorahReading,
  VerseProgress,
} from '../types/torah';
import { CurrentWeeklyParshaInfo } from '../utils/currentParsha';
import { HolidayReadingEntry } from '../utils/holidayReadings';
import { fetchReadingFromSefaria } from '../utils/sefaria';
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
import { PWAInstallButton } from './PWAInstallButton';
import { TorahTocTree } from './TorahTocTree';

interface LibraryViewProps {
  readings: TorahReading[];
  activeReadingId: string;
  currentParsha: CurrentWeeklyParshaInfo;
  favorites: FavoriteItem[];
  progress: Record<string, VerseProgress>;
  settings: AppSettings;
  isOnline: boolean;
  onOpenReading: (readingId: string) => void;
  onOpenBuiltInTorah: (reading: TorahReading) => void;
  onOpenFavorite: (fav: FavoriteItem) => void;
  onToggleFavorite: (item: FavoriteItem) => void;
  onJumpToCurrentParsha: () => void;
  onOpenHolidayReading?: (entry: HolidayReadingEntry, part?: 'primary' | 'secondary') => void;
  onSaveDownloadedReading: (reading: TorahReading) => Promise<void>;
  onDeleteReading: (readingId: string) => Promise<void>;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
}

const BOOK_FILTERS: Array<'All' | ParshaCatalogEntry['book']> = [
  'All',
  'Bereshit',
  'Shemot',
  'Vayikra',
  'Bamidbar',
  'Devarim',
];

type LibraryTab = 'toc' | 'parshiyot' | 'holidays' | 'chapters' | 'favorites' | 'saved';

export const LibraryView: React.FC<LibraryViewProps> = ({
  readings,
  activeReadingId,
  currentParsha,
  favorites,
  progress,
  settings,
  isOnline,
  onOpenReading,
  onOpenBuiltInTorah,
  onOpenFavorite,
  onToggleFavorite,
  onJumpToCurrentParsha,
  onOpenHolidayReading,
  onSaveDownloadedReading,
  onDeleteReading,
  onUpdateSettings,
}) => {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<LibraryTab>('toc');
  const [bookFilter, setBookFilter] = useState<'All' | ParshaCatalogEntry['book']>('All');
  const [chapterBookKey, setChapterBookKey] = useState<ChumashBookKey>('bereshit');
  const [searchQuery, setSearchQuery] = useState('');
  const [customRef, setCustomRef] = useState('');
  const [loadingRef, setLoadingRef] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [fetchSuccess, setFetchSuccess] = useState<string | null>(null);

  // Custom Hebrew Paste form
  const [showCustomPaste, setShowCustomPaste] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customHebrewTitle, setCustomHebrewTitle] = useState('');
  const [customVersesText, setCustomVersesText] = useState('');

  const networkBlocked = !isOnline || settings.synagogueOfflineMode;
  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.readingId)), [favorites]);

  const filteredParshiyot = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PARSHA_CATALOG.filter((p) => {
      if (bookFilter !== 'All' && p.book !== bookFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.hebrewName.includes(q) ||
        p.ref.toLowerCase().includes(q) ||
        p.book.toLowerCase().includes(q)
      );
    });
  }, [bookFilter, searchQuery]);

  const activeChapterBook =
    CHUMASH_BOOKS.find((b) => b.key === chapterBookKey) ?? CHUMASH_BOOKS[0];

  const handleOpenParshaOffline = async (parsha: ParshaCatalogEntry, aliyahIdx?: number) => {
    const key = typeof aliyahIdx === 'number' ? `${parsha.id}-${aliyahIdx}` : parsha.id;
    setFetchError(null);
    setLoadingRef(key);
    try {
      const reading = await loadParshaReading(parsha, aliyahIdx);
      onOpenBuiltInTorah(reading);
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : 'Failed to load Torah passage.');
    } finally {
      setLoadingRef(null);
    }
  };

  const handleOpenChapterOffline = async (bookKey: ChumashBookKey, chapter: number) => {
    const key = `ch-${bookKey}-${chapter}`;
    setFetchError(null);
    setLoadingRef(key);
    try {
      const reading = await loadTorahChapter(bookKey, chapter);
      onOpenBuiltInTorah(reading);
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : 'Failed to load Torah chapter.');
    } finally {
      setLoadingRef(null);
    }
  };

  const handleCustomRefSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customRef.trim();
    if (!trimmed) return;

    setFetchError(null);
    setFetchSuccess(null);

    // If it's any Torah reference, load instantly offline from the built-in Whole Torah!
    if (parseTorahRef(trimmed)) {
      setLoadingRef(trimmed);
      try {
        const reading = await loadTorahReadingFromRef(trimmed);
        onOpenBuiltInTorah(reading);
      } catch (err) {
        setFetchError(err instanceof Error ? err.message : 'Failed to load Torah reference.');
      } finally {
        setLoadingRef(null);
      }
      return;
    }

    // Otherwise (e.g., Haftarah or Megillah like Isaiah / Esther / Ruth), fetch from Sefaria
    if (networkBlocked) {
      setFetchError(
        settings.synagogueOfflineMode
          ? 'Synagogue Offline Mode is enabled. All 5 Books of the Torah are built-in offline; disable offline mode to fetch extra Haftarot or Megillot from Sefaria.'
          : 'You are currently offline. All 5 Books of the Torah remain 100% available offline.'
      );
      return;
    }

    setLoadingRef(trimmed);
    try {
      const reading = await fetchReadingFromSefaria(trimmed);
      await onSaveDownloadedReading(reading);
      setFetchSuccess(`Saved "${reading.title}" (${reading.verses.length} verses) for offline synagogue use.`);
      setCustomRef('');
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : 'Failed to fetch from Sefaria.');
    } finally {
      setLoadingRef(null);
    }
  };

  const handleCreateCustomReading = async (e: React.FormEvent) => {
    e.preventDefault();
    const lines = customVersesText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (!customTitle.trim() || lines.length === 0) return;

    const reading: TorahReading = {
      id: `custom-${Date.now()}`,
      title: customTitle.trim(),
      hebrewTitle: customHebrewTitle.trim() || customTitle.trim(),
      book: 'Custom',
      subtitle: `Custom Passage · ${lines.length} verses · Saved offline`,
      source: 'custom',
      cachedAt: new Date().toISOString(),
      verses: lines.map((line, idx) => ({
        chapter: 1,
        verse: idx + 1,
        hebrew: line,
      })),
    };

    await onSaveDownloadedReading(reading);
    setCustomTitle('');
    setCustomHebrewTitle('');
    setCustomVersesText('');
    setShowCustomPaste(false);
    setFetchSuccess(`Saved custom passage "${reading.title}" offline.`);
  };

  return (
    <div className="mx-auto max-w-[1360px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header + Whole Torah Offline Readiness Panel */}
      <section className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-6 dark:border-[#332E27] dark:bg-[#1E1C19]">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              {t.views.libraryTitle}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#696054] dark:text-[#A69C8E]">
              {t.views.librarySubtitle}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#696054] dark:text-[#A69C8E]">
              <span className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                {TOTAL_TORAH_VERSES.toLocaleString()} Torah verses built-in offline
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">54 Parshiyot · 187 Chapters</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                {networkBlocked ? (
                  <>
                    <WifiOff className="h-3.5 w-3.5 text-[#9A6B26] dark:text-[#E2B365]" aria-hidden="true" />
                    <span className="font-medium text-[#854D0E] dark:text-[#FCD34D]">
                      {settings.synagogueOfflineMode ? 'Synagogue Offline Mode Active' : 'Device Offline (Whole Torah Ready)'}
                    </span>
                  </>
                ) : (
                  <>
                    <Wifi className="h-3.5 w-3.5 text-[#166534] dark:text-[#86EFAC]" aria-hidden="true" />
                    <span>Online (Extra Haftarot / Megillot Available)</span>
                  </>
                )}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onJumpToCurrentParsha}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A8A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#172E6E] whitespace-nowrap dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>
                This Week: {currentParsha.displayName.replace(/^Parashat\s+/, '')} (
                {currentParsha.shabbatDateLabel})
              </span>
            </button>

            {(currentParsha.activeHoliday || currentParsha.upcomingHoliday) &&
              onOpenHolidayReading && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenHolidayReading(
                      (currentParsha.activeHoliday ?? currentParsha.upcomingHoliday)!,
                      'primary'
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-lg border border-[#9A6B26]/50 bg-[#9A6B26]/12 px-4 py-2 text-sm font-semibold text-[#854D0E] transition-colors hover:bg-[#9A6B26]/20 whitespace-nowrap dark:border-[#E2B365]/50 dark:bg-[#E2B365]/15 dark:text-[#FCD34D]"
                >
                  <Flame className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {currentParsha.activeHoliday
                      ? currentParsha.activeHoliday.shortTitle
                      : `Upcoming: ${currentParsha.upcomingHoliday!.shortTitle}`}
                  </span>
                </button>
              )}

            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ synagogueOfflineMode: !settings.synagogueOfflineMode })
              }
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                settings.synagogueOfflineMode
                  ? 'border-[#9A6B26] bg-[#9A6B26]/12 text-[#854D0E] dark:border-[#E2B365] dark:bg-[#E2B365]/15 dark:text-[#FCD34D]'
                  : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#1C1917] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]'
              }`}
            >
              <WifiOff className="h-4 w-4" aria-hidden="true" />
              <span>
                {settings.synagogueOfflineMode ? 'Disable Shul Offline Mode' : 'Enable Shul Offline Mode'}
              </span>
            </button>

            <PWAInstallButton />
          </div>
        </div>
      </section>

      {/* Whole Torah Navigation Tabs & Quick Reference Jump */}
      <section className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-6 dark:border-[#332E27] dark:bg-[#1E1C19]">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E4DCCB] pb-5 lg:flex-row lg:items-center dark:border-[#332E27]">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#141311]">
            {(
              [
                { id: 'toc' as LibraryTab, label: 'Table of Contents' },
                { id: 'parshiyot' as LibraryTab, label: '54 Parshiyot & 7 Aliyot' },
                { id: 'holidays' as LibraryTab, label: 'Holidays & Yom Tov' },
                { id: 'chapters' as LibraryTab, label: '5 Books & 187 Chapters' },
                { id: 'favorites' as LibraryTab, label: `Favorites (${favorites.length})` },
                { id: 'saved' as LibraryTab, label: `Saved & Essentials (${readings.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                    : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                }`}
              >
                {tab.id === 'toc' && <ListTree className="h-3.5 w-3.5" aria-hidden="true" />}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Direct Reference Opener (Offline for any Torah ref; Sefaria for Haftarah/Megillah) */}
          <form onSubmit={(e) => void handleCustomRefSubmit(e)} className="flex w-full gap-2 lg:w-auto">
            <label htmlFor="custom-sefaria-ref" className="sr-only">
              Open any Torah reference offline or download Haftarah/Megillah from Sefaria
            </label>
            <input
              id="custom-sefaria-ref"
              type="text"
              value={customRef}
              onChange={(e) => setCustomRef(e.target.value)}
              placeholder="Open ref: Genesis 22:1-19 or Esther 1"
              className="w-full min-w-[240px] rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2 text-xs text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
            />
            <button
              type="submit"
              disabled={!!loadingRef || !customRef.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#172E6E] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 dark:bg-[#60A5FA] dark:text-[#141311]"
            >
              {loadingRef === customRef.trim() ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : parseTorahRef(customRef) ? (
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <CloudDownload className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{parseTorahRef(customRef) ? 'Open Offline' : 'Open / Fetch'}</span>
            </button>
          </form>
        </div>

        {/* Status Messages */}
        {fetchError && (
          <div className="mt-4 rounded-lg border border-[#991B1B]/30 bg-[#991B1B]/8 px-4 py-3 text-xs text-[#991B1B] dark:border-[#FCA5A5]/30 dark:bg-[#991B1B]/20 dark:text-[#FCA5A5]">
            {fetchError}
          </div>
        )}
        {fetchSuccess && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#166534]/30 bg-[#166534]/8 px-4 py-3 text-xs text-[#166534] dark:border-[#4ADE80]/30 dark:bg-[#166534]/20 dark:text-[#86EFAC]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{fetchSuccess}</span>
          </div>
        )}

        {/* TAB: CLASSIC TABLE OF CONTENTS (TOC) */}
        {activeTab === 'toc' && (
          <div className="mt-5">
            <TorahTocTree
              currentParsha={currentParsha}
              activeReadingId={activeReadingId}
              favorites={favorites}
              onSelectReading={onOpenBuiltInTorah}
              onOpenHolidayReading={onOpenHolidayReading}
              onToggleFavorite={onToggleFavorite}
              onJumpToCurrentParsha={onJumpToCurrentParsha}
            />
          </div>
        )}

        {/* TAB: HOLIDAYS & YOM TOV READINGS (100% OFFLINE) */}
        {activeTab === 'holidays' && (
          <div className="mt-5">
            <HolidayReadingsBrowser
              currentParsha={currentParsha}
              favorites={favorites}
              onToggleFavorite={onToggleFavorite}
              onOpenHoliday={(entry, part) => {
                if (onOpenHolidayReading) {
                  onOpenHolidayReading(entry, part);
                }
              }}
            />
          </div>
        )}

        {/* TAB 1: ALL 54 WEEKLY PARSHIYOT & 7 ALIYOT (100% OFFLINE) */}
        {activeTab === 'parshiyot' && (
          <div>
            {/* Filter & Search Bar */}
            <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#141311]">
                {BOOK_FILTERS.map((book) => (
                  <button
                    key={book}
                    type="button"
                    onClick={() => setBookFilter(book)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      bookFilter === book
                        ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                        : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                    }`}
                  >
                    {book}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#696054] dark:text-[#A69C8E]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter 54 parshiyot..."
                  className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] py-2 pr-3 pl-8 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                />
              </div>
            </div>

            {/* 54-Parsha Directory */}
            <div className="mt-5 divide-y divide-[#E4DCCB] border-t border-[#E4DCCB] dark:divide-[#332E27] dark:border-[#332E27]">
              {filteredParshiyot.map((parsha) => {
                const isFullLoading = loadingRef === parsha.id;
                const parshaReadingId = `torah-parsha-${parsha.id}`;
                const isFav = favoriteIds.has(parshaReadingId);
                const isThisWeek = currentParsha.entries.some((e) => e.id === parsha.id);
                return (
                  <div
                    key={parsha.id}
                    className={`flex flex-col justify-between gap-3 py-4 lg:flex-row lg:items-center ${
                      isThisWeek ? 'rounded-lg bg-[#9A6B26]/[0.05] px-3 dark:bg-[#E2B365]/[0.07]' : ''
                    }`}
                  >
                    <div>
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
                        {isThisWeek && (
                          <span className="text-xs font-semibold text-[#854D0E] dark:text-[#FCD34D]">
                            · This Week ({currentParsha.shabbatDateLabel})
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
                        <span>{parsha.book}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono-tabular">{parsha.ref}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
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
                            : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#696054] hover:text-[#9A6B26] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E] dark:hover:text-[#FCD34D]'
                        }`}
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                      </button>

                      {parsha.aliyot?.map((aliyah, idx) => {
                        const aliyahKey = `${parsha.id}-${idx}`;
                        const isAliyahLoading = loadingRef === aliyahKey;
                        return (
                          <button
                            key={aliyah.ref}
                            type="button"
                            disabled={!!loadingRef}
                            title={`${aliyah.label} (${aliyah.ref})`}
                            onClick={() => void handleOpenParshaOffline(parsha, idx)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#1E3A8A] hover:text-[#1E3A8A] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:border-[#60A5FA] dark:hover:text-[#60A5FA]"
                          >
                            {isAliyahLoading && (
                              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                            )}
                            <span>{idx + 1}. {aliyah.hebrewLabel}</span>
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        disabled={!!loadingRef}
                        onClick={() => void handleOpenParshaOffline(parsha)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#172E6E] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
                      >
                        {isFullLoading ? (
                          <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                        ) : (
                          <BookOpen className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>Full Parsha</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: ALL 5 BOOKS & 187 CHAPTERS (100% OFFLINE) */}
        {activeTab === 'chapters' && (
          <div className="mt-5 space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {CHUMASH_BOOKS.map((b) => {
                const active = b.key === chapterBookKey;
                return (
                  <button
                    key={b.key}
                    type="button"
                    onClick={() => setChapterBookKey(b.key)}
                    className={`rounded-xl border p-4 text-left transition-colors ${
                      active
                        ? 'border-[#1E3A8A] bg-[#1E3A8A]/8 dark:border-[#60A5FA] dark:bg-[#60A5FA]/15'
                        : 'border-[#E4DCCB] bg-[#FAF7F0] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#141311] dark:hover:bg-[#26231F]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                        {b.book}
                      </span>
                      <span
                        dir="rtl"
                        className="font-hebrew-study text-lg text-[#696054] dark:text-[#A69C8E]"
                      >
                        {b.hebrewName}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-[#696054] dark:text-[#A69C8E]">
                      {b.englishName}
                    </div>
                    <div className="mt-1.5 font-mono-tabular text-[11px] text-[#696054] dark:text-[#A69C8E]">
                      {b.chapters} chapters · {b.verses.toLocaleString()} verses
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-[#E4DCCB] bg-[#FAF7F0]/70 p-5 dark:border-[#332E27] dark:bg-[#141311]/70">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                    {activeChapterBook.book} ({activeChapterBook.englishName}) — {activeChapterBook.chapters} Chapters
                  </h2>
                  <p className="text-xs text-[#696054] dark:text-[#A69C8E]">
                    Click any chapter to open immediately in Practice Studio with full trope playback &amp; Sefer Torah scroll
                  </p>
                </div>
                <span
                  dir="rtl"
                  className="font-hebrew-study text-2xl text-[#1C1917] dark:text-[#F2ECE1]"
                >
                  {activeChapterBook.hebrewName}
                </span>
              </div>

              <div className="grid grid-cols-5 gap-2.5 sm:grid-cols-10">
                {Array.from({ length: activeChapterBook.chapters }, (_, i) => i + 1).map((ch) => {
                  const chKey = `ch-${activeChapterBook.key}-${ch}`;
                  return (
                    <button
                      key={ch}
                      type="button"
                      disabled={!!loadingRef}
                      onClick={() => void handleOpenChapterOffline(activeChapterBook.key, ch)}
                      className="flex h-11 items-center justify-center rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] font-mono-tabular text-sm font-semibold text-[#1C1917] transition-colors hover:border-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-white disabled:opacity-45 dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:border-[#60A5FA] dark:hover:bg-[#60A5FA] dark:hover:text-[#141311]"
                    >
                      {loadingRef === chKey ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        ch
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: FAVORITES */}
        {activeTab === 'favorites' && (
          <div className="mt-5">
            {favorites.length === 0 ? (
              <div className="rounded-xl border border-[#E4DCCB] bg-[#FAF7F0]/60 p-10 text-center dark:border-[#332E27] dark:bg-[#141311]/60">
                <Star className="mx-auto mb-2.5 h-6 w-6 text-[#9A6B26] dark:text-[#E2B365]" aria-hidden="true" />
                <p className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                  No favorites saved yet
                </p>
                <p className="mt-1 text-xs text-[#696054] dark:text-[#A69C8E]">
                  Star any parsha, aliyah, chapter, or active reading in Practice Studio or Library to pin it here for instant access.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {favorites.map((fav) => (
                  <article
                    key={fav.readingId}
                    className="flex flex-col justify-between rounded-xl border border-[#E4DCCB] bg-[#FAF7F0]/45 p-5 dark:border-[#332E27] dark:bg-[#141311]/70"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                          {fav.title}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#696054] dark:text-[#A69C8E]">
                          <span>{fav.book}</span>
                          {fav.sefariaRef && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-tabular">{fav.sefariaRef}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div
                        dir="rtl"
                        className="font-hebrew-study text-xl font-bold text-[#1C1917] shrink-0 dark:text-[#F2ECE1]"
                      >
                        {fav.hebrewTitle}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E4DCCB] pt-3.5 dark:border-[#332E27]">
                      <button
                        type="button"
                        onClick={() => onOpenFavorite(fav)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#172E6E] whitespace-nowrap dark:bg-[#60A5FA] dark:text-[#141311]"
                      >
                        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Practice Now</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleFavorite(fav)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium text-[#9A6B26] hover:bg-[#9A6B26]/10 dark:text-[#FCD34D] dark:hover:bg-[#E2B365]/15"
                      >
                        <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        <span>Unstar</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: SAVED, CURATED ESSENTIALS & CUSTOM PASTED PASSAGES */}
        {activeTab === 'saved' && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#696054] dark:text-[#A69C8E]">
                Curated Chabad starter passages with English notes, recently opened Torah portions, and your custom pasted texts.
              </p>

              <button
                type="button"
                onClick={() => setShowCustomPaste((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3.5 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] whitespace-nowrap dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
              >
                <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{showCustomPaste ? 'Hide Custom Import' : 'Paste Custom Hebrew'}</span>
              </button>
            </div>

            {showCustomPaste && (
              <form
                onSubmit={(e) => void handleCreateCustomReading(e)}
                className="rounded-xl border border-[#E4DCCB] bg-[#FAF7F0] p-5 dark:border-[#332E27] dark:bg-[#141311]"
              >
                <h3 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                  Import Custom Hebrew Verses (Offline)
                </h3>
                <p className="mt-1 text-xs text-[#696054] dark:text-[#A69C8E]">
                  Paste vocalized Hebrew with cantillation marks (one verse per line). Tikun Korim automatically builds the Sefer Torah column and trope playback for every word.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="custom-reading-title"
                      className="mb-1 block text-xs font-medium text-[#1C1917] dark:text-[#F2ECE1]"
                    >
                      Reading Title (English)
                    </label>
                    <input
                      id="custom-reading-title"
                      type="text"
                      required
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      placeholder="e.g., Bar Mitzvah Maftir"
                      className="w-full rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-3 py-2 text-sm text-[#1C1917] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="custom-reading-hebrew-title"
                      className="mb-1 block text-xs font-medium text-[#1C1917] dark:text-[#F2ECE1]"
                    >
                      Hebrew Title (Optional)
                    </label>
                    <input
                      id="custom-reading-hebrew-title"
                      type="text"
                      dir="rtl"
                      value={customHebrewTitle}
                      onChange={(e) => setCustomHebrewTitle(e.target.value)}
                      placeholder="מפטיר"
                      className="w-full rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-3 py-2 font-hebrew-study text-base text-[#1C1917] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1]"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="custom-reading-verses"
                    className="mb-1 block text-xs font-medium text-[#1C1917] dark:text-[#F2ECE1]"
                  >
                    Hebrew Verses (one verse per line)
                  </label>
                  <textarea
                    id="custom-reading-verses"
                    rows={4}
                    required
                    dir="rtl"
                    value={customVersesText}
                    onChange={(e) => setCustomVersesText(e.target.value)}
                    placeholder="בְּרֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים אֵ֥ת הַשָּׁמַ֖יִם וְאֵ֥ת הָאָֽרֶץ׃"
                    className="w-full rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-3 py-2 font-hebrew-study text-lg text-[#1C1917] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1]"
                  />
                </div>

                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCustomPaste(false)}
                    className="rounded-lg border border-[#E4DCCB] px-4 py-2 text-xs font-medium text-[#1C1917] dark:border-[#332E27] dark:text-[#F2ECE1]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#172E6E] dark:bg-[#60A5FA] dark:text-[#141311]"
                  >
                    Save Passage Offline
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {readings.map((reading) => {
                const masteredCount = reading.verses.filter(
                  (v) => progress[`${reading.id}:${v.chapter}:${v.verse}`]?.status === 'mastered'
                ).length;
                const pct =
                  reading.verses.length > 0
                    ? Math.round((masteredCount / reading.verses.length) * 100)
                    : 0;
                const isActive = reading.id === activeReadingId;

                return (
                  <article
                    key={reading.id}
                    className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                      isActive
                        ? 'border-[#1E3A8A] bg-[#FAF7F0]/60 dark:border-[#60A5FA] dark:bg-[#141311]'
                        : 'border-[#E4DCCB] bg-[#FAF7F0]/35 dark:border-[#332E27] dark:bg-[#141311]/70'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                            {reading.title}
                          </h3>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#696054] dark:text-[#A69C8E]">
                            <span>{reading.book}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">{reading.verses.length} verses</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {reading.source === 'preloaded'
                                ? 'Built-in Offline'
                                : reading.source === 'sefaria'
                                  ? 'Sefaria Cached'
                                  : 'Custom'}
                            </span>
                          </div>
                        </div>
                        <div
                          dir="rtl"
                          className="font-hebrew-study text-xl font-bold text-[#1C1917] shrink-0 dark:text-[#F2ECE1]"
                        >
                          {reading.hebrewTitle}
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mt-4">
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="text-[#696054] dark:text-[#A69C8E]">Mastery Progress</span>
                          <span className="font-mono-tabular font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                            {masteredCount}/{reading.verses.length} ({pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F3EDE1] dark:bg-[#26231F]">
                          <div
                            className="h-full rounded-full bg-[#1E3A8A] transition-all dark:bg-[#60A5FA]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E4DCCB] pt-3.5 dark:border-[#332E27]">
                      <button
                        type="button"
                        onClick={() => onOpenReading(reading.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#172E6E] whitespace-nowrap dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
                      >
                        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isActive ? 'Continue Practice' : 'Practice Now'}</span>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label={
                            favoriteIds.has(reading.id)
                              ? `Remove ${reading.title} from favorites`
                              : `Favorite ${reading.title}`
                          }
                          aria-pressed={favoriteIds.has(reading.id)}
                          onClick={() =>
                            onToggleFavorite({
                              readingId: reading.id,
                              title: reading.title,
                              hebrewTitle: reading.hebrewTitle,
                              book: reading.book,
                              sefariaRef: reading.sefariaRef,
                              verseCount: reading.verses.length,
                              addedAt: new Date().toISOString(),
                            })
                          }
                          className={`rounded-lg border p-1.5 transition-colors ${
                            favoriteIds.has(reading.id)
                              ? 'border-[#9A6B26]/50 bg-[#9A6B26]/12 text-[#9A6B26] dark:border-[#E2B365]/50 dark:bg-[#E2B365]/15 dark:text-[#FCD34D]'
                              : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#696054] hover:text-[#9A6B26] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E] dark:hover:text-[#FCD34D]'
                          }`}
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${favoriteIds.has(reading.id) ? 'fill-current' : ''}`}
                            aria-hidden="true"
                          />
                        </button>

                        {reading.source !== 'preloaded' && (
                          <button
                            type="button"
                            onClick={() => void onDeleteReading(reading.id)}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs text-[#696054] transition-colors hover:text-[#991B1B] dark:text-[#A69C8E] dark:hover:text-[#FCA5A5]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
