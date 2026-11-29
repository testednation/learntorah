import React, { useMemo } from 'react';
import { NikudContrastStyle } from '../types/torah';
import { annotateIshMatzliach } from '../utils/hebrewParser';

export interface NikudStyleOption {
  id: NikudContrastStyle;
  label: string;
  shortLabel: string;
  description: string;
  swatchLight: { letter: string; vowel: string; dagesh: string; trope: string };
  swatchDark: { letter: string; vowel: string; dagesh: string; trope: string };
}

export const NIKUD_CONTRAST_STYLE_OPTIONS: NikudStyleOption[] = [
  {
    id: 'vivid',
    label: 'Ruby Vowels',
    shortLabel: 'Ruby',
    description: 'Pure black/white letters · Ruby vowels · Amber dagesh · Blue tropes',
    swatchLight: { letter: '#050505', vowel: '#C81E1E', dagesh: '#B45309', trope: '#0369A1' },
    swatchDark: { letter: '#FFFFFF', vowel: '#FDE047', dagesh: '#FB923C', trope: '#38BDF8' },
  },
  {
    id: 'cobalt',
    label: 'Cobalt Vowels',
    shortLabel: 'Cobalt',
    description: 'Pure black/white letters · Cobalt vowels · Crimson dagesh · Gold tropes',
    swatchLight: { letter: '#050505', vowel: '#1D4ED8', dagesh: '#BE123C', trope: '#92400E' },
    swatchDark: { letter: '#FFFFFF', vowel: '#60A5FA', dagesh: '#FB7185', trope: '#FBBF24' },
  },
  {
    id: 'extra-clear',
    label: 'Extra-Clear Dots',
    shortLabel: 'Extra Clear',
    description: 'Boldened vowel & dagesh dots with extra breathing room between letters',
    swatchLight: { letter: '#050505', vowel: '#B91C1C', dagesh: '#B45309', trope: '#0369A1' },
    swatchDark: { letter: '#FFFFFF', vowel: '#FEF08A', dagesh: '#FDBA74', trope: '#7DD3FC' },
  },
  {
    id: 'monochrome',
    label: 'Pure B&W Ink',
    shortLabel: 'B&W Ink',
    description: 'Traditional single-ink look with maximum contrast and crisper vowel dots',
    swatchLight: { letter: '#000000', vowel: '#000000', dagesh: '#000000', trope: '#1F2937' },
    swatchDark: { letter: '#FFFFFF', vowel: '#FFFFFF', dagesh: '#FFFFFF', trope: '#E5E7EB' },
  },
];

/**
 * HarfBuzz engines (Chrome, Edge, Firefox, Android, Brave, Arc) shape Hebrew
 * OpenType GPOS `mark` & `mkmk` anchors cleanly across pure-color <span> boundaries.
 * WebKit/Safari can occasionally detach combining marks across spans in certain fonts,
 * so we keep Safari clusters intact as single text nodes with crisp contrast styling.
 */
const SUPPORTS_CROSS_SPAN_MARK_COLORING: boolean = (() => {
  if (typeof navigator === 'undefined') return true;
  const ua = navigator.userAgent || '';
  const isSafariOnly = /safari/i.test(ua) && !/chrome|chromium|crios|edg|opr|fxios|android/i.test(ua);
  return !isSafariOnly;
})();

type MarkKind = 'base' | 'dagesh' | 'vowel' | 'trope';

function classifyCodePoint(cp: number): MarkKind {
  // Dagesh / Mappik / Shuruk (U+05BC) and Shin/Sin dots (U+05C1, U+05C2)
  if (cp === 0x05bc || cp === 0x05c1 || cp === 0x05c2) {
    return 'dagesh';
  }
  // Nikud vowels (U+05B0–U+05BB), Meteg/Siluk (U+05BD), Rafe (U+05BF), Kamatz Katan (U+05C7), Upper/Lower dots
  if (
    (cp >= 0x05b0 && cp <= 0x05bb) ||
    cp === 0x05bd ||
    cp === 0x05bf ||
    cp === 0x05c4 ||
    cp === 0x05c5 ||
    cp === 0x05c7
  ) {
    return 'vowel';
  }
  // Cantillation tropes / Ta'amim (U+0591–U+05AF)
  if (cp >= 0x0591 && cp <= 0x05af) {
    return 'trope';
  }
  return 'base';
}

interface MarkSegment {
  kind: MarkKind;
  text: string;
}

/**
 * Splits a single Hebrew grapheme cluster into contiguous runs of base letter,
 * dagesh/shin-sin dots, nikud vowels, and cantillation tropes without reordering
 * any Unicode codepoints.
 */
function segmentClusterMarks(clusterText: string): MarkSegment[] {
  const segments: MarkSegment[] = [];
  for (const ch of clusterText) {
    const cp = ch.codePointAt(0);
    const kind: MarkKind = cp === undefined ? 'base' : classifyCodePoint(cp);
    const prev = segments[segments.length - 1];
    if (prev && prev.kind === kind) {
      prev.text += ch;
    } else {
      segments.push({ kind, text: ch });
    }
  }
  return segments;
}

