import React, { useState } from 'react';
import { BookOpen, Check, Compass, EyeOff, GraduationCap, Sparkles, Volume2, X } from 'lucide-react';
import { AppSettings } from '../types/torah';
import { StepBadge } from './BeginnerTooltip';

export type StudyPresetId = 'beginner' | 'guided' | 'scroll_test';

interface BeginnerGuideBannerProps {
  onApplyPreset: (preset: StudyPresetId, partial: Partial<AppSettings>) => void;
  onDismiss: () => void;
  activePresetNotice?: string | null;
}

export const STUDY_PRESETS: Array<{
  id: StudyPresetId;
  label: string;
  tagline: string;
  settings: Partial<AppSettings>;
}> = [
  {
    id: 'beginner',
    label: '1. First-Time Beginner',
    tagline: 'Clear Nikud font, vowels & trope colors ON, Bet/Vet clarity ON, English ON, larger text',
    settings: {
      layoutMode: 'tikkun',
      practiceMode: 'full',
      scrollFont: 'classic',
      useStamFont: false,
      clearNikud: true,
      nikudContrastStyle: 'extra-clear',
      highlightBegedkefet: true,
      ishMatzliachMarks: true,
      colorCodeTropes: true,
      showAliyot: true,
      showEnglish: true,
      veilStudyColumn: false,
      hebrewFontScale: 1.1,
      hebrewLeading: 2.35,
    },
  },
  {
    id: 'guided',
    label: '2. Classic Tikkun Study',
    tagline: 'Ashkenaz Stam script, side-by-side vocalized Study & Sefer Torah Scroll columns',
    settings: {
      layoutMode: 'tikkun',
      practiceMode: 'full',
      scrollFont: 'stam',
      useStamFont: true,
      clearNikud: true,
      nikudContrastStyle: 'vivid',
      highlightBegedkefet: true,
      ishMatzliachMarks: true,
      colorCodeTropes: true,
      showAliyot: true,
      veilStudyColumn: false,
      hebrewFontScale: 1.0,
      hebrewLeading: 2.2,
    },
  },
  {
    id: 'scroll_test',
    label: '3. Sefer Torah Self-Test',
    tagline: 'Veils the vocalized column so you read straight from the unpointed Torah scroll (click to peek)',
    settings: {
      layoutMode: 'tikkun',
      practiceMode: 'full',
      scrollFont: 'stam',
      useStamFont: true,
      clearNikud: true,
      nikudContrastStyle: 'monochrome',
      veilStudyColumn: true,
      colorCodeTropes: false,
      ishMatzliachMarks: false,
    },
  },
];

const GLOSSARY_ITEMS: Array<{ term: string; hebrew?: string; meaning: string }> = [
  {
    term: 'Tikun Korim',
    hebrew: 'תִּקּוּן קוֹרְאִים',
    meaning:
      'A side-by-side study book showing the vocalized Hebrew with melody marks on one side and the plain Sefer Torah scroll text on the other.',
  },
  {
    term: 'Nikud (Vowels)',
    hebrew: 'נִקּוּד',
    meaning:
      'The dots and dashes under, inside, and above Hebrew letters that tell you how to pronounce each word (omitted inside a real Torah scroll).',
  },
  {
    term: "Ta'amim / Tropes",
    hebrew: 'טְעָמִים',
    meaning:
      'Cantillation marks that show both the traditional melody and the punctuation (where to pause vs. connect words). Click any word to hear its melody.',
  },
  {
    term: 'Aliyah (1–7)',
    hebrew: 'עֲלִיָּה',
    meaning:
      'Each weekly Torah portion (Parsha) is divided into 7 numbered sections called Aliyot, making it easy to learn one manageable section at a time.',
  },
  {
    term: 'Bet / Vet & Dagesh',
    hebrew: 'בּ / ב',
    meaning:
      'A center dot (Dagesh) changes how certain letters sound: Bet (בּ = "b") vs. Vet (ב = "v"), Kaf (כּ = "k") vs. Chaf (כ = "ch"), Pey (פּ = "p") vs. Fey (פ = "f").',
  },
  {
    term: 'Ish Matzliach Marks',
    meaning:
      'Subtle visual cues for tricky grammar rules: Shva Na (pronounced "eh" shva) gets an overline, and Kamatz Katan (short "o" sound) gets a dotted underline.',
  },
  {
    term: 'Veil Study Column',
    meaning:
      'Softly blurs the vocalized Study side so you can practice reading from the real unpointed Torah Scroll column—click any word or verse to peek.',
  },
  {
    term: 'Stam & Script Fonts',
    hebrew: 'סְתָ״ם',
    meaning:
      'Traditional Torah calligraphy styles: Ashkenaz (Beis Yosef), Arizal (Chabad), Sepharadi (Vellish), Yemenite (Taj), plus Clear Nikud for easier learning.',
  },
];

