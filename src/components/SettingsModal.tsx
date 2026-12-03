import React from 'react';
import { Globe, Moon, RotateCcw, Sparkles, Sun, WifiOff, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { UI_LANGUAGES } from '../i18n/translations';
import { AppSettings, VocalRegister } from '../types/torah';
import { getHebrewFontClass, SCROLL_FONT_OPTIONS } from '../utils/hebrewParser';
import { PAPER_SURFACE_OPTIONS } from '../utils/paperSurfaces';
import { DEFAULT_SETTINGS } from '../utils/storage';
import { NUSACH_OPTIONS } from '../utils/tropeAudio';
import { STUDY_PRESETS, StudyPresetId } from './BeginnerGuideBanner';
import { BeginnerTooltip, StepBadge } from './BeginnerTooltip';
import { HebrewRichWord, NIKUD_CONTRAST_STYLE_OPTIONS } from './HebrewRichWord';
import { LanguageFlagIcon } from './LanguageFlagSwitcher';

interface SettingsModalProps {
  isOpen: boolean;
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onUpdateSettings,
  onClose,
}) => {
  const { t } = useI18n();
  if (!isOpen) return null;

  const presetLabels: Record<StudyPresetId, string> = {
    beginner: t.beginnerGuide.presetBeginner,
    guided: t.beginnerGuide.presetGuided,
    scroll_test: t.beginnerGuide.presetScrollTest,
  };

  const handleToggleStam = () => {
    const next = !settings.useStamFont;
    onUpdateSettings({
      useStamFont: next,
      scrollFont: next ? 'stam' : 'classic',
    });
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
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="practice-settings-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-[#E4DCCB] bg-[#FAF7F0] shadow-2xl dark:border-[#332E27] dark:bg-[#1E1C19]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E4DCCB] bg-[#FFFFFF] px-6 py-4 dark:border-[#332E27] dark:bg-[#141311]">
          <div>
            <h2
              id="practice-settings-title"
              className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2ECE1]"
            >
              {t.settingsModal.title}
            </h2>
            <p className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
              {t.settingsModal.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.settingsModal.done}
            className="rounded-lg p-2 text-[#696054] transition-colors hover:bg-[#F3EDE1] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-6 overflow-y-auto p-6">
          {/* Interface Language Selector */}
          <div className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-4 dark:border-[#332E27] dark:bg-[#141311]">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              <Globe className="h-3.5 w-3.5 text-[#1E3A8A] dark:text-[#60A5FA]" aria-hidden="true" />
              <span>{t.settingsModal.uiLanguage}</span>
            </div>
            <p className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
              {t.settingsModal.uiLanguageDesc}
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
              {UI_LANGUAGES.map((item) => {
                const active = settings.language === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => onUpdateSettings({ language: item.code })}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#1E3A8A] bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#60A5FA] dark:bg-[#60A5FA]/15 dark:text-[#60A5FA]'
                        : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#1C1917] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]'
                    }`}
                  >
                    <LanguageFlagIcon lang={item.code} className="h-3.5 w-5 shrink-0" />
                    <span className="truncate">{item.nativeName}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E4DCCB] pt-3 dark:border-[#332E27]">
              <div>
                <div className="text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                  Parsha &amp; Yom Tov Calendar Schedule
                </div>
                <div className="text-[11px] text-[#696054] dark:text-[#A69C8E]">
                  Controls 1-day vs. 2-day Yom Tov and weekly parsha alignment
                </div>
              </div>
              <div className="inline-flex rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#1E1C19]">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ israelSchedule: false })}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    !settings.israelSchedule
                      ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                      : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E]'
                  }`}
                >
                  Diaspora (חו״ל)
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ israelSchedule: true })}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    settings.israelSchedule
                      ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                      : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E]'
                  }`}
                >
                  Israel (א״י)
                </button>
              </div>
            </div>
          </div>

          {/* Quick Beginner Presets */}
          <div className="rounded-xl border border-[#9A6B26]/30 bg-[#FFFFFF] p-4 dark:border-[#E2B365]/30 dark:bg-[#141311]">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              <Sparkles className="h-3.5 w-3.5 text-[#9A6B26] dark:text-[#E2B365]" aria-hidden="true" />
              <span>{t.settingsModal.quickPresets}</span>
            </div>
            <p className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
              {t.settingsModal.quickPresetsDesc}
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {STUDY_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  title={preset.tagline}
                  onClick={() => onUpdateSettings(preset.settings)}
                  className="rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2 text-start transition-colors hover:border-[#1E3A8A]/50 hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#1E1C19] dark:hover:border-[#60A5FA]/50"
                >
                  <div className="text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                    {presetLabels[preset.id]}
                  </div>
                  <div className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#696054] dark:text-[#A69C8E]">
                    {preset.tagline}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* 1. Script & Typography Section */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#1C1917] dark:text-[#F2ECE1]">
                <StepBadge step={1} active />
                <span>Script &amp; Text Spacing</span>
                <BeginnerTooltip
                  title="Hebrew Script & Spacing"
                  content="Pick the letter style that feels easiest to read. New learners often start with Clear Nikud (Frank), then switch to Ashkenaz, Arizal, Sepharadi, or Yemenite Stam."
                  align="left"
                />
              </h3>
              <button
                type="button"
                onClick={handleResetTypography}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A] hover:underline dark:text-[#60A5FA]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Reset Spacing</span>
              </button>
            </div>

            <div className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-4 dark:border-[#332E27] dark:bg-[#141311]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-1.5">
                    <label
                      htmlFor="setting-stam-font"
                      className="block text-sm font-semibold text-[#1C1917] dark:text-[#F2ECE1]"
                    >
                      Traditional Torah Script (Stam)
                    </label>
                    <BeginnerTooltip
                      title="What is Stam?"
                      content="Stam (סְתָ״ם) is the calligraphic lettering handwritten by a scribe in a Torah scroll. Toggle this off to use standard printed Chumash letters (Clear Nikud)."
                      align="left"
                    />
                  </div>
                  <p className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
                    Choose from 9 collision-free Hebrew scripts: Ashkenaz, Arizal, Sepharadi, Yemenite (Taj), Vilna, Rashi &amp; more
                  </p>
                </div>

                <button
                  id="setting-stam-font"
                  type="button"
                  role="switch"
                  aria-checked={settings.useStamFont}
                  onClick={handleToggleStam}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] dark:focus-visible:outline-[#60A5FA] ${
                    settings.useStamFont
                      ? 'bg-[#1E3A8A] dark:bg-[#60A5FA]'
                      : 'bg-[#D6CCB8] dark:bg-[#332E27]'
                  }`}
                >
                  <span className="sr-only">Stam</span>
                  <span
                    aria-hidden="true"
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform dark:bg-[#141311] ${
                      settings.useStamFont ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* 9-Script Selector Grid */}
              <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-lg bg-[#F3EDE1] p-1.5 dark:bg-[#1E1C19]">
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
                    className={`flex flex-col items-center rounded-md px-2 py-1.5 text-center transition-colors ${
                      settings.scrollFont === opt.id
                        ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                        : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                    }`}
                  >
                    <span
                      dir="rtl"
                      className={`${getHebrewFontClass(opt.id, 'study')} text-base leading-snug`}
                    >
                      {opt.hebrewSample}
                    </span>
                    <span className="mt-0.5 text-[11px] font-medium leading-tight">
                      {opt.shortLabel}
                    </span>
                  </button>
                ))}
              </div>

              {/* Live Typography + High-Contrast Nikud + Ish Matzliach + Bet/Vet Preview */}
              <div
                dir="rtl"
                style={{
                  fontSize: `${Math.round(24 * settings.hebrewFontScale)}px`,
                  letterSpacing: `${settings.hebrewTracking}em`,
                  lineHeight:
                    settings.clearNikud && settings.nikudContrastStyle === 'extra-clear'
                      ? Math.max(settings.hebrewLeading, 2.35)
                      : settings.hebrewLeading,
                  wordSpacing: `${settings.hebrewWordSpacing}em`,
                }}
                className={`mt-3 rounded-lg px-4 py-3 text-right ${
                  settings.clearNikud
                    ? 'text-[#050505] dark:text-[#FFFFFF]'
                    : 'text-[#1C1917] dark:text-[#F2ECE1]'
                } ${
                  settings.hideVerseBoxes
                    ? settings.clearNikud
                      ? 'bg-[#FFFFFF] dark:bg-[#100F0D]'
                      : 'bg-[#FAF7F0]/60 dark:bg-[#1E1C19]/60'
                    : settings.clearNikud
                      ? 'border border-[#E4DCCB] bg-[#FFFFFF] dark:border-[#332E27] dark:bg-[#100F0D]'
                      : 'border border-[#E4DCCB] bg-[#FAF7F0] dark:border-[#332E27] dark:bg-[#1E1C19]'
                } ${getHebrewFontClass(settings.scrollFont, 'study')} ${
                  settings.clearNikud
                    ? `nikud-clarity nikud-style-${settings.nikudContrastStyle}`
                    : ''
                }`}
              >
                <div>
                  <HebrewRichWord
                    text="בְּרֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים אֵ֥ת הַשָּׁמַ֖יִם וְאֵ֥ת הָאָֽרֶץ׃"
                    showIshMatzliach={settings.ishMatzliachMarks}
                    highlightBegedkefet={settings.highlightBegedkefet}
                    highContrastNikud={settings.clearNikud}
                    nikudContrastStyle={settings.nikudContrastStyle}
                    clusterTrackingEm={settings.hebrewTracking}
                  />
                </div>
                <div
                  style={{ marginTop: `${settings.verseSpacing}px` }}
                  className={
                    settings.hideVerseBoxes
                      ? ''
                      : 'border-t border-[#E4DCCB] pt-2 dark:border-[#332E27]'
                  }
                >
                  <HebrewRichWord
                    text="וְהָאָ֗רֶץ הָיְתָ֥ה תֹ֙הוּ֙ וָבֹ֔הוּ וְחֹ֖שֶׁךְ עַל־פְּנֵ֥י תְה֑וֹם׃"
                    showIshMatzliach={settings.ishMatzliachMarks}
                    highlightBegedkefet={settings.highlightBegedkefet}
                    highContrastNikud={settings.clearNikud}
                    nikudContrastStyle={settings.nikudContrastStyle}
                    clusterTrackingEm={settings.hebrewTracking}
                  />
                </div>
              </div>

              {/* Precision Typography Sliders */}
              <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#E4DCCB] pt-4 sm:grid-cols-2 dark:border-[#332E27]">
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <label htmlFor="setting-font-scale" className="font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                      Font Size
                    </label>
                    <span className="font-mono-tabular text-[#696054] dark:text-[#A69C8E]">
                      {Math.round(settings.hebrewFontScale * 100)}% ({Math.round(25 * settings.hebrewFontScale)}px)
                    </span>
                  </div>
                  <input
                    id="setting-font-scale"
                    type="range"
                    min="0.75"
                    max="1.6"
                    step="0.05"
                    value={settings.hebrewFontScale}
                    onChange={(e) => onUpdateSettings({ hebrewFontScale: Number(e.target.value) })}
                    className="w-full cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
                  />
                  <div className="mt-0.5 flex justify-between font-mono-tabular text-[11px] text-[#696054] dark:text-[#A69C8E]">
                    <span>75%</span>
                    <span>100%</span>
                    <span>160%</span>
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <label htmlFor="setting-tracking" className="font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                      Tracking (Letters)
                    </label>
                    <span className="font-mono-tabular text-[#696054] dark:text-[#A69C8E]">
                      {settings.hebrewTracking >= 0 ? '+' : ''}
                      {settings.hebrewTracking.toFixed(2)}em
                    </span>
                  </div>
                  <input
                    id="setting-tracking"
                    type="range"
                    min="-0.02"
                    max="0.16"
                    step="0.01"
                    value={settings.hebrewTracking}
                    onChange={(e) => onUpdateSettings({ hebrewTracking: Number(e.target.value) })}
                    className="w-full cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <label htmlFor="setting-leading" className="font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                      Leading (Line Height)
                    </label>
                    <span className="font-mono-tabular text-[#696054] dark:text-[#A69C8E]">
                      {settings.hebrewLeading.toFixed(2)}×
                    </span>
                  </div>
                  <input
                    id="setting-leading"
                    type="range"
                    min="1.5"
                    max="2.8"
                    step="0.05"
                    value={settings.hebrewLeading}
                    onChange={(e) => onUpdateSettings({ hebrewLeading: Number(e.target.value) })}
                    className="w-full cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <label htmlFor="setting-verse-spacing" className="font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                      Leading Between Verses
                    </label>
                    <span className="font-mono-tabular text-[#696054] dark:text-[#A69C8E]">
                      {settings.verseSpacing}px
                    </span>
                  </div>
                  <input
                    id="setting-verse-spacing"
                    type="range"
                    min="0"
                    max="56"
                    step="2"
                    value={settings.verseSpacing}
                    onChange={(e) => onUpdateSettings({ verseSpacing: Number(e.target.value) })}
                    className="w-full cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
                  />
                  <div className="mt-0.5 flex justify-between font-mono-tabular text-[11px] text-[#696054] dark:text-[#A69C8E]">
                    <span>0px</span>
                    <span>16px</span>
                    <span>56px</span>
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <label htmlFor="setting-word-spacing" className="font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                      Word Spacing
                    </label>
                    <span className="font-mono-tabular text-[#696054] dark:text-[#A69C8E]">
                      {settings.hebrewWordSpacing >= 0 ? '+' : ''}
                      {settings.hebrewWordSpacing.toFixed(2)}em
                    </span>
                  </div>
                  <input
                    id="setting-word-spacing"
                    type="range"
                    min="-0.05"
                    max="0.5"
                    step="0.05"
                    value={settings.hebrewWordSpacing}
                    onChange={(e) => onUpdateSettings({ hebrewWordSpacing: Number(e.target.value) })}
                    className="w-full cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 2. Beginner Reading Aids Section */}
          <section className="space-y-2.5">
            <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#1C1917] dark:text-[#F2ECE1]">
              <StepBadge step={2} active />
              <span>Beginner Reading Aids</span>
              <BeginnerTooltip
                title="Reading Aids"
                content="Visual hints that make vowels, hard vs. soft letters, melody pauses, and Aliyah boundaries much easier to spot while learning."
                align="left"
              />
            </h3>

            <div className="divide-y divide-[#E4DCCB] rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] dark:divide-[#332E27] dark:border-[#332E27] dark:bg-[#141311]">
              {[
                {
                  id: 'setting-begedkefet',
                  label: 'Bet / Vet & Dagesh Clarity (בּ vs ב)',
                  desc: 'Highlight hard dotted letters (Bet בּ, Kaf כּ, Pey פּ, Tav תּ) so they stand out clearly from soft Vet, Chaf, Fey, and Sav',
                  tip: 'A center dot (Dagesh) turns Vet ("v") into Bet ("b") and Fey ("f") into Pey ("p").',
                  checked: settings.highlightBegedkefet,
                  onToggle: () =>
                    onUpdateSettings({ highlightBegedkefet: !settings.highlightBegedkefet }),
                },
                {
                  id: 'setting-clear-nikud',
                  label: 'High-Contrast Nikud Rendering',
                  desc: 'Color-separates vowel dots, dagesh/shin-sin dots, and cantillation tropes against pure black/white letters',
                  tip: 'Makes tiny dots like Shva, Chirik, Cholam, and Bet/Vet dagesh unmistakably clear. Choose from 4 contrast palettes below.',
                  checked: settings.clearNikud,
                  onToggle: () => onUpdateSettings({ clearNikud: !settings.clearNikud }),
                },
                {
                  id: 'setting-ish-matzliach',
                  label: 'Ish Matzliach Dikduk Marks',
                  desc: 'Highlight Shva Na (overline), Kamatz Katan (dotted underline), and Dagesh Chazak inline',
                  tip: 'Named after the famous Tikkun edition that marks vocal Shvas and short Kamatz vowels right inside the text.',
                  checked: settings.ishMatzliachMarks,
                  onToggle: () =>
                    onUpdateSettings({ ishMatzliachMarks: !settings.ishMatzliachMarks }),
                },
                {
                  id: 'setting-trope-colors',
                  label: 'Color-Coded Trope Families',
                  desc: 'Tint words by cantillation hierarchy (Major Stop, Mid-Verse, Sub-Clause, Connector)',
                  tip: 'Colors show where to pause vs. keep flowing smoothly into the next word.',
                  checked: settings.colorCodeTropes,
                  onToggle: () =>
                    onUpdateSettings({ colorCodeTropes: !settings.colorCodeTropes }),
                },
                {
                  id: 'setting-show-aliyot',
                  label: 'Show Aliyot Bar & Inline Markers',
                  desc: 'Display the 7-Aliyah quick-jump strip and inline Aliyah dividers (ראשון through שביעי) inside readings',
                  checked: settings.showAliyot,
                  onToggle: () => onUpdateSettings({ showAliyot: !settings.showAliyot }),
                },
                {
                  id: 'setting-show-english',
                  label: 'Show English Translation',
                  desc: 'Display concise English meaning beneath verses where available',
                  checked: settings.showEnglish,
                  onToggle: () => onUpdateSettings({ showEnglish: !settings.showEnglish }),
                },
                {
                  id: 'setting-highlight-mastery',
                  label: 'Highlight Learning & Review Verses',
                  desc: 'Visually tint and label verses marked as Learning (with extra focus for high-rep verses) or Needs Review in the reading view',
                  checked: settings.highlightMasteryVerses,
                  onToggle: () =>
                    onUpdateSettings({
                      highlightMasteryVerses: !settings.highlightMasteryVerses,
                    }),
                },
                {
                  id: 'setting-inline-word-popover',
                  label: 'Inline Word Inspector Popover',
                  desc: 'Open a compact floating card right beside any clicked word with trope audio, Keri/Ketiv notes, and quick flag controls',
                  checked: settings.inlineWordPopover,
                  onToggle: () =>
                    onUpdateSettings({
                      inlineWordPopover: !settings.inlineWordPopover,
                    }),
                },
              ].map((item) => (
                <label
                  key={item.id}
                  htmlFor={item.id}
                  className="flex cursor-pointer items-center justify-between gap-4 p-4"
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                      <span>{item.label}</span>
                      {item.tip && (
                        <BeginnerTooltip
                          title={item.label}
                          content={item.tip}
                          align="left"
                        />
                      )}
                    </div>
                    <div className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
                      {item.desc}
                    </div>
                  </div>
                  <input
                    id={item.id}
                    type="checkbox"
                    checked={item.checked}
                    onChange={item.onToggle}
                    className="h-4 w-4 shrink-0 rounded border-[#E4DCCB] accent-[#1E3A8A]"
                  />
                </label>
              ))}
            </div>

            {settings.clearNikud && (
              <div className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-4 dark:border-[#332E27] dark:bg-[#141311]">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                      High-Contrast Nikud Style
                    </div>
                    <p className="text-[11px] text-[#696054] dark:text-[#A69C8E]">
                      Choose how vowels (nikud), dagesh/shin-sin dots, and tropes are separated from letters
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {NIKUD_CONTRAST_STYLE_OPTIONS.map((opt) => {
                    const isSelected = settings.nikudContrastStyle === opt.id;
                    const sw = settings.theme === 'dark' ? opt.swatchDark : opt.swatchLight;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdateSettings({ nikudContrastStyle: opt.id })}
                        className={`flex flex-col rounded-lg border p-2.5 text-left transition-colors ${
                          isSelected
                            ? 'border-[#1E3A8A] bg-[#1E3A8A]/8 dark:border-[#60A5FA] dark:bg-[#60A5FA]/14'
                            : 'border-[#E4DCCB] bg-[#FAF7F0]/60 hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#1E1C19] dark:hover:bg-[#26231F]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                            {opt.label}
                          </span>
                          <span className="inline-flex items-center gap-1" aria-hidden="true">
                            <span
                              className="h-2.5 w-2.5 rounded-full border border-black/15 dark:border-white/20"
                              style={{ backgroundColor: sw.letter }}
                            />
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: sw.vowel }}
                            />
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: sw.dagesh }}
                            />
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: sw.trope }}
                            />
                          </span>
                        </div>
                        <span className="mt-1 text-[11px] leading-snug text-[#696054] dark:text-[#A69C8E]">
                          {opt.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* 3. Page Layout & Scrolling Section */}
          <section className="space-y-2.5">
            <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#1C1917] dark:text-[#F2ECE1]">
              <StepBadge step={3} active />
              <span>Page Layout &amp; Scrolling</span>
              <BeginnerTooltip
                title="Page Layout & Scrolling"
                content="Control how the two columns are arranged, whether boxes/borders are shown, and whether scrolling automatically loads the next Torah chapter."
                align="left"
              />
            </h3>

            <div className="divide-y divide-[#E4DCCB] rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] dark:divide-[#332E27] dark:border-[#332E27] dark:bg-[#141311]">
              {[
                {
                  id: 'setting-justify-tikkun',
                  label: 'Justify Two-Column Tikkun',
                  desc: 'Align Torah scroll lines flush left and right like a printed Tikkun book',
                  checked: settings.justifyTikkun,
                  onToggle: () => onUpdateSettings({ justifyTikkun: !settings.justifyTikkun }),
                },
                {
                  id: 'setting-swap-columns',
                  label: 'Switch Tikkun Columns (Scroll Left / Study Right)',
                  desc: 'Swap the left and right positions of the Sefer Torah Scroll and Vocalized Study columns',
                  checked: settings.swapTikkunColumns,
                  onToggle: () =>
                    onUpdateSettings({ swapTikkunColumns: !settings.swapTikkunColumns }),
                },
                {
                  id: 'setting-hide-boxes',
                  label: 'Remove Verse & Clause Boxes',
                  desc: 'Hide row dividers, column borders, and clause boxes for a clean open Tikkun page',
                  checked: settings.hideVerseBoxes,
                  onToggle: () =>
                    onUpdateSettings({ hideVerseBoxes: !settings.hideVerseBoxes }),
                },
                {
                  id: 'setting-infinite-scroll',
                  label: 'Infinite Scroll Through Whole Torah',
                  desc: 'Seamlessly append the next Torah chapter and parsha offline as you scroll down',
                  checked: settings.infiniteScroll,
                  onToggle: () =>
                    onUpdateSettings({ infiniteScroll: !settings.infiniteScroll }),
                },
                {
                  id: 'setting-veil-study',
                  label: 'Veil Study Column by Default',
                  desc: 'Softly blur pointed Hebrew in Two-Column Tikkun so you can test yourself on the scroll side (click to peek)',
                  checked: settings.veilStudyColumn,
                  onToggle: () =>
                    onUpdateSettings({ veilStudyColumn: !settings.veilStudyColumn }),
                },
              ].map((item) => (
                <label
                  key={item.id}
                  htmlFor={item.id}
                  className="flex cursor-pointer items-center justify-between gap-4 p-4"
                >
                  <div>
                    <div className="text-sm font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                      {item.label}
                    </div>
                    <div className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
                      {item.desc}
                    </div>
                  </div>
                  <input
                    id={item.id}
                    type="checkbox"
                    checked={item.checked}
                    onChange={item.onToggle}
                    className="h-4 w-4 shrink-0 rounded border-[#E4DCCB] accent-[#1E3A8A]"
                  />
                </label>
              ))}
            </div>
          </section>

          {/* 4. Audio, Theme & Synagogue Offline Mode */}
          <section className="space-y-3">
            <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#1C1917] dark:text-[#F2ECE1]">
              <StepBadge step={4} active />
              <span>Audio, Appearance &amp; Offline</span>
            </h3>

            <div className="space-y-4 rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-4 dark:border-[#332E27] dark:bg-[#141311]">
              <div>
                <span className="mb-1.5 block text-xs font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                  Cantillation Tradition (Nusach)
                </span>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {NUSACH_OPTIONS.map((opt) => {
                    const active = settings.nusach === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdateSettings({ nusach: opt.id })}
                        className={`flex flex-col rounded-lg border px-3 py-2 text-start transition-colors ${
                          active
                            ? 'border-[#1E3A8A] bg-[#1E3A8A]/8 dark:border-[#60A5FA] dark:bg-[#60A5FA]/14'
                            : 'border-[#E4DCCB] bg-[#FAF7F0]/70 hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#1E1C19] dark:hover:bg-[#26231F]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                            {opt.label}
                          </span>
                          <span
                            dir="rtl"
                            className="text-[11px] text-[#696054] dark:text-[#A69C8E]"
                          >
                            {opt.hebrewLabel}
                          </span>
                        </div>
                        <span className="mt-0.5 text-[11px] leading-snug text-[#696054] dark:text-[#A69C8E]">
                          {opt.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[#E4DCCB] pt-3.5 dark:border-[#332E27]">
                <span className="mb-1.5 block text-xs font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                  Default Vocal Register
                </span>
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#1E1C19]">
                  {(['bass', 'baritone', 'tenor'] as VocalRegister[]).map((reg) => (
                    <button
                      key={reg}
                      type="button"
                      onClick={() => onUpdateSettings({ vocalRegister: reg })}
                      className={`rounded-md py-1.5 text-xs font-medium capitalize transition-colors ${
                        settings.vocalRegister === reg
                          ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs dark:bg-[#26231F] dark:text-[#F2ECE1]'
                          : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                      }`}
                    >
                      {reg}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#E4DCCB] pt-3.5 dark:border-[#332E27]">
                <span className="mb-1.5 block text-xs font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                  Reading Paper Surface
                </span>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {PAPER_SURFACE_OPTIONS.map((surf) => {
                    const active = settings.paperSurface === surf.id;
                    return (
                      <button
                        key={surf.id}
                        type="button"
                        onClick={() =>
                          onUpdateSettings({
                            paperSurface: surf.id,
                            ...(surf.preferredTheme ? { theme: surf.preferredTheme } : {}),
                          })
                        }
                        className={`flex flex-col items-start rounded-lg border p-2 text-start transition-colors ${
                          active
                            ? 'border-[#1E3A8A] bg-[#1E3A8A]/8 dark:border-[#60A5FA] dark:bg-[#60A5FA]/14'
                            : 'border-[#E4DCCB] bg-[#FAF7F0]/60 hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#1E1C19] dark:hover:bg-[#26231F]'
                        }`}
                      >
                        <div
                          className="mb-1.5 flex h-6 w-full items-center justify-center rounded border font-hebrew text-xs font-semibold"
                          style={{
                            backgroundColor: surf.swatchBg,
                            color: surf.swatchText,
                            borderColor: surf.swatchBorder,
                          }}
                        >
                          אבג
                        </div>
                        <span className="text-[11px] font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                          {surf.shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4DCCB] pt-3.5 dark:border-[#332E27]">
                <span className="text-xs font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                  Appearance
                </span>
                <div className="inline-flex rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#1E1C19]">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({
                        theme: 'light',
                        paperSurface:
                          settings.paperSurface === 'obsidian' ? 'klaf' : settings.paperSurface,
                      })
                    }
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      settings.theme === 'light'
                        ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs'
                        : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E]'
                    }`}
                  >
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Parchment</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ theme: 'dark' })}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      settings.theme === 'dark'
                        ? 'bg-[#26231F] text-[#F2ECE1] shadow-xs'
                        : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E]'
                    }`}
                  >
                    <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Dark</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-[#E4DCCB] pt-3.5 dark:border-[#332E27]">
                <div className="flex items-start gap-2">
                  <WifiOff
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#9A6B26] dark:text-[#E2B365]"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-xs font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                      Synagogue Offline Mode
                    </div>
                    <div className="text-[11px] text-[#696054] dark:text-[#A69C8E]">
                      Block external requests and rely solely on cached readings
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  aria-label="Synagogue Offline Mode"
                  checked={settings.synagogueOfflineMode}
                  onChange={() =>
                    onUpdateSettings({
                      synagogueOfflineMode: !settings.synagogueOfflineMode,
                    })
                  }
                  className="h-4 w-4 shrink-0 rounded border-[#E4DCCB] accent-[#9A6B26]"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-[#E4DCCB] bg-[#FFFFFF] px-6 py-3.5 dark:border-[#332E27] dark:bg-[#141311]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#1E3A8A] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#172E6E] dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
          >
            {t.settingsModal.done}
          </button>
        </div>
      </div>
    </div>
  );
};
