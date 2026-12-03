import { TROPE_BY_ID } from '../data/tropes';
import { TorahReading } from '../types/torah';
import { annotateIshMatzliach, parseHebrewVerse, stripToScroll } from './hebrewParser';

export type TrickyCategory = 'keri-ketiv' | 'rare-trope' | 'dikduk';

export interface TrickyWordHit {
  id: string;
  category: TrickyCategory;
  verseIndex: number; // index within activeReading.verses (base stream)
  wordIndex: number;
  chapter: number;
  verse: number;
  hebrewWord: string;
  scrollWord: string;
  title: string;
  explanation: string;
  tropeId?: string;
}

interface ScribalSpecialEntry {
  book: TorahReading['book'];
  chapter: number;
  verse: number;
  scrollMatch: string;
  title: string;
  explanation: string;
}

/**
 * Curated Masoretic Keri/Ketiv, Oversized/Undersized Letters (Otiyot Gedolot/Ketannot),
 * and Dotted Words (Nekudot) across the Five Books of Moses.
 */
const TORAH_SCRIBAL_NOTES: ScribalSpecialEntry[] = [
  {
    book: 'Bereshit',
    chapter: 1,
    verse: 1,
    scrollMatch: 'בראשית',
    title: 'Large Bet (ב׳ רבתי)',
    explanation: 'The opening Bet of the Torah is written oversized in the Sefer Torah scroll.',
  },
  {
    book: 'Bereshit',
    chapter: 2,
    verse: 4,
    scrollMatch: 'בהבראם',
    title: 'Small Hei (ה׳ זעירא)',
    explanation: 'The Hei in בְּהִבָּרְאָם is written undersized in the Sefer Torah.',
  },
  {
    book: 'Bereshit',
    chapter: 8,
    verse: 17,
    scrollMatch: 'הוצא',
    title: 'Keri / Ketiv (הוֹצֵא / הַיְצֵא)',
    explanation: 'Written הוצא (with a Vav) in the scroll, read הַיְצֵא ("haytze" — bring out).',
  },
  {
    book: 'Bereshit',
    chapter: 16,
    verse: 5,
    scrollMatch: 'ביניך',
    title: 'Extraordinary Dot (נקודה על יו״ד)',
    explanation: 'The second Yud carries a scribal dot above it in the Sefer Torah; read normally as בֵּינֶיךָ.',
  },
  {
    book: 'Bereshit',
    chapter: 18,
    verse: 9,
    scrollMatch: 'אליו',
    title: 'Dotted Letters (אליו)',
    explanation: 'Dots appear above Alef, Yud, and Vav in the scroll; pronounce normally as אֵלָיו.',
  },
  {
    book: 'Bereshit',
    chapter: 19,
    verse: 16,
    scrollMatch: 'ויתמהמה',
    title: 'Rare Shalshelet (שַׁלְשֶׁלֶת)',
    explanation: 'One of only four Shalshelet tropes in the entire Torah — lingers with a triple rising trill.',
  },
  {
    book: 'Bereshit',
    chapter: 23,
    verse: 2,
    scrollMatch: 'ולבכתה',
    title: 'Small Kaf (כ׳ זעירא)',
    explanation: 'The Kaf in וְלִבְכֹּתָהּ is written small in the scroll.',
  },
  {
    book: 'Bereshit',
    chapter: 24,
    verse: 12,
    scrollMatch: 'ויאמר',
    title: 'Rare Shalshelet (שַׁלְשֶׁלֶת)',
    explanation: 'Second of four Shalshelet cantillation marks in the Torah (Eliezer\'s prayer).',
  },
  {
    book: 'Bereshit',
    chapter: 27,
    verse: 29,
    scrollMatch: 'וישתחו',
    title: 'Keri / Ketiv (וְיִשְׁתַּחֲווּ)',
    explanation: 'Written with one Vav in the scroll; pronounced plural וְיִשְׁתַּחֲווּ.',
  },
  {
    book: 'Bereshit',
    chapter: 33,
    verse: 4,
    scrollMatch: 'וישקהו',
    title: 'Dotted Word (וַיִּשָּׁקֵהוּ)',
    explanation: 'All six letters carry scribal dots above them in the scroll.',
  },
  {
    book: 'Bereshit',
    chapter: 39,
    verse: 8,
    scrollMatch: 'וימאן',
    title: 'Rare Shalshelet (שַׁלְשֶׁלֶת)',
    explanation: 'Third of four Shalshelet marks in the Torah (Yosef\'s refusal).',
  },
  {
    book: 'Shemot',
    chapter: 15,
    verse: 1,
    scrollMatch: 'אז',
    title: 'Shirat HaYam (שירת הים)',
    explanation: 'Song of the Sea is written in brick-over-mortar layout and chanted with the special Shirah melody.',
  },
  {
    book: 'Shemot',
    chapter: 21,
    verse: 8,
    scrollMatch: 'לא',
    title: 'Keri / Ketiv (לֹא → לוֹ)',
    explanation: 'Written לא (with Alef) in the scroll, read לוֹ ("lo" — to himself).',
  },
  {
    book: 'Shemot',
    chapter: 32,
    verse: 25,
    scrollMatch: 'בקמיהם',
    title: 'Small Kuf (ק׳ זעירא)',
    explanation: 'The Kuf in בְּקָמֵיהֶם is written slightly smaller in many scrolls.',
  },
  {
    book: 'Shemot',
    chapter: 34,
    verse: 14,
    scrollMatch: 'אחר',
    title: 'Large Resh (ר׳ רבתי)',
    explanation: 'The final Resh of אַחֵר is written oversized so it is never mistaken for Dalet (אחד).',
  },
  {
    book: 'Vayikra',
    chapter: 1,
    verse: 1,
    scrollMatch: 'ויקרא',
    title: 'Small Alef (א׳ זעירא)',
    explanation: 'The final Alef of וַיִּקְרָא is written undersized in every kosher Sefer Torah.',
  },
  {
    book: 'Vayikra',
    chapter: 8,
    verse: 23,
    scrollMatch: 'וישחט',
    title: 'Rare Shalshelet (שַׁלְשֶׁלֶת)',
    explanation: 'Fourth and final Shalshelet in the entire Torah.',
  },
  {
    book: 'Vayikra',
    chapter: 11,
    verse: 42,
    scrollMatch: 'גחון',
    title: 'Large Vav (ו׳ רבתי)',
    explanation: 'The Vav of גָּחוֹן is written oversized and marks the exact midpoint of all letters in the Torah.',
  },
  {
    book: 'Vayikra',
    chapter: 11,
    verse: 21,
    scrollMatch: 'לא',
    title: 'Keri / Ketiv (לֹא → לוֹ)',
    explanation: 'Written לא in the scroll, pronounced לוֹ ("which has").',
  },
  {
    book: 'Vayikra',
    chapter: 13,
    verse: 33,
    scrollMatch: 'והתגלח',
    title: 'Large Gimel (ג׳ רבתי)',
    explanation: 'The Gimel of וְהִתְגַּלָּח is written oversized in the Sefer Torah.',
  },
  {
    book: 'Bamidbar',
    chapter: 10,
    verse: 35,
    scrollMatch: 'ויהי',
    title: 'Inverted Nuns (נוני״ן הפוכות)',
    explanation: 'Bracketed by inverted letter Nuns in the Sefer Torah scroll.',
  },
  {
    book: 'Bamidbar',
    chapter: 14,
    verse: 17,
    scrollMatch: 'יגדל',
    title: 'Large Yud (י׳ רבתי)',
    explanation: 'The opening Yud of יִגְדַּל is written oversized in the scroll.',
  },
  {
    book: 'Bamidbar',
    chapter: 25,
    verse: 12,
    scrollMatch: 'שלום',
    title: 'Broken Vav (ו׳ קטיעא)',
    explanation: 'The Vav in שָׁלוֹם is written split/broken in the Sefer Torah scroll.',
  },
  {
    book: 'Bamidbar',
    chapter: 35,
    verse: 5,
    scrollMatch: 'אלפים',
    title: 'Karnei Parah (קַרְנֵי פָרָה)',
    explanation: 'The sole Karnei Parah trope in the entire Torah appears in this passage.',
  },
  {
    book: 'Devarim',
    chapter: 6,
    verse: 4,
    scrollMatch: 'שמע',
    title: 'Large Ayin & Dalet (ע׳ וד׳ רבתי)',
    explanation: 'The Ayin of שְׁמַע and Dalet of אֶחָד are oversized in the scroll, spelling עֵד ("witness").',
  },
  {
    book: 'Devarim',
    chapter: 29,
    verse: 28,
    scrollMatch: 'לנו',
    title: 'Dotted Phrase (לָנוּ וּלְבָנֵינוּ)',
    explanation: 'Eleven consecutive scribal dots appear above לָנוּ וּלְבָנֵינוּ עַד in the scroll.',
  },
  {
    book: 'Devarim',
    chapter: 32,
    verse: 6,
    scrollMatch: 'הליהוה',
    title: 'Large Hei (ה׳ רבתי)',
    explanation: 'The opening interrogative Hei is written large and slightly separated in the scroll.',
  },
  {
    book: 'Devarim',
    chapter: 34,
    verse: 12,
    scrollMatch: 'ישראל',
    title: 'Large Lamed (ל׳ רבתי)',
    explanation: 'The closing Lamed of the entire Torah is written oversized.',
  },
];

