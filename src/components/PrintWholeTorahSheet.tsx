import React from 'react';
import { AppSettings } from '../types/torah';
import {
  getHebrewFontClass,
  stripToScroll,
  stripToTropeOnly,
  stripToVowelsOnly,
  toHebrewNumeral,
} from '../utils/hebrewParser';
import { LoadedTorahExportBundle, TorahExportOptions } from '../utils/torahExporter';
import { getAliyahStartingAt } from '../utils/wholeTorah';

interface PrintWholeTorahSheetProps {
  bundle: LoadedTorahExportBundle;
  options: TorahExportOptions;
  settings: AppSettings;
}

/**
 * Ultra-lightweight vector print renderer for full Chumash books & Whole Torah (up to 5,846 verses).
 * Uses flat single-text-node cells inside fixed-layout HTML tables so Chromium's PDF paginator
 * stays linear-time and never freezes on hundreds of pages.
 */
export const PrintWholeTorahSheet: React.FC<PrintWholeTorahSheetProps> = React.memo(
  ({ bundle, options, settings }) => {
    const studyFontClass = getHebrewFontClass(options.scrollFont, 'study');
    const scrollFontClass = getHebrewFontClass(options.scrollFont, 'scroll');

    const fontSizePx = Math.round(18 * settings.hebrewFontScale);
    const typoStyle: React.CSSProperties = {
      fontSize: `${fontSizePx}px`,
      letterSpacing: `${settings.hebrewTracking}em`,
      lineHeight: settings.hebrewLeading,
      wordSpacing: `${settings.hebrewWordSpacing}em`,
      textAlign: options.justifyTikkun ? 'justify' : 'right',
      textAlignLast: 'right',
    };

    const renderStudyHebrew = (raw: string) => {
      if (options.includeNikud && options.includeTropes) return raw;
      if (options.includeNikud && !options.includeTropes) return stripToVowelsOnly(raw);
      if (!options.includeNikud && options.includeTropes) return stripToTropeOnly(raw);
      return stripToScroll(raw);
    };

    const halfGap = Math.round((settings.verseSpacing ?? 12) * 0.35);
    const spineWidth = Math.max(24, Math.min(40, settings.columnGap));
    const rowBorder = options.hideBoxes ? '' : 'border-b border-[#E7E5E4]';

    return (
      <div id="print-tikkun-root" className="font-sans text-[#000000]">
        {/* Cover Page */}
        <div
          className="flex flex-col items-center justify-center py-20 text-center"
          style={{ pageBreakAfter: 'always', breakAfter: 'page' }}
        >
          <div dir="rtl" className={`${studyFontClass} text-4xl text-[#000000]`}>
            {bundle.hebrewTitle}
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold text-[#000000]">{bundle.title}</h1>
          <p className="mt-2 text-sm text-[#44403C]">
            {bundle.sections.length} Parshiyot · {bundle.totalVerses.toLocaleString()} Verses ·{' '}
            {options.layout === 'tikkun' ? 'Two-Column Tikkun Korim' : 'Vocalized Study Sheet'}
          </p>

          {/* Compact Parsha Index */}
          <div className="mt-8 w-full max-w-2xl border-t border-[#D6D3D1] pt-6 text-left">
            <h2 className="mb-3 text-center text-xs font-semibold tracking-wider text-[#57534E] uppercase">
              Contents — Parshiyot
            </h2>
            <div className="grid grid-cols-3 gap-x-4 gap-y-1.5 text-[11px] text-[#1C1917]">
              {bundle.sections.map((sec, idx) => (
                <div
                  key={sec.parsha.id}
                  className="flex items-center justify-between gap-1 border-b border-[#E7E5E4] pb-0.5"
                >
                  <span>
                    {idx + 1}. {sec.parsha.name}
                  </span>
                  <span dir="rtl" className="text-xs text-[#57534E]">
                    {sec.parsha.hebrewName}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Parsha Sections */}
        {bundle.sections.map((section, sIdx) => (
          <section
            key={section.parsha.id}
            style={sIdx > 0 ? { pageBreakBefore: 'always', breakBefore: 'page' } : undefined}
          >
            <div className="mb-4 flex items-end justify-between border-b-2 border-[#1C1917] pb-2">
              <div>
                <h2 className="font-display text-xl font-bold text-[#000000]">
                  Parashat {section.parsha.name}
                </h2>
                <p className="text-xs text-[#44403C]">
                  Sefer {section.bookMeta.book} ({section.bookMeta.englishName}) · {section.parsha.ref} ·{' '}
                  {section.verses.length} verses
                </p>
              </div>
              <div dir="rtl" className={`${studyFontClass} text-2xl text-[#000000]`}>
                פָּרָשַׁת {section.parsha.hebrewName}
              </div>
            </div>

            {options.layout === 'study' ? (
              <div className={options.hideBoxes ? '' : 'divide-y divide-[#E7E5E4]'}>
                {section.verses.map((verse) => {
                  const aliyahStart = options.includeAliyot
                    ? getAliyahStartingAt(section.bookMeta.book, verse.chapter, verse.verse)
                    : null;
                  const studyText = renderStudyHebrew(verse.hebrew);
                  const breakMark =
                    verse.parshaBreak === 'petucha'
                      ? ' {פ}'
                      : verse.parshaBreak === 'setuma'
                        ? ' {ס}'
                        : '';

                  return (
                    <React.Fragment key={`${verse.chapter}:${verse.verse}`}>
                      {aliyahStart && (
                        <div className="print-verse-row flex items-center justify-between border-b border-[#D6D3D1] bg-[#FAF7F0] px-2 py-1 text-[11px] font-semibold text-[#44403C]">
                          <span>
                            {aliyahStart.label} ({verse.chapter}:{verse.verse})
                          </span>
                          <span dir="rtl" className={`${studyFontClass} text-sm text-[#000000]`}>
                            {aliyahStart.hebrewLabel}
                          </span>
                        </div>
                      )}
                      <div
                        className="print-verse-row"
                        style={{ paddingTop: `${halfGap}px`, paddingBottom: `${halfGap}px` }}
                      >
                        <div dir="rtl" style={typoStyle} className={`${studyFontClass} text-[#000000]`}>
                          {options.includeVerseNumbers ? `(${toHebrewNumeral(verse.verse)}) ` : ''}
                          {studyText}
                          {breakMark}
                        </div>
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>
            ) : (
              <table className="print-tikkun-table">
                <colgroup>
                  <col />
                  <col style={{ width: `${spineWidth}px` }} />
                  <col />
                </colgroup>
                <tbody>
                  {section.verses.map((verse) => {
                    const aliyahStart = options.includeAliyot
                      ? getAliyahStartingAt(section.bookMeta.book, verse.chapter, verse.verse)
                      : null;
                    const studyText = renderStudyHebrew(verse.hebrew);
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
                        className={`align-top ${studyFontClass} text-[#000000]`}
                      >
                        {studyText}
                        {breakMark}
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
                        className={`align-top ${scrollFontClass} text-[#000000]`}
                      >
                        {scrollText}
                        {breakMark}
                      </td>
                    );

                    const spineCell = (
                      <td
                        style={{
                          paddingTop: `${halfGap}px`,
                          paddingBottom: `${halfGap}px`,
                          textAlign: 'center',
                        }}
                        className={`align-top font-mono-tabular text-[9px] font-semibold text-[#57534E] ${
                          options.hideBoxes ? '' : 'border-x border-[#E7E5E4]/60'
                        }`}
                      >
                        {options.includeVerseNumbers ? toHebrewNumeral(verse.verse) : ''}
                      </td>
                    );

                    return (
                      <React.Fragment key={`${verse.chapter}:${verse.verse}`}>
                        {aliyahStart && (
                          <tr className="print-verse-row border-b border-[#D6D3D1] bg-[#FAF7F0]">
                            <td colSpan={3} className="px-2 py-1 text-[11px] font-semibold text-[#44403C]">
                              <div className="flex items-center justify-between">
                                <span>
                                  {aliyahStart.label} ({verse.chapter}:{verse.verse})
                                </span>
                                <span dir="rtl" className={`${studyFontClass} text-sm text-[#000000]`}>
                                  {aliyahStart.hebrewLabel}
                                </span>
                              </div>
                            </td>
                          </tr>
                        )}
                        <tr className={`print-verse-row ${rowBorder}`}>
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
          </section>
        ))}

        <div className="mt-8 border-t border-[#D6D3D1] pt-3 text-center text-[10px] text-[#57534E]">
          Tikun Korim · Complete Masoretic Torah Print Edition
        </div>
      </div>
    );
  }
);
