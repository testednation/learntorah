import { flags, HDate, HebrewCalendar, months } from '@hebcal/core';
import { TorahReading } from '../types/torah';
import { loadTorahReadingFromRefs } from './wholeTorah';

export type HolidayCategory =
  | 'chanukah'
  | 'yom-tov'
  | 'chol-hamoed'
  | 'purim'
  | 'rosh-chodesh'
  | 'fast'
  | 'special-shabbat';

export interface HolidaySecondaryReading {
  label: string;
  hebrewLabel: string;
  refs: string[];
}

export interface HolidayReadingEntry {
  id: string;
  readingId: string;
  category: HolidayCategory;
  groupLabel: string;
  title: string;
  shortTitle: string;
  hebrewTitle: string;
  subtitle: string;
  refs: string[];
  secondary?: HolidaySecondaryReading;
  /** Runtime metadata attached when matched against a live date */
  dateLabel?: string;
  hebrewDateLabel?: string;
  daysUntil?: number;
  isStartsTonight?: boolean;
  isShabbatMaftir?: boolean;
}

const CHANUKAH_DAYS: Array<{
  day: number;
  hebrewDay: string;
  nasi: string;
  weekdayRef: string;
  singleDayRef: string;
}> = [
  {
    day: 1,
    hebrewDay: 'יוֹם א׳',
    nasi: 'Nachshon ben Aminadav (Judah)',
    weekdayRef: 'Numbers 7:1-17',
    singleDayRef: 'Numbers 7:1-17',
  },
  {
    day: 2,
    hebrewDay: 'יוֹם ב׳',
    nasi: 'Netanel ben Tzuar (Issachar)',
    weekdayRef: 'Numbers 7:18-29',
    singleDayRef: 'Numbers 7:18-23',
  },
  {
    day: 3,
    hebrewDay: 'יוֹם ג׳',
    nasi: 'Eliav ben Chelon (Zebulun)',
    weekdayRef: 'Numbers 7:24-35',
    singleDayRef: 'Numbers 7:24-29',
  },
  {
    day: 4,
    hebrewDay: 'יוֹם ד׳',
    nasi: 'Elitzur ben Shedeur (Reuben)',
    weekdayRef: 'Numbers 7:30-41',
    singleDayRef: 'Numbers 7:30-35',
  },
  {
    day: 5,
    hebrewDay: 'יוֹם ה׳',
    nasi: 'Shelumiel ben Tzurishaddai (Simeon)',
    weekdayRef: 'Numbers 7:36-47',
    singleDayRef: 'Numbers 7:36-41',
  },
  {
    day: 6,
    hebrewDay: 'יוֹם ו׳',
    nasi: 'Elyasaf ben Deuel (Gad)',
    weekdayRef: 'Numbers 7:42-47',
    singleDayRef: 'Numbers 7:42-47',
  },
  {
    day: 7,
    hebrewDay: 'יוֹם ז׳',
    nasi: 'Elishama ben Amihud (Ephraim)',
    weekdayRef: 'Numbers 7:48-59',
    singleDayRef: 'Numbers 7:48-53',
  },
  {
    day: 8,
    hebrewDay: 'יוֹם ח׳ (זֹאת חֲנוּכָּה)',
    nasi: 'Gamliel ben Pedahzur (Manasseh) & Menorah',
    weekdayRef: 'Numbers 7:54-8:4',
    singleDayRef: 'Numbers 7:54-8:4',
  },
];

function makeEntry(
  data: Omit<HolidayReadingEntry, 'readingId'>
): HolidayReadingEntry {
  return {
    ...data,
    readingId: `torah-holiday-${data.id}`,
  };
}

/**
 * Full offline catalog of Yom Tov, Chanukah (all 8 days), Chol HaMoed,
 * Purim, Rosh Chodesh, Public Fasts, and the Four Special Shabbatot.
 */
