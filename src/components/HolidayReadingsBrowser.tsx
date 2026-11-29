import React, { useMemo, useState } from 'react';
import { BookOpen, Flame, Loader2, Search, Star } from 'lucide-react';
import { FavoriteItem } from '../types/torah';
import { CurrentWeeklyParshaInfo } from '../utils/currentParsha';
import {
  HOLIDAY_READING_CATALOG,
  HolidayCategory,
  HolidayReadingEntry,
} from '../utils/holidayReadings';

interface HolidayReadingsBrowserProps {
  currentParsha: CurrentWeeklyParshaInfo;
  favorites: FavoriteItem[];
  onOpenHoliday: (entry: HolidayReadingEntry, part?: 'primary' | 'secondary') => Promise<void> | void;
  onToggleFavorite: (item: FavoriteItem) => void;
}

const CATEGORY_FILTERS: Array<{ id: 'all' | HolidayCategory; label: string }> = [
  { id: 'all', label: 'All Holidays' },
  { id: 'chanukah', label: 'Chanukah (8 Days)' },
  { id: 'yom-tov', label: 'Major Yom Tov' },
  { id: 'chol-hamoed', label: 'Chol HaMoed' },
  { id: 'purim', label: 'Purim' },
  { id: 'rosh-chodesh', label: 'Rosh Chodesh' },
  { id: 'fast', label: 'Fast Days' },
  { id: 'special-shabbat', label: '4 Special Shabbatot' },
];

