import React, { useMemo } from 'react';
import { annotateIshMatzliach } from '../utils/hebrewParser';

interface HebrewRichWordProps {
  text: string;
  showIshMatzliach: boolean;
  highlightBegedkefet?: boolean;
}

/**
 * Renders a Hebrew word with optional Ish Matzliach-style dikduk visual cues
 * and clear Begedkefet (Bet/Vet, Kaf/Chaf, Pey/Fey, Tav/Sav) dagesh cues:
 * - Shva Na: crisp overline bar
 * - Kamatz Katan: dotted underline
 * - Dagesh Chazak: subtle underline accent marking doubled consonant
 * - Hard Begedkefet (בּ, כּ, פּ, תּ): subtle warm-gold highlight so dagesh is
 *   unmistakable at a glance without shifting column alignment
 */
export const HebrewRichWord: React.FC<HebrewRichWordProps> = ({
  text,
  showIshMatzliach,
  highlightBegedkefet = false,
}) => {
  const needsParsing = showIshMatzliach || highlightBegedkefet;

  const clusters = useMemo(
    () => (needsParsing ? annotateIshMatzliach(text) : null),
    [text, needsParsing]
  );

  if (!needsParsing || !clusters) {
    return <>{text}</>;
  }

  return (
    <>
      {clusters.map((cluster, idx) => {
        const showShva = showIshMatzliach && cluster.shvaNa;
        const showKamatz = showIshMatzliach && cluster.kamatzKatan;
        const showDagesh = showIshMatzliach && cluster.dageshChazak && !showKamatz;
        const showHardBg = highlightBegedkefet && cluster.begedkefetHard;
        const showSoftBgTooltip = highlightBegedkefet && cluster.begedkefetSoft;

        if (!showShva && !showKamatz && !showDagesh && !showHardBg && !showSoftBgTooltip) {
          return <React.Fragment key={idx}>{cluster.text}</React.Fragment>;
        }

        const classes: string[] = ['relative inline'];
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

        return (
          <span key={idx} title={titles.join(' · ')} className={classes.join(' ')}>
            {cluster.text}
          </span>
        );
      })}
    </>
  );
};