export const HOLIDAY_READING_CATALOG: HolidayReadingEntry[] = [
  // Chanukah (Days 1-8)
  ...CHANUKAH_DAYS.map((c) => {
    const isDay6 = c.day === 6;
    const isDay8 = c.day === 8;
    return makeEntry({
      id: `chanukah-day-${c.day}`,
      category: 'chanukah',
      groupLabel: 'Chanukah (Days 1–8)',
      title: isDay8 ? 'Chanukah — Day 8 (Zot Chanukah)' : `Chanukah — Day ${c.day}`,
      shortTitle: isDay8 ? 'Zot Chanukah (Day 8)' : `Chanukah Day ${c.day}`,
      hebrewTitle: `חֲנוּכָּה · ${c.hebrewDay}`,
      subtitle: isDay6
        ? `${c.nasi} · Rosh Chodesh Tevet + ${c.singleDayRef}`
        : `${c.nasi} · ${c.weekdayRef}`,
      refs: [isDay6 ? c.singleDayRef : c.weekdayRef],
      secondary: isDay6
        ? {
            label: '1st Sefer: Rosh Chodesh (Numbers 28:1-15)',
            hebrewLabel: 'רֹאשׁ חוֹדֶשׁ טֵבֵת',
            refs: ['Numbers 28:1-15'],
          }
        : undefined,
    });
  }),

  // High Holidays
  makeEntry({
    id: 'rosh-hashanah-1',
    category: 'yom-tov',
    groupLabel: 'Rosh Hashanah & Yom Kippur',
    title: 'Rosh Hashanah — Day 1',
    shortTitle: 'Rosh Hashanah I',
    hebrewTitle: 'רֹאשׁ הַשָּׁנָה א׳',
    subtitle: 'Birth of Isaac · Genesis 21:1-34',
    refs: ['Genesis 21:1-34'],
    secondary: {
      label: 'Maftir (Numbers 29:1-6)',
      hebrewLabel: 'מַפְטִיר רֹאשׁ הַשָּׁנָה',
      refs: ['Numbers 29:1-6'],
    },
  }),
  makeEntry({
    id: 'rosh-hashanah-2',
    category: 'yom-tov',
    groupLabel: 'Rosh Hashanah & Yom Kippur',
    title: 'Rosh Hashanah — Day 2',
    shortTitle: 'Rosh Hashanah II',
    hebrewTitle: 'רֹאשׁ הַשָּׁנָה ב׳',
    subtitle: 'Akeidat Yitzchak · Genesis 22:1-24',
    refs: ['Genesis 22:1-24'],
    secondary: {
      label: 'Maftir (Numbers 29:1-6)',
      hebrewLabel: 'מַפְטִיר רֹאשׁ הַשָּׁנָה',
      refs: ['Numbers 29:1-6'],
    },
  }),
  makeEntry({
    id: 'yom-kippur',
    category: 'yom-tov',
    groupLabel: 'Rosh Hashanah & Yom Kippur',
    title: 'Yom Kippur — Shacharit',
    shortTitle: 'Yom Kippur',
    hebrewTitle: 'יוֹם כִּפּוּר',
    subtitle: 'Avodat Yom HaKippurim · Leviticus 16:1-34',
    refs: ['Leviticus 16:1-34'],
    secondary: {
      label: 'Mincha (Leviticus 18:1-30)',
      hebrewLabel: 'מִנְחָה יוֹם כִּפּוּר',
      refs: ['Leviticus 18:1-30'],
    },
  }),

  // Sukkot, Shemini Atzeret & Simchat Torah
  makeEntry({
    id: 'sukkot-yom-tov',
    category: 'yom-tov',
    groupLabel: 'Sukkot, Shemini Atzeret & Simchat Torah',
    title: 'Sukkot — Days 1 & 2 (Yom Tov)',
    shortTitle: 'Sukkot Yom Tov',
    hebrewTitle: 'סֻכּוֹת (יוֹם טוֹב)',
    subtitle: 'Shor O Chesev (Moadim) · Leviticus 22:26-23:44',
    refs: ['Leviticus 22:26-23:44'],
    secondary: {
      label: 'Maftir (Numbers 29:12-16)',
      hebrewLabel: 'מַפְטִיר סֻכּוֹת',
      refs: ['Numbers 29:12-16'],
    },
  }),
  makeEntry({
    id: 'sukkot-shabbat-chm',
    category: 'chol-hamoed',
    groupLabel: 'Sukkot, Shemini Atzeret & Simchat Torah',
    title: 'Sukkot — Shabbat Chol HaMoed',
    shortTitle: 'Shabbat Chol HaMoed Sukkot',
    hebrewTitle: 'שַׁבַּת חוֹל הַמּוֹעֵד סֻכּוֹת',
    subtitle: 'Re’eh Atah Omer Elai · Exodus 33:12-34:26',
    refs: ['Exodus 33:12-34:26'],
    secondary: {
      label: 'Maftir (Numbers 29:17-34)',
      hebrewLabel: 'מַפְטִיר חוֹל הַמּוֹעֵד',
      refs: ['Numbers 29:17-34'],
    },
  }),
  makeEntry({
    id: 'sukkot-chm-3',
    category: 'chol-hamoed',
    groupLabel: 'Sukkot, Shemini Atzeret & Simchat Torah',
    title: 'Sukkot — Chol HaMoed (17 Tishrei)',
    shortTitle: 'Chol HaMoed Sukkot',
    hebrewTitle: 'חוֹל הַמּוֹעֵד סֻכּוֹת',
    subtitle: 'Festival Offerings · Numbers 29:17-25',
    refs: ['Numbers 29:17-25'],
  }),
  makeEntry({
    id: 'sukkot-chm-4',
    category: 'chol-hamoed',
    groupLabel: 'Sukkot, Shemini Atzeret & Simchat Torah',
    title: 'Sukkot — Chol HaMoed (18 Tishrei)',
    shortTitle: 'Chol HaMoed Sukkot',
    hebrewTitle: 'חוֹל הַמּוֹעֵד סֻכּוֹת',
    subtitle: 'Festival Offerings · Numbers 29:20-28',
    refs: ['Numbers 29:20-28'],
  }),
  makeEntry({
    id: 'sukkot-chm-5',
    category: 'chol-hamoed',
    groupLabel: 'Sukkot, Shemini Atzeret & Simchat Torah',
    title: 'Sukkot — Chol HaMoed (19 Tishrei)',
    shortTitle: 'Chol HaMoed Sukkot',
    hebrewTitle: 'חוֹל הַמּוֹעֵד סֻכּוֹת',
    subtitle: 'Festival Offerings · Numbers 29:23-31',
    refs: ['Numbers 29:23-31'],
  }),
  makeEntry({
    id: 'sukkot-chm-6',
    category: 'chol-hamoed',
    groupLabel: 'Sukkot, Shemini Atzeret & Simchat Torah',
    title: 'Sukkot — Chol HaMoed / Hoshana Rabbah',
    shortTitle: 'Hoshana Rabbah',
    hebrewTitle: 'הוֹשַׁעְנָא רַבָּה',
    subtitle: 'Festival Offerings · Numbers 29:26-34',
    refs: ['Numbers 29:26-34'],
  }),
  makeEntry({
    id: 'shemini-atzeret',
    category: 'yom-tov',
    groupLabel: 'Sukkot, Shemini Atzeret & Simchat Torah',
    title: 'Shemini Atzeret',
    shortTitle: 'Shemini Atzeret',
    hebrewTitle: 'שְׁמִינִי עֲצֶרֶת',
    subtitle: 'Aser Te’aser / Kol HaBechor · Deuteronomy 14:22-16:17',
    refs: ['Deuteronomy 14:22-16:17'],
    secondary: {
      label: 'Maftir (Numbers 29:35-30:1)',
      hebrewLabel: 'מַפְטִיר שְׁמִינִי עֲצֶרֶת',
      refs: ['Numbers 29:35-30:1'],
    },
  }),
  makeEntry({
    id: 'simchat-torah',
    category: 'yom-tov',
    groupLabel: 'Sukkot, Shemini Atzeret & Simchat Torah',
    title: 'Simchat Torah (Vezot Haberachah + Bereshit)',
    shortTitle: 'Simchat Torah',
    hebrewTitle: 'שִׂמְחַת תּוֹרָה · וְזֹאת הַבְּרָכָה',
    subtitle: 'Deuteronomy 33:1-34:12 & Genesis 1:1-2:3',
    refs: ['Deuteronomy 33:1-34:12', 'Genesis 1:1-2:3'],
    secondary: {
      label: 'Maftir (Numbers 29:35-30:1)',
      hebrewLabel: 'מַפְטִיר שִׂמְחַת תּוֹרָה',
      refs: ['Numbers 29:35-30:1'],
    },
  }),

  // Pesach
  makeEntry({
    id: 'pesach-day-1',
    category: 'yom-tov',
    groupLabel: 'Pesach (Passover)',
    title: 'Pesach — Day 1',
    shortTitle: 'Pesach I',
    hebrewTitle: 'פֶּסַח א׳',
    subtitle: 'Mishchu U’kechu (Exodus from Egypt) · Exodus 12:21-51',
    refs: ['Exodus 12:21-51'],
    secondary: {
      label: 'Maftir (Numbers 28:16-25)',
      hebrewLabel: 'מַפְטִיר פֶּסַח',
      refs: ['Numbers 28:16-25'],
    },
  }),
  makeEntry({
    id: 'pesach-day-2',
    category: 'yom-tov',
    groupLabel: 'Pesach (Passover)',
    title: 'Pesach — Day 2',
    shortTitle: 'Pesach II',
    hebrewTitle: 'פֶּסַח ב׳',
    subtitle: 'Shor O Chesev (Moadim & Omer) · Leviticus 22:26-23:44',
    refs: ['Leviticus 22:26-23:44'],
    secondary: {
      label: 'Maftir (Numbers 28:16-25)',
      hebrewLabel: 'מַפְטִיר פֶּסַח',
      refs: ['Numbers 28:16-25'],
    },
  }),
  makeEntry({
    id: 'pesach-shabbat-chm',
    category: 'chol-hamoed',
    groupLabel: 'Pesach (Passover)',
    title: 'Pesach — Shabbat Chol HaMoed',
    shortTitle: 'Shabbat Chol HaMoed Pesach',
    hebrewTitle: 'שַׁבַּת חוֹל הַמּוֹעֵד פֶּסַח',
    subtitle: 'Re’eh Atah Omer Elai · Exodus 33:12-34:26',
    refs: ['Exodus 33:12-34:26'],
    secondary: {
      label: 'Maftir (Numbers 28:19-25)',
      hebrewLabel: 'מַפְטִיר חוֹל הַמּוֹעֵד',
      refs: ['Numbers 28:19-25'],
    },
  }),
  makeEntry({
    id: 'pesach-chm-kadesh',
    category: 'chol-hamoed',
    groupLabel: 'Pesach (Passover)',
    title: 'Pesach — Chol HaMoed (Kadesh Li)',
    shortTitle: 'Chol HaMoed Pesach',
    hebrewTitle: 'חוֹל הַמּוֹעֵד פֶּסַח (קַדֶּשׁ לִי)',
    subtitle: 'Sanctification of the Firstborn · Exodus 13:1-16',
    refs: ['Exodus 13:1-16'],
    secondary: {
      label: '4th Aliyah / Musaf (Numbers 28:19-25)',
      hebrewLabel: 'מוּסַף פֶּסַח',
      refs: ['Numbers 28:19-25'],
    },
  }),
  makeEntry({
    id: 'pesach-chm-im-kesef',
    category: 'chol-hamoed',
    groupLabel: 'Pesach (Passover)',
    title: 'Pesach — Chol HaMoed (Im Kesef)',
    shortTitle: 'Chol HaMoed Pesach',
    hebrewTitle: 'חוֹל הַמּוֹעֵד פֶּסַח (אִם כֶּסֶף)',
    subtitle: 'Three Pilgrimage Festivals · Exodus 22:24-23:19',
    refs: ['Exodus 22:24-23:19'],
    secondary: {
      label: '4th Aliyah / Musaf (Numbers 28:19-25)',
      hebrewLabel: 'מוּסַף פֶּסַח',
      refs: ['Numbers 28:19-25'],
    },
  }),
  makeEntry({
    id: 'pesach-chm-pesol',
    category: 'chol-hamoed',
    groupLabel: 'Pesach (Passover)',
    title: 'Pesach — Chol HaMoed (Pesol Lecha)',
    shortTitle: 'Chol HaMoed Pesach',
    hebrewTitle: 'חוֹל הַמּוֹעֵד פֶּסַח (פְּסָל־לְךָ)',
    subtitle: 'Second Tablets & Festivals · Exodus 34:1-26',
    refs: ['Exodus 34:1-26'],
    secondary: {
      label: '4th Aliyah / Musaf (Numbers 28:19-25)',
      hebrewLabel: 'מוּסַף פֶּסַח',
      refs: ['Numbers 28:19-25'],
    },
  }),
  makeEntry({
    id: 'pesach-chm-bamidbar',
    category: 'chol-hamoed',
    groupLabel: 'Pesach (Passover)',
    title: 'Pesach — Chol HaMoed (Bamidbar Sinai)',
    shortTitle: 'Chol HaMoed Pesach',
    hebrewTitle: 'חוֹל הַמּוֹעֵד פֶּסַח (בְּמִדְבַּר סִינַי)',
    subtitle: 'Pesach in the Wilderness · Numbers 9:1-14',
    refs: ['Numbers 9:1-14'],
    secondary: {
      label: '4th Aliyah / Musaf (Numbers 28:19-25)',
      hebrewLabel: 'מוּסַף פֶּסַח',
      refs: ['Numbers 28:19-25'],
    },
  }),
  makeEntry({
    id: 'pesach-day-7',
    category: 'yom-tov',
    groupLabel: 'Pesach (Passover)',
    title: 'Pesach — Day 7 (Shirat HaYam)',
    shortTitle: 'Pesach VII',
    hebrewTitle: 'שְׁבִיעִי שֶׁל פֶּסַח',
    subtitle: 'Splitting of the Sea · Exodus 13:17-15:26',
    refs: ['Exodus 13:17-15:26'],
    secondary: {
      label: 'Maftir (Numbers 28:19-25)',
      hebrewLabel: 'מַפְטִיר פֶּסַח',
      refs: ['Numbers 28:19-25'],
    },
  }),
  makeEntry({
    id: 'pesach-day-8',
    category: 'yom-tov',
    groupLabel: 'Pesach (Passover)',
    title: 'Pesach — Day 8 (Acharon shel Pesach)',
    shortTitle: 'Pesach VIII',
    hebrewTitle: 'אַחֲרוֹן שֶׁל פֶּסַח',
    subtitle: 'Kol HaBechor / Aser Te’aser · Deuteronomy 15:19-16:17',
    refs: ['Deuteronomy 15:19-16:17'],
    secondary: {
      label: 'Maftir (Numbers 28:19-25)',
      hebrewLabel: 'מַפְטִיר פֶּסַח',
      refs: ['Numbers 28:19-25'],
    },
  }),

  // Shavuot
  makeEntry({
    id: 'shavuot-day-1',
    category: 'yom-tov',
    groupLabel: 'Shavuot',
    title: 'Shavuot — Day 1 (Matan Torah)',
    shortTitle: 'Shavuot I',
    hebrewTitle: 'שָׁבוּעוֹת א׳',
    subtitle: 'Ten Commandments at Sinai · Exodus 19:1-20:23',
    refs: ['Exodus 19:1-20:23'],
    secondary: {
      label: 'Maftir (Numbers 28:26-31)',
      hebrewLabel: 'מַפְטִיר שָׁבוּעוֹת',
      refs: ['Numbers 28:26-31'],
    },
  }),
  makeEntry({
    id: 'shavuot-day-2',
    category: 'yom-tov',
    groupLabel: 'Shavuot',
    title: 'Shavuot — Day 2',
    shortTitle: 'Shavuot II',
    hebrewTitle: 'שָׁבוּעוֹת ב׳',
    subtitle: 'Kol HaBechor / Three Festivals · Deuteronomy 15:19-16:17',
    refs: ['Deuteronomy 15:19-16:17'],
    secondary: {
      label: 'Maftir (Numbers 28:26-31)',
      hebrewLabel: 'מַפְטִיר שָׁבוּעוֹת',
      refs: ['Numbers 28:26-31'],
    },
  }),

  // Purim, Rosh Chodesh & Fasts
  makeEntry({
    id: 'purim',
    category: 'purim',
    groupLabel: 'Purim, Rosh Chodesh & Fast Days',
    title: 'Purim (Vayavo Amalek)',
    shortTitle: 'Purim',
    hebrewTitle: 'פּוּרִים · וַיָּבֹא עֲמָלֵק',
    subtitle: 'Battle with Amalek · Exodus 17:8-16',
    refs: ['Exodus 17:8-16'],
  }),
  makeEntry({
    id: 'rosh-chodesh',
    category: 'rosh-chodesh',
    groupLabel: 'Purim, Rosh Chodesh & Fast Days',
    title: 'Rosh Chodesh (New Month)',
    shortTitle: 'Rosh Chodesh',
    hebrewTitle: 'רֹאשׁ חוֹדֶשׁ',
    subtitle: 'Daily, Shabbat & Rosh Chodesh Offerings · Numbers 28:1-15',
    refs: ['Numbers 28:1-15'],
  }),
  makeEntry({
    id: 'fast-vayechal',
    category: 'fast',
    groupLabel: 'Purim, Rosh Chodesh & Fast Days',
    title: 'Public Fast Day (Vayechal)',
    shortTitle: 'Fast Day (Vayechal)',
    hebrewTitle: 'תַּעֲנִית צִבּוּר · וַיְחַל',
    subtitle: 'Thirteen Attributes of Mercy · Exodus 32:11-14 & 34:1-10',
    refs: ['Exodus 32:11-14', 'Exodus 34:1-10'],
  }),
  makeEntry({
    id: 'tisha-bav',
    category: 'fast',
    groupLabel: 'Purim, Rosh Chodesh & Fast Days',
    title: "Tisha B'Av — Shacharit",
    shortTitle: "Tisha B'Av",
    hebrewTitle: 'תִּשְׁעָה בְּאָב',
    subtitle: 'Ki Tolid Banim · Deuteronomy 4:25-40',
    refs: ['Deuteronomy 4:25-40'],
    secondary: {
      label: 'Mincha: Vayechal (Exodus 32:11-14; 34:1-10)',
      hebrewLabel: 'מִנְחָה תִּשְׁעָה בְּאָב',
      refs: ['Exodus 32:11-14', 'Exodus 34:1-10'],
    },
  }),

  // Four Special Shabbatot (Arba Parshiyot)
  makeEntry({
    id: 'shabbat-shekalim',
    category: 'special-shabbat',
    groupLabel: 'Four Special Shabbatot (Arba Parshiyot)',
    title: 'Shabbat Shekalim (Maftir)',
    shortTitle: 'Shabbat Shekalim',
    hebrewTitle: 'שַׁבַּת שְׁקָלִים',
    subtitle: 'Half-Shekel Census · Exodus 30:11-16',
    refs: ['Exodus 30:11-16'],
  }),
  makeEntry({
    id: 'shabbat-zachor',
    category: 'special-shabbat',
    groupLabel: 'Four Special Shabbatot (Arba Parshiyot)',
    title: 'Shabbat Zachor (Maftir)',
    shortTitle: 'Shabbat Zachor',
    hebrewTitle: 'שַׁבַּת זָכוֹר',
    subtitle: 'Remember Amalek · Deuteronomy 25:17-19',
    refs: ['Deuteronomy 25:17-19'],
  }),
  makeEntry({
    id: 'shabbat-parah',
    category: 'special-shabbat',
    groupLabel: 'Four Special Shabbatot (Arba Parshiyot)',
    title: 'Shabbat Parah (Maftir)',
    shortTitle: 'Shabbat Parah',
    hebrewTitle: 'שַׁבַּת פָּרָה',
    subtitle: 'Red Heifer · Numbers 19:1-22',
    refs: ['Numbers 19:1-22'],
  }),
  makeEntry({
    id: 'shabbat-hachodesh',
    category: 'special-shabbat',
    groupLabel: 'Four Special Shabbatot (Arba Parshiyot)',
    title: 'Shabbat HaChodesh (Maftir)',
    shortTitle: 'Shabbat HaChodesh',
    hebrewTitle: 'שַׁבַּת הַחֹדֶשׁ',
    subtitle: 'This Month Shall Be for You · Exodus 12:1-20',
    refs: ['Exodus 12:1-20'],
  }),
];