export const BeginnerGuideBanner: React.FC<BeginnerGuideBannerProps> = ({
  onApplyPreset,
  onDismiss,
  activePresetNotice,
}) => {
  const [activeTab, setActiveTab] = useState<'quickstart' | 'glossary'>('quickstart');

  return (
    <section
      aria-label="Beginner Quick-Start Guide"
      className="mb-5 rounded-xl border border-[#9A6B26]/35 bg-[#FFFFFF] p-5 shadow-xs dark:border-[#E2B365]/30 dark:bg-[#1E1C19]"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E4DCCB] pb-3.5 dark:border-[#332E27]">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#9A6B26]/12 text-[#854D0E] dark:bg-[#E2B365]/18 dark:text-[#FCD34D]">
            <GraduationCap className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              New to Torah Reading? Start Here in 4 Easy Steps
            </h2>
            <p className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
              Everything in the toolbar and settings is numbered and grouped so you can learn at your own pace. Look for any{' '}
              <span className="font-semibold text-[#1E3A8A] dark:text-[#60A5FA]">?</span> icon for a plain-English explanation.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="tablist"
            aria-label="Beginner guide sections"
            className="inline-flex rounded-lg bg-[#F3EDE1] p-0.5 dark:bg-[#141311]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'quickstart'}
              onClick={() => setActiveTab('quickstart')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                activeTab === 'quickstart'
                  ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                  : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
              }`}
            >
              4-Step Guide
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'glossary'}
              onClick={() => setActiveTab('glossary')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                activeTab === 'glossary'
                  ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                  : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
              }`}
            >
              Terms Glossary
            </button>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            aria-label="Hide beginner guide"
            title="Hide guide (reopen anytime via the Guide button in step 4)"
            className="inline-flex items-center gap-1 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1.5 text-xs font-medium text-[#696054] transition-colors hover:bg-[#F3EDE1] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Hide</span>
          </button>
        </div>
      </div>

      {activeTab === 'quickstart' ? (
        <div className="mt-4 space-y-4">
          {/* 4 Numbered Learning Steps */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-[#E4DCCB] bg-[#FAF7F0]/75 p-3 dark:border-[#332E27] dark:bg-[#141311]/70">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                <StepBadge step={1} active />
                <BookOpen className="h-3.5 w-3.5 text-[#1E3A8A] dark:text-[#60A5FA]" aria-hidden="true" />
                <span>Pick a Passage</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                You open automatically on this week&apos;s Parsha. Click <strong>Whole Torah</strong> or an <strong>Aliyah (1–7)</strong> to focus on just one short section.
              </p>
            </div>

            <div className="rounded-lg border border-[#E4DCCB] bg-[#FAF7F0]/75 p-3 dark:border-[#332E27] dark:bg-[#141311]/70">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                <StepBadge step={2} active />
                <Volume2 className="h-3.5 w-3.5 text-[#1E3A8A] dark:text-[#60A5FA]" aria-hidden="true" />
                <span>Click Any Word to Hear It</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                Read the vocalized <strong>Study</strong> column first. Click any Hebrew word to hear its cantillation melody and see its pronunciation cues on the right.
              </p>
            </div>

            <div className="rounded-lg border border-[#E4DCCB] bg-[#FAF7F0]/75 p-3 dark:border-[#332E27] dark:bg-[#141311]/70">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                <StepBadge step={3} active />
                <EyeOff className="h-3.5 w-3.5 text-[#9A6B26] dark:text-[#E2B365]" aria-hidden="true" />
                <span>Test on the Scroll Side</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                When ready, click <strong>Veil Study</strong> (or press <kbd className="rounded border border-[#E4DCCB] px-1 font-mono-tabular text-[10px] dark:border-[#332E27]">V</kbd>) to blur the vowels and read from the unpointed Sefer Torah column.
              </p>
            </div>

            <div className="rounded-lg border border-[#E4DCCB] bg-[#FAF7F0]/75 p-3 dark:border-[#332E27] dark:bg-[#141311]/70">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                <StepBadge step={4} active />
                <Compass className="h-3.5 w-3.5 text-[#166534] dark:text-[#4ADE80]" aria-hidden="true" />
                <span>Pin &amp; Scroll Easily</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                Pin tricky verses (<kbd className="rounded border border-[#E4DCCB] px-1 font-mono-tabular text-[10px] dark:border-[#332E27]">P</kbd>) to jump back fast, and use <kbd className="rounded border border-[#E4DCCB] px-1 font-mono-tabular text-[10px] dark:border-[#332E27]">↑</kbd>/<kbd className="rounded border border-[#E4DCCB] px-1 font-mono-tabular text-[10px] dark:border-[#332E27]">↓</kbd> or <kbd className="rounded border border-[#E4DCCB] px-1 font-mono-tabular text-[10px] dark:border-[#332E27]">Space</kbd> to scroll seamlessly.
              </p>
            </div>
          </div>

          {/* One-Click Experience Presets */}
          <div className="flex flex-col gap-2.5 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-[#332E27] dark:bg-[#141311]">
            <div className="flex items-center gap-2 text-xs">
              <Sparkles className="h-4 w-4 shrink-0 text-[#9A6B26] dark:text-[#E2B365]" aria-hidden="true" />
              <div>
                <span className="font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                  One-Click Setup:
                </span>{' '}
                <span className="text-[#696054] dark:text-[#A69C8E]">
                  Pick a ready-made preset instead of tweaking individual toggles.
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {STUDY_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  title={preset.tagline}
                  onClick={() => onApplyPreset(preset.id, preset.settings)}
                  className="inline-flex items-center gap-1 rounded-md border border-[#E4DCCB] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#1E3A8A]/50 hover:text-[#1E3A8A] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:border-[#60A5FA]/50 dark:hover:text-[#60A5FA]"
                >
                  <span>{preset.label}</span>
                </button>
              ))}
            </div>
          </div>

          {activePresetNotice && (
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#166534] dark:text-[#4ADE80]">
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{activePresetNotice}</span>
            </div>
          )}
        </div>
      ) : (
        /* Beginner Terms Glossary */
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {GLOSSARY_ITEMS.map((item) => (
            <div
              key={item.term}
              className="rounded-lg border border-[#E4DCCB] bg-[#FAF7F0]/75 p-3 dark:border-[#332E27] dark:bg-[#141311]/70"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                  {item.term}
                </span>
                {item.hebrew && (
                  <span
                    dir="rtl"
                    className="font-hebrew-study-classic text-sm text-[#854D0E] dark:text-[#FCD34D]"
                  >
                    {item.hebrew}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                {item.meaning}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
