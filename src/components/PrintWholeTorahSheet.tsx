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
import { HebrewRichWord } from './HebrewRichWord';

interface PrintWholeTorahSheetProps {
  bundle: LoadedTorahExportBundle;
  options: TorahExportOptions;
  settings: AppSettings;
}

export const PrintWholeTorahSheet: React.FC<PrintWholeTorahSheetProps> = ({
  bundle,
  options,
  settings,
}) => {
  const clarityClass = settings.clearNikud
    ? `nikud-clarity nikud-style-${settings.nikudContrastStyle}`
    : '';
  const studyFontClass = `${getHebrewFontClass(options.scrollFont, 'study')} ${clarityClass}`.trim();
  const scrollFontClass = `${getHebrewFontClass(options.scrollFont, 'scroll')} ${
    settings.clearNikud ? 'nikud-clarity' : ''
  }`.trim();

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

  return (
    <div id="print-tikkun-root" className="font-sans text-[#111111]">
      {/* Cover Page */}
      <div
        className="flex flex-col items-center justify-center py-20 text-center"
        style={{ pageBreakAfter: 'always', breakAfter: 'page' }}
      >
        <div dir="rtl" className={`${studyFontClass} text-4xl text-[#111111]`}>
          {bundle.hebrewTitle}
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold text-[#111111]">{bundle.title}</h1>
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
              <div key={sec.parsha.id} className="flex items-center justify-between gap-1 border-b border-[#E7E5E4] pb-0.5">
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
              <h2 className="font-display text-xl font-bold text-[#111111]">
                Parashat {section.parsha.name}
              </h2>
              <p className="text-xs text-[#44403C]">
                Sefer {section.bookMeta.book} ({section.bookMeta.englishName}) · {section.parsha.ref} ·{' '}
                {section.verses.length} verses
              </p>
            </div>
            <div dir="rtl" className={`${studyFontClass} text-2xl text-[#111111]`}>
              פָּרָשַׁת {section.parsha.hebrewName}
            </div>
          </div>

          <div className={options.hideBoxes ? '' : 'divide-y divide-[#E7E5E4]'}>
            {section.verses.map((verse) => {
              const aliyahStart = options.includeAliyot
                ? getAliyahStartingAt(section.bookMeta.book, verse.chapter, verse.verse)
                : null;

              if (options.layout === 'study') {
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
                      <div dir="rtl" style={typoStyle} className={`${studyFontClass} text-[#111111]`}>
                        {options.includeVerseNumbers && (
                          <span className="ml-1.5 font-mono-tabular text-[10px] text-[#57534E]">
                            ({toHebrewNumeral(verse.verse)})
                          </span>
                        )}
                        <HebrewRichWord
                          text={renderStudyHebrew(verse.hebrew)}
                          showIshMatzliach={false}
                          highlightBegedkefet={options.highlightBegedkefet && options.includeNikud}
                          highContrastNikud={
                            settings.clearNikud && (options.includeNikud || options.includeTropes)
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
                    </div>
                  </React.Fragment>
                );
              }

              const studyCol = (
                <div
                  key="study"
                  dir="rtl"
                  style={typoStyle}
                  className={`min-w-0 ${studyFontClass} text-[#111111]`}
                >
                  <HebrewRichWord
                    text={renderStudyHebrew(verse.hebrew)}
                    showIshMatzliach={false}
                    highlightBegedkefet={options.highlightBegedkefet && options.includeNikud}
                    highContrastNikud={
                      settings.clearNikud && (options.includeNikud || options.includeTropes)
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
                  className={`min-w-0 ${scrollFontClass} text-[#111111]`}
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
                  {!options.hideBoxes && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[#D6D3D1]"
                    />
                  )}
                  {options.includeVerseNumbers && (
                    <span className="relative z-10 mt-1 bg-white px-0.5 font-mono-tabular text-[9px] font-semibold text-[#57534E]">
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
                    {options.swapColumns ? (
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
        </section>
      ))}
    </div>
  );
};