const HOLIDAY_BY_ID = new Map<string, HolidayReadingEntry>(
  HOLIDAY_READING_CATALOG.map((item) => [item.id, item])
);

export function getHolidayCatalogEntryById(id: string): HolidayReadingEntry | null {
  return HOLIDAY_BY_ID.get(id) ?? null;
}

function formatGregDateLabel(hd: HDate): string {
  return hd.greg().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function getChanukahDayNumber(hd: HDate): number | null {
  const m = hd.getMonth();
  if (m !== months.KISLEV && m !== months.TEVET) return null;
  const kislev25 = new HDate(25, months.KISLEV, hd.getFullYear());
  const diff = hd.abs() - kislev25.abs();
  if (diff >= 0 && diff <= 7) {
    return diff + 1; // 1..8
  }
  return null;
}

/**
 * Resolves any Hebrew date to its exact traditional Yom Tov / Holiday / Special Shabbat
 * Torah reading (100% offline via @hebcal/core date math + Ashkenaz/Chabad laining rules).
 */
export function getHolidayReadingForHDate(
  hd: HDate,
  il: boolean = false
): HolidayReadingEntry | null {
  const m = hd.getMonth();
  const d = hd.getDate();
  const dow = hd.getDay(); // 0 = Sun ... 6 = Shabbat
  const isShabbat = dow === 6;
  const dateLabel = formatGregDateLabel(hd);
  const hebrewDateLabel = hd.toString();

  const attachMeta = (
    entry: HolidayReadingEntry,
    overrides?: Partial<HolidayReadingEntry>
  ): HolidayReadingEntry => ({
    ...entry,
    ...overrides,
    dateLabel,
    hebrewDateLabel,
  });

  // 1. Chanukah (25 Kislev through 2/3 Tevet — works for both 29-day and 30-day Kislev!)
  const chanukahDay = getChanukahDayNumber(hd);
  if (chanukahDay !== null) {
    const base = HOLIDAY_BY_ID.get(`chanukah-day-${chanukahDay}`)!;
    const spec = CHANUKAH_DAYS[chanukahDay - 1];
    const isRoshChodeshTevet = (m === months.KISLEV && d === 30) || (m === months.TEVET && d === 1);

    if (isShabbat) {
      return attachMeta(base, {
        title: `Shabbat Chanukah — Day ${chanukahDay} (Maftir)`,
        shortTitle: `Shabbat Chanukah (Day ${chanukahDay})`,
        subtitle: isRoshChodeshTevet
          ? `Rosh Chodesh Tevet + Chanukah Maftir · ${spec.singleDayRef}`
          : `${spec.nasi} · Maftir ${spec.singleDayRef}`,
        refs: [spec.singleDayRef],
        isShabbatMaftir: true,
        secondary: isRoshChodeshTevet
          ? {
              label: '2nd Sefer: Rosh Chodesh (Numbers 28:9-15)',
              hebrewLabel: 'רֹאשׁ חוֹדֶשׁ טֵבֵת',
              refs: ['Numbers 28:9-15'],
            }
          : undefined,
      });
    }

    if (isRoshChodeshTevet) {
      return attachMeta(base, {
        title: `Chanukah Day ${chanukahDay} & Rosh Chodesh Tevet`,
        shortTitle: `Chanukah Day ${chanukahDay} · R"Ch`,
        subtitle: `2nd Sefer: ${spec.nasi} (${spec.singleDayRef}) · 1st Sefer: Rosh Chodesh`,
        refs: [spec.singleDayRef],
        secondary: {
          label: '1st Sefer: Rosh Chodesh Tevet (Numbers 28:1-15)',
          hebrewLabel: 'רֹאשׁ חוֹדֶשׁ טֵבֵת',
          refs: ['Numbers 28:1-15'],
        },
      });
    }

    return attachMeta(base);
  }

  // 2. Rosh Hashanah (1-2 Tishrei)
  if (m === months.TISHREI && d === 1) {
    return attachMeta(HOLIDAY_BY_ID.get('rosh-hashanah-1')!);
  }
  if (m === months.TISHREI && d === 2) {
    return attachMeta(HOLIDAY_BY_ID.get('rosh-hashanah-2')!);
  }

  // 3. Yom Kippur (10 Tishrei)
  if (m === months.TISHREI && d === 10) {
    return attachMeta(HOLIDAY_BY_ID.get('yom-kippur')!);
  }

  // 4. Sukkot (15-21 Tishrei), Shemini Atzeret (22 Tishrei), Simchat Torah (23 Tishrei)
  if (m === months.TISHREI && d === 15) {
    return attachMeta(HOLIDAY_BY_ID.get('sukkot-yom-tov')!, {
      title: 'Sukkot — Day 1',
      shortTitle: 'Sukkot I',
      hebrewTitle: 'סֻכּוֹת א׳',
    });
  }
  if (m === months.TISHREI && d === 16) {
    if (!il) {
      return attachMeta(HOLIDAY_BY_ID.get('sukkot-yom-tov')!, {
        title: 'Sukkot — Day 2',
        shortTitle: 'Sukkot II',
        hebrewTitle: 'סֻכּוֹת ב׳',
      });
    }
    if (isShabbat) {
      return attachMeta(HOLIDAY_BY_ID.get('sukkot-shabbat-chm')!);
    }
    return attachMeta(HOLIDAY_BY_ID.get('sukkot-chm-3')!, {
      title: 'Sukkot — Day 2 (Chol HaMoed)',
      shortTitle: 'Sukkot II (CH"M)',
      hebrewTitle: 'סֻכּוֹת ב׳ (חוה״מ)',
    });
  }
  if (m === months.TISHREI && d >= 17 && d <= 21) {
    if (isShabbat) {
      return attachMeta(HOLIDAY_BY_ID.get('sukkot-shabbat-chm')!);
    }
    if (d === 21) {
      return attachMeta(HOLIDAY_BY_ID.get('sukkot-chm-6')!, {
        title: 'Sukkot — Day 7 (Hoshana Rabbah)',
        shortTitle: 'Hoshana Rabbah',
        hebrewTitle: 'הוֹשַׁעְנָא רַבָּה',
      });
    }
    const chmKey =
      d === 17
        ? 'sukkot-chm-3'
        : d === 18
          ? 'sukkot-chm-4'
          : d === 19
            ? 'sukkot-chm-5'
            : 'sukkot-chm-6';
    const base = HOLIDAY_BY_ID.get(chmKey)!;
    return attachMeta(base, {
      title: `Sukkot — Day ${d - 14} (Chol HaMoed)`,
      shortTitle: `Sukkot Day ${d - 14} (CH"M)`,
    });
  }
  if (m === months.TISHREI && d === 22) {
    if (il) {
      return attachMeta(HOLIDAY_BY_ID.get('simchat-torah')!, {
        title: 'Shemini Atzeret & Simchat Torah',
        shortTitle: 'Simchat Torah',
        hebrewTitle: 'שְׁמִינִי עֲצֶרֶת וְשִׂמְחַת תּוֹרָה',
      });
    }
    return attachMeta(HOLIDAY_BY_ID.get('shemini-atzeret')!, {
      refs: [isShabbat ? 'Deuteronomy 14:22-16:17' : 'Deuteronomy 15:19-16:17'],
    });
  }
  if (m === months.TISHREI && d === 23 && !il) {
    return attachMeta(HOLIDAY_BY_ID.get('simchat-torah')!);
  }

  // 5. Pesach (15-22 Nisan)
  if (m === months.NISAN && d === 15) {
    return attachMeta(HOLIDAY_BY_ID.get('pesach-day-1')!);
  }
  if (m === months.NISAN && d === 16) {
    if (!il) {
      return attachMeta(HOLIDAY_BY_ID.get('pesach-day-2')!);
    }
    if (isShabbat) {
      return attachMeta(HOLIDAY_BY_ID.get('pesach-shabbat-chm')!);
    }
    return attachMeta(HOLIDAY_BY_ID.get('pesach-chm-kadesh')!, {
      title: 'Pesach — Day 2 (Chol HaMoed)',
      shortTitle: 'Pesach II (CH"M)',
    });
  }
  if (m === months.NISAN && d >= 17 && d <= 20) {
    if (isShabbat) {
      return attachMeta(HOLIDAY_BY_ID.get('pesach-shabbat-chm')!);
    }
    // Classic Ashkenaz Chol HaMoed Pesach progression
    const chmKey =
      d === 17
        ? 'pesach-chm-kadesh'
        : d === 18
          ? 'pesach-chm-im-kesef'
          : d === 19
            ? 'pesach-chm-pesol'
            : 'pesach-chm-bamidbar';
    return attachMeta(HOLIDAY_BY_ID.get(chmKey)!, {
      title: `Pesach — Day ${d - 14} (Chol HaMoed)`,
      shortTitle: `Pesach Day ${d - 14} (CH"M)`,
    });
  }
  if (m === months.NISAN && d === 21) {
    return attachMeta(HOLIDAY_BY_ID.get('pesach-day-7')!);
  }
  if (m === months.NISAN && d === 22 && !il) {
    return attachMeta(HOLIDAY_BY_ID.get('pesach-day-8')!, {
      refs: [isShabbat ? 'Deuteronomy 14:22-16:17' : 'Deuteronomy 15:19-16:17'],
    });
  }

  // 6. Shavuot (6-7 Sivan)
  if (m === months.SIVAN && d === 6) {
    return attachMeta(HOLIDAY_BY_ID.get('shavuot-day-1')!);
  }
  if (m === months.SIVAN && d === 7 && !il) {
    return attachMeta(HOLIDAY_BY_ID.get('shavuot-day-2')!, {
      refs: [isShabbat ? 'Deuteronomy 14:22-16:17' : 'Deuteronomy 15:19-16:17'],
    });
  }

  // 7. Events directly from @hebcal/core (Purim, Fast days, Tisha B'Av, Arba Parshiyot, Rosh Chodesh)
  const dayEvents = HebrewCalendar.getHolidaysOnDate(hd, il) ?? [];

  for (const ev of dayEvents) {
    const desc = ev.getDesc();
    if (desc === 'Purim') {
      return attachMeta(HOLIDAY_BY_ID.get('purim')!);
    }
    if (desc === "Tish'a B'Av" || desc === "Tish'a B'Av (observed)") {
      return attachMeta(HOLIDAY_BY_ID.get('tisha-bav')!);
    }
    if (desc === 'Shabbat Shekalim') {
      return attachMeta(HOLIDAY_BY_ID.get('shabbat-shekalim')!, { isShabbatMaftir: true });
    }
    if (desc === 'Shabbat Zachor') {
      return attachMeta(HOLIDAY_BY_ID.get('shabbat-zachor')!, { isShabbatMaftir: true });
    }
    if (desc === 'Shabbat Parah') {
      return attachMeta(HOLIDAY_BY_ID.get('shabbat-parah')!, { isShabbatMaftir: true });
    }
    if (desc === 'Shabbat HaChodesh') {
      return attachMeta(HOLIDAY_BY_ID.get('shabbat-hachodesh')!, { isShabbatMaftir: true });
    }
  }

  // Public minor fast days with Vayechal reading (Tzom Gedaliah, Asara B'Tevet, Ta'anit Esther, 17 Tammuz)
  for (const ev of dayEvents) {
    const desc = ev.getDesc();
    if (
      (ev.getFlags() & flags.MINOR_FAST) !== 0 &&
      desc !== "Ta'anit Bechorot" &&
      !desc.startsWith('Yom Kippur Katan')
    ) {
      const base = HOLIDAY_BY_ID.get('fast-vayechal')!;
      return attachMeta(base, {
        title: `${desc} (Vayechal)`,
        shortTitle: desc,
        hebrewTitle: `${ev.render('he')} · וַיְחַל`,
      });
    }
  }

  // Rosh Chodesh (excluding Rosh Hashanah which was already handled above)
  for (const ev of dayEvents) {
    if ((ev.getFlags() & flags.ROSH_CHODESH) !== 0) {
      const base = HOLIDAY_BY_ID.get('rosh-chodesh')!;
      const desc = ev.getDesc();
      if (isShabbat) {
        return attachMeta(base, {
          title: `Shabbat ${desc} (Maftir)`,
          shortTitle: `Shabbat ${desc}`,
          hebrewTitle: `שַׁבַּת ${ev.render('he')}`,
          subtitle: 'Shabbat Rosh Chodesh Maftir · Numbers 28:9-15',
          refs: ['Numbers 28:9-15'],
          isShabbatMaftir: true,
        });
      }
      return attachMeta(base, {
        title: desc,
        shortTitle: desc,
        hebrewTitle: ev.render('he'),
      });
    }
  }

  return null;
}

export interface HolidayDetectionResult {
  /** Active Yom Tov / holiday reading for today (or starting tonight after sunset) */
  activeHoliday: HolidayReadingEntry | null;
  /** Next upcoming Yom Tov / holiday reading (within 60 days) when today has none */
  upcomingHoliday: HolidayReadingEntry | null;
}

/**
 * Detects whether today (or tonight after sunset) is a Yom Tov / Chanukah / holiday
 * with a special Torah reading, and if not, finds the next upcoming Yom Tov reading.
 */
export function getCurrentAndUpcomingHoliday(
  now: Date = new Date(),
  il: boolean = false
): HolidayDetectionResult {
  const civilDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayHd = new HDate(civilDate);
  const isEvening = now.getHours() >= 18;

  // Check today's daytime holiday reading first
  const todayHoliday = getHolidayReadingForHDate(todayHd, il);
  if (todayHoliday) {
    return {
      activeHoliday: { ...todayHoliday, daysUntil: 0, isStartsTonight: false },
      upcomingHoliday: null,
    };
  }

  // If it's after sunset/nightfall (18:00+), check if tomorrow's Jewish day is a Yom Tov / Chanukah!
  if (isEvening) {
    const tonightHd = todayHd.add(1, 'days');
    const tonightHoliday = getHolidayReadingForHDate(tonightHd, il);
    if (tonightHoliday) {
      return {
        activeHoliday: { ...tonightHoliday, daysUntil: 0, isStartsTonight: true },
        upcomingHoliday: null,
      };
    }
  }

  // Otherwise scan ahead up to 60 days for the next holiday with a Torah reading.
  // Prioritize major Yom Tov / Chanukah / Purim if one is within 21 days over routine Rosh Chodesh,
  // unless Rosh Chodesh is tomorrow or within 3 days.
  let firstUpcoming: HolidayReadingEntry | null = null;
  let majorUpcoming: HolidayReadingEntry | null = null;

  for (let offset = 1; offset <= 60; offset++) {
    const probe = todayHd.add(offset, 'days');
    const found = getHolidayReadingForHDate(probe, il);
    if (!found) continue;

    const withDays: HolidayReadingEntry = { ...found, daysUntil: offset, isStartsTonight: false };
    if (!firstUpcoming) {
      firstUpcoming = withDays;
    }
    if (
      !majorUpcoming &&
      (found.category === 'chanukah' ||
        found.category === 'yom-tov' ||
        found.category === 'purim' ||
        found.category === 'special-shabbat')
    ) {
      majorUpcoming = withDays;
    }

    if (firstUpcoming && majorUpcoming) break;
  }

  // If a major holiday/Chanukah is within 21 days and the only earlier item is a Rosh Chodesh > 3 days away,
  // spotlight the major Yom Tov (e.g., Chanukah in 6 days!).
  const chosenUpcoming =
    firstUpcoming &&
    firstUpcoming.category === 'rosh-chodesh' &&
    (firstUpcoming.daysUntil ?? 99) > 3 &&
    majorUpcoming &&
    (majorUpcoming.daysUntil ?? 99) <= 21
      ? majorUpcoming
      : firstUpcoming ?? majorUpcoming;

  return {
    activeHoliday: null,
    upcomingHoliday: chosenUpcoming,
  };
}

/**
 * Loads a holiday Torah reading (either primary or secondary/Maftir/Mincha) 100% offline.
 */
export async function loadHolidayTorahReading(
  entry: HolidayReadingEntry,
  part: 'primary' | 'secondary' = 'primary'
): Promise<TorahReading> {
  if (part === 'secondary' && entry.secondary) {
    return loadTorahReadingFromRefs(entry.secondary.refs, {
      id: `${entry.readingId}-secondary`,
      title: `${entry.shortTitle} — ${entry.secondary.label}`,
      hebrewTitle: entry.secondary.hebrewLabel,
      subtitle: `${entry.secondary.refs.join(' · ')} · Yom Tov / Holiday Reading (Offline)`,
    });
  }

  return loadTorahReadingFromRefs(entry.refs, {
    id: entry.readingId,
    title: entry.title,
    hebrewTitle: entry.hebrewTitle,
    subtitle: `${entry.subtitle} · Built-in Offline`,
  });
}
