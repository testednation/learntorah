import React from 'react';
import { TROPE_BY_ID, TROPE_FAMILY_META } from '../data/tropes';
import { AppSettings, PrintConfig, TorahReading } from '../types/torah';
import {
  getHebrewFontClass,
  parseHebrewVerse,
  stripToScroll,
  stripToTropeOnly,
  stripToVowelsOnly,
  toHebrewNumeral,
} from '../utils/hebrewParser';
import { getAliyahStartingAt, isTorahBook } from '../utils/wholeTorah';
import { HebrewRichWord } from './HebrewRichWord';

interface PrintTikkunSheetProps {
  reading: TorahReading;
  config: PrintConfig;
  settings: AppSettings;
}

/**
 * Print-optimized vector sheet rendered only while printing.
 * Uses a native fixed-layout HTML table (linear-time Chromium pagination)
 * and automatically switches to flat single-text-node rendering on long
 * readings (> 60 verses) so Chrome's PDF preview stays fast and never freezes.
 */
export const PrintTikkunSheet: React.FC<PrintTikkunSheetProps> = React.memo(
  ({ reading, config, settings }) => {
    const start = Math.max(0, Math.min(config.startIndex, reading.verses.length - 1));
    const end = Math.max(start, Math.min(config.endIndex, reading.verses.length - 1));
    const slice = reading.verses.slice(start, end + 1);

    const renderStudyHebrew = (raw: string) => {
      if (config.includeNikud && config.includeTropes) return raw;
      if (config.includeNikud && !config.includeTropes) return stripToVowelsOnly(raw);
      if (!config.includeNikud && config.includeTropes) return stripToTropeOnly(raw);
      return stripToScroll(raw);
    };

    // Keep per-letter DOM annotations only for compact sheets (<= 60 verses) so Chromium PDF preview never stalls
    const allowRichPerLetter = slice.length <= 60;
    const useHighContrastPrint =
      allowRichPerLetter &&
      settings.clearNikud &&
      settings.nikudContrastStyle !== 'monochrome' &&
      (config.includeNikud || config.includeTropes);
    const useRichWord =
      allowRichPerLetter &&
      (useHighContrastPrint ||
        (config.includeNikud && (config.includeIshMatzliach || config.highlightBegedkefet)));

    const baseSizePx = Math.round(20 * settings.hebrewFontScale);
    const clarityClass = settings.clearNikud
      ? `nikud-clarity nikud-style-${settings.nikudContrastStyle}`
      : '';
    const studyFontClass = `${getHebrewFontClass(config.scrollFont, 'study')} ${clarityClass}`.trim();
    const scrollFontClass = `${getHebrewFontClass(config.scrollFont, 'scroll')} ${
      settings.clearNikud ? 'nikud-clarity' : ''
    }`.trim();
    const typoStyle: React.CSSProperties = {
      fontSize: `${baseSizePx}px`,
      letterSpacing: `${settings.hebrewTracking}em`,
      lineHeight: settings.hebrewLeading,
      wordSpacing: `${settings.hebrewWordSpacing}em`,
      textAlign: config.justifyTikkun ? 'justify' : 'right',
      textAlignLast: 'right',
    };

    const halfGap = Math.round((settings.verseSpacing ?? 16) * 0.45);
    const spineWidth = Math.max(24, settings.columnGap);

    return (
      <div id="print-tikkun-root" className="font-sans text-[#000000]">
        {/* Print Header */}
        <div className="mb-5 flex items-end justify-between border-b-2 border-[#1C1917] pb-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#000000]">{reading.title}</h1>
            <p className="mt-0.5 text-xs text-[#44403C]">
              Tikun Korim · Verses {slice[0]?.chapter}:{slice[0]?.verse}–
              {slice[slice.length - 1]?.chapter}:{slice[slice.length - 1]?.verse}
            </p>
          </div>
          <div className={`${studyFontClass} text-2xl text-[#000000]`} dir="rtl">
            {reading.hebrewTitle}
          </div>
        </div>

        {/* Legends */}
        {(config.includeTropeLegend || (config.includeIshMatzliach && config.includeNikud && allowRichPerLetter)) && (
          <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-[#D6D3D1] pb-2 text-[11px] text-[#44403C]">
            {config.includeTropeLegend && (
              <>
                <span className="font-semibold text-[#000000]">Trope:</span>
                {(['emperor', 'king', 'duke', 'servant'] as const).map((fam) => (
                  <span key={fam}>
                    {TROPE_FAMILY_META[fam].glyph} {TROPE_FAMILY_META[fam].label}
                  </span>
                ))}
              </>
            )}
            {config.includeIshMatzliach && config.includeNikud && allowRichPerLetter && (
              <>
                <span className="font-semibold text-[#000000]">Ish Matzliach:</span>
                <span>‾ Shva Na</span>
                <span>⋯ Kamatz Katan</span>
                <span>_ Dagesh Chazak</span>
              </>
            )}
          </div>
        )}

        {config.layout === 'tikkun' ? (
          <table className="print-tikkun-table">
            <colgroup>
              <col />
              <col style={{ width: `${spineWidth}px` }} />
              <col />
            </colgroup>
            <thead>
              <tr className="border-b border-[#D6D3D1] text-xs font-semibold text-[#44403C]">
                {config.swapColumns ? (
                  <>
                    <th className="pb-1.5 text-right font-semibold" dir="rtl">
                      כתיב ספר תורה (Sefer Torah Scroll)
                    </th>
                    <th />
                    <th className="pb-1.5 text-right font-semibold" dir="rtl">
                      לימוד עם ניקוד וטעמים (Study Column)
                    </th>
                  </>
                ) : (
                  <>
                    <th className="pb-1.5 text-right font-semibold" dir="rtl">
                      לימוד עם ניקוד וטעמים (Study Column)
                    </th>
                    <th />
                    <th className="pb-1.5 text-right font-semibold" dir="rtl">
                      כתיב ספר תורה (Sefer Torah Scroll)
                    </th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {slice.map((verse) => {
                const aliyahStart =
                  config.includeAliyot && isTorahBook(reading.book)
                    ? getAliyahStartingAt(reading.book, verse.chapter, verse.verse)
                    : null;
                const studyText = renderStudyHebrew(verse.hebrew);
                const rowBorder = config.hideBoxes ? '' : 'border-b border-[#E7E5E4]';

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
                    {useRichWord ? (
                      <HebrewRichWord
                        text={studyText}
                        showIshMatzliach={config.includeIshMatzliach && config.includeNikud}
                        highlightBegedkefet={config.highlightBegedkefet && config.includeNikud}
                        highContrastNikud={useHighContrastPrint}
                        nikudContrastStyle={settings.nikudContrastStyle}
                        clusterTrackingEm={settings.hebrewTracking}
                      />
                    ) : (
                      studyText
                    )}
                    {verse.parshaBreak && (
                      <span className="mr-2 font-sans text-xs font-semibold text-[#57534E]">
                        {verse.parshaBreak === 'petucha' ? '{פ}' : '{ס}'}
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
                    className={`align-top text-[#000000] ${scrollFontClass}`}
                  >
                    {stripToScroll(verse.hebrew)}
                    {verse.parshaBreak && (
                      <span className="mr-2 font-sans text-xs font-semibold text-[#57534E]">
                        {verse.parshaBreak === 'petucha' ? '{פ}' : '{ס}'}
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
                    className={`align-top font-mono-tabular text-[10px] font-semibold text-[#57534E] ${
                      config.hideBoxes ? '' : 'border-x border-[#E7E5E4]/60'
                    }`}
                  >
                    {config.includeVerseNumbers ? toHebrewNumeral(verse.verse) : ''}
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
                    </tr>
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className={config.hideBoxes ? '' : 'divide-y divide-[#E7E5E4]'}>
            {slice.map((verse) => {
              const aliyahStart =
                config.includeAliyot && isTorahBook(reading.book)
                  ? getAliyahStartingAt(reading.book, verse.chapter, verse.verse)
                  : null;
              const parsed = config.includeTropes ? parseHebrewVerse(verse.hebrew) : [];
              const tropeSummary = parsed
                .map((w) => (w.primaryTropeId ? TROPE_BY_ID[w.primaryTropeId]?.ashkenazName : null))
                .filter(Boolean);
              const studyText = renderStudyHebrew(verse.hebrew);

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
                    <div className="mb-1 flex items-center justify-between text-[11px] text-[#57534E]">
                      <span className="font-mono-tabular font-semibold">
                        {config.includeVerseNumbers
                          ? `Chapter ${verse.chapter}, Verse ${verse.verse}`
                          : ''}
                      </span>
                      <span>
                        {verse.parshaBreak === 'petucha'
                          ? 'Petucha (Open Paragraph)'
                          : verse.parshaBreak === 'setuma'
                            ? 'Setuma (Closed Paragraph)'
                            : ''}
                      </span>
                    </div>

                    <div dir="rtl" style={typoStyle} className={`${studyFontClass} text-[#000000]`}>
                      {useRichWord ? (
                        <HebrewRichWord
                          text={studyText}
                          showIshMatzliach={config.includeIshMatzliach && config.includeNikud}
                          highlightBegedkefet={config.highlightBegedkefet && config.includeNikud}
                          highContrastNikud={useHighContrastPrint}
                          nikudContrastStyle={settings.nikudContrastStyle}
                          clusterTrackingEm={settings.hebrewTracking}
                        />
                      ) : (
                        studyText
                      )}
                    </div>

                    {config.includeTropes && tropeSummary.length > 0 && (
                      <p className="mt-1.5 text-[11px] text-[#44403C]">
                        <strong className="text-[#000000]">Trope Sequence: </strong>
                        {tropeSummary.join(' · ')}
                      </p>
                    )}

                    {config.includeChabadNotes && verse.chabadNote && (
                      <p className="mt-1 text-[11px] text-[#44403C]">
                        <strong className="text-[#000000]">Reading Note: </strong>
                        {verse.chabadNote}
                      </p>
                    )}
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        )}

        <div className="mt-8 border-t border-[#D6D3D1] pt-3 text-center text-[10px] text-[#57534E]">
          Generated offline by Tikun Korim · Ashkenazic &amp; Chabad Torah Cantillation Practice Studio
        </div>
      </div>
    );
  }
);
