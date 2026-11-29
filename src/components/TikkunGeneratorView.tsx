import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  CheckCircle2,
  CloudDownload,
  Loader2,
  Printer,
  RotateCcw,
  WifiOff,
} from 'lucide-react';
import { PARSHA_CATALOG } from '../data/parshaCatalog';
import { AppSettings, TorahReading } from '../types/torah';
import { getCurrentWeeklyParshaInfo } from '../utils/currentParsha';
import {
  getHebrewFontClass,
  SCROLL_FONT_OPTIONS,
  stripToScroll,
  stripToTropeOnly,
  stripToVowelsOnly,
  toHebrewNumeral,
} from '../utils/hebrewParser';
import { fetchReadingFromSefaria } from '../utils/sefaria';
import { DEFAULT_SETTINGS } from '../utils/storage';
import {
  CHUMASH_BOOKS,
  ChumashBookKey,
  getAliyahStartingAt,
  getBookMetaByName,
  isTorahBook,
  loadParshaReading,
  loadTorahChapter,
  loadTorahReadingFromRef,
  parseTorahRef,
} from '../utils/wholeTorah';
import { HebrewRichWord } from './HebrewRichWord';

interface TikkunGeneratorViewProps {
  readings: TorahReading[];
  activeReadingId: string;
  settings: AppSettings;
  isOnline: boolean;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onSaveAndPractice: (reading: TorahReading, startIdx: number, endIdx: number) => Promise<void>;
  onPrintGenerated: (
    reading: TorahReading,
    options: {
      startIndex: number;
      endIndex: number;
      includeNikud: boolean;
      includeTropes: boolean;
      includeVerseNumbers: boolean;
      includeIshMatzliach: boolean;
      highlightBegedkefet: boolean;
      includeAliyot: boolean;
      justifyTikkun: boolean;
      swapColumns: boolean;
      hideBoxes: boolean;
    }
  ) => void;
}

type SourceTab = 'torah' | 'library' | 'sefaria' | 'custom';