const RARE_TROPE_IDS = new Set([
  'shalshelet',
  'pazer',
  'telisha_gedolah',
  'telisha_ketanah',
  'zarka',
  'segol',
  'legarmeih',
  'gershayim',
  'geresh',
  'yetiv',
]);

/**
 * Scans an entire active TorahReading offline to surface Keri/Ketiv, special scribal
 * letters, rare cantillation marks, and common pronunciation/dikduk pitfalls.
 */
export function scanReadingForTrickyWords(
  reading: TorahReading,
  startIdx = 0,
  endIdx = reading.verses.length - 1
): TrickyWordHit[] {
  const hits: TrickyWordHit[] = [];
  const safeStart = Math.max(0, startIdx);
  const safeEnd = Math.min(reading.verses.length - 1, endIdx);

  // Build quick lookup for scribal notes in this book
  const scribalByRef = new Map<string, ScribalSpecialEntry[]>();
  for (const note of TORAH_SCRIBAL_NOTES) {
    if (note.book !== reading.book) continue;
    const key = `${note.chapter}:${note.verse}`;
    const list = scribalByRef.get(key) ?? [];
    list.push(note);
    scribalByRef.set(key, list);
  }

  for (let vIdx = safeStart; vIdx <= safeEnd; vIdx++) {
    const verse = reading.verses[vIdx];
    if (!verse) continue;
    const parsedWords = parseHebrewVerse(verse.hebrew);
    const refNotes = scribalByRef.get(`${verse.chapter}:${verse.verse}`) ?? [];

    for (const word of parsedWords) {
      const scrollPlain = stripToScroll(word.full);

      // 1. Curated Keri/Ketiv & Scribal Specials
      for (const note of refNotes) {
        if (scrollPlain === note.scrollMatch || scrollPlain.includes(note.scrollMatch)) {
          hits.push({
            id: `scribal-${vIdx}-${word.index}-${note.title}`,
            category: 'keri-ketiv',
            verseIndex: vIdx,
            wordIndex: word.index,
            chapter: verse.chapter,
            verse: verse.verse,
            hebrewWord: word.full,
            scrollWord: word.scroll,
            title: note.title,
            explanation: note.explanation,
            tropeId: word.primaryTropeId ?? undefined,
          });
        }
      }

      // Automatic Keri Perpetuum detection in Torah: הִוא (written הוא, read הִיא) & נַעֲרָ/נַעַר
      if (scrollPlain === 'הוא' && word.full.includes('\u05B4')) {
        hits.push({
          id: `keri-hi-${vIdx}-${word.index}`,
          category: 'keri-ketiv',
          verseIndex: vIdx,
          wordIndex: word.index,
          chapter: verse.chapter,
          verse: verse.verse,
          hebrewWord: word.full,
          scrollWord: word.scroll,
          title: 'Keri Perpetuum (הִוא → "Hi")',
          explanation:
            'Written with a Vav (הוא) in the Sefer Torah scroll, but vocalized with a Chirik and pronounced "Hi" (she).',
          tropeId: word.primaryTropeId ?? undefined,
        });
      }

      // 2. Rare Tropes
      for (const tid of word.tropeIds) {
        if (RARE_TROPE_IDS.has(tid)) {
          const info = TROPE_BY_ID[tid];
          if (info) {
            hits.push({
              id: `rare-${vIdx}-${word.index}-${tid}`,
              category: 'rare-trope',
              verseIndex: vIdx,
              wordIndex: word.index,
              chapter: verse.chapter,
              verse: verse.verse,
              hebrewWord: word.full,
              scrollWord: word.scroll,
              title: `${info.ashkenazName} (${info.hebrewName})`,
              explanation: `${info.pauseStrength} · ${info.chabadTip || info.shortSummary}`,
              tropeId: tid,
            });
          }
        }
      }

      // 3. Dikduk Traps (Kamatz Katan, Double Pashta, Paseq, Consecutive Shvas)
      const pashtaCount = (word.full.match(/\u0599/g) || []).length;
      if (pashtaCount >= 2) {
        hits.push({
          id: `dpashta-${vIdx}-${word.index}`,
          category: 'dikduk',
          verseIndex: vIdx,
          wordIndex: word.index,
          chapter: verse.chapter,
          verse: verse.verse,
          hebrewWord: word.full,
          scrollWord: word.scroll,
          title: 'Double Pashto (Stress Trap)',
          explanation:
            'First Pashto marks the true stressed syllable (penultimate); the second mark sits on the final letter as a postpositive cue.',
          tropeId: word.primaryTropeId ?? undefined,
        });
      }

      if (word.full.includes('\u05C0') && !word.tropeIds.includes('legarmeih')) {
        hits.push({
          id: `paseq-${vIdx}-${word.index}`,
          category: 'dikduk',
          verseIndex: vIdx,
          wordIndex: word.index,
          chapter: verse.chapter,
          verse: verse.verse,
          hebrewWord: word.full,
          scrollWord: word.scroll,
          title: 'Paseq Divider (׀)',
          explanation:
            'Insert a brief, crisp pause between this word and the next so identical letters or sacred names do not slur together.',
          tropeId: word.primaryTropeId ?? undefined,
        });
      }

      const clusters = annotateIshMatzliach(word.full);
      const hasKamatzKatan = clusters.some((c) => c.kamatzKatan);
      if (hasKamatzKatan && scrollPlain !== 'כל' && scrollPlain !== 'וכל' && scrollPlain !== 'בכל') {
        hits.push({
          id: `kk-${vIdx}-${word.index}`,
          category: 'dikduk',
          verseIndex: vIdx,
          wordIndex: word.index,
          chapter: verse.chapter,
          verse: verse.verse,
          hebrewWord: word.full,
          scrollWord: word.scroll,
          title: 'Kamatz Katan (Short "o")',
          explanation:
            'Unstressed closed-syllable Kamatz — pronounce as short "o" (not "ah") in Sephardi/Israeli and clearly in Ashkenazic.',
          tropeId: word.primaryTropeId ?? undefined,
        });
      }
    }
  }

  return hits;
}

/**
 * Looks up any curated scribal/Keri-Ketiv note for a single specific word (used in Inline Popover).
 */
export function getScribalNoteForWord(
  book: TorahReading['book'],
  chapter: number,
  verse: number,
  rawWord: string
): { title: string; explanation: string } | null {
  const scrollPlain = stripToScroll(rawWord);
  if (scrollPlain === 'הוא' && rawWord.includes('\u05B4')) {
    return {
      title: 'Keri Perpetuum (הִוא → "Hi")',
      explanation: 'Written הוא in the scroll; read "Hi" (she).',
    };
  }
  const match = TORAH_SCRIBAL_NOTES.find(
    (n) =>
      n.book === book &&
      n.chapter === chapter &&
      n.verse === verse &&
      (scrollPlain === n.scrollMatch || scrollPlain.includes(n.scrollMatch))
  );
  return match ? { title: match.title, explanation: match.explanation } : null;
}
