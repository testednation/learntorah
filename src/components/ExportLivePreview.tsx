import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileCode2,
  FileText,
  Loader2,
  Moon,
  Printer,
  Sun,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { PARSHA_CATALOG } from '../data/parshaCatalog';
import { AppSettings, ParshaCatalogEntry, TorahReading } from '../types/torah';
import {
  getHebrewFontClass,
  SCROLL_FONT_OPTIONS,
  stripToScroll,
  stripToTropeOnly,
  stripToVowelsOnly,
  toHebrewNumeral,
} from '../utils/hebrewParser';
import { TorahExportOptions } from '../utils/torahExporter';
import {
  CHUMASH_BOOKS,
  findParshaContextForReading,
  getAliyahStartingAt,
  isTorahBook,
  loadParshaReading,
} from '../utils/wholeTorah';
import { HebrewRichWord } from './HebrewRichWord';

type PreviewFormat = 'pdf' | 'epub' | 'html';

const VERSES_PER_PAGE = 8;

interface ExportLivePreviewProps {
  options: TorahExportOptions;
  activeReading: TorahReading;
  settings: AppSettings;
}

export const ExportLivePreview: React.FC<ExportLivePreviewProps> = ({
  options,
  activeReading,
  settings,
}) => {
  const [format, setFormat] = useState<PreviewFormat>('pdf');
  const [zoomPct, setZoomPct] = useState<number>(100);
  const [showCoverPage, setShowCoverPage] = useState<boolean>(false);
  const [webDarkMode, setWebDarkMode] = useState<boolean>(false);

  // Parshiyot available inside the selected export scope
  const scopedParshiyot = useMemo<ParshaCatalogEntry[]>(() => {
    if (options.scope === 'whole-torah') return PARSHA_CATALOG;
    const bookMeta = CHUMASH_BOOKS.find((b) => b.key === options.scope);
    if (!bookMeta) return PARSHA_CATALOG;
    return PARSHA_CATALOG.filter((p) => p.book === bookMeta.book);
  }, [options.scope]);

  // Preferred default Parsha when scope changes: active reading's Parsha if in scope, else first in scope
  const defaultParshaId = useMemo(() => {
    const activeCtx = findParshaContextForReading(activeReading);
    if (activeCtx && scopedParshiyot.some((p) => p.id === activeCtx.parsha.id)) {
      return activeCtx.parsha.id;
    }
    return scopedParshiyot[0]?.id ?? PARSHA_CATALOG[0].id;
  }, [activeReading, scopedParshiyot]);

  const [selectedParshaId, setSelectedParshaId] = useState<string>(defaultParshaId);
  const [pageIndex, setPageIndex] = useState<number>(0);
  const [loadedReading, setLoadedReading] = useState<TorahReading | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Keep selectedParshaId valid when scope switches
  useEffect(() => {
    if (!scopedParshiyot.some((p) => p.id === selectedParshaId)) {
      setSelectedParshaId(defaultParshaId);
      setPageIndex(0);
    }
  }, [scopedParshiyot, selectedParshaId, defaultParshaId]);

  const selectedParsha = useMemo(
    () => scopedParshiyot.find((p) => p.id === selectedParshaId) ?? scopedParshiyot[0],
    [scopedParshiyot, selectedParshaId]
  );

  // Load only the selected Parsha's verses (single cached offline JSON book — instantaneous & freeze-free)
  useEffect(() => {
    if (!selectedParsha) return;
    let cancelled = false;
    setIsLoading(true);
    setLoadError(null);

    loadParshaReading(selectedParsha)
      .then((reading) => {
        if (cancelled) return;
        setLoadedReading(reading);
        setPageIndex(0);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : 'Unable to load preview verses.');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedParsha]);

  const totalVersesInParsha = loadedReading?.verses.length ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalVersesInParsha / VERSES_PER_PAGE));
  const safePageIndex = Math.min(pageIndex, totalPages - 1);

  const visibleVerses = useMemo(() => {
    if (!loadedReading) return [];
    const start = safePageIndex * VERSES_PER_PAGE;
    return loadedReading.verses.slice(start, start + VERSES_PER_PAGE);
  }, [loadedReading, safePageIndex]);

  const scopeTitle = useMemo(() => {
    if (options.scope === 'whole-torah') {
      return {
        en: 'Complete Torah — Five Books of Moses',
        he: 'חֲמִשָּׁה חוּמְשֵׁי תּוֹרָה',
        bookCountLabel: 'All 5 Books',
      };
    }
    const meta = CHUMASH_BOOKS.find((b) => b.key === options.scope) ?? CHUMASH_BOOKS[0];
    return {
      en: `Sefer ${meta.book} (${meta.englishName})`,
      he: `סֵפֶר ${meta.hebrewName}`,
      bookCountLabel: `Sefer ${meta.book}`,
    };
  }, [options.scope]);

  const selectedBookMeta = useMemo(() => {
    if (!selectedParsha) return CHUMASH_BOOKS[0];
    return CHUMASH_BOOKS.find((b) => b.book === selectedParsha.book) ?? CHUMASH_BOOKS[0];
  }, [selectedParsha]);

  const activeFontMeta = useMemo(
    () => SCROLL_FONT_OPTIONS.find((f) => f.id === options.scrollFont) ?? SCROLL_FONT_OPTIONS[0],
    [options.scrollFont]
  );

  const studyFontClass = getHebrewFontClass(options.scrollFont, 'study');
  const scrollFontClass = getHebrewFontClass(options.scrollFont, 'scroll');

  const formatStudyHebrew = (raw: string) => {
    if (options.includeNikud && options.includeTropes) return raw;
    if (options.includeNikud && !options.includeTropes) return stripToVowelsOnly(raw);
    if (!options.includeNikud && options.includeTropes) return stripToTropeOnly(raw);
    return stripToScroll(raw);
  };

  const baseFontPx =
    format === 'epub'
      ? Math.round(16 * settings.hebrewFontScale * (zoomPct / 100))
      : Math.round(17 * settings.hebrewFontScale * (zoomPct / 100));

  const typoStyle: React.CSSProperties = {
    fontSize: `${Math.max(12, Math.min(28, baseFontPx))}px`,
    letterSpacing: `${settings.hebrewTracking}em`,
    lineHeight: settings.hebrewLeading,
    wordSpacing: `${settings.hebrewWordSpacing}em`,
    textAlign: options.justifyTikkun ? 'justify' : 'right',
    textAlignLast: 'right',
  };

  const halfGap = Math.max(4, Math.round((settings.verseSpacing ?? 12) * 0.35));

  // Theme colors inside the simulated output viewport
  const isDarkViewport = format === 'html' && webDarkMode;
  const sheetBgClass =
    format === 'pdf'
      ? 'bg-[#FFFFFF] text-[#000000] border-[#D6D3D1]'
      : format === 'epub'
        ? 'bg-[#FBF7EE] text-[#1C1917] border-[#DDD3BF]'
        : isDarkViewport
          ? 'bg-[#141311] text-[#F2ECE1] border-[#332E27]'
          : 'bg-[#FAF7F0] text-[#1C1917] border-[#E4DCCB]';

  const rowBorderClass = options.hideBoxes
    ? ''
    : isDarkViewport
      ? 'border-b border-[#332E27]'
      : format === 'epub'
        ? 'border-b border-[#E5DCC9]'
        : 'border-b border-[#E7E5E4]';

  const spineBorderClass = options.hideBoxes
    ? ''
    : isDarkViewport
      ? 'border-x border-[#332E27]'
      : format === 'epub'
        ? 'border-x border-[#E5DCC9]'
        : 'border-x border-[#E7E5E4]/80';

  const aliyahBannerClass = isDarkViewport
    ? 'border-b border-[#332E27] bg-[#1E1C19] text-[#A69C8E]'
    : format === 'epub'
      ? 'border-b border-[#DDD3BF] bg-[#F3EBDC] text-[#575046]'
      : 'border-b border-[#D6D3D1] bg-[#FAF7F0] text-[#44403C]';

  const mutedTextClass = isDarkViewport ? 'text-[#A69C8E]' : 'text-[#57534E]';
  const strongInkClass = isDarkViewport ? 'text-[#F2ECE1]' : 'text-[#000000]';

  const renderStudyTextNode = (rawHebrew: string) => {
    const formatted = formatStudyHebrew(rawHebrew);
    if (!options.highlightBegedkefet) {
      return formatted;
    }
    return (
      <HebrewRichWord
        text={formatted}
        showIshMatzliach={false}
        highlightBegedkefet
      />
    );
  };

  return (
    <section
      aria-label="Live export preview"
      className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] dark:border-[#332E27] dark:bg-[#1E1C19]"
    >
      {/* Top Preview Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DCCB] px-5 py-3.5 dark:border-[#332E27]">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              Live Export Preview
            </h2>
            <span className="font-mono-tabular text-[11px] text-[#696054] dark:text-[#A69C8E]">
              · Updates instantly
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-[#696054] dark:text-[#A69C8E]">
            {activeFontMeta.label} · {options.layout === 'tikkun' ? 'Two-Column Tikkun' : 'Vocalized Study'} ·{' '}
            {options.includeNikud ? 'Nikud' : 'No Nikud'} · {options.includeTropes ? 'Tropes' : 'No Tropes'}
          </p>
        </div>

        {/* Target Format Switcher */}
        <div
          role="tablist"
          aria-label="Preview format"
          className="inline-flex items-center gap-1 rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#141311]"
        >
          {(
            [
              { id: 'pdf' as const, label: 'PDF Sheet', icon: Printer },
              { id: 'epub' as const, label: 'EPUB Reader', icon: BookOpen },
              { id: 'html' as const, label: 'Offline Web', icon: FileCode2 },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = format === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFormat(item.id)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                    : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Preview Navigation & Zoom Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#E4DCCB] bg-[#FAF7F0] px-5 py-2.5 dark:border-[#332E27] dark:bg-[#141311]">
        {/* Parsha Picker inside scope */}
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <label
            htmlFor="preview-parsha-select"
            className="shrink-0 text-[11px] font-medium text-[#696054] dark:text-[#A69C8E]"
          >
            Preview Parsha
          </label>
          <select
            id="preview-parsha-select"
            value={selectedParsha?.id ?? ''}
            onChange={(e) => {
              setSelectedParshaId(e.target.value);
              setShowCoverPage(false);
            }}
            className="min-w-0 max-w-[240px] flex-1 rounded-md border border-[#E4DCCB] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#1C1917] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1]"
          >
            {scopedParshiyot.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — {p.hebrewName} ({p.book})
              </option>
            ))}
          </select>
        </div>

        {/* Page & Cover Controls + Zoom */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCoverPage((prev) => !prev)}
            className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
              showCoverPage
                ? 'border-[#1E3A8A]/40 bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#60A5FA]/40 dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]'
                : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
            }`}
          >
            <FileText className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{showCoverPage ? 'Back to Verses' : 'Cover Page'}</span>
          </button>

          {!showCoverPage && (
            <div className="inline-flex items-center gap-1 rounded-md border border-[#E4DCCB] bg-[#FFFFFF] px-1 py-0.5 dark:border-[#332E27] dark:bg-[#1E1C19]">
              <button
                type="button"
                aria-label="Previous preview page"
                disabled={safePageIndex <= 0}
                onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
                className="rounded p-0.5 text-[#696054] hover:bg-[#F3EDE1] hover:text-[#1C1917] disabled:opacity-35 dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1]"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="font-mono-tabular px-1.5 text-[11px] font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                {safePageIndex + 1} / {totalPages}
              </span>
              <button
                type="button"
                aria-label="Next preview page"
                disabled={safePageIndex >= totalPages - 1}
                onClick={() => setPageIndex((p) => Math.min(totalPages - 1, p + 1))}
                className="rounded p-0.5 text-[#696054] hover:bg-[#F3EDE1] hover:text-[#1C1917] disabled:opacity-35 dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1]"
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="inline-flex items-center gap-0.5 rounded-md border border-[#E4DCCB] bg-[#FFFFFF] px-1 py-0.5 dark:border-[#332E27] dark:bg-[#1E1C19]">
            <button
              type="button"
              aria-label="Zoom out preview"
              disabled={zoomPct <= 80}
              onClick={() => setZoomPct((z) => Math.max(80, z - 10))}
              className="rounded p-0.5 text-[#696054] hover:bg-[#F3EDE1] hover:text-[#1C1917] disabled:opacity-35 dark:text-[#A69C8E] dark:hover:bg-[#26231F]"
            >
              <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="font-mono-tabular min-w-[36px] text-center text-[11px] text-[#1C1917] dark:text-[#F2ECE1]">
              {zoomPct}%
            </span>
            <button
              type="button"
              aria-label="Zoom in preview"
              disabled={zoomPct >= 130}
              onClick={() => setZoomPct((z) => Math.min(130, z + 10))}
              className="rounded p-0.5 text-[#696054] hover:bg-[#F3EDE1] hover:text-[#1C1917] disabled:opacity-35 dark:text-[#A69C8E] dark:hover:bg-[#26231F]"
            >
              <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Preview Stage / Drafting Mat */}
      <div className="max-h-[680px] overflow-y-auto bg-[#F3EDE1]/85 p-4 sm:p-6 dark:bg-[#11100E]">
        <div
          className={`mx-auto rounded-lg border shadow-sm transition-all ${sheetBgClass} ${
            format === 'epub' ? 'max-w-[540px]' : 'w-full'
          }`}
        >
          {/* Optional Format-Specific Chrome */}
          {format === 'html' && (
            <div
              className={`flex items-center justify-between gap-2 border-b px-4 py-2 text-[11px] ${
                isDarkViewport
                  ? 'border-[#332E27] bg-[#1E1C19] text-[#A69C8E]'
                  : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#696054]'
              }`}
            >
              <div className="flex items-center gap-2 font-medium">
                <span className={isDarkViewport ? 'text-[#F2ECE1]' : 'text-[#1C1917]'}>
                  Tikun Korim Offline Viewer
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{scopeTitle.bookCountLabel}</span>
              </div>
              <button
                type="button"
                onClick={() => setWebDarkMode((d) => !d)}
                className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded px-2 py-0.5 text-[11px] font-medium ${
                  isDarkViewport
                    ? 'bg-[#26231F] text-[#F2ECE1]'
                    : 'bg-[#F3EDE1] text-[#1C1917]'
                }`}
              >
                {isDarkViewport ? (
                  <>
                    <Sun className="h-3 w-3" aria-hidden="true" />
                    <span>Light Mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3 w-3" aria-hidden="true" />
                    <span>Dark Mode</span>
                  </>
                )}
              </button>
            </div>
          )}

          {format === 'epub' && (
            <div className="flex items-center justify-between border-b border-[#E5DCC9] px-5 py-2 text-[10px] tracking-wide text-[#78716C] uppercase">
              <span>{scopeTitle.en}</span>
              <span dir="rtl" className="text-xs normal-case">
                {selectedParsha?.hebrewName}
              </span>
            </div>
          )}

          {/* Sheet Interior Content */}
          <div className={format === 'epub' ? 'p-5 sm:p-6' : 'p-5 sm:p-7'}>
            {isLoading ? (
              <div className="flex flex-col items-center justify-center gap-2 py-16 text-xs text-[#696054] dark:text-[#A69C8E]">
                <Loader2 className="h-5 w-5 animate-spin text-[#1E3A8A] dark:text-[#60A5FA]" />
                <span>Loading Parashat {selectedParsha?.name} preview...</span>
              </div>
            ) : loadError ? (
              <div className="py-12 text-center text-xs text-[#991B1B] dark:text-[#FCA5A5]">
                {loadError}
              </div>
            ) : showCoverPage ? (
              /* Authentic Cover Page & Parsha Contents Preview */
              <div className="py-6 text-center">
                <div dir="rtl" className={`${studyFontClass} text-3xl ${strongInkClass}`}>
                  {scopeTitle.he}
                </div>
                <h3 className={`mt-3 font-display text-2xl font-bold ${strongInkClass}`}>
                  {scopeTitle.en}
                </h3>
                <p className={`mt-1.5 text-xs ${mutedTextClass}`}>
                  {scopedParshiyot.length} Parshiyot ·{' '}
                  {options.layout === 'tikkun' ? 'Two-Column Tikkun Korim' : 'Vocalized Study Sheet'} ·{' '}
                  {activeFontMeta.label}
                </p>

                <div
                  className={`mt-6 border-t pt-4 text-left ${
                    isDarkViewport ? 'border-[#332E27]' : 'border-[#D6D3D1]'
                  }`}
                >
                  <div
                    className={`mb-2.5 text-center text-[10px] font-semibold tracking-wider uppercase ${mutedTextClass}`}
                  >
                    Contents — Parshiyot ({scopedParshiyot.length})
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] sm:grid-cols-3">
                    {scopedParshiyot.slice(0, 18).map((p, idx) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setSelectedParshaId(p.id);
                          setShowCoverPage(false);
                        }}
                        className={`flex items-center justify-between gap-1 border-b pb-0.5 text-left transition-colors hover:text-[#1E3A8A] ${
                          isDarkViewport
                            ? 'border-[#332E27] text-[#F2ECE1]'
                            : 'border-[#E7E5E4] text-[#1C1917]'
                        }`}
                      >
                        <span className="truncate">
                          {idx + 1}. {p.name}
                        </span>
                        <span dir="rtl" className={`shrink-0 text-xs ${mutedTextClass}`}>
                          {p.hebrewName}
                        </span>
                      </button>
                    ))}
                  </div>
                  {scopedParshiyot.length > 18 && (
                    <p className={`mt-2 text-center text-[10px] ${mutedTextClass}`}>
                      + {scopedParshiyot.length - 18} additional Parshiyot included in the exported file
                    </p>
                  )}
                </div>
              </div>
            ) : (
              /* Live Verses Page */
              <>
                {/* Parsha Header */}
                {selectedParsha && (
                  <div
                    className={`mb-4 flex items-end justify-between gap-3 border-b-2 pb-2 ${
                      isDarkViewport ? 'border-[#696054]' : 'border-[#1C1917]'
                    }`}
                  >
                    <div>
                      <h3 className={`font-display text-lg font-bold ${strongInkClass}`}>
                        Parashat {selectedParsha.name}
                      </h3>
                      <p className={`font-mono-tabular text-[11px] ${mutedTextClass}`}>
                        Sefer {selectedBookMeta.book} ({selectedBookMeta.englishName}) · {selectedParsha.ref} ·{' '}
                        {totalVersesInParsha} verses
                      </p>
                    </div>
                    <div dir="rtl" className={`${studyFontClass} text-xl ${strongInkClass}`}>
                      פָּרָשַׁת {selectedParsha.hebrewName}
                    </div>
                  </div>
                )}

                {/* Study Single-Column vs Tikkun Two-Column Output */}
                {options.layout === 'study' ? (
                  <div>
                    {visibleVerses.map((verse) => {
                      const bookName =
                        loadedReading && isTorahBook(loadedReading.book)
                          ? loadedReading.book
                          : selectedBookMeta.book;
                      const aliyahStart = options.includeAliyot
                        ? getAliyahStartingAt(bookName, verse.chapter, verse.verse)
                        : null;
                      const breakMark =
                        verse.parshaBreak === 'petucha'
                          ? ' {פ}'
                          : verse.parshaBreak === 'setuma'
                            ? ' {ס}'
                            : '';

                      return (
                        <React.Fragment key={`${verse.chapter}:${verse.verse}`}>
                          {aliyahStart && (
                            <div
                              className={`flex items-center justify-between px-2 py-1 text-[11px] font-semibold ${aliyahBannerClass}`}
                            >
                              <span>
                                {aliyahStart.label} ({verse.chapter}:{verse.verse})
                              </span>
                              <span dir="rtl" className={`${studyFontClass} text-sm ${strongInkClass}`}>
                                {aliyahStart.hebrewLabel}
                              </span>
                            </div>
                          )}
                          <div
                            className={rowBorderClass}
                            style={{ paddingTop: `${halfGap}px`, paddingBottom: `${halfGap}px` }}
                          >
                            <div dir="rtl" style={typoStyle} className={`${studyFontClass} ${strongInkClass}`}>
                              {options.includeVerseNumbers && (
                                <span className={`ml-1.5 text-[0.72em] font-semibold ${mutedTextClass}`}>
                                  ({toHebrewNumeral(verse.verse)})
                                </span>
                              )}
                              {renderStudyTextNode(verse.hebrew)}
                              {breakMark && (
                                <span className={`text-[0.8em] font-semibold ${mutedTextClass}`}>
                                  {breakMark}
                                </span>
                              )}
                            </div>
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>
                ) : (
                  <table className="w-full table-fixed border-collapse">
                    <colgroup>
                      <col />
                      <col style={{ width: '32px' }} />
                      <col />
                    </colgroup>
                    <thead>
                      <tr
                        className={`text-[10px] font-semibold tracking-wide uppercase ${mutedTextClass} ${
                          isDarkViewport ? 'border-b border-[#332E27]' : 'border-b border-[#D6D3D1]'
                        }`}
                      >
                        <th className="pb-1.5 text-right font-semibold">
                          {options.swapColumns ? 'Sefer Torah Scroll (STAM)' : 'Study / Vocalized Text'}
                        </th>
                        <th className="pb-1.5 text-center font-semibold">
                          {options.includeVerseNumbers ? 'פסוק' : ''}
                        </th>
                        <th className="pb-1.5 text-right font-semibold">
                          {options.swapColumns ? 'Study / Vocalized Text' : 'Sefer Torah Scroll (STAM)'}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleVerses.map((verse) => {
                        const bookName =
                          loadedReading && isTorahBook(loadedReading.book)
                            ? loadedReading.book
                            : selectedBookMeta.book;
                        const aliyahStart = options.includeAliyot
                          ? getAliyahStartingAt(bookName, verse.chapter, verse.verse)
                          : null;
                        const scrollText = stripToScroll(verse.hebrew);
                        const breakMark =
                          verse.parshaBreak === 'petucha'
                            ? ' {פ}'
                            : verse.parshaBreak === 'setuma'
                              ? ' {ס}'
                              : '';

                        const studyCell = (
                          <td
                            dir="rtl"
                            style={{
                              ...typoStyle,
                              paddingTop: `${halfGap}px`,
                              paddingBottom: `${halfGap}px`,
                            }}
                            className={`px-2 align-top ${studyFontClass} ${strongInkClass}`}
                          >
                            {renderStudyTextNode(verse.hebrew)}
                            {breakMark && (
                              <span className={`text-[0.8em] font-semibold ${mutedTextClass}`}>
                                {breakMark}
                              </span>
                            )}
                          </td>
                        );

                        const scrollCell = (
                          <td
                            dir="rtl"
                            style={{
                              ...typoStyle,
                              paddingTop: `${halfGap}px`,
                              paddingBottom: `${halfGap}px`,
                            }}
                            className={`px-2 align-top ${scrollFontClass} ${strongInkClass}`}
                          >
                            {scrollText}
                            {breakMark && (
                              <span className={`text-[0.8em] font-semibold ${mutedTextClass}`}>
                                {breakMark}
                              </span>
                            )}
                          </td>
                        );

                        const spineCell = (
                          <td
                            style={{
                              paddingTop: `${halfGap}px`,
                              paddingBottom: `${halfGap}px`,
                              textAlign: 'center',
                            }}
                            className={`align-top font-mono-tabular text-[10px] font-semibold ${mutedTextClass} ${spineBorderClass}`}
                          >
                            {options.includeVerseNumbers ? toHebrewNumeral(verse.verse) : ''}
                          </td>
                        );

                        return (
                          <React.Fragment key={`${verse.chapter}:${verse.verse}`}>
                            {aliyahStart && (
                              <tr className={aliyahBannerClass}>
                                <td colSpan={3} className="px-2 py-1 text-[11px] font-semibold">
                                  <div className="flex items-center justify-between">
                                    <span>
                                      {aliyahStart.label} ({verse.chapter}:{verse.verse})
                                    </span>
                                    <span dir="rtl" className={`${studyFontClass} text-sm ${strongInkClass}`}>
                                      {aliyahStart.hebrewLabel}
                                    </span>
                                  </div>
                                </td>
                              </tr>
                            )}
                            <tr className={rowBorderClass}>
                              {options.swapColumns ? (
                                <>
                                  {scrollCell}
                                  {spineCell}
                                  {studyCell}
                                </>
                              ) : (
                                <>
                                  {studyCell}
                                  {spineCell}
                                  {scrollCell}
                                </>
                              )}
                            </tr>
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                )}

                {/* Running Footer */}
                <div
                  className={`mt-5 flex items-center justify-between border-t pt-2.5 text-[10px] ${mutedTextClass} ${
                    isDarkViewport ? 'border-[#332E27]' : 'border-[#D6D3D1]'
                  }`}
                >
                  <span>
                    {format === 'pdf'
                      ? 'Tikun Korim · Vector Print Edition'
                      : format === 'epub'
                        ? `EPUB 3.0 · ${activeFontMeta.label}`
                        : 'Tikun Korim · Standalone Offline HTML'}
                  </span>
                  <span className="font-mono-tabular">
                    Page {safePageIndex + 1} of {totalPages}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
