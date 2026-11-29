import React from 'react';
import { BookOpen, Calendar, Flame, Globe2, Sparkles } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { CurrentWeeklyParshaInfo } from '../utils/currentParsha';
import { HolidayReadingEntry } from '../utils/holidayReadings';

interface JewishCalendarStripProps {
  currentParsha: CurrentWeeklyParshaInfo;
  activeReadingId: string;
  onJumpToCurrentParsha: () => void;
  onOpenHolidayReading: (entry: HolidayReadingEntry, part?: 'primary' | 'secondary') => void;
  onToggleIsraelSchedule: () => void;
  onOpenHolidaysBrowser: () => void;
}

const LABELS = {
  en: {
    diaspora: 'Diaspora',
    israel: 'Israel',
    thisShabbat: 'This Shabbat',
    nextParsha: 'Next Parsha',
    todayYomTov: "Today's Yom Tov",
    tonightYomTov: 'Starts Tonight',
    upcomingYomTov: 'Upcoming Yom Tov',
    shabbatMaftir: 'Shabbat Maftir',
    allHolidays: 'All Holidays',
    inDays: (d: number) => (d === 1 ? 'tomorrow' : `in ${d}d`),
  },
  he: {
    diaspora: 'חו״ל',
    israel: 'ישראל',
    thisShabbat: 'פרשת השבוע',
    nextParsha: 'הפרשה הבאה',
    todayYomTov: 'קריאת היום',
    tonightYomTov: 'מתחיל הערב',
    upcomingYomTov: 'המועד הקרוב',
    shabbatMaftir: 'מפטיר שבת',
    allHolidays: 'כל המועדים',
    inDays: (d: number) => (d === 1 ? 'מחר' : `בעוד ${d} ימים`),
  },
  es: {
    diaspora: 'Diáspora',
    israel: 'Israel',
    thisShabbat: 'Este Shabat',
    nextParsha: 'Próxima Parashá',
    todayYomTov: 'Yom Tov de Hoy',
    tonightYomTov: 'Empieza Esta Noche',
    upcomingYomTov: 'Próximo Yom Tov',
    shabbatMaftir: 'Maftir de Shabat',
    allHolidays: 'Festividades',
    inDays: (d: number) => (d === 1 ? 'mañana' : `en ${d}d`),
  },
  ru: {
    diaspora: 'Диаспора',
    israel: 'Израиль',
    thisShabbat: 'Этот Шаббат',
    nextParsha: 'След. глава',
    todayYomTov: 'Чтение праздника',
    tonightYomTov: 'Сегодня вечером',
    upcomingYomTov: 'Ближайший праздник',
    shabbatMaftir: 'Мафтир Шаббата',
    allHolidays: 'Все праздники',
    inDays: (d: number) => (d === 1 ? 'завтра' : `через ${d}д`),
  },
  fr: {
    diaspora: 'Diaspora',
    israel: 'Israël',
    thisShabbat: 'Ce Chabbat',
    nextParsha: 'Paracha suivante',
    todayYomTov: 'Yom Tov du jour',
    tonightYomTov: 'Commence ce soir',
    upcomingYomTov: 'Prochain Yom Tov',
    shabbatMaftir: 'Maftir Chabbat',
    allHolidays: 'Toutes les fêtes',
    inDays: (d: number) => (d === 1 ? 'demain' : `dans ${d}j`),
  },
};

