import React, { useMemo, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Flame,
  Loader2,
  Search,
  Star,
} from 'lucide-react';
import { PARSHA_CATALOG } from '../data/parshaCatalog';
import { FavoriteItem, ParshaCatalogEntry, TorahReading } from '../types/torah';
import { CurrentWeeklyParshaInfo } from '../utils/currentParsha';
import {
  HOLIDAY_READING_CATALOG,
  HolidayCategory,
  HolidayReadingEntry,
  loadHolidayTorahReading,
} from '../utils/holidayReadings';
import {
  CHUMASH_BOOKS,
  ChumashBookKey,
  ChumashBookMeta,
  loadParshaReading,
  loadTorahChapter,
} from '../utils/wholeTorah';

interface TorahTocTreeProps {
  currentParsha: CurrentWeeklyParshaInfo;
  activeReadingId?: string;
  favorites: FavoriteItem[];
  compact?: boolean;
  onSelectReading: (reading: TorahReading) => void;
  onOpenHolidayReading?: (entry: HolidayReadingEntry, part?: 'primary' | 'secondary') => void;
  onToggleFavorite: (item: FavoriteItem) => void;
  onJumpToCurrentParsha?: () => void;
}

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V'];

const HOLIDAY_GROUPS: Array<{ id: HolidayCategory; label: string; hebrew: string }> = [
  { id: 'chanukah', label: 'Chanukah (8 Days)', hebrew: 'חנוכה' },
  { id: 'yom-tov', label: 'Major Yom Tov', hebrew: 'ימים טובים' },
  { id: 'chol-hamoed', label: 'Chol HaMoed', hebrew: 'חול המועד' },
  { id: 'purim', label: 'Purim', hebrew: 'פורים' },
  { id: 'rosh-chodesh', label: 'Rosh Chodesh', hebrew: 'ראש חודש' },
  { id: 'fast', label: 'Public Fast Days', hebrew: 'תעניות' },
  { id: 'special-shabbat', label: '4 Special Shabbatot', hebrew: 'ארבע פרשיות' },
];

