import { PaperSurface } from '../types/torah';

export interface PaperSurfaceOption {
  id: PaperSurface;
  label: string;
  shortLabel: string;
  description: string;
  swatchBg: string;
  swatchText: string;
  swatchBorder: string;
  /** Container classes for the primary reading stage */
  stageClasses: string;
  /** Subtle inner surface classes for verse rows/headers */
  headerBarClasses: string;
  /** Recommended app theme pairing */
  preferredTheme?: 'light' | 'dark';
}

export const PAPER_SURFACE_OPTIONS: PaperSurfaceOption[] = [
  {
    id: 'klaf',
    label: 'Warm Klaf Parchment',
    shortLabel: 'Klaf',
    description: 'Traditional soft cream parchment with warm archival contrast',
    swatchBg: '#FAF7F0',
    swatchText: '#1C1917',
    swatchBorder: '#E4DCCB',
    stageClasses: 'bg-[#FFFFFF] border-[#E4DCCB] text-[#1C1917] dark:bg-[#1E1C19] dark:border-[#332E27] dark:text-[#F2ECE1]',
    headerBarClasses: 'bg-[#FAF7F0]/75 border-[#E4DCCB] dark:bg-[#141311]/75 dark:border-[#332E27]',
  },
  {
    id: 'chumash',
    label: 'Crisp Chumash White',
    shortLabel: 'Chumash',
    description: 'High-contrast pure white book paper for sharp vowel clarity',
    swatchBg: '#FFFFFF',
    swatchText: '#0A0A0A',
    swatchBorder: '#D4D4D8',
    stageClasses: 'bg-[#FFFFFF] border-[#D4D4D8] text-[#09090B] dark:bg-[#18181B] dark:border-[#2E2E34] dark:text-[#FAFAFA]',
    headerBarClasses: 'bg-[#F8FAFC] border-[#D4D4D8] dark:bg-[#111114] dark:border-[#2E2E34]',
    preferredTheme: 'light',
  },
  {
    id: 'sepia',
    label: 'Low-Glare Sepia',
    shortLabel: 'Sepia',
    description: 'Mellow antique amber paper that reduces eye strain under bright lights',
    swatchBg: '#F4EAD5',
    swatchText: '#2A1F14',
    swatchBorder: '#D8C5A0',
    stageClasses: 'bg-[#F7EFE0] border-[#D8C5A0] text-[#2A1F14] dark:bg-[#221D16] dark:border-[#3E3426] dark:text-[#EFE4D2]',
    headerBarClasses: 'bg-[#EFE3CA]/80 border-[#D8C5A0] dark:bg-[#1A1610]/85 dark:border-[#3E3426]',
    preferredTheme: 'light',
  },
  {
    id: 'obsidian',
    label: 'Obsidian AMOLED Night',
    shortLabel: 'Obsidian',
    description: 'True pitch-black OLED reading surface for late-night practice',
    swatchBg: '#09090B',
    swatchText: '#F4F1EA',
    swatchBorder: '#27272A',
    stageClasses: 'bg-[#09090B] border-[#27272A] text-[#F4F1EA] dark:bg-[#09090B] dark:border-[#27272A] dark:text-[#F4F1EA]',
    headerBarClasses: 'bg-[#121215] border-[#27272A] dark:bg-[#121215] dark:border-[#27272A]',
    preferredTheme: 'dark',
  },
];

export function getPaperSurfaceOption(surface: PaperSurface): PaperSurfaceOption {
  return PAPER_SURFACE_OPTIONS.find((s) => s.id === surface) ?? PAPER_SURFACE_OPTIONS[0];
}