export const HolidayReadingsBrowser: React.FC<HolidayReadingsBrowserProps> = ({
  currentParsha,
  favorites,
  onOpenHoliday,
  onToggleFavorite,
}) => {
  const [category, setCategory] = useState<'all' | HolidayCategory>('all');
  const [query, setQuery] = useState('');
  const [loadingKey, setLoadingKey] = useState<string | null>(null);

  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.readingId)), [favorites]);

  const spotlightHoliday = currentParsha.activeHoliday ?? currentParsha.upcomingHoliday;

  const groupedHolidays = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = HOLIDAY_READING_CATALOG.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.hebrewTitle.includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.groupLabel.toLowerCase().includes(q) ||
        item.refs.some((r) => r.toLowerCase().includes(q))
      );
    });

    const groups = new Map<string, HolidayReadingEntry[]>();
    for (const item of filtered) {
      const list = groups.get(item.groupLabel) ?? [];
      list.push(item);
      groups.set(item.groupLabel, list);
    }
    return Array.from(groups.entries());
  }, [category, query]);

  const handleOpen = async (entry: HolidayReadingEntry, part: 'primary' | 'secondary' = 'primary') => {
    const key = `${entry.id}-${part}`;
    setLoadingKey(key);
    try {
      await onOpenHoliday(entry, part);
    } finally {
      setLoadingKey(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Live Current / Upcoming Yom Tov Spotlight */}
      {spotlightHoliday && (
        <div className="rounded-xl border border-[#9A6B26]/45 bg-[#9A6B26]/8 p-4 dark:border-[#E2B365]/45 dark:bg-[#E2B365]/10">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#854D0E] dark:text-[#FCD34D]">
                <Flame className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {currentParsha.activeHoliday
                    ? currentParsha.activeHoliday.isStartsTonight
                      ? 'Starts Tonight — Yom Tov Torah Reading'
                      : "Today's Yom Tov / Holiday Reading"
                    : `Upcoming Yom Tov (${
                        spotlightHoliday.daysUntil === 1
                          ? 'Tomorrow'
                          : `in ${spotlightHoliday.daysUntil} days`
                      } · ${spotlightHoliday.dateLabel})`}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-baseline gap-2">
                <h3 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                  {spotlightHoliday.title}
                </h3>
                <span
                  dir="rtl"
                  className="font-hebrew-study-classic text-base text-[#854D0E] dark:text-[#FCD34D]"
                >
                  {spotlightHoliday.hebrewTitle}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
                {spotlightHoliday.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={loadingKey === `${spotlightHoliday.id}-primary`}
                onClick={() => void handleOpen(spotlightHoliday, 'primary')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#9A6B26] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#7F561E] disabled:opacity-50 dark:bg-[#E2B365] dark:text-[#141311] dark:hover:bg-[#FCD34D]"
              >
                {loadingKey === `${spotlightHoliday.id}-primary` ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>Open Reading</span>
              </button>

              {spotlightHoliday.secondary && (
                <button
                  type="button"
                  disabled={loadingKey === `${spotlightHoliday.id}-secondary`}
                  onClick={() => void handleOpen(spotlightHoliday, 'secondary')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#9A6B26]/45 bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#854D0E] transition-colors hover:bg-[#FAF7F0] dark:border-[#E2B365]/45 dark:bg-[#1E1C19] dark:text-[#FCD34D]"
                >
                  {loadingKey === `${spotlightHoliday.id}-secondary` && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  )}
                  <span>{spotlightHoliday.secondary.label}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Filter Pills + Search */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#141311]">
          {CATEGORY_FILTERS.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                category === cat.id
                  ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                  : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-56">
          <Search
            className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#696054] dark:text-[#A69C8E]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Chanukah, Pesach..."
            aria-label="Search holiday readings"
            className="w-full rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] py-1.5 ps-8 pe-3 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
          />
        </div>
      </div>

      {/* Grouped Holiday Reading Cards */}
      {groupedHolidays.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E4DCCB] px-6 py-10 text-center text-xs text-[#696054] dark:border-[#332E27] dark:text-[#A69C8E]">
          No holiday Torah readings match &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="space-y-5">
          {groupedHolidays.map(([groupLabel, items]) => (
            <div key={groupLabel} className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#696054] dark:text-[#A69C8E]">
                {groupLabel}
              </h3>

              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                {items.map((item) => {
                  const isFav = favoriteIds.has(item.readingId);
                  const isCurrent = currentParsha.activeHoliday?.id === item.id;
                  const isUpcoming =
                    !currentParsha.activeHoliday && currentParsha.upcomingHoliday?.id === item.id;

                  return (
                    <div
                      key={item.id}
                      className={`rounded-xl border p-3.5 transition-colors ${
                        isCurrent || isUpcoming
                          ? 'border-[#9A6B26]/50 bg-[#FFFFFF] ring-1 ring-[#9A6B26]/20 dark:border-[#E2B365]/45 dark:bg-[#141311]'
                          : 'border-[#E4DCCB] bg-[#FFFFFF] dark:border-[#332E27] dark:bg-[#141311]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="font-display text-sm font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                              {item.title}
                            </span>
                            <span
                              dir="rtl"
                              className="font-hebrew-study-classic text-sm text-[#854D0E] dark:text-[#FCD34D]"
                            >
                              {item.hebrewTitle}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-[#696054] dark:text-[#A69C8E]">
                            {item.subtitle}
                          </p>
                        </div>

                        <button
                          type="button"
                          aria-label={isFav ? `Remove ${item.title} from favorites` : `Favorite ${item.title}`}
                          onClick={() =>
                            onToggleFavorite({
                              readingId: item.readingId,
                              title: item.title,
                              hebrewTitle: item.hebrewTitle,
                              book: item.refs[0].startsWith('Genesis')
                                ? 'Bereshit'
                                : item.refs[0].startsWith('Exodus')
                                  ? 'Shemot'
                                  : item.refs[0].startsWith('Leviticus')
                                    ? 'Vayikra'
                                    : item.refs[0].startsWith('Numbers')
                                      ? 'Bamidbar'
                                      : 'Devarim',
                              sefariaRef: item.refs.join('; '),
                              verseCount: 0,
                              addedAt: new Date().toISOString(),
                            })
                          }
                          className={`rounded-md p-1 transition-colors ${
                            isFav
                              ? 'text-[#9A6B26] dark:text-[#FCD34D]'
                              : 'text-[#696054] hover:text-[#9A6B26] dark:text-[#A69C8E]'
                          }`}
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          disabled={loadingKey === `${item.id}-primary`}
                          onClick={() => void handleOpen(item, 'primary')}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-[#172E6E] disabled:opacity-50 dark:bg-[#60A5FA] dark:text-[#141311]"
                        >
                          {loadingKey === `${item.id}-primary` ? (
                            <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                          ) : (
                            <BookOpen className="h-3 w-3" aria-hidden="true" />
                          )}
                          <span>Open ({item.refs.join(' & ')})</span>
                        </button>

                        {item.secondary && (
                          <button
                            type="button"
                            disabled={loadingKey === `${item.id}-secondary`}
                            onClick={() => void handleOpen(item, 'secondary')}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1 text-[11px] font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
                          >
                            {loadingKey === `${item.id}-secondary` && (
                              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                            )}
                            <span>{item.secondary.label}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