export const JewishCalendarStrip: React.FC<JewishCalendarStripProps> = ({
  currentParsha,
  activeReadingId,
  onJumpToCurrentParsha,
  onOpenHolidayReading,
  onToggleIsraelSchedule,
  onOpenHolidaysBrowser,
}) => {
  const { lang } = useI18n();
  const l = LABELS[lang] ?? LABELS.en;

  const isOnCurrentParsha = activeReadingId === currentParsha.readingId;
  const activeHoliday = currentParsha.activeHoliday;
  const upcomingHoliday = currentParsha.upcomingHoliday;
  const shabbatHoliday = currentParsha.thisShabbatHoliday;

  // Avoid duplicating the exact same holiday button twice when activeHoliday === shabbatHoliday
  const showSeparateShabbatMaftir =
    !currentParsha.thisShabbatIsChag &&
    shabbatHoliday &&
    shabbatHoliday.id !== activeHoliday?.id &&
    shabbatHoliday.id !== upcomingHoliday?.id;

  return (
    <section
      aria-label="Current Parsha and Yom Tov readings"
      className="mb-4 rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] px-3.5 py-2.5 shadow-2xs dark:border-[#332E27] dark:bg-[#1E1C19]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: Hebrew Date + Diaspora/Israel schedule toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs text-[#696054] dark:text-[#A69C8E]">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#9A6B26] dark:text-[#E2B365]" aria-hidden="true" />
            <span className="font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              {lang === 'he' ? currentParsha.hebrewDateHe : currentParsha.hebrewDateEn}
            </span>
            {lang !== 'he' && (
              <span
                dir="rtl"
                className="hidden font-hebrew-study-classic text-sm text-[#696054] sm:inline dark:text-[#A69C8E]"
              >
                {currentParsha.hebrewDateHe}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleIsraelSchedule}
            title={
              currentParsha.israelSchedule
                ? 'Using Israel parsha & Yom Tov calendar — click to switch to Diaspora'
                : 'Using Diaspora parsha & Yom Tov calendar — click to switch to Israel'
            }
            className="inline-flex items-center gap-1 rounded-md border border-[#E4DCCB] bg-[#FAF7F0] px-2 py-0.5 text-[11px] font-medium text-[#696054] transition-colors hover:border-[#1E3A8A]/45 hover:text-[#1E3A8A] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E] dark:hover:border-[#60A5FA]/45 dark:hover:text-[#60A5FA]"
          >
            <Globe2 className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{currentParsha.israelSchedule ? l.israel : l.diaspora}</span>
          </button>
        </div>

        {/* Right / Center: This Shabbat's Reading + Active/Upcoming Yom Tov Reading */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Case A: This Shabbat is a Yom Tov / Chol HaMoed Shabbat */}
          {currentParsha.thisShabbatIsChag && shabbatHoliday ? (
            <>
              <button
                type="button"
                onClick={() => onOpenHolidayReading(shabbatHoliday, 'primary')}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  activeReadingId === shabbatHoliday.readingId
                    ? 'border-[#9A6B26] bg-[#9A6B26] text-white dark:border-[#E2B365] dark:bg-[#E2B365] dark:text-[#141311]'
                    : 'border-[#9A6B26]/45 bg-[#9A6B26]/12 text-[#854D0E] hover:bg-[#9A6B26]/20 dark:border-[#E2B365]/45 dark:bg-[#E2B365]/15 dark:text-[#FCD34D]'
                }`}
              >
                <Flame className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {l.thisShabbat}: {shabbatHoliday.shortTitle}
                </span>
                <span className="font-mono-tabular opacity-80">
                  ({currentParsha.thisShabbatDateLabel})
                </span>
              </button>

              <button
                type="button"
                onClick={onJumpToCurrentParsha}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  isOnCurrentParsha
                    ? 'border-[#1E3A8A] bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#60A5FA] dark:bg-[#60A5FA]/15 dark:text-[#60A5FA]'
                    : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#1C1917] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {l.nextParsha}: {currentParsha.displayName.replace(/^Parashat\s+/, '')}
                </span>
                <span className="font-mono-tabular text-[11px] opacity-75">
                  ({currentParsha.shabbatDateLabel})
                </span>
              </button>
            </>
          ) : (
            /* Case B: Regular Weekly Parsha on This Shabbat */
            <button
              type="button"
              onClick={onJumpToCurrentParsha}
              title={`Open ${currentParsha.displayName} (${currentParsha.ref})`}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                isOnCurrentParsha
                  ? 'border-[#1E3A8A]/45 bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#60A5FA]/45 dark:bg-[#60A5FA]/15 dark:text-[#60A5FA]'
                  : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#1C1917] hover:border-[#1E3A8A]/40 hover:text-[#1E3A8A] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:border-[#60A5FA]/40 dark:hover:text-[#60A5FA]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {l.thisShabbat}:{' '}
                {lang === 'he'
                  ? currentParsha.hebrewName
                  : currentParsha.displayName.replace(/^Parashat\s+/, '')}
              </span>
              <span className="font-mono-tabular text-[11px] opacity-75">
                ({currentParsha.shabbatDateLabel})
              </span>
            </button>
          )}

          {/* Special Shabbat Maftir when distinct from today's holiday (e.g. Shabbat Chanukah / Zachor) */}
          {showSeparateShabbatMaftir && shabbatHoliday && (
            <button
              type="button"
              onClick={() => onOpenHolidayReading(shabbatHoliday, 'primary')}
              title={`${shabbatHoliday.title} · ${shabbatHoliday.refs.join('; ')}`}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                activeReadingId === shabbatHoliday.readingId
                  ? 'border-[#9A6B26] bg-[#9A6B26]/15 text-[#854D0E] dark:border-[#E2B365] dark:bg-[#E2B365]/20 dark:text-[#FCD34D]'
                  : 'border-[#9A6B26]/35 bg-[#9A6B26]/8 text-[#854D0E] hover:bg-[#9A6B26]/15 dark:border-[#E2B365]/35 dark:bg-[#E2B365]/10 dark:text-[#FCD34D]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {l.shabbatMaftir}: {shabbatHoliday.shortTitle}
              </span>
            </button>
          )}

          {/* Active Today / Tonight Yom Tov Reading (e.g. Chanukah Days 1-8, Pesach, Purim, Rosh Chodesh) */}
          {activeHoliday && (
            <div className="inline-flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onOpenHolidayReading(activeHoliday, 'primary')}
                title={`${activeHoliday.title} · ${activeHoliday.subtitle}`}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  activeReadingId === activeHoliday.readingId
                    ? 'border-[#9A6B26] bg-[#9A6B26] text-white dark:border-[#E2B365] dark:bg-[#E2B365] dark:text-[#141311]'
                    : 'border-[#9A6B26]/55 bg-[#9A6B26]/12 text-[#854D0E] hover:bg-[#9A6B26]/20 dark:border-[#E2B365]/55 dark:bg-[#E2B365]/18 dark:text-[#FCD34D]'
                }`}
              >
                <Flame className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {activeHoliday.isStartsTonight ? l.tonightYomTov : l.todayYomTov}:{' '}
                  {lang === 'he' ? activeHoliday.hebrewTitle : activeHoliday.shortTitle}
                </span>
                <span className="hidden font-mono-tabular text-[11px] opacity-80 sm:inline">
                  ({activeHoliday.refs[0]})
                </span>
              </button>

              {activeHoliday.secondary && (
                <button
                  type="button"
                  onClick={() => onOpenHolidayReading(activeHoliday, 'secondary')}
                  title={activeHoliday.secondary.label}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors ${
                    activeReadingId === `${activeHoliday.readingId}-secondary`
                      ? 'border-[#9A6B26] bg-[#9A6B26]/18 text-[#854D0E] dark:border-[#E2B365] dark:text-[#FCD34D]'
                      : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                  }`}
                >
                  <span>
                    {lang === 'he'
                      ? activeHoliday.secondary.hebrewLabel
                      : activeHoliday.secondary.label}
                  </span>
                </button>
              )}
            </div>
          )}

          {/* Upcoming Yom Tov when today is a regular day (e.g. Chanukah in 6 days!) */}
          {!activeHoliday && upcomingHoliday && (
            <button
              type="button"
              onClick={() => onOpenHolidayReading(upcomingHoliday, 'primary')}
              title={`${upcomingHoliday.title} · ${upcomingHoliday.subtitle} (${upcomingHoliday.dateLabel})`}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                activeReadingId === upcomingHoliday.readingId
                  ? 'border-[#9A6B26] bg-[#9A6B26]/15 text-[#854D0E] dark:border-[#E2B365] dark:bg-[#E2B365]/20 dark:text-[#FCD34D]'
                  : 'border-[#9A6B26]/40 bg-[#9A6B26]/8 text-[#854D0E] hover:bg-[#9A6B26]/16 dark:border-[#E2B365]/40 dark:bg-[#E2B365]/12 dark:text-[#FCD34D]'
              }`}
            >
              <Flame className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {l.upcomingYomTov}:{' '}
                {lang === 'he' ? upcomingHoliday.hebrewTitle : upcomingHoliday.shortTitle}
              </span>
              {typeof upcomingHoliday.daysUntil === 'number' && upcomingHoliday.daysUntil > 0 && (
                <span className="font-mono-tabular text-[11px] opacity-80">
                  ({l.inDays(upcomingHoliday.daysUntil)})
                </span>
              )}
            </button>
          )}

          {/* Quick link to browse all Yom Tov & Holiday readings (including all 8 days of Chanukah) */}
          <button
            type="button"
            onClick={onOpenHolidaysBrowser}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2 py-1 text-[11px] font-medium text-[#696054] transition-colors hover:border-[#9A6B26]/45 hover:text-[#854D0E] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E] dark:hover:border-[#E2B365]/45 dark:hover:text-[#FCD34D]"
          >
            <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{l.allHolidays}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
