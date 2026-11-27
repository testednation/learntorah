import React from 'react';
import { TROPE_BY_ID, TROPE_FAMILY_META } from '../data/tropes';
import { ParsedWord, TropeNote } from '../types/torah';

interface SingleTropeContourProps {
  melody: TropeNote[];
  strokeColor?: string;
  height?: number;
}

export const SingleTropeContour: React.FC<SingleTropeContourProps> = ({
  melody,
  strokeColor = 'currentColor',
  height = 44,
}) => {
  const width = 140;
  const padX = 12;
  const padY = 8;

  if (!melody.length) return null;

  const minSemi = 0;
  const maxSemi = 12;
  const totalBeats = melody.reduce((acc, n) => acc + n.beats, 0) || 1;

  let accBeats = 0;
  const points = melody.map((note) => {
    const x = padX + ((accBeats + note.beats * 0.5) / totalBeats) * (width - padX * 2);
    accBeats += note.beats;
    const normY = (note.semitone - minSemi) / (maxSemi - minSemi);
    const y = height - padY - normY * (height - padY * 2);
    return { x, y };
  });

  const pathD = points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-11 w-full overflow-visible"
      role="img"
      aria-label="Melodic pitch contour"
    >
      {/* Subtle tonic & fifth guide lines */}
      <line
        x1={padX}
        y1={height - padY}
        x2={width - padX}
        y2={height - padY}
        stroke="currentColor"
        strokeOpacity="0.14"
        strokeDasharray="2 3"
      />
      <line
        x1={padX}
        y1={height - padY - (5 / 12) * (height - padY * 2)}
        x2={width - padX}
        y2={height - padY - (5 / 12) * (height - padY * 2)}
        stroke="currentColor"
        strokeOpacity="0.14"
        strokeDasharray="2 3"
      />
      <path
        d={pathD}
        fill="none"
        stroke={strokeColor}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {points.map((pt, i) => (
        <circle key={i} cx={pt.x} cy={pt.y} r="3" fill={strokeColor} />
      ))}
    </svg>
  );
};

interface VerseContourProps {
  words: ParsedWord[];
  activeWordIndex: number | null;
  selectedWordIndex: number | null;
  isDark: boolean;
  onSelectWord: (wordIndex: number) => void;
}

export const VerseContour: React.FC<VerseContourProps> = ({
  words,
  activeWordIndex,
  selectedWordIndex,
  isDark,
  onSelectWord,
}) => {
  if (words.length === 0) return null;

  const width = 640;
  const height = 74;
  const padX = 24;
  const padY = 14;

  // Plot RTL right-to-left to match Hebrew reading direction!
  const stepX = words.length > 1 ? (width - padX * 2) / (words.length - 1) : 0;

  const nodes = words.map((word, idx) => {
    const trope = word.primaryTropeId ? TROPE_BY_ID[word.primaryTropeId] : null;
    const avgSemi = trope
      ? trope.melody.reduce((sum, n) => sum + n.semitone, 0) / trope.melody.length
      : 3;
    const x = words.length > 1 ? width - padX - idx * stepX : width / 2;
    const y = height - padY - (Math.min(12, Math.max(0, avgSemi)) / 12) * (height - padY * 2);
    const fam = trope?.family ?? 'servant';
    const famMeta = TROPE_FAMILY_META[fam];
    return {
      idx,
      x,
      y,
      word,
      trope,
      color: isDark ? famMeta.strokeDark : famMeta.strokeLight,
    };
  });

  const polyline = nodes
    .map((n, i) => `${i === 0 ? 'M' : 'L'} ${n.x.toFixed(1)} ${n.y.toFixed(1)}`)
    .join(' ');

  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-center justify-between text-xs text-[#696054] dark:text-[#A69C8E]">
        <span>Melodic Contour (reads right-to-left with Hebrew)</span>
        <span className="font-mono-tabular">
          {activeWordIndex !== null
            ? `Playing word ${activeWordIndex + 1} / ${words.length}`
            : `${words.length} words`}
        </span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-[74px] w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0]/70 dark:border-[#332E27] dark:bg-[#141311]/70"
        role="img"
        aria-label="Verse cantillation pitch contour"
      >
        <line
          x1={padX}
          y1={height - padY}
          x2={width - padX}
          y2={height - padY}
          stroke="currentColor"
          strokeOpacity="0.1"
        />
        <line
          x1={padX}
          y1={height / 2}
          x2={width - padX}
          y2={height / 2}
          stroke="currentColor"
          strokeOpacity="0.08"
          strokeDasharray="3 4"
        />
        <path
          d={polyline}
          fill="none"
          stroke={isDark ? '#A69C8E' : '#8C8173'}
          strokeOpacity="0.45"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        {nodes.map((node) => {
          const isPlaying = activeWordIndex === node.idx;
          const isSelected = selectedWordIndex === node.idx;
          return (
            <g
              key={node.idx}
              className="cursor-pointer"
              onClick={() => onSelectWord(node.idx)}
            >
              {(isPlaying || isSelected) && (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isPlaying ? 10 : 8}
                  fill={node.color}
                  fillOpacity="0.2"
                />
              )}
              <circle
                cx={node.x}
                cy={node.y}
                r={isPlaying ? 5.5 : isSelected ? 4.8 : 3.6}
                fill={node.color}
                stroke={isDark ? '#1E1C19' : '#FFFFFF'}
                strokeWidth="1.5"
              />
              <title>
                {node.word.full} — {node.trope ? node.trope.ashkenazName : 'Connector'}
              </title>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
