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

export const PrintTikkunSheet: React.FC<PrintTikkunSheetProps> = ({
  reading,
  config,
  settings,
}) => {
  const start = Math.max(0, Math.min(config.startIndex, reading.verses.length - 1));
  const end = Math.max(start, Math.min(config.endIndex, reading.verses.length - 1));
  const slice = reading.verses.slice(start, end + 1);

  const renderStudyHebrew = (raw: string) => {
    if (config.includeNikud && config.includeTropes) return raw;
    if (config.includeNikud && !config.includeTropes) return stripToVowelsOnly(raw);
    if (!config.includeNikud && config.includeTropes) return stripToTropeOnly(raw);
    return stripToScroll(raw);
  };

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

  return (
    <div id="print-tikkun-root" className="font-sans text-[#111111]">
      {/* Print Header */}
      <div className="mb-5 flex items-end justify-between border-b-2 border-[#1C1917] pb-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#111111]">{reading.title}</h1>
          <p className="mt-0.5 text-xs text-[#44403C]">
            Tikun Korim · Verses {slice[0]?.chapter}:{slice[0]?.verse}–
            {slice[slice.length - 1]?.chapter}:{slice[slice.length - 1]?.verse}
          </p>
        </div>
        <div className={`${studyFontClass} text-2xl text-[#111111]`} dir="rtl">
          {reading.hebrewTitle}
        </div>
      </div>

      {/* Legends */}
      {(config.includeTropeLegend || (config.includeIshMatzliach && config.includeNikud)) && (
        <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-[#D6D3D1] pb-2.5 text-[11px] text-[#44403C]">
          {config.includeTropeLegend && (
            <>
              <span className="font-semibold text-[#111111]">Trope:</span>
              {(['emperor', 'king', 'duke', 'servant'] as const).map((fam) => (
                <span key={fam}>
                  {TROPE_FAMILY_META[fam].glyph} {TROPE_FAMILY_META[fam].label}
                </span>
              ))}
            </>
          )}
          {config.includeIshMatzliach && config.includeNikud && (
            <>
              <span className="font-semibold text-[#111111]">Ish Matzliach:</span>
              <span>‾ Shva Na</span>
              <span>⋯ Kamatz Katan</span>
              <span>_ Dagesh Chazak</span>
            </>
          )}
        </div>
      )}

      {config.layout === 'tikkun' ? (
        <div>
          <div className="mb-2 grid grid-cols-[1fr_auto_1fr] border-b border-[#D6D3D1] pb-1.5 text-xs font-semibold text-[#44403C]">
            {config.swapColumns ? (
              <>
                <div className="text-right" dir="rtl">
                  כתיב ספר תורה (Sefer Torah Scroll)
                </div>
                <div style={{ width: `${Math.max(24, settings.columnGap)}px` }} />
                <div className="text-right" dir="rtl">
                  לימוד עם ניקוד וטעמים (Study Column)
                </div>
              </>
            ) : (
              <>
                <div className="text-right" dir="rtl">
                  לימוד עם ניקוד וטעמים (Study Column)
                </div>
                <div style={{ width: `${Math.max(24, settings.columnGap)}px` }} />
                <div className="text-right" dir="rtl">
                  כתיב ספר תורה (Sefer Torah Scroll)
                </div>
              </>
            )}
          </div>

          <div className={config.hideBoxes ? '' : 'divide-y divide-[#E7E5E4]'}>
            {slice.map((verse) => {
              const halfGap = Math.round((settings.verseSpacing ?? 16) * 0.45);
              const spineWidth = Math.max(24, settings.columnGap);
              const aliyahStart =
                config.includeAliyot && isTorahBook(reading.book)
                  ? getAliyahStartingAt(reading.book, verse.chapter, verse.verse)
                  : null;

              const studyCol = (
                <div
                  key="study"
                  dir="rtl"
                  style={typoStyle}
                  className={`min-w-0 ${studyFontClass} text-[#111111]`}
                >
                  <HebrewRichWord
                    text={renderStudyHebrew(verse.hebrew)}
                    showIshMatzliach={config.includeIshMatzliach && config.includeNikud}
                    highlightBegedkefet={config.highlightBegedkefet && config.includeNikud}
                    highContrastNikud={
                      settings.clearNikud && (config.includeNikud || config.includeTropes)
                    }
                    nikudContrastStyle={settings.nikudContrastStyle}
                    clusterTrackingEm={settings.hebrewTracking}
                  />
                  {verse.parshaBreak && (
                    <span className="mr-2 font-sans text-xs font-semibold text-[#57534E]">
                      {verse.parshaBreak === 'petucha' ? '{פ}' : '{ס}'}
                    </span>
                  )}
                </div>
              );

              const scrollCol = (
                <div
                  key="scroll"
                  dir="rtl"
                  style={typoStyle}
                  className={`min-w-0 text-[#111111] ${scrollFontClass}`}
                >
                  {stripToScroll(verse.hebrew)}
                  {verse.parshaBreak && (
                    <span className="mr-2 font-sans text-xs font-semibold text-[#57534E]">
                      {verse.parshaBreak === 'petucha' ? '{פ}' : '{ס}'}
                    </span>
                  )}
                </div>
              );

              const centerSpine = (
                <div
                  key="spine"
                  style={{ width: `${spineWidth}px` }}
                  className="relative flex flex-col items-center justify-start"
                >
                  {!config.hideBoxes && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[#D6D3D1]"
                    />
                  )}
                  {config.includeVerseNumbers && (
                    <span className="relative z-10 mt-1 bg-white px-0.5 font-mono-tabular text-[10px] font-semibold text-[#57534E]">
                      {toHebrewNumeral(verse.verse)}
                    </span>
                  )}
                </div>
              );

              return (
                <React.Fragment key={`${verse.chapter}:${verse.verse}`}>
                  {aliyahStart && (
                    <div className="print-verse-row flex items-center justify-between border-b border-[#D6D3D1] bg-[#FAF7F0] px-2 py-1 text-[11px] font-semibold text-[#44403C]">
                      <span>
                        {aliyahStart.label} ({verse.chapter}:{verse.verse})
                      </span>
                      <span dir="rtl" className={`${studyFontClass} text-sm text-[#111111]`}>
                        {aliyahStart.hebrewLabel}
                      </span>
                    </div>
                  )}
                  <div
                    className="print-verse-row grid grid-cols-[1fr_auto_1fr]"
                    style={{
                      paddingTop: `${halfGap}px`,
                      paddingBottom: `${halfGap}px`,
                    }}
                  >
                    {config.swapColumns ? (
                      <>
                        {scrollCol}
                        {centerSpine}
                        {studyCol}
                      </>
                    ) : (
                      <>
                        {studyCol}
                        {centerSpine}
                        {scrollCol}
                      </>
                    )}
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      ) : (
        <div className={config.hideBoxes ? '' : 'divide-y divide-[#E7E5E4]'}>
          {slice.map((verse) => {
            const halfGap = Math.round((settings.verseSpacing ?? 16) * 0.45);
            const aliyahStart =
              config.includeAliyot && isTorahBook(reading.book)
                ? getAliyahStartingAt(reading.book, verse.chapter, verse.verse)
                : null;
            const parsed = parseHebrewVerse(verse.hebrew);
            const tropeSummary = parsed
              .map((w) => (w.primaryTropeId ? TROPE_BY_ID[w.primaryTropeId]?.ashkenazName : null))
              .filter(Boolean);

            return (
              <React.Fragment key={`${verse.chapter}:${verse.verse}`}>
                {aliyahStart && (
                  <div className="print-verse-row flex items-center justify-between border-b border-[#D6D3D1] bg-[#FAF7F0] px-2 py-1 text-[11px] font-semibold text-[#44403C]">
                    <span>
                      {aliyahStart.label} ({verse.chapter}:{verse.verse})
                    </span>
                    <span dir="rtl" className={`${studyFontClass} text-sm text-[#111111]`}>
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
                      {config.includeVerseNumbers ? `Chapter ${verse.chapter}, Verse ${verse.verse}` : ''}
                    </span>
                    <span>
                      {verse.parshaBreak === 'petucha'
                        ? 'Petucha (Open Paragraph)'
                        : verse.parshaBreak === 'setuma'
                          ? 'Setuma (Closed Paragraph)'
                          : ''}
                    </span>
                  </div>

                  <div dir="rtl" style={typoStyle} className={`${studyFontClass} text-[#111111]`}>
                    <HebrewRichWord
                      text={renderStudyHebrew(verse.hebrew)}
                      showIshMatzliach={config.includeIshMatzliach && config.includeNikud}
                      highlightBegedkefet={config.highlightBegedkefet && config.includeNikud}
                      highContrastNikud={
                        settings.clearNikud && (config.includeNikud || config.includeTropes)
                      }
                      nikudContrastStyle={settings.nikudContrastStyle}
                      clusterTrackingEm={settings.hebrewTracking}
                    />
                  </div>

                  {config.includeTropes && tropeSummary.length > 0 && (
                    <p className="mt-1.5 text-[11px] text-[#44403C]">
                      <strong className="text-[#111111]">Trope Sequence: </strong>
                      {tropeSummary.join(' · ')}
                    </p>
                  )}

                  {config.includeChabadNotes && verse.chabadNote && (
                    <p className="mt-1 text-[11px] text-[#44403C]">
                      <strong className="text-[#111111]">Reading Note: </strong>
                      {verse.chabadNote}
                    </p>
                  )}
                </div>
              </React.Fragment>
            );
          })}
        </div>
      )}

      <div className="mt-6 border-t border-[#D6D3D1] pt-2 text-center text-[10px] text-[#57534E]">
        Printed from Tikun Korim · Ashkenazic &amp; Chabad Practice Studio
      </div>
    </div>
  );
};