export const TikkunGeneratorView: React.FC<TikkunGeneratorViewProps> = ({
  readings,
  activeReadingId,
  settings,
  isOnline,
  onUpdateSettings,
  onSaveAndPractice,
  onPrintGenerated,
}) => {
  const currentParsha = useMemo(() => getCurrentWeeklyParshaInfo(), []);
  const currentBookKey = useMemo(
    () => getBookMetaByName(currentParsha.primary.book).key,
    [currentParsha]
  );

  const [sourceTab, setSourceTab] = useState<SourceTab>('torah');

  // Whole Torah built-in selector state — defaults to this week's current Parsha
  const [torahMode, setTorahMode] = useState<'parsha' | 'chapter'>('parsha');
  const [torahBookKey, setTorahBookKey] = useState<ChumashBookKey>(currentBookKey);
  const [torahParshaId, setTorahParshaId] = useState<string>(currentParsha.primary.id);
  const [torahAliyahIdx, setTorahAliyahIdx] = useState<number>(0); // -1 = full parsha, 0..6 = aliyah
  const [torahChapter, setTorahChapter] = useState<number>(1);
  const [torahLoadedReading, setTorahLoadedReading] = useState<TorahReading | null>(null);
  const [torahLoading, setTorahLoading] = useState<boolean>(false);

  const [selectedReadingId, setSelectedReadingId] = useState<string>(activeReadingId);
  const [startIndex, setStartIndex] = useState<number>(0);
  const [endIndex, setEndIndex] = useState<number>(
    Math.max(0, (readings.find((r) => r.id === activeReadingId)?.verses.length ?? 1) - 1)
  );

  // Sefaria live generator state
  const [sefariaRef, setSefariaRef] = useState('Genesis 22:1-19');
  const [sefariaReading, setSefariaReading] = useState<TorahReading | null>(null);
  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Custom paste generator state
  const [customTitle, setCustomTitle] = useState('Custom Tikkun Sheet');
  const [customHebrewTitle, setCustomHebrewTitle] = useState('תִּקּוּן קוֹרְאִים');
  const [customText, setCustomText] = useState(
    'שְׁמַ֖ע יִשְׂרָאֵ֑ל יְהוָ֥ה אֱלֹהֵ֖ינוּ יְהוָ֥ה ׀ אֶחָֽד׃\nוְאָ֣הַבְתָּ֔ אֵ֖ת יְהוָ֣ה אֱלֹהֶ֑יךָ בְּכָל־לְבָבְךָ֥ וּבְכָל־נַפְשְׁךָ֖ וּבְכָל־מְאֹדֶֽךָ׃'
  );

  // Local generator visibility flags
  const [includeNikud, setIncludeNikud] = useState(true);
  const [includeTropes, setIncludeTropes] = useState(true);
  const [includeVerseNumbers, setIncludeVerseNumbers] = useState(true);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const networkBlocked = !isOnline || settings.synagogueOfflineMode;

  const libraryReading = useMemo(
    () => readings.find((r) => r.id === selectedReadingId) ?? readings[0],
    [readings, selectedReadingId]
  );

  const selectedBookMeta = useMemo(
    () => CHUMASH_BOOKS.find((b) => b.key === torahBookKey) ?? CHUMASH_BOOKS[0],
    [torahBookKey]
  );

  const parshiyotInBook = useMemo(
    () => PARSHA_CATALOG.filter((p) => p.book === selectedBookMeta.book),
    [selectedBookMeta.book]
  );

  const selectedParsha = useMemo(
    () => parshiyotInBook.find((p) => p.id === torahParshaId) ?? parshiyotInBook[0],
    [parshiyotInBook, torahParshaId]
  );

  // Load selected Whole Torah parsha / aliyah / chapter offline automatically
  useEffect(() => {
    if (sourceTab !== 'torah') return;
    let cancelled = false;
    setTorahLoading(true);
    const loadPromise =
      torahMode === 'parsha' && selectedParsha
        ? loadParshaReading(selectedParsha, torahAliyahIdx >= 0 ? torahAliyahIdx : undefined)
        : loadTorahChapter(torahBookKey, torahChapter);

    loadPromise
      .then((loaded) => {
        if (cancelled) return;
        setTorahLoadedReading(loaded);
        setStartIndex(0);
        setEndIndex(Math.max(0, loaded.verses.length - 1));
      })
      .catch(() => {
        // fallback handled by libraryReading
      })
      .finally(() => {
        if (!cancelled) setTorahLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [sourceTab, torahMode, torahBookKey, selectedParsha, torahAliyahIdx, torahChapter]);

  const customReading = useMemo<TorahReading>(() => {
    const lines = customText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    return {
      id: `custom-gen-${Date.now()}`,
      title: customTitle.trim() || 'Custom Tikkun Sheet',
      hebrewTitle: customHebrewTitle.trim() || 'תִּקּוּן קוֹרְאִים',
      book: 'Custom',
      subtitle: `Generated Tikkun · ${lines.length} verses`,
      source: 'custom',
      cachedAt: new Date().toISOString(),
      verses: lines.map((line, i) => ({
        chapter: 1,
        verse: i + 1,
        hebrew: line,
      })),
    };
  }, [customText, customTitle, customHebrewTitle]);

  const activeGeneratedReading = useMemo(() => {
    if (sourceTab === 'torah' && torahLoadedReading) return torahLoadedReading;
    if (sourceTab === 'sefaria' && sefariaReading) return sefariaReading;
    if (sourceTab === 'custom') return customReading;
    return libraryReading;
  }, [sourceTab, torahLoadedReading, sefariaReading, customReading, libraryReading]);

  const supportsRange = sourceTab === 'torah' || sourceTab === 'library';
  const safeStart = supportsRange
    ? Math.max(0, Math.min(startIndex, activeGeneratedReading.verses.length - 1))
    : 0;
  const safeEnd = supportsRange
    ? Math.max(safeStart, Math.min(endIndex, activeGeneratedReading.verses.length - 1))
    : Math.max(0, activeGeneratedReading.verses.length - 1);

  const previewVerses = useMemo(
    () => activeGeneratedReading.verses.slice(safeStart, safeEnd + 1),
    [activeGeneratedReading, safeStart, safeEnd]
  );

  const handleLibraryChange = (id: string) => {
    setSelectedReadingId(id);
    const next = readings.find((r) => r.id === id);
    setStartIndex(0);
    setEndIndex(Math.max(0, (next?.verses.length ?? 1) - 1));
  };

  const handleFetchSefaria = async (e: React.FormEvent) => {
    e.preventDefault();
    const ref = sefariaRef.trim();
    if (!ref) return;
    setFetchError(null);
    setIsFetching(true);
    try {
      // Any Torah reference resolves instantaneously offline from built-in Whole Torah!
      if (parseTorahRef(ref)) {
        const loaded = await loadTorahReadingFromRef(ref);
        setSefariaReading(loaded);
      } else {
        if (networkBlocked) {
          throw new Error('Offline mode active—Torah references work offline; reconnect to fetch Haftarot/Megillot.');
        }
        const fetched = await fetchReadingFromSefaria(ref);
        setSefariaReading(fetched);
      }
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : 'Failed to load passage.');
    } finally {
      setIsFetching(false);
    }
  };

  const handleResetTypography = () => {
    onUpdateSettings({
      hebrewFontScale: DEFAULT_SETTINGS.hebrewFontScale,
      hebrewTracking: DEFAULT_SETTINGS.hebrewTracking,
      hebrewLeading: DEFAULT_SETTINGS.hebrewLeading,
      verseSpacing: DEFAULT_SETTINGS.verseSpacing,
      hebrewWordSpacing: DEFAULT_SETTINGS.hebrewWordSpacing,
      columnGap: DEFAULT_SETTINGS.columnGap,
      justifyTikkun: DEFAULT_SETTINGS.justifyTikkun,
      hideVerseBoxes: DEFAULT_SETTINGS.hideVerseBoxes,
      ishMatzliachMarks: DEFAULT_SETTINGS.ishMatzliachMarks,
      useStamFont: true,
      scrollFont: 'stam',
    });
  };

  const handleSaveAndOpen = async () => {
    if (activeGeneratedReading.verses.length === 0) return;
    await onSaveAndPractice(activeGeneratedReading, safeStart, safeEnd);
    setSavedNotice('Saved generated Tikkun offline and opened in Practice Studio.');
  };

  const handlePrint = () => {
    if (activeGeneratedReading.verses.length === 0) return;
    onPrintGenerated(activeGeneratedReading, {
      startIndex: safeStart,
      endIndex: safeEnd,
      includeNikud,
      includeTropes,
      includeVerseNumbers,
      includeIshMatzliach: settings.ishMatzliachMarks,
      highlightBegedkefet: settings.highlightBegedkefet,
      includeAliyot: settings.showAliyot,
      justifyTikkun: settings.justifyTikkun,
      swapColumns: settings.swapTikkunColumns,
      hideBoxes: settings.hideVerseBoxes,
    });
  };

  const formatStudyText = (raw: string) => {
    if (includeNikud && includeTropes) return raw;
    if (includeNikud && !includeTropes) return stripToVowelsOnly(raw);
    if (!includeNikud && includeTropes) return stripToTropeOnly(raw);
    return stripToScroll(raw);
  };

  const fontSizePx = Math.round(24 * settings.hebrewFontScale);
  const clarityClass = settings.clearNikud
    ? `nikud-clarity nikud-style-${settings.nikudContrastStyle}`
    : '';
  const hebrewFontClass = `${getHebrewFontClass(settings.scrollFont, 'study')} ${clarityClass}`.trim();
  const scrollFontClass = `${getHebrewFontClass(settings.scrollFont, 'scroll')} ${
    settings.clearNikud ? 'nikud-clarity' : ''
  }`.trim();

  const typoStyle: React.CSSProperties = {
    fontSize: `${fontSizePx}px`,
    letterSpacing: `${settings.hebrewTracking}em`,
    lineHeight: settings.hebrewLeading,
    wordSpacing: `${settings.hebrewWordSpacing}em`,
    textAlign: settings.justifyTikkun ? 'justify' : 'right',
    textAlignLast: 'right',
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#E4DCCB] pb-5 lg:flex-row lg:items-end dark:border-[#332E27]">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
            Tikkun Generator (Ish Matzliach Style)
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#696054] dark:text-[#A69C8E]">
            Generate custom side-by-side Tikkun Korim spreads with Sefer Torah Stam script, inline Shva Na / Kamatz Katan / Dagesh Chazak marks, and fine-grained tracking, leading, and spacing controls ready for practice or PDF printing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={previewVerses.length === 0}
            onClick={() => void handleSaveAndOpen()}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] disabled:opacity-45 whitespace-nowrap dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Save &amp; Practice</span>
          </button>

          <button
            type="button"
            disabled={previewVerses.length === 0}
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A8A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#172E6E] disabled:opacity-45 whitespace-nowrap dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="mb-5 flex items-center gap-2 rounded-lg border border-[#166534]/30 bg-[#166534]/8 px-4 py-2.5 text-xs text-[#166534] dark:border-[#4ADE80]/30 dark:bg-[#166534]/20 dark:text-[#86EFAC]">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Two-Zone Typesetter Layout */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Controls Panel (4 cols) */}
        <aside className="space-y-5 lg:sticky lg:top-20 lg:col-span-4">
          {/* Source Selector Card */}
          <section className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-5 dark:border-[#332E27] dark:bg-[#1E1C19]">
            <h2 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              1. Passage Source
            </h2>

            <div className="mt-3 grid grid-cols-4 gap-1 rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#141311]">
              {(
                [
                  { id: 'torah' as SourceTab, label: 'Torah' },
                  { id: 'library' as SourceTab, label: 'Saved' },
                  { id: 'sefaria' as SourceTab, label: 'Ref' },
                  { id: 'custom' as SourceTab, label: 'Paste' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSourceTab(tab.id)}
                  className={`rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    sourceTab === tab.id
                      ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                      : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {sourceTab === 'torah' && (
              <div className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label
                      htmlFor="gen-torah-book"
                      className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                    >
                      Book (Chumash)
                    </label>
                    <select
                      id="gen-torah-book"
                      value={torahBookKey}
                      onChange={(e) => {
                        const nextKey = e.target.value as ChumashBookKey;
                        setTorahBookKey(nextKey);
                        const nextBook = CHUMASH_BOOKS.find((b) => b.key === nextKey);
                        const firstParsha = PARSHA_CATALOG.find((p) => p.book === nextBook?.book);
                        if (firstParsha) setTorahParshaId(firstParsha.id);
                        setTorahChapter(1);
                      }}
                      className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-2 text-xs font-medium text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                    >
                      {CHUMASH_BOOKS.map((b) => (
                        <option key={b.key} value={b.key}>
                          {b.book} ({b.englishName})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="gen-torah-mode"
                      className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                    >
                      Browse By
                    </label>
                    <select
                      id="gen-torah-mode"
                      value={torahMode}
                      onChange={(e) => setTorahMode(e.target.value as 'parsha' | 'chapter')}
                      className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-2 text-xs font-medium text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                    >
                      <option value="parsha">Parsha &amp; Aliyah</option>
                      <option value="chapter">Chapter (1–{selectedBookMeta.chapters})</option>
                    </select>
                  </div>
                </div>

                {torahMode === 'parsha' ? (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label
                        htmlFor="gen-torah-parsha"
                        className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                      >
                        Weekly Parsha
                      </label>
                      <select
                        id="gen-torah-parsha"
                        value={selectedParsha?.id ?? ''}
                        onChange={(e) => setTorahParshaId(e.target.value)}
                        className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-2 text-xs font-medium text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                      >
                        {parshiyotInBook.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.hebrewName})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="gen-torah-aliyah"
                        className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                      >
                        Aliyah
                      </label>
                      <select
                        id="gen-torah-aliyah"
                        value={torahAliyahIdx}
                        onChange={(e) => setTorahAliyahIdx(Number(e.target.value))}
                        className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-2 text-xs font-medium text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                      >
                        <option value={-1}>Full Parsha</option>
                        {selectedParsha?.aliyot?.map((a, idx) => (
                          <option key={a.ref} value={idx}>
                            {a.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="gen-torah-chapter"
                      className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                    >
                      Chapter
                    </label>
                    <select
                      id="gen-torah-chapter"
                      value={torahChapter}
                      onChange={(e) => setTorahChapter(Number(e.target.value))}
                      className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-2 font-mono-tabular text-xs text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                    >
                      {Array.from({ length: selectedBookMeta.chapters }, (_, i) => i + 1).map((ch) => (
                        <option key={ch} value={ch}>
                          {selectedBookMeta.book} Chapter {ch}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {torahLoading ? (
                  <div className="flex items-center gap-2 py-2 text-xs text-[#696054] dark:text-[#A69C8E]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>Loading offline Torah passage...</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="gen-torah-start"
                        className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                      >
                        From Verse
                      </label>
                      <select
                        id="gen-torah-start"
                        value={safeStart}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          setStartIndex(v);
                          setEndIndex((prev) => Math.max(v, prev));
                        }}
                        className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1.5 font-mono-tabular text-xs text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                      >
                        {activeGeneratedReading.verses.map((v, i) => (
                          <option key={`${v.chapter}:${v.verse}`} value={i}>
                            {v.chapter}:{v.verse}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="gen-torah-end"
                        className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                      >
                        To Verse
                      </label>
                      <select
                        id="gen-torah-end"
                        value={safeEnd}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          setEndIndex(v);
                          setStartIndex((prev) => Math.min(prev, v));
                        }}
                        className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1.5 font-mono-tabular text-xs text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                      >
                        {activeGeneratedReading.verses.map((v, i) => (
                          <option key={`${v.chapter}:${v.verse}`} value={i}>
                            {v.chapter}:{v.verse}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>
            )}

            {sourceTab === 'library' && (
              <div className="mt-4 space-y-3">
                <div>
                  <label
                    htmlFor="gen-library-select"
                    className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                  >
                    Cached Reading
                  </label>
                  <select
                    id="gen-library-select"
                    value={selectedReadingId}
                    onChange={(e) => handleLibraryChange(e.target.value)}
                    className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2 text-xs font-medium text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                  >
                    {readings.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="gen-start-verse"
                      className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                    >
                      From Verse
                    </label>
                    <select
                      id="gen-start-verse"
                      value={safeStart}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        setStartIndex(v);
                        setEndIndex((prev) => Math.max(v, prev));
                      }}
                      className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1.5 font-mono-tabular text-xs text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                    >
                      {libraryReading.verses.map((v, i) => (
                        <option key={`${v.chapter}:${v.verse}`} value={i}>
                          {v.chapter}:{v.verse}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="gen-end-verse"
                      className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                    >
                      To Verse
                    </label>
                    <select
                      id="gen-end-verse"
                      value={safeEnd}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        setEndIndex(v);
                        setStartIndex((prev) => Math.min(prev, v));
                      }}
                      className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1.5 font-mono-tabular text-xs text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                    >
                      {libraryReading.verses.map((v, i) => (
                        <option key={`${v.chapter}:${v.verse}`} value={i}>
                          {v.chapter}:{v.verse}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {sourceTab === 'sefaria' && (
              <form onSubmit={(e) => void handleFetchSefaria(e)} className="mt-4 space-y-3">
                <div>
                  <label
                    htmlFor="gen-sefaria-ref"
                    className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                  >
                    Torah Reference (Offline) or Haftarah (Sefaria)
                  </label>
                  <input
                    id="gen-sefaria-ref"
                    type="text"
                    value={sefariaRef}
                    onChange={(e) => setSefariaRef(e.target.value)}
                    placeholder="e.g., Genesis 22:1-19 or Esther 1:1-10"
                    className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2 text-xs text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                  />
                </div>
                {networkBlocked && !parseTorahRef(sefariaRef) ? (
                  <p className="flex items-center gap-1.5 text-xs text-[#854D0E] dark:text-[#FCD34D]">
                    <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Offline mode active—Torah references load offline; reconnect for Haftarot/Megillot.</span>
                  </p>
                ) : (
                  <button
                    type="submit"
                    disabled={isFetching || !sefariaRef.trim()}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#172E6E] disabled:opacity-45 dark:bg-[#60A5FA] dark:text-[#141311]"
                  >
                    {isFetching ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : parseTorahRef(sefariaRef) ? (
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <CloudDownload className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {parseTorahRef(sefariaRef)
                        ? 'Generate from Built-in Torah'
                        : 'Fetch & Generate from Sefaria'}
                    </span>
                  </button>
                )}
                {fetchError && (
                  <p className="text-xs text-[#991B1B] dark:text-[#FCA5A5]">{fetchError}</p>
                )}
              </form>
            )}

            {sourceTab === 'custom' && (
              <div className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="Sheet Title"
                    aria-label="Sheet Title"
                    className="rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1.5 text-xs text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                  />
                  <input
                    type="text"
                    dir="rtl"
                    value={customHebrewTitle}
                    onChange={(e) => setCustomHebrewTitle(e.target.value)}
                    placeholder="כותרת בעברית"
                    aria-label="Hebrew Title"
                    className="rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1.5 font-hebrew-study text-sm text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                  />
                </div>
                <textarea
                  rows={4}
                  dir="rtl"
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  aria-label="Custom Hebrew verses"
                  placeholder="Paste vocalized Hebrew verses (one per line)..."
                  className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2 font-hebrew-study text-base text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                />
              </div>
            )}
          </section>

          {/* Typography Sliders Card (Tracking, Leading, Word Spacing, Font Size, Column Gap) */}
          <section className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-5 dark:border-[#332E27] dark:bg-[#1E1C19]">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                2. Typography &amp; Spacing
              </h2>
              <button
                type="button"
                onClick={handleResetTypography}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A] hover:underline dark:text-[#60A5FA]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-4">
              {/* Font Size */}
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <label htmlFor="gen-font-size" className="font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                    Font Size
                  </label>
                  <span className="font-mono-tabular text-[#696054] dark:text-[#A69C8E]">
                    {fontSizePx}px ({Math.round(settings.hebrewFontScale * 100)}%)
                  </span>
                </div>
                <input
                  id="gen-font-size"
                  type="range"
                  min="0.85"
                  max="1.45"
                  step="0.05"
                  value={settings.hebrewFontScale}
                  onChange={(e) => onUpdateSettings({ hebrewFontScale: Number(e.target.value) })}
                  className="w-full cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
                />
              </div>

              {/* Tracking (Letter Spacing) */}
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <label htmlFor="gen-tracking" className="font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                    Tracking (Letter Spacing)
                  </label>
                  <span className="font-mono-tabular text-[#696054] dark:text-[#A69C8E]">
                    {settings.hebrewTracking >= 0 ? '+' : ''}
                    {settings.hebrewTracking.toFixed(2)}em
                  </span>
                </div>
                <input
                  id="gen-tracking"
                  type="range"
                  min="-0.02"
                  max="0.16"
                  step="0.01"
                  value={settings.hebrewTracking}
                  onChange={(e) => onUpdateSettings({ hebrewTracking: Number(e.target.value) })}
                  className="w-full cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
                />
              </div>

              {/* Leading (Line Height) */}
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <label htmlFor="gen-leading" className="font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                    Leading (Line Height)
                  </label>
                  <span className="font-mono-tabular text-[#696054] dark:text-[#A69C8E]">
                    {settings.hebrewLeading.toFixed(2)}×
                  </span>
                </div>
                <input
                  id="gen-leading"
                  type="range"
                  min="1.5"
                  max="2.8"
                  step="0.05"
                  value={settings.hebrewLeading}
                  onChange={(e) => onUpdateSettings({ hebrewLeading: Number(e.target.value) })}
                  className="w-full cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
                />
              </div>

              {/* Leading Between Verses */}
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <label htmlFor="gen-verse-spacing" className="font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                    Leading Between Verses
                  </label>
                  <span className="font-mono-tabular text-[#696054] dark:text-[#A69C8E]">
                    {settings.verseSpacing}px
                  </span>
                </div>
                <input
                  id="gen-verse-spacing"
                  type="range"
                  min="0"
                  max="56"
                  step="2"
                  value={settings.verseSpacing}
                  onChange={(e) => onUpdateSettings({ verseSpacing: Number(e.target.value) })}
                  className="w-full cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
                />
              </div>

              {/* Word Spacing */}
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <label htmlFor="gen-word-spacing" className="font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                    Word Spacing
                  </label>
                  <span className="font-mono-tabular text-[#696054] dark:text-[#A69C8E]">
                    {settings.hebrewWordSpacing >= 0 ? '+' : ''}
                    {settings.hebrewWordSpacing.toFixed(2)}em
                  </span>
                </div>
                <input
                  id="gen-word-spacing"
                  type="range"
                  min="-0.05"
                  max="0.5"
                  step="0.05"
                  value={settings.hebrewWordSpacing}
                  onChange={(e) => onUpdateSettings({ hebrewWordSpacing: Number(e.target.value) })}
                  className="w-full cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
                />
              </div>

              {/* Column Gap */}
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <label htmlFor="gen-column-gap" className="font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                    Column Spine Gap
                  </label>
                  <span className="font-mono-tabular text-[#696054] dark:text-[#A69C8E]">
                    {settings.columnGap}px
                  </span>
                </div>
                <input
                  id="gen-column-gap"
                  type="range"
                  min="16"
                  max="64"
                  step="4"
                  value={settings.columnGap}
                  onChange={(e) => onUpdateSettings({ columnGap: Number(e.target.value) })}
                  className="w-full cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
                />
              </div>
            </div>
          </section>

          {/* Ish Matzliach & Marking Options Card */}
          <section className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-5 dark:border-[#332E27] dark:bg-[#1E1C19]">
            <h2 className="mb-3 font-display text-base font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              3. Ish Matzliach &amp; Column Options
            </h2>

            {/* 9-Script Font Selector */}
            <div className="mb-3.5">
              <span className="mb-1.5 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]">
                Hebrew Script Font (9 Scripts)
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#141311]">
                {SCROLL_FONT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    title={opt.description}
                    onClick={() =>
                      onUpdateSettings({
                        scrollFont: opt.id,
                        useStamFont: opt.id !== 'classic',
                      })
                    }
                    className={`rounded-md px-1.5 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                      settings.scrollFont === opt.id
                        ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                        : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                    }`}
                  >
                    {opt.shortLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 text-sm">
              {[
                {
                  id: 'gen-opt-begedkefet',
                  label: 'Bet / Vet & Dagesh Clarity (בּ vs ב)',
                  checked: settings.highlightBegedkefet,
                  onChange: () =>
                    onUpdateSettings({ highlightBegedkefet: !settings.highlightBegedkefet }),
                },
                {
                  id: 'gen-opt-clear-nikud',
                  label: 'High-Contrast Nikud Rendering',
                  checked: settings.clearNikud,
                  onChange: () => onUpdateSettings({ clearNikud: !settings.clearNikud }),
                },
                {
                  id: 'gen-opt-aliyot',
                  label: 'Include Inline Aliyot Markers (ראשון–שביעי)',
                  checked: settings.showAliyot,
                  onChange: () => onUpdateSettings({ showAliyot: !settings.showAliyot }),
                },
                {
                  id: 'gen-opt-ish',
                  label: 'Ish Matzliach Marks (Shva Na, Kamatz Katan, Dagesh)',
                  checked: settings.ishMatzliachMarks,
                  onChange: () =>
                    onUpdateSettings({ ishMatzliachMarks: !settings.ishMatzliachMarks }),
                },
                {
                  id: 'gen-opt-justify',
                  label: 'Justify Scroll Columns (Flush Edges)',
                  checked: settings.justifyTikkun,
                  onChange: () => onUpdateSettings({ justifyTikkun: !settings.justifyTikkun }),
                },
                {
                  id: 'gen-opt-swap',
                  label: 'Switch Columns (Scroll Left / Study Right)',
                  checked: settings.swapTikkunColumns,
                  onChange: () =>
                    onUpdateSettings({ swapTikkunColumns: !settings.swapTikkunColumns }),
                },
                {
                  id: 'gen-opt-hide-boxes',
                  label: 'Remove Verse & Column Boxes (Open Page)',
                  checked: settings.hideVerseBoxes,
                  onChange: () =>
                    onUpdateSettings({ hideVerseBoxes: !settings.hideVerseBoxes }),
                },
                {
                  id: 'gen-opt-nikud',
                  label: 'Include Vowels (Nikud)',
                  checked: includeNikud,
                  onChange: () => setIncludeNikud((p) => !p),
                },
                {
                  id: 'gen-opt-tropes',
                  label: 'Include Cantillation Marks (Trope)',
                  checked: includeTropes,
                  onChange: () => setIncludeTropes((p) => !p),
                },
                {
                  id: 'gen-opt-vnum',
                  label: 'Include Hebrew Verse Numbers',
                  checked: includeVerseNumbers,
                  onChange: () => setIncludeVerseNumbers((p) => !p),
                },
              ].map((opt) => (
                <label
                  key={opt.id}
                  htmlFor={opt.id}
                  className="flex cursor-pointer items-center gap-2.5 text-xs text-[#1C1917] dark:text-[#F2ECE1]"
                >
                  <input
                    id={opt.id}
                    type="checkbox"
                    checked={opt.checked}
                    onChange={opt.onChange}
                    className="h-4 w-4 shrink-0 rounded border-[#E4DCCB] accent-[#1E3A8A]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </section>
        </aside>

        {/* Right Live Tikkun Book Spread Preview (8 cols) */}
        <section className="overflow-hidden rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] shadow-xs lg:col-span-8 dark:border-[#332E27] dark:bg-[#1E1C19]">
          {/* Book Spread Header */}
          <div className="border-b border-[#E4DCCB] bg-[#FAF7F0] px-7 py-5 dark:border-[#332E27] dark:bg-[#141311]">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                  {activeGeneratedReading.title}
                </h2>
                <p className="mt-0.5 font-mono-tabular text-xs text-[#696054] dark:text-[#A69C8E]">
                  {previewVerses.length} verses · {fontSizePx}px · Tracking{' '}
                  {settings.hebrewTracking >= 0 ? '+' : ''}
                  {settings.hebrewTracking.toFixed(2)}em · Leading {settings.hebrewLeading.toFixed(2)}× · Verse Gap {settings.verseSpacing}px
                </p>
              </div>
              <div
                dir="rtl"
                className={`${hebrewFontClass} text-2xl text-[#1C1917] dark:text-[#F2ECE1]`}
              >
                {activeGeneratedReading.hebrewTitle}
              </div>
            </div>

            {/* Ish Matzliach & Bet/Vet Dikduk Key */}
            {(settings.ishMatzliachMarks || settings.highlightBegedkefet) && includeNikud && (
              <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-[#E4DCCB] pt-3 text-xs text-[#696054] dark:border-[#332E27] dark:text-[#A69C8E]">
                {settings.ishMatzliachMarks && (
                  <>
                    <span className="font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                      Ish Matzliach Key:
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="font-hebrew-study-classic text-base text-[#1C1917] overline decoration-[#1E3A8A] decoration-[1.5px] dark:text-[#F2ECE1] dark:decoration-[#60A5FA]">
                        בְּ
                      </span>
                      <span>Shva Na (pronounced)</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="font-hebrew-study-classic text-base text-[#1C1917] underline decoration-dotted decoration-[#9A6B26] decoration-[2px] underline-offset-[4px] dark:text-[#F2ECE1] dark:decoration-[#E2B365]">
                        כָּ
                      </span>
                      <span>Kamatz Katan (&ldquo;o&rdquo;)</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="font-hebrew-study-classic text-base text-[#1C1917] underline decoration-[#881337]/70 decoration-[1.5px] underline-offset-[4px] dark:text-[#F2ECE1] dark:decoration-[#FB7185]/80">
                        שָּׁ
                      </span>
                      <span>Dagesh Chazak (doubled)</span>
                    </span>
                  </>
                )}
                {settings.highlightBegedkefet && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="rounded-[3px] bg-[#9A6B26]/16 px-1 font-hebrew-study-classic text-base text-[#1C1917] dark:bg-[#E2B365]/22 dark:text-[#F2ECE1]">
                      בּ
                    </span>
                    <span>Bet/Kaf/Pey/Tav (dagesh)</span>
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Two-Column Ish Matzliach Spread Headings */}
          <div className="flex items-center justify-between border-b border-[#E4DCCB] bg-[#F3EDE1]/60 px-7 py-2 text-xs font-medium text-[#696054] dark:border-[#332E27] dark:bg-[#26231F]/60 dark:text-[#A69C8E]">
            <div className="grid flex-1 grid-cols-1 md:grid-cols-[1fr_auto_1fr]">
              {settings.swapTikkunColumns ? (
                <>
                  <div className="flex items-center justify-between">
                    <span>Sefer Torah Scroll Column</span>
                    <span className={`${scrollFontClass} text-sm`} dir="rtl">
                      כתיב סת״ם
                    </span>
                  </div>
                  <div
                    aria-hidden="true"
                    style={{ width: `${Math.max(28, settings.columnGap)}px` }}
                    className="hidden md:block"
                  />
                  <div className="flex items-center justify-between border-t border-[#E4DCCB] pt-2 md:border-t-0 md:pt-0 dark:border-[#332E27]">
                    <span>Vocalized &amp; Dikduk Column</span>
                    <span className={`${hebrewFontClass} text-sm`} dir="rtl">
                      תיקון וניקוד
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <span>Vocalized &amp; Dikduk Column</span>
                    <span className={`${hebrewFontClass} text-sm`} dir="rtl">
                      תיקון וניקוד
                    </span>
                  </div>
                  <div
                    aria-hidden="true"
                    style={{ width: `${Math.max(28, settings.columnGap)}px` }}
                    className="hidden md:block"
                  />
                  <div className="flex items-center justify-between border-t border-[#E4DCCB] pt-2 md:border-t-0 md:pt-0 dark:border-[#332E27]">
                    <span>Sefer Torah Scroll Column</span>
                    <span className={`${scrollFontClass} text-sm`} dir="rtl">
                      כתיב סת״ם
                    </span>
                  </div>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ swapTikkunColumns: !settings.swapTikkunColumns })
              }
              title="Switch left and right columns"
              className="ml-4 inline-flex items-center gap-1 rounded-md border border-[#E4DCCB] bg-[#FFFFFF] px-2 py-1 text-[11px] font-medium text-[#1C1917] transition-colors hover:bg-[#FAF7F0] whitespace-nowrap shrink-0 dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1]"
            >
              <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
              <span>Swap</span>
            </button>
          </div>

          {/* Live Generated Tikkun Rows */}
          {previewVerses.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#696054] dark:text-[#A69C8E]">
              Enter or select Hebrew verses on the left to preview your generated Tikkun spread.
            </div>
          ) : (
            <div
              className={`${
                settings.hideVerseBoxes
                  ? ''
                  : 'divide-y divide-[#E4DCCB]/75 dark:divide-[#332E27]/75'
              } px-7 py-3`}
            >
              {previewVerses.map((verse) => {
                const halfGap = Math.round(settings.verseSpacing / 2);
                const spineWidth = Math.max(28, settings.columnGap);
                const aliyahBoundary =
                  settings.showAliyot && isTorahBook(activeGeneratedReading.book)
                    ? getAliyahStartingAt(activeGeneratedReading.book, verse.chapter, verse.verse)
                    : null;

                const studyCell = (
                  <div
                    key="study"
                    dir="rtl"
                    className={`min-w-0 ${hebrewFontClass} ${
                      settings.clearNikud
                        ? 'text-[#050505] dark:text-[#FFFFFF]'
                        : 'text-[#1C1917] dark:text-[#F2ECE1]'
                    }`}
                    style={typoStyle}
                  >
                    <HebrewRichWord
                      text={formatStudyText(verse.hebrew)}
                      showIshMatzliach={settings.ishMatzliachMarks && includeNikud}
                      highlightBegedkefet={settings.highlightBegedkefet && includeNikud}
                      highContrastNikud={settings.clearNikud && (includeNikud || includeTropes)}
                      nikudContrastStyle={settings.nikudContrastStyle}
                      clusterTrackingEm={settings.hebrewTracking}
                    />
                    {verse.parshaBreak && (
                      <span className="mr-2 font-sans text-xs font-semibold text-[#9A6B26] dark:text-[#E2B365]">
                        {verse.parshaBreak === 'petucha' ? '{פ}' : '{ס}'}
                      </span>
                    )}
                  </div>
                );

                const scrollCell = (
                  <div
                    key="scroll"
                    dir="rtl"
                    className={`min-w-0 ${scrollFontClass} text-[#1C1917] dark:text-[#F2ECE1]`}
                    style={typoStyle}
                  >
                    {stripToScroll(verse.hebrew)}
                    {verse.parshaBreak && (
                      <span className="mr-2 font-sans text-xs font-semibold text-[#9A6B26] dark:text-[#E2B365]">
                        {verse.parshaBreak === 'petucha' ? '{פ}' : '{ס}'}
                      </span>
                    )}
                  </div>
                );

                const centerSpine = (
                  <div
                    key="spine"
                    style={{ width: `${spineWidth}px` }}
                    className="relative hidden select-none flex-col items-center justify-start md:flex"
                  >
                    {!settings.hideVerseBoxes && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[#E4DCCB] dark:bg-[#332E27]"
                      />
                    )}
                    {includeVerseNumbers && (
                      <span
                        className={`relative z-10 mt-1 rounded px-1 font-mono-tabular text-[10px] font-semibold text-[#696054] dark:text-[#A69C8E] ${
                          settings.hideVerseBoxes
                            ? 'bg-transparent'
                            : 'bg-[#FFFFFF] dark:bg-[#1E1C19]'
                        }`}
                      >
                        {toHebrewNumeral(verse.verse)}
                      </span>
                    )}
                  </div>
                );

                return (
                  <React.Fragment key={`${verse.chapter}:${verse.verse}`}>
                    {aliyahBoundary && (
                      <div className="my-1.5 flex items-center justify-between gap-2 rounded-md bg-[#9A6B26]/[0.08] px-3 py-1.5 text-xs dark:bg-[#E2B365]/[0.09]">
                        <span className="font-semibold text-[#854D0E] dark:text-[#FCD34D]">
                          {aliyahBoundary.label}{' '}
                          <span className="font-mono-tabular font-normal text-[#696054] dark:text-[#A69C8E]">
                            · {verse.chapter}:{verse.verse}
                          </span>
                        </span>
                        <span
                          dir="rtl"
                          className={`${hebrewFontClass} text-sm text-[#9A6B26] dark:text-[#E2B365]`}
                        >
                          {aliyahBoundary.hebrewLabel}
                        </span>
                      </div>
                    )}
                    <div
                      className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr]"
                      style={{
                        paddingTop: `${halfGap}px`,
                        paddingBottom: `${halfGap}px`,
                      }}
                    >
                      {settings.swapTikkunColumns ? (
                        <>
                          {scrollCell}
                          {centerSpine}
                          {studyCell}
                        </>
                      ) : (
                        <>
                          {studyCell}
                          {centerSpine}
                          {scrollCell}
                        </>
                      )}
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