export const TorahTocTree: React.FC<TorahTocTreeProps> = ({
  currentParsha,
  activeReadingId,
  favorites,
  compact = false,
  onSelectReading,
  onOpenHolidayReading,
  onToggleFavorite,
  onJumpToCurrentParsha,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Determine which book to auto-expand on mount (active reading's book or this week's parsha's book)
  const defaultExpandedBook = useMemo<ChumashBookKey>(() => {
    if (activeReadingId) {
      const chMatch = activeReadingId.match(
        /^torah-ch-(bereshit|shemot|vayikra|bamidbar|devarim)-/
      );
      if (chMatch) return chMatch[1] as ChumashBookKey;
      const parshaMatch = activeReadingId.match(/^torah-parsha-([a-z0-9-]+?)(?:-aliyah-\d+)?$/);
      if (parshaMatch) {
        const p = PARSHA_CATALOG.find((x) => x.id === parshaMatch[1]);
        if (p) {
          const b = CHUMASH_BOOKS.find((book) => book.book === p.book);
          if (b) return b.key;
        }
      }
    }
    const thisWeekBook = currentParsha.entries[0]?.book;
    const matched = CHUMASH_BOOKS.find((b) => b.book === thisWeekBook);
    return matched?.key ?? 'bereshit';
  }, [activeReadingId, currentParsha.entries]);

  const [expandedBooks, setExpandedBooks] = useState<Record<string, boolean>>(() => ({
    [defaultExpandedBook]: true,
    holidays: Boolean(activeReadingId?.startsWith('torah-holiday-') || currentParsha.activeHoliday),
  }));
  const [bookSubMode, setBookSubMode] = useState<Record<string, 'parshiyot' | 'chapters'>>({});
  const [expandedParshiyot, setExpandedParshiyot] = useState<Record<string, boolean>>({});
  const [expandedHolidayGroups, setExpandedHolidayGroups] = useState<Record<string, boolean>>({
    chanukah: true,
    'yom-tov': true,
  });

  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.readingId)), [favorites]);
  const thisWeekIds = useMemo(
    () => new Set(currentParsha.entries.map((e) => e.id)),
    [currentParsha.entries]
  );

  // Pre-index global 1..54 parsha numbering
  const parshaIndexById = useMemo(() => {
    const map = new Map<string, number>();
    PARSHA_CATALOG.forEach((p, idx) => map.set(p.id, idx + 1));
    return map;
  }, []);

  const q = searchQuery.trim().toLowerCase();
  const isSearching = q.length > 0;

  const parshiyotByBook = useMemo(() => {
    const grouped: Record<ChumashBookMeta['book'], ParshaCatalogEntry[]> = {
      Bereshit: [],
      Shemot: [],
      Vayikra: [],
      Bamidbar: [],
      Devarim: [],
    };
    for (const p of PARSHA_CATALOG) {
      if (
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.hebrewName.includes(q) ||
        p.ref.toLowerCase().includes(q) ||
        p.book.toLowerCase().includes(q)
      ) {
        grouped[p.book].push(p);
      }
    }
    return grouped;
  }, [q]);

  const filteredHolidaysByGroup = useMemo(() => {
    const grouped: Record<HolidayCategory, HolidayReadingEntry[]> = {
      chanukah: [],
      'yom-tov': [],
      'chol-hamoed': [],
      purim: [],
      'rosh-chodesh': [],
      fast: [],
      'special-shabbat': [],
    };
    for (const h of HOLIDAY_READING_CATALOG) {
      if (
        !q ||
        h.title.toLowerCase().includes(q) ||
        h.shortTitle.toLowerCase().includes(q) ||
        h.hebrewTitle.includes(q) ||
        h.subtitle.toLowerCase().includes(q) ||
        h.groupLabel.toLowerCase().includes(q) ||
        h.refs.some((r) => r.toLowerCase().includes(q))
      ) {
        grouped[h.category].push(h);
      }
    }
    return grouped;
  }, [q]);

  const totalHolidayMatches = useMemo(
    () =>
      Object.values(filteredHolidaysByGroup).reduce((sum, list) => sum + list.length, 0),
    [filteredHolidaysByGroup]
  );

  const toggleBook = (key: string) => {
    setExpandedBooks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleParshaAliyot = (parshaId: string) => {
    setExpandedParshiyot((prev) => ({ ...prev, [parshaId]: !prev[parshaId] }));
  };

  const handleExpandAll = () => {
    const next: Record<string, boolean> = { holidays: true };
    CHUMASH_BOOKS.forEach((b) => {
      next[b.key] = true;
    });
    setExpandedBooks(next);
  };

  const handleCollapseAll = () => {
    setExpandedBooks({});
    setExpandedParshiyot({});
  };

  const handleOpenParsha = async (parsha: ParshaCatalogEntry, aliyahIdx?: number) => {
    const key = typeof aliyahIdx === 'number' ? `${parsha.id}-${aliyahIdx}` : parsha.id;
    setError(null);
    setLoadingId(key);
    try {
      const reading = await loadParshaReading(parsha, aliyahIdx);
      onSelectReading(reading);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to open Torah passage.');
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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to open chapter.');
    } finally {
      setLoadingId(null);
    }
  };

  const handleOpenHoliday = async (
    entry: HolidayReadingEntry,
    part: 'primary' | 'secondary' = 'primary'
  ) => {
    const key = `hol-${entry.id}-${part}`;
    setError(null);
    setLoadingId(key);
    try {
      if (onOpenHolidayReading) {
        onOpenHolidayReading(entry, part);
      } else {
        const reading = await loadHolidayTorahReading(entry, part);
        onSelectReading(reading);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to open holiday reading.');
    } finally {
      setLoadingId(null);
    }
  };

  const anyExpanded = Object.values(expandedBooks).some(Boolean);

  return (
    <div className="space-y-3">
      {/* TOC Filter & Quick Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[180px] flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#696054] dark:text-[#A69C8E]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter TOC: Parsha, Hebrew, ref, Chanukah..."
            aria-label="Filter Torah Table of Contents"
            className="w-full rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] py-1.5 pr-3 pl-8 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
          />
        </div>

        <button
          type="button"
          onClick={anyExpanded ? handleCollapseAll : handleExpandAll}
          className="inline-flex items-center gap-1 rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-2.5 py-1.5 text-[11px] font-medium text-[#696054] transition-colors hover:bg-[#F3EDE1] hover:text-[#1C1917] whitespace-nowrap dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1]"
        >
          {anyExpanded ? (
            <>
              <ChevronsDownUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Collapse All</span>
            </>
          ) : (
            <>
              <ChevronsUpDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Expand All</span>
            </>
          )}
        </button>

        {onJumpToCurrentParsha && (
          <button
            type="button"
            onClick={onJumpToCurrentParsha}
            className="inline-flex items-center gap-1 rounded-lg border border-[#9A6B26]/45 bg-[#9A6B26]/10 px-2.5 py-1.5 text-[11px] font-semibold text-[#854D0E] transition-colors hover:bg-[#9A6B26]/18 whitespace-nowrap dark:border-[#E2B365]/45 dark:bg-[#E2B365]/15 dark:text-[#FCD34D]"
          >
            <Calendar className="h-3 w-3" aria-hidden="true" />
            <span>This Week</span>
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-[#991B1B]/30 bg-[#991B1B]/8 px-3 py-2 text-xs text-[#991B1B] dark:text-[#FCA5A5]">
          {error}
        </div>
      )}

      {/* Book-Style Hierarchical Table of Contents */}
      <nav
        aria-label="Torah Table of Contents"
        className="divide-y divide-[#E4DCCB] overflow-hidden rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] dark:divide-[#332E27] dark:border-[#332E27] dark:bg-[#141311]"
      >
        {CHUMASH_BOOKS.map((book, bookIdx) => {
          const matchingParshiyot = parshiyotByBook[book.book];
          if (isSearching && matchingParshiyot.length === 0) return null;

          const isExpanded = isSearching || Boolean(expandedBooks[book.key]);
          const subMode = bookSubMode[book.key] ?? 'parshiyot';
          const containsThisWeek = matchingParshiyot.some((p) => thisWeekIds.has(p.id));

          return (
            <div key={book.key}>
              {/* Level 1: Chumash Book TOC Row */}
              <div className="flex items-center justify-between gap-2 bg-[#FAF7F0]/75 px-3.5 py-2.5 transition-colors hover:bg-[#F3EDE1]/70 dark:bg-[#1E1C19]/80 dark:hover:bg-[#26231F]/80">
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => toggleBook(book.key)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-start"
                >
                  {isExpanded ? (
                    <ChevronDown
                      className="h-4 w-4 shrink-0 text-[#1E3A8A] dark:text-[#60A5FA]"
                      aria-hidden="true"
                    />
                  ) : (
                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-[#696054] dark:text-[#A69C8E]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="font-mono-tabular text-[11px] font-semibold text-[#9A6B26] dark:text-[#E2B365]">
                    {ROMAN_NUMERALS[bookIdx]}.
                  </span>
                  <span className="font-display text-sm font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                    {book.book}
                  </span>
                  {!compact && (
                    <span className="hidden text-xs text-[#696054] sm:inline dark:text-[#A69C8E]">
                      ({book.englishName})
                    </span>
                  )}
                  <span
                    dir="rtl"
                    className="font-hebrew-study text-base text-[#696054] dark:text-[#A69C8E]"
                  >
                    {book.hebrewName}
                  </span>
                  {containsThisWeek && (
                    <span className="rounded bg-[#9A6B26]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#854D0E] dark:bg-[#E2B365]/20 dark:text-[#FCD34D]">
                      This Week
                    </span>
                  )}
                </button>

                <div className="flex shrink-0 items-center gap-2">
                  {isExpanded && !isSearching && (
                    <div className="inline-flex rounded-md bg-[#F3EDE1] p-0.5 text-[10px] dark:bg-[#141311]">
                      <button
                        type="button"
                        onClick={() =>
                          setBookSubMode((prev) => ({ ...prev, [book.key]: 'parshiyot' }))
                        }
                        className={`rounded px-2 py-0.5 font-semibold transition-colors ${
                          subMode === 'parshiyot'
                            ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-2xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                            : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E]'
                        }`}
                      >
                        Parshiyot ({matchingParshiyot.length})
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setBookSubMode((prev) => ({ ...prev, [book.key]: 'chapters' }))
                        }
                        className={`rounded px-2 py-0.5 font-semibold transition-colors ${
                          subMode === 'chapters'
                            ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-2xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                            : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E]'
                        }`}
                      >
                        Ch. 1–{book.chapters}
                      </button>
                    </div>
                  )}
                  {!isExpanded && (
                    <span className="font-mono-tabular text-[11px] text-[#696054] dark:text-[#A69C8E]">
                      {matchingParshiyot.length} · {book.chapters} ch
                    </span>
                  )}
                </div>
              </div>

              {/* Level 2: Indented Parshiyot OR Chapter Numbers */}
              {isExpanded && subMode === 'parshiyot' && (
                <div className="border-t border-[#E4DCCB]/70 bg-[#FFFFFF] py-1 dark:border-[#332E27]/70 dark:bg-[#141311]">
                  {matchingParshiyot.map((parsha) => {
                    const num = parshaIndexById.get(parsha.id) ?? 0;
                    const parshaReadingId = `torah-parsha-${parsha.id}`;
                    const isThisWeek = thisWeekIds.has(parsha.id);
                    const isActive =
                      activeReadingId === parshaReadingId ||
                      activeReadingId?.startsWith(`${parshaReadingId}-aliyah-`);
                    const isFav = favoriteIds.has(parshaReadingId);
                    const isAliyotOpen = Boolean(expandedParshiyot[parsha.id]);
                    const hasAliyot = Boolean(parsha.aliyot && parsha.aliyot.length > 0);
                    const shortRef = parsha.ref.replace(/^[A-Za-z]+\s+/, '');

                    return (
                      <div key={parsha.id} className="ms-4 border-s border-[#E4DCCB] dark:border-[#332E27]">
                        <div
                          className={`group flex items-center gap-1.5 py-1.5 pe-3 ps-2 transition-colors ${
                            isActive
                              ? 'bg-[#1E3A8A]/8 dark:bg-[#60A5FA]/14'
                              : isThisWeek
                                ? 'bg-[#9A6B26]/[0.06] hover:bg-[#9A6B26]/12 dark:bg-[#E2B365]/[0.08] dark:hover:bg-[#E2B365]/14'
                                : 'hover:bg-[#FAF7F0] dark:hover:bg-[#1E1C19]'
                          }`}
                        >
                          {/* Expand Aliyot Chevron */}
                          {hasAliyot ? (
                            <button
                              type="button"
                              aria-expanded={isAliyotOpen}
                              aria-label={`Toggle 7 Aliyot for ${parsha.name}`}
                              onClick={() => toggleParshaAliyot(parsha.id)}
                              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-[#696054] transition-colors hover:bg-[#F3EDE1] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1]"
                            >
                              {isAliyotOpen ? (
                                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                            </button>
                          ) : (
                            <span className="w-6 shrink-0" />
                          )}

                          {/* Main TOC Link Row (with subtle dotted leader) */}
                          <button
                            type="button"
                            disabled={!!loadingId}
                            onClick={() => void handleOpenParsha(parsha)}
                            className="flex min-w-0 flex-1 items-baseline gap-2 text-start disabled:opacity-50"
                          >
                            <span className="w-5 shrink-0 font-mono-tabular text-[11px] text-[#696054] dark:text-[#A69C8E]">
                              {num}.
                            </span>
                            <span
                              className={`truncate text-xs font-semibold ${
                                isActive
                                  ? 'text-[#1E3A8A] dark:text-[#93C5FD]'
                                  : 'text-[#1C1917] group-hover:text-[#1E3A8A] dark:text-[#F2ECE1] dark:group-hover:text-[#60A5FA]'
                              }`}
                            >
                              {parsha.name}
                            </span>
                            <span
                              dir="rtl"
                              className="shrink-0 font-hebrew-study text-sm text-[#696054] dark:text-[#A69C8E]"
                            >
                              {parsha.hebrewName}
                            </span>
                            {isThisWeek && (
                              <span className="shrink-0 text-[10px] font-semibold text-[#854D0E] dark:text-[#FCD34D]">
                                ★ Week
                              </span>
                            )}
                            {/* Classic Table of Contents Dotted Leader */}
                            <span
                              aria-hidden="true"
                              className="mx-1 hidden min-w-[16px] flex-1 border-b border-dotted border-[#D8CCB7] sm:block dark:border-[#3A342C]"
                            />
                            <span className="ms-auto shrink-0 font-mono-tabular text-[11px] text-[#696054] dark:text-[#A69C8E]">
                              {loadingId === parsha.id ? (
                                <Loader2 className="inline h-3 w-3 animate-spin" aria-hidden="true" />
                              ) : (
                                shortRef
                              )}
                            </span>
                          </button>

                          {/* Subtle Favorite Star */}
                          <button
                            type="button"
                            aria-label={
                              isFav
                                ? `Remove ${parsha.name} from favorites`
                                : `Favorite ${parsha.name}`
                            }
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
                            className={`rounded p-1 transition-colors ${
                              isFav
                                ? 'text-[#9A6B26] dark:text-[#FCD34D]'
                                : 'text-[#696054]/45 opacity-70 hover:text-[#9A6B26] hover:opacity-100 dark:text-[#A69C8E]/45 dark:hover:text-[#FCD34D]'
                            }`}
                          >
                            <Star
                              className={`h-3 w-3 ${isFav ? 'fill-current' : ''}`}
                              aria-hidden="true"
                            />
                          </button>
                        </div>

                        {/* Level 3: Nested 7 Aliyot TOC Sub-items */}
                        {isAliyotOpen && parsha.aliyot && (
                          <div className="ms-7 mb-1.5 border-s border-dashed border-[#D8CCB7] ps-2.5 dark:border-[#3A342C]">
                            {parsha.aliyot.map((aliyah, idx) => {
                              const aliyahReadingId = `${parshaReadingId}-aliyah-${idx + 1}`;
                              const aliyahActive = activeReadingId === aliyahReadingId;
                              const aliyahShortRef = aliyah.ref.replace(/^[A-Za-z]+\s+/, '');
                              const loadKey = `${parsha.id}-${idx}`;
                              return (
                                <button
                                  key={aliyah.ref}
                                  type="button"
                                  disabled={!!loadingId}
                                  onClick={() => void handleOpenParsha(parsha, idx)}
                                  className={`flex w-full items-baseline gap-2 rounded-md px-2 py-1 text-start text-[11px] transition-colors disabled:opacity-50 ${
                                    aliyahActive
                                      ? 'bg-[#1E3A8A]/10 font-semibold text-[#1E3A8A] dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]'
                                      : 'text-[#696054] hover:bg-[#FAF7F0] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:bg-[#1E1C19] dark:hover:text-[#F2ECE1]'
                                  }`}
                                >
                                  <span className="font-mono-tabular w-4 shrink-0">
                                    {idx + 1}.
                                  </span>
                                  <span className="font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                                    {aliyah.label}
                                  </span>
                                  <span dir="rtl" className="font-hebrew-study text-xs">
                                    {aliyah.hebrewLabel}
                                  </span>
                                  <span
                                    aria-hidden="true"
                                    className="mx-1 hidden flex-1 border-b border-dotted border-[#E4DCCB] sm:block dark:border-[#332E27]"
                                  />
                                  <span className="ms-auto font-mono-tabular text-[10px]">
                                    {loadingId === loadKey ? (
                                      <Loader2 className="inline h-3 w-3 animate-spin" />
                                    ) : (
                                      aliyahShortRef
                                    )}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Level 2 Alternative: Compact Chapter Grid Inside Book TOC */}
              {isExpanded && subMode === 'chapters' && !isSearching && (
                <div className="border-t border-[#E4DCCB]/70 bg-[#FFFFFF] px-4 py-3 dark:border-[#332E27]/70 dark:bg-[#141311]">
                  <div
                    className={`grid gap-1.5 ${
                      compact ? 'grid-cols-6' : 'grid-cols-6 sm:grid-cols-10 md:grid-cols-12'
                    }`}
                  >
                    {Array.from({ length: book.chapters }, (_, i) => i + 1).map((ch) => {
                      const key = `ch-${book.key}-${ch}`;
                      const isActive = activeReadingId === `torah-ch-${book.key}-${ch}`;
                      return (
                        <button
                          key={ch}
                          type="button"
                          disabled={!!loadingId}
                          onClick={() => void handleOpenChapter(book.key, ch)}
                          className={`flex h-8 items-center justify-center rounded-md border font-mono-tabular text-xs font-medium transition-colors disabled:opacity-45 ${
                            isActive
                              ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white dark:border-[#60A5FA] dark:bg-[#60A5FA] dark:text-[#141311]'
                              : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#1C1917] hover:border-[#1E3A8A] hover:text-[#1E3A8A] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:border-[#60A5FA] dark:hover:text-[#60A5FA]'
                          }`}
                        >
                          {loadingId === key ? (
                            <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                          ) : (
                            ch
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Level 1: Section VI — Holidays & Yom Tov TOC */}
        {(!isSearching || totalHolidayMatches > 0) && (
          <div>
            <button
              type="button"
              aria-expanded={isSearching || Boolean(expandedBooks.holidays)}
              onClick={() => toggleBook('holidays')}
              className="flex w-full items-center justify-between gap-2 bg-[#FAF7F0]/75 px-3.5 py-2.5 text-start transition-colors hover:bg-[#F3EDE1]/70 dark:bg-[#1E1C19]/80 dark:hover:bg-[#26231F]/80"
            >
              <span className="flex items-center gap-2">
                {isSearching || expandedBooks.holidays ? (
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-[#854D0E] dark:text-[#FCD34D]"
                    aria-hidden="true"
                  />
                ) : (
                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-[#696054] dark:text-[#A69C8E]"
                    aria-hidden="true"
                  />
                )}
                <span className="font-mono-tabular text-[11px] font-semibold text-[#9A6B26] dark:text-[#E2B365]">
                  VI.
                </span>
                <Flame
                  className="h-3.5 w-3.5 shrink-0 text-[#9A6B26] dark:text-[#FCD34D]"
                  aria-hidden="true"
                />
                <span className="font-display text-sm font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                  Holidays &amp; Yom Tov
                </span>
                <span
                  dir="rtl"
                  className="font-hebrew-study text-base text-[#696054] dark:text-[#A69C8E]"
                >
                  חגים ומועדים
                </span>
              </span>
              <span className="font-mono-tabular text-[11px] text-[#696054] dark:text-[#A69C8E]">
                {totalHolidayMatches} readings
              </span>
            </button>

            {(isSearching || expandedBooks.holidays) && (
              <div className="border-t border-[#E4DCCB]/70 bg-[#FFFFFF] py-1 dark:border-[#332E27]/70 dark:bg-[#141311]">
                {HOLIDAY_GROUPS.map((group) => {
                  const entries = filteredHolidaysByGroup[group.id];
                  if (entries.length === 0) return null;
                  const groupOpen = isSearching || Boolean(expandedHolidayGroups[group.id]);

                  return (
                    <div
                      key={group.id}
                      className="ms-4 border-s border-[#E4DCCB] dark:border-[#332E27]"
                    >
                      <button
                        type="button"
                        aria-expanded={groupOpen}
                        onClick={() =>
                          setExpandedHolidayGroups((prev) => ({
                            ...prev,
                            [group.id]: !prev[group.id],
                          }))
                        }
                        className="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-start text-xs font-semibold text-[#1C1917] hover:bg-[#FAF7F0] dark:text-[#F2ECE1] dark:hover:bg-[#1E1C19]"
                      >
                        <span className="flex items-center gap-1.5">
                          {groupOpen ? (
                            <ChevronDown className="h-3.5 w-3.5 text-[#696054]" aria-hidden="true" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5 text-[#696054]" aria-hidden="true" />
                          )}
                          <span>{group.label}</span>
                          <span
                            dir="rtl"
                            className="font-hebrew-study text-xs font-normal text-[#696054] dark:text-[#A69C8E]"
                          >
                            {group.hebrew}
                          </span>
                        </span>
                        <span className="font-mono-tabular text-[10px] font-normal text-[#696054] dark:text-[#A69C8E]">
                          {entries.length}
                        </span>
                      </button>

                      {groupOpen && (
                        <div className="ms-5 mb-1 border-s border-dashed border-[#D8CCB7] ps-2 dark:border-[#3A342C]">
                          {entries.map((entry) => {
                            const isActive = activeReadingId === entry.readingId;
                            return (
                              <div
                                key={entry.id}
                                className={`flex flex-wrap items-center justify-between gap-1.5 rounded-md px-2 py-1 text-[11px] transition-colors ${
                                  isActive
                                    ? 'bg-[#9A6B26]/14 text-[#854D0E] dark:bg-[#E2B365]/18 dark:text-[#FCD34D]'
                                    : 'hover:bg-[#FAF7F0] dark:hover:bg-[#1E1C19]'
                                }`}
                              >
                                <button
                                  type="button"
                                  disabled={!!loadingId}
                                  onClick={() => void handleOpenHoliday(entry, 'primary')}
                                  className="flex min-w-0 flex-1 items-baseline gap-1.5 text-start disabled:opacity-50"
                                >
                                  <span className="truncate font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                                    {entry.shortTitle}
                                  </span>
                                  <span
                                    dir="rtl"
                                    className="shrink-0 font-hebrew-study text-xs text-[#696054] dark:text-[#A69C8E]"
                                  >
                                    {entry.hebrewTitle}
                                  </span>
                                  <span className="ms-auto shrink-0 font-mono-tabular text-[10px] text-[#696054] dark:text-[#A69C8E]">
                                    {loadingId === `hol-${entry.id}-primary` ? (
                                      <Loader2 className="inline h-3 w-3 animate-spin" />
                                    ) : (
                                      entry.refs[0]
                                    )}
                                  </span>
                                </button>
                                {entry.secondary && (
                                  <button
                                    type="button"
                                    disabled={!!loadingId}
                                    onClick={() => void handleOpenHoliday(entry, 'secondary')}
                                    className="rounded border border-[#E4DCCB] bg-[#FAF7F0] px-1.5 py-0.5 text-[10px] font-medium text-[#696054] hover:border-[#9A6B26] hover:text-[#854D0E] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E] dark:hover:text-[#FCD34D]"
                                  >
                                    {entry.secondary.label}
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </nav>
    </div>
  );
};
