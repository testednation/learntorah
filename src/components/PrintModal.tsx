import React, { useMemo } from 'react';
import { Loader2, Printer, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { PrintConfig, TorahReading } from '../types/torah';
import {
  getHebrewFontClass,
  SCROLL_FONT_OPTIONS,
  stripToScroll,
  stripToTropeOnly,
  stripToVowelsOnly,
  toHebrewNumeral,
} from '../utils/hebrewParser';
import { getAliyahStartingAt, isTorahBook } from '../utils/wholeTorah';
import { HebrewRichWord } from './HebrewRichWord';

interface PrintModalProps {
  isOpen: boolean;
  reading: TorahReading;
  config: PrintConfig;
  isPreparingPrint?: boolean;
  onChangeConfig: (next: PrintConfig) => void;
  onExecutePrint: () => void;
  onClose: () => void;
  onOpenWholeTorahExport?: () => void;
}

export const PrintModal: React.FC<PrintModalProps> = ({
  isOpen,
  reading,
  config,
  isPreparingPrint = false,
  onChangeConfig,
  onExecutePrint,
  onClose,
  onOpenWholeTorahExport,
}) => {
  const { t } = useI18n();
  const previewVerses = useMemo(
    () =>
      reading.verses.slice(
        config.startIndex,
        Math.min(config.endIndex + 1, config.startIndex + 3)
      ),
    [reading.verses, config.startIndex, config.endIndex]
  );

  if (!isOpen) return null;

  const renderPreviewHebrew = (raw: string) => {
    if (config.includeNikud && config.includeTropes) return raw;
    if (config.includeNikud && !config.includeTropes) return stripToVowelsOnly(raw);
    if (!config.includeNikud && config.includeTropes) return stripToTropeOnly(raw);
    return stripToScroll(raw);
  };

  const handlePrint = () => {
    onExecutePrint();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-studio-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#E4DCCB] bg-[#FAF7F0] shadow-2xl dark:border-[#332E27] dark:bg-[#1E1C19]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E4DCCB] bg-[#FFFFFF] px-6 py-4 dark:border-[#332E27] dark:bg-[#141311]">
          <div>
            <h2
              id="print-studio-title"
              className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2ECE1]"
            >
              {t.printModal.title}
            </h2>
            <p className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
              {reading.title} · {t.printModal.subtitleSuffix}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.printModal.cancel}
            className="rounded-lg p-2 text-[#696054] transition-colors hover:bg-[#F3EDE1] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="grid flex-1 grid-cols-1 gap-6 overflow-y-auto p-6 md:grid-cols-12">
          {/* Controls Column */}
          <div className="space-y-5 md:col-span-5">
            <div>
              <label className="mb-2 block text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                {t.printModal.sheetLayout}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onChangeConfig({ ...config, layout: 'tikkun' })}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                    config.layout === 'tikkun'
                      ? 'border-[#1E3A8A] bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#60A5FA] dark:bg-[#60A5FA]/15 dark:text-[#60A5FA]'
                      : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E]'
                  }`}
                >
                  {t.printModal.twoColumnTikkun}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeConfig({ ...config, layout: 'study' })}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                    config.layout === 'study'
                      ? 'border-[#1E3A8A] bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#60A5FA] dark:bg-[#60A5FA]/15 dark:text-[#60A5FA]'
                      : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E]'
                  }`}
                >
                  {t.printModal.annotatedStudy}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                {t.printModal.scriptFont}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {SCROLL_FONT_OPTIONS.map((fontOpt) => (
                  <button
                    key={fontOpt.id}
                    type="button"
                    title={fontOpt.description}
                    onClick={() => onChangeConfig({ ...config, scrollFont: fontOpt.id })}
                    className={`rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors ${
                      config.scrollFont === fontOpt.id
                        ? 'border-[#9A6B26] bg-[#9A6B26]/12 text-[#854D0E] dark:border-[#E2B365] dark:bg-[#E2B365]/15 dark:text-[#FCD34D]'
                        : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E]'
                    }`}
                  >
                    {fontOpt.shortLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="print-start-verse"
                  className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                >
                  {t.printModal.fromVerse}
                </label>
                <select
                  id="print-start-verse"
                  value={config.startIndex}
                  onChange={(e) => {
                    const nextStart = Number(e.target.value);
                    onChangeConfig({
                      ...config,
                      startIndex: nextStart,
                      endIndex: Math.max(nextStart, config.endIndex),
                    });
                  }}
                  className="w-full rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-2.5 py-2 font-mono-tabular text-xs text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                >
                  {reading.verses.map((v, i) => (
                    <option key={`${v.chapter}:${v.verse}`} value={i}>
                      {v.chapter}:{v.verse}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="print-end-verse"
                  className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                >
                  {t.printModal.toVerse}
                </label>
                <select
                  id="print-end-verse"
                  value={config.endIndex}
                  onChange={(e) => {
                    const nextEnd = Number(e.target.value);
                    onChangeConfig({
                      ...config,
                      endIndex: nextEnd,
                      startIndex: Math.min(config.startIndex, nextEnd),
                    });
                  }}
                  className="w-full rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-2.5 py-2 font-mono-tabular text-xs text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                >
                  {reading.verses.map((v, i) => (
                    <option key={`${v.chapter}:${v.verse}`} value={i}>
                      {v.chapter}:{v.verse}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2.5">
              <span className="block text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                {t.printModal.studyOptions}
              </span>

              {[
                { key: 'includeNikud' as const, label: 'Include Vowels (Nikud)' },
                { key: 'includeTropes' as const, label: 'Include Cantillation Marks (Trope)' },
                {
                  key: 'highlightBegedkefet' as const,
                  label: 'Highlight Bet / Vet & Dagesh Letters (בּ vs ב)',
                },
                {
                  key: 'includeAliyot' as const,
                  label: 'Include Aliyot Markers (ראשון–שביעי)',
                },
                {
                  key: 'includeIshMatzliach' as const,
                  label: 'Include Ish Matzliach Marks (Shva Na / Kamatz Katan)',
                },
                { key: 'justifyTikkun' as const, label: 'Justify Scroll Columns (Flush Edges)' },
                ...(config.layout === 'tikkun'
                  ? [{ key: 'swapColumns' as const, label: 'Switch Columns (Scroll Left / Study Right)' }]
                  : []),
                { key: 'hideBoxes' as const, label: 'Remove Row & Column Borders (No Boxes)' },
                { key: 'includeVerseNumbers' as const, label: 'Include Verse Numbers' },
                { key: 'includeTropeLegend' as const, label: 'Include Trope Hierarchy Header' },
                ...(config.layout === 'study'
                  ? [{ key: 'includeChabadNotes' as const, label: 'Include Beginner & Chabad Notes' }]
                  : []),
              ].map((opt) => (
                <label
                  key={opt.key}
                  className="flex cursor-pointer items-center gap-2.5 text-sm text-[#1C1917] dark:text-[#F2ECE1]"
                >
                  <input
                    type="checkbox"
                    checked={config[opt.key]}
                    onChange={(e) =>
                      onChangeConfig({ ...config, [opt.key]: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-[#E4DCCB] accent-[#1E3A8A]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Paper Preview Column */}
          <div className="md:col-span-7">
            <div className="mb-2 flex items-center justify-between text-xs text-[#696054] dark:text-[#A69C8E]">
              <span>
                {t.printModal.pagePreview} ({previewVerses.length})
              </span>
              <span className="font-mono-tabular">
                {config.endIndex - config.startIndex + 1} {t.printModal.totalVerses}
              </span>
            </div>
            <div className="rounded-lg border border-[#E4DCCB] bg-white p-5 text-[#111111] shadow-sm dark:border-[#332E27]">
              <div className="mb-3 flex items-end justify-between border-b border-[#1C1917] pb-2">
                <div>
                  <div className="font-display text-sm font-bold text-[#111111]">
                    {reading.title}
                  </div>
                  <div className="text-[10px] text-[#57534E]">
                    {config.layout === 'tikkun'
                      ? 'Two-Column Tikun Korim Sheet'
                      : 'Annotated Trope Study Sheet'}
                  </div>
                </div>
                <div
                  className={`${getHebrewFontClass(config.scrollFont, 'study')} text-base`}
                  dir="rtl"
                >
                  {reading.hebrewTitle}
                </div>
              </div>

              {config.layout === 'tikkun' ? (
                <div className={config.hideBoxes ? '' : 'divide-y divide-[#E7E5E4]'}>
                  {previewVerses.map((v) => {
                    const aliyahStart =
                      config.includeAliyot && isTorahBook(reading.book)
                        ? getAliyahStartingAt(reading.book, v.chapter, v.verse)
                        : null;
                    const studyCell = (
                      <div
                        key="study"
                        dir="rtl"
                        className={`min-w-0 text-xs leading-relaxed text-[#111111] ${getHebrewFontClass(
                          config.scrollFont,
                          'study'
                        )}`}
                        style={{
                          textAlign: config.justifyTikkun ? 'justify' : 'right',
                          textAlignLast: 'right',
                        }}
                      >
                        <HebrewRichWord
                          text={renderPreviewHebrew(v.hebrew)}
                          showIshMatzliach={config.includeIshMatzliach && config.includeNikud}
                          highlightBegedkefet={config.highlightBegedkefet && config.includeNikud}
                        />
                      </div>
                    );

                    const scrollCell = (
                      <div
                        key="scroll"
                        dir="rtl"
                        className={`min-w-0 text-xs leading-relaxed text-[#111111] ${getHebrewFontClass(
                          config.scrollFont,
                          'scroll'
                        )}`}
                        style={{
                          textAlign: config.justifyTikkun ? 'justify' : 'right',
                          textAlignLast: 'right',
                        }}
                      >
                        {stripToScroll(v.hebrew)}
                      </div>
                    );

                    const spineCell = (
                      <div
                        key="spine"
                        className="relative flex w-6 flex-col items-center justify-start"
                      >
                        {!config.hideBoxes && (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[#D6D3D1]"
                          />
                        )}
                        {config.includeVerseNumbers && (
                          <span className="relative z-10 bg-white px-0.5 text-[9px] text-[#57534E]">
                            {toHebrewNumeral(v.verse)}
                          </span>
                        )}
                      </div>
                    );

                    return (
                      <React.Fragment key={`${v.chapter}:${v.verse}`}>
                        {aliyahStart && (
                          <div className="flex items-center justify-between bg-[#FAF7F0] px-2 py-1 text-[10px] font-semibold text-[#854D0E]">
                            <span>{aliyahStart.label}</span>
                            <span dir="rtl">{aliyahStart.hebrewLabel}</span>
                          </div>
                        )}
                        <div dir="ltr" className="grid grid-cols-[1fr_auto_1fr] py-2 text-right">
                          {config.swapColumns ? (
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
                        </div>
                      </React.Fragment>
                    );
                  })}
                </div>
              ) : (
                <div className={config.hideBoxes ? '' : 'divide-y divide-[#E7E5E4]'}>
                  {previewVerses.map((v) => (
                    <div key={`${v.chapter}:${v.verse}`} className="py-2">
                      <div
                        dir="rtl"
                        className={`text-sm leading-relaxed text-[#111111] ${getHebrewFontClass(
                          config.scrollFont,
                          'study'
                        )}`}
                      >
                        {config.includeVerseNumbers && (
                          <span className="ml-1 text-[9px] text-[#57534E]">
                            ({v.chapter}:{v.verse})
                          </span>
                        )}
                        <HebrewRichWord
                          text={renderPreviewHebrew(v.hebrew)}
                          showIshMatzliach={config.includeIshMatzliach && config.includeNikud}
                          highlightBegedkefet={config.highlightBegedkefet && config.includeNikud}
                        />
                      </div>
                      {config.includeChabadNotes && v.chabadNote && (
                        <p className="mt-1 text-[10px] text-[#57534E]">{v.chabadNote}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4DCCB] bg-[#FFFFFF] px-6 py-4 dark:border-[#332E27] dark:bg-[#141311]">
          <div className="space-y-1">
            <p className="text-xs text-[#696054] dark:text-[#A69C8E]">
              {t.printModal.tip}
            </p>
            {onOpenWholeTorahExport && (
              <button
                type="button"
                onClick={onOpenWholeTorahExport}
                className="text-xs font-semibold text-[#1E3A8A] underline-offset-2 hover:underline dark:text-[#60A5FA]"
              >
                {t.printModal.wholeTorahLink}
              </button>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#E4DCCB] px-4 py-2 text-sm font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] dark:border-[#332E27] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
            >
              {t.printModal.cancel}
            </button>
            <button
              type="button"
              disabled={isPreparingPrint}
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A8A] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#172E6E] disabled:opacity-60 dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
            >
              {isPreparingPrint ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{t.printModal.preparingPdf}</span>
                </>
              ) : (
                <>
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>{t.printModal.printSavePdf}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