function renderColorizedClusterText(clusterText: string): React.ReactNode {
  const segments = segmentClusterMarks(clusterText);
  if (segments.length <= 1) {
    return clusterText;
  }

  return segments.map((seg, sIdx) => {
    if (seg.kind === 'base') {
      return <React.Fragment key={sIdx}>{seg.text}</React.Fragment>;
    }
    const markClass =
      seg.kind === 'dagesh'
        ? 'hc-mark-dagesh'
        : seg.kind === 'vowel'
          ? 'hc-mark-vowel'
          : 'hc-mark-trope';
    return (
      <span key={sIdx} className={markClass}>
        {seg.text}
      </span>
    );
  });
}

interface HebrewRichWordProps {
  text: string;
  showIshMatzliach: boolean;
  highlightBegedkefet?: boolean;
  highContrastNikud?: boolean;
  nikudContrastStyle?: NikudContrastStyle;
  /** Optional base letter tracking in em so inter-cluster spacing stays crisp when HC Nikud sets inner letter-spacing: 0 */
  clusterTrackingEm?: number;
}

/**
 * Renders a Hebrew word with:
 * - High-Contrast Nikud (color-separated & crisply bolded vowel dots, dagesh/shin-sin dots, and tropes)
 * - Optional Ish Matzliach-style dikduk visual cues (Shva Na overline, Kamatz Katan dotted underline, Dagesh Chazak)
 * - Optional Begedkefet (Bet/Vet, Kaf/Chaf, Pey/Fey, Tav/Sav) hard-letter dagesh highlights
 */
export const HebrewRichWord: React.FC<HebrewRichWordProps> = ({
  text,
  showIshMatzliach,
  highlightBegedkefet = false,
  highContrastNikud = false,
  nikudContrastStyle = 'vivid',
  clusterTrackingEm,
}) => {
  const useCrossSpanColoring = highContrastNikud && SUPPORTS_CROSS_SPAN_MARK_COLORING;
  const needsParsing = showIshMatzliach || highlightBegedkefet || useCrossSpanColoring;

  const clusters = useMemo(
    () => (needsParsing ? annotateIshMatzliach(text) : null),
    [text, needsParsing]
  );

  if (!needsParsing || !clusters) {
    return <>{text}</>;
  }

  const extraBreathEm =
    highContrastNikud && nikudContrastStyle === 'extra-clear'
      ? 0.045
      : highContrastNikud
        ? 0.015
        : 0;
  const effectiveGapEm = (clusterTrackingEm ?? 0.03) + extraBreathEm;

  return (
    <>
      {clusters.map((cluster, idx) => {
        const showShva = showIshMatzliach && cluster.shvaNa;
        const showKamatz = showIshMatzliach && cluster.kamatzKatan;
        const showDagesh = showIshMatzliach && cluster.dageshChazak && !showKamatz;
        const showHardBg = highlightBegedkefet && cluster.begedkefetHard;
        const showSoftBgTooltip = highlightBegedkefet && cluster.begedkefetSoft;
        const hasCombiningMarks = cluster.text.length > cluster.base.length;
        const shouldColorizeMarks = useCrossSpanColoring && hasCombiningMarks;

        const hasAnyStyling =
          showShva ||
          showKamatz ||
          showDagesh ||
          showHardBg ||
          showSoftBgTooltip ||
          shouldColorizeMarks;

        if (!hasAnyStyling) {
          if (useCrossSpanColoring && idx < clusters.length - 1 && cluster.base !== ' ') {
            return (
              <span
                key={idx}
                className="hc-cluster"
                style={{ marginInlineEnd: `${effectiveGapEm}em` }}
              >
                {cluster.text}
              </span>
            );
          }
          return <React.Fragment key={idx}>{cluster.text}</React.Fragment>;
        }

        const classes: string[] = ['relative inline'];
        if (useCrossSpanColoring) {
          classes.push('hc-cluster');
        }
        const titles: string[] = [];

        if (showHardBg) {
          classes.push(
            'rounded-[3px] bg-[#9A6B26]/20 ring-1 ring-inset ring-[#9A6B26]/35 dark:bg-[#E2B365]/25 dark:ring-[#E2B365]/45'
          );
          if (cluster.letterHint) titles.push(cluster.letterHint);
        } else if (showSoftBgTooltip && cluster.letterHint) {
          titles.push(cluster.letterHint);
        }

        if (showShva) {
          classes.push(
            'decoration-[#1E3A8A] dark:decoration-[#60A5FA] overline decoration-[1.5px]'
          );
          titles.push('Shva Na (pronounced)');
        }
        if (showKamatz) {
          classes.push(
            'underline decoration-dotted decoration-[#9A6B26] dark:decoration-[#E2B365] decoration-[2px] underline-offset-[5px]'
          );
          titles.push('Kamatz Katan (short "o")');
        }
        if (showDagesh) {
          classes.push(
            'underline decoration-solid decoration-[#881337]/60 dark:decoration-[#FB7185]/70 decoration-[1.5px] underline-offset-[4px]'
          );
          titles.push('Dagesh Chazak (doubled letter)');
        }

        const clusterStyle: React.CSSProperties | undefined =
          useCrossSpanColoring && idx < clusters.length - 1 && cluster.base !== ' '
            ? { marginInlineEnd: `${effectiveGapEm}em` }
            : undefined;

        return (
          <span
            key={idx}
            title={titles.length > 0 ? titles.join(' · ') : undefined}
            style={clusterStyle}
            className={classes.join(' ')}
          >
            {shouldColorizeMarks ? renderColorizedClusterText(cluster.text) : cluster.text}
          </span>
        );
      })}
    </>
  );
};
