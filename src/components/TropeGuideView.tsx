import React, { useEffect, useState } from 'react';
import { BookOpen, Headphones, Play, Square, Volume2 } from 'lucide-react';
import { TROPE_FAMILY_META, TROPES } from '../data/tropes';
import { useI18n } from '../i18n/I18nContext';
import { AppSettings, TropeFamily, VocalRegister } from '../types/torah';
import { NUSACH_OPTIONS, tropeAudio } from '../utils/tropeAudio';
import { SingleTropeContour } from './MelodicContour';
import { TropeEarQuiz } from './TropeEarQuiz';

interface TropeGuideViewProps {
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
}

const FAMILY_FILTERS: Array<{ id: 'all' | TropeFamily; label: string }> = [
  { id: 'all', label: 'All Tropes' },
  { id: 'emperor', label: '◆ Major Stops' },
  { id: 'king', label: '▲ Mid-Verse' },
  { id: 'duke', label: '● Sub-Clauses' },
  { id: 'servant', label: '─ Connectors' },
];

export const TropeGuideView: React.FC<TropeGuideViewProps> = ({ settings, onUpdateSettings }) => {
  const { t } = useI18n();
  const [guideTab, setGuideTab] = useState<'reference' | 'quiz'>('reference');
  const [familyFilter, setFamilyFilter] = useState<'all' | TropeFamily>('all');
  const [playingTropeId, setPlayingTropeId] = useState<string | null>(null);
  const isDark = settings.theme === 'dark';

  const registerLabels: Record<VocalRegister, string> = {
    bass: t.studio.bass,
    baritone: t.studio.baritone,
    tenor: t.studio.tenor,
  };

  useEffect(() => {
    return () => {
      tropeAudio.stop();
    };
  }, []);

  const filteredTropes =
    familyFilter === 'all' ? TROPES : TROPES.filter((t) => t.family === familyFilter);

  const handlePlayTrope = (tropeId: string) => {
    if (playingTropeId === tropeId) {
      tropeAudio.stop();
      setPlayingTropeId(null);
      return;
    }
    setPlayingTropeId(tropeId);
    tropeAudio.playTrope(tropeId, {
      tempo: settings.tempo,
      register: settings.vocalRegister,
      nusach: settings.nusach,
      onComplete: () => setPlayingTropeId(null),
    });
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Audio Register Controls */}
      <div className="mb-8 flex flex-col justify-between gap-6 border-b border-[#E4DCCB] pb-6 lg:flex-row lg:items-end dark:border-[#332E27]">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
            {t.views.tropeTitle}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#696054] dark:text-[#A69C8E]">
            {t.views.tropeSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[#696054] dark:text-[#A69C8E]">
              Nusach:
            </span>
            <div className="inline-flex rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#1E1C19]">
              {NUSACH_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  title={opt.description}
                  onClick={() => onUpdateSettings({ nusach: opt.id })}
                  className={`rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    settings.nusach === opt.id
                      ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                      : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                  }`}
                >
                  {opt.shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[#696054] dark:text-[#A69C8E]">
              {t.views.register}:
            </span>
            <div className="inline-flex rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#1E1C19]">
              {(['bass', 'baritone', 'tenor'] as VocalRegister[]).map((reg) => (
                <button
                  key={reg}
                  type="button"
                  onClick={() => onUpdateSettings({ vocalRegister: reg })}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    settings.vocalRegister === reg
                      ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs dark:bg-[#26231F] dark:text-[#F2ECE1]'
                      : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                  }`}
                >
                  {registerLabels[reg]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="guide-tempo"
              className="text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
            >
              {t.views.speed}:
            </label>
            <input
              id="guide-tempo"
              type="range"
              min="0.6"
              max="1.4"
              step="0.1"
              value={settings.tempo}
              onChange={(e) => onUpdateSettings({ tempo: Number(e.target.value) })}
              className="w-24 cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
            />
            <span className="font-mono-tabular text-xs font-medium text-[#1C1917] dark:text-[#F2ECE1]">
              {settings.tempo.toFixed(1)}x
            </span>
          </div>
        </div>
      </div>

      {/* Mode Switcher: Reference Library vs. Interactive Ear-Training Quiz */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Trope guide mode"
          className="inline-flex rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#1E1C19]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={guideTab === 'reference'}
            onClick={() => setGuideTab('reference')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              guideTab === 'reference'
                ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reference Library</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={guideTab === 'quiz'}
            onClick={() => setGuideTab('quiz')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              guideTab === 'quiz'
                ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
            }`}
          >
            <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ear-Training Quiz</span>
          </button>
        </div>
      </div>

      {guideTab === 'quiz' ? (
        <TropeEarQuiz settings={settings} />
      ) : (
        <>
      {/* Hierarchy Overview Row */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(['emperor', 'king', 'duke', 'servant'] as TropeFamily[]).map((fam) => {
          const meta = TROPE_FAMILY_META[fam];
          return (
            <div
              key={fam}
              className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-4 dark:border-[#332E27] dark:bg-[#1E1C19]"
            >
              <div
                className={`text-sm font-semibold ${isDark ? meta.darkText : meta.lightText}`}
              >
                {meta.glyph} {meta.label}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                {meta.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Interactive Filter Tabs */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter tropes by hierarchy"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#1E1C19]"
        >
          {FAMILY_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={familyFilter === f.id}
              onClick={() => setFamilyFilter(f.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                familyFilter === f.id
                  ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                  : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
              }`}
            >
              {f.id === 'all' ? t.views.allTropes : f.label}
            </button>
          ))}
        </div>

        <span className="font-mono-tabular text-xs text-[#696054] dark:text-[#A69C8E]">
          Showing {filteredTropes.length} cantillation marks
        </span>
      </div>

      {/* Trope Reference Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredTropes.map((trope) => {
          const famMeta = TROPE_FAMILY_META[trope.family];
          const isPlaying = playingTropeId === trope.id;

          return (
            <article
              key={trope.id}
              className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                isPlaying
                  ? 'border-[#1E3A8A] bg-[#FFFFFF] ring-1 ring-[#1E3A8A]/30 dark:border-[#60A5FA] dark:bg-[#1E1C19] dark:ring-[#60A5FA]/30'
                  : 'border-[#E4DCCB] bg-[#FFFFFF] dark:border-[#332E27] dark:bg-[#1E1C19]'
              }`}
            >
              <div>
                {/* Top row: Names + Enlarged Symbol */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                      {trope.ashkenazName}
                    </h2>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[#696054] dark:text-[#A69C8E]">
                      <span
                        className={`font-medium ${isDark ? famMeta.darkText : famMeta.lightText}`}
                      >
                        {trope.familyGlyph} {trope.familyLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{trope.pauseStrength}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      dir="rtl"
                      className={`font-hebrew-study text-4xl leading-none ${
                        isDark ? famMeta.darkText : famMeta.lightText
                      }`}
                    >
                      {trope.symbolSample}
                    </div>
                    <div
                      dir="rtl"
                      className="mt-1 font-hebrew-study text-xs text-[#696054] dark:text-[#A69C8E]"
                    >
                      {trope.hebrewName}
                    </div>
                  </div>
                </div>

                {/* Contour */}
                <div className="my-3.5 rounded-lg border border-[#E4DCCB]/70 bg-[#FAF7F0]/70 px-3 py-1.5 dark:border-[#332E27] dark:bg-[#141311]/70">
                  <SingleTropeContour
                    melody={trope.melody}
                    strokeColor={isDark ? famMeta.strokeDark : famMeta.strokeLight}
                  />
                </div>

                {/* Explanations */}
                <p className="text-sm leading-relaxed text-[#1C1917] dark:text-[#F2ECE1]">
                  {trope.shortSummary}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                  <strong className="font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                    Chabad Note:{' '}
                  </strong>
                  {trope.chabadTip}
                </p>
              </div>

              {/* Footer: Example Word + Play Button */}
              <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#E4DCCB] pt-3.5 dark:border-[#332E27]">
                <div>
                  <span
                    dir="rtl"
                    className="font-hebrew-study text-xl text-[#1C1917] dark:text-[#F2ECE1]"
                  >
                    {trope.exampleWord}
                  </span>
                  <span className="ml-2 text-xs text-[#696054] dark:text-[#A69C8E]">
                    {trope.exampleRef}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handlePlayTrope(trope.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isPlaying
                      ? 'bg-[#1E3A8A] text-white dark:bg-[#60A5FA] dark:text-[#141311]'
                      : 'border border-[#E4DCCB] bg-[#FAF7F0] text-[#1E3A8A] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#60A5FA] dark:hover:bg-[#26231F]'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                      <span>Stop</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                      <span>Play Motif</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Beginner Tip Footer Note */}
      <div className="mt-8 flex items-start gap-3 rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-5 text-sm text-[#696054] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E]">
        <Volume2 className="mt-0.5 h-5 w-5 shrink-0 text-[#9A6B26] dark:text-[#E2B365]" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong className="font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
            Daily Learning Tip:{' '}
          </strong>
          Start by mastering just six foundational marks—<em>Mercho, Tifcho, Munach, Esnachta, Zakef Koton,</em> and <em>Sof Posuk</em>. Those six tropes account for more than 60% of the words in a typical weekly parsha.
        </p>
      </div>
        </>
      )}
    </div>
  );
};
