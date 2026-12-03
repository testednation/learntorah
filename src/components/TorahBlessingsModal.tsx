import React, { useEffect, useState } from 'react';
import { BookOpen, X } from 'lucide-react';

interface TorahBlessingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type BlessingTab = 'before' | 'after' | 'gabbai' | 'hagbah' | 'haftarah';

interface BlessingSection {
  id: BlessingTab;
  label: string;
  subtitle: string;
  blocks: Array<{
    speaker?: string;
    hebrew: string;
    transliteration: string;
    english: string;
    note?: string;
  }>;
}

const BLESSING_SECTIONS: BlessingSection[] = [
  {
    id: 'before',
    label: 'Before Aliyah',
    subtitle: 'Hold both Atzei Chaim handles, glance at the starting verse, close or cover the scroll, and recite aloud.',
    blocks: [
      {
        speaker: 'Oleh (Caller)',
        hebrew: 'בָּרְכוּ אֶת יְיָ הַמְּבֹרָךְ׃',
        transliteration: 'Barechu et Adonai ham’vorach.',
        english: 'Bless the L-rd, the Blessed One.',
      },
      {
        speaker: 'Congregation (then Oleh repeats)',
        hebrew: 'בָּרוּךְ יְיָ הַמְּבֹרָךְ לְעוֹלָם וָעֶד׃',
        transliteration: 'Baruch Adonai ham’vorach l’olam va’ed.',
        english: 'Blessed is the L-rd, the Blessed One, forever and ever.',
      },
      {
        speaker: 'Oleh',
        hebrew:
          'בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר בָּחַר בָּנוּ מִכָּל הָעַמִּים, וְנָתַן לָנוּ אֶת תּוֹרָתוֹ. בָּרוּךְ אַתָּה יְיָ, נוֹתֵן הַתּוֹרָה׃',
        transliteration:
          'Baruch atah Adonai Eloheinu Melech ha’olam, asher bachar banu mikol ha’amim, v’natan lanu et Torato. Baruch atah Adonai, notein haTorah.',
        english:
          'Blessed are You, L-rd our G-d, King of the universe, Who chose us from all peoples and gave us His Torah. Blessed are You, L-rd, Giver of the Torah.',
        note: 'Congregation responds: "Amen." Chabad custom: close the Sefer Torah and turn slightly to the right during the opening blessing.',
      },
    ],
  },
  {
    id: 'after',
    label: 'After Aliyah',
    subtitle: 'After the Ba’al Korei finishes the last verse, roll the scroll closed (Ashkenaz) or keep open (Sephardi) and recite.',
    blocks: [
      {
        speaker: 'Oleh',
        hebrew:
          'בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר נָתַן לָנוּ תּוֹרַת אֱמֶת, וְחַיֵּי עוֹלָם נָטַע בְּתוֹכֵנוּ. בָּרוּךְ אַתָּה יְיָ, נוֹתֵן הַתּוֹרָה׃',
        transliteration:
          'Baruch atah Adonai Eloheinu Melech ha’olam, asher natan lanu Torat emet, v’chayei olam nata b’tocheinu. Baruch atah Adonai, notein haTorah.',
        english:
          'Blessed are You, L-rd our G-d, King of the universe, Who gave us a Torah of truth and planted eternal life within us. Blessed are You, L-rd, Giver of the Torah.',
        note: 'Remain at the Bimah until the next Oleh finishes their Aliyah, then descend on the opposite side from which you approached.',
      },
    ],
  },
  {
    id: 'gabbai',
    label: 'Gabbai Call-Up',
    subtitle: 'Standard formulas for calling an Oleh to the Torah and chanting Mi Shebeirach.',
    blocks: [
      {
        speaker: 'Calling an Oleh (Ashkenaz)',
        hebrew: 'יַעֲמֹד פְּלוֹנִי בֶּן פְּלוֹנִי (רִאשׁוֹן / שֵׁנִי / שְׁלִישִׁי / רְבִיעִי / חֲמִישִׁי / שִׁשִּׁי / שְׁבִיעִי / מַפְטִיר)׃',
        transliteration: 'Ya’amod [Name] ben [Father’s Name], [Aliyah number].',
        english: 'May [Name] son of [Father’s Name] rise for the [Aliyah].',
        note: 'For Kohen: "V’ya’azor v’yagen v’yoshia... ya’amod [Name] HaKohen." For Levi: "B’makom Kohen / Levi."',
      },
      {
        speaker: 'Mi Shebeirach for Oleh',
        hebrew:
          'מִי שֶׁבֵּרַךְ אֲבוֹתֵינוּ אַבְרָהָם יִצְחָק וְיַעֲקֹב, הוּא יְבָרֵךְ אֶת [פְּלוֹנִי בֶּן פְּלוֹנִי] בַּעֲבוּר שֶׁעָלָה לִכְבוֹד הַמָּקוֹם, לִכְבוֹד הַתּוֹרָה וְלִכְבוֹד הַשַּׁבָּת… וְנֹאמַר אָמֵן׃',
        transliteration:
          'Mi shebeirach avoteinu Avraham, Yitzchak v’Ya’akov, Hu y’vareich et [Name] ba’avur she’alah lichvod haMakom, lichvod haTorah v’lichvod haShabbat… v’nomar Amen.',
        english:
          'May He Who blessed our patriarchs Abraham, Isaac, and Jacob bless [Name] for coming up in honor of G-d, the Torah, and Shabbat… and let us say, Amen.',
      },
    ],
  },
  {
    id: 'hagbah',
    label: 'Hagbah & Gelilah',
    subtitle: 'Recited by the congregation while the open Sefer Torah is lifted high (at least 3 columns visible).',
    blocks: [
      {
        speaker: 'Congregation',
        hebrew:
          'וְזֹאת הַתּוֹרָה אֲשֶׁר שָׂם מֹשֶׁה לִפְנֵי בְּנֵי יִשְׂרָאֵל, עַל פִּי יְיָ בְּיַד מֹשֶׁה׃',
        transliteration:
          'V’zot haTorah asher sam Moshe lifnei b’nei Yisrael, al pi Adonai b’yad Moshe.',
        english:
          'And this is the Torah that Moses placed before the Children of Israel, by the word of the L-rd through the hand of Moses.',
        note: 'When dressing the scroll (Gelilah), tie the belt (gartel) around the upper-third seam so the mantle slides on smoothly.',
      },
    ],
  },
  {
    id: 'haftarah',
    label: 'Haftarah Opening',
    subtitle: 'Recited by the Maftir after the Sefer Torah has been dressed (Gelilah).',
    blocks: [
      {
        speaker: 'Before Haftarah',
        hebrew:
          'בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר בָּחַר בִּנְבִיאִים טוֹבִים, וְרָצָה בְדִבְרֵיהֶם הַנֶּאֱמָרִים בֶּאֱמֶת. בָּרוּךְ אַתָּה יְיָ, הַבּוֹחֵר בַּתּוֹרָה וּבְמֹשֶׁה עַבְדּוֹ וּבְיִשְׂרָאֵל עַמּוֹ וּבִנְבִיאֵי הָאֱמֶת וָצֶדֶק׃',
        transliteration:
          'Baruch atah Adonai Eloheinu Melech ha’olam, asher bachar binvi’im tovim, v’ratzah v’divreihem hane’emarim be’emet. Baruch atah Adonai, habocheir baTorah uv’Moshe avdo uv’Yisrael amo uvinvi’ei ha’emet vatzedek.',
        english:
          'Blessed are You, L-rd our G-d, King of the universe, Who chose good prophets and took pleasure in their words spoken in truth. Blessed are You, L-rd, Who chooses the Torah, Moses His servant, Israel His people, and prophets of truth and righteousness.',
      },
    ],
  },
];

export const TorahBlessingsModal: React.FC<TorahBlessingsModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<BlessingTab>('before');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const section = BLESSING_SECTIONS.find((s) => s.id === activeTab) ?? BLESSING_SECTIONS[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="torah-blessings-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#E4DCCB] bg-[#FAF7F0] shadow-2xl dark:border-[#332E27] dark:bg-[#1E1C19]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#E4DCCB] bg-[#FFFFFF] px-5 py-4 dark:border-[#332E27] dark:bg-[#141311]">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-[#9A6B26] dark:text-[#E2B365]" aria-hidden="true" />
            <div>
              <h2
                id="torah-blessings-modal-title"
                className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2ECE1]"
              >
                Bimah Blessings &amp; Aliyah Reference
              </h2>
              <p className="text-xs text-[#696054] dark:text-[#A69C8E]">
                Offline vocalized text, transliteration, and Gabbai call-up cues
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Torah blessings reference"
            className="rounded-lg p-2 text-[#696054] transition-colors hover:bg-[#F3EDE1] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Section Tabs */}
        <div
          role="tablist"
          aria-label="Blessing sections"
          className="flex flex-wrap gap-1.5 border-b border-[#E4DCCB] bg-[#FAF7F0] px-5 py-2.5 dark:border-[#332E27] dark:bg-[#191714]"
        >
          {BLESSING_SECTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={activeTab === item.id}
              onClick={() => setActiveTab(item.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === item.id
                  ? 'bg-[#1E3A8A] text-white dark:bg-[#60A5FA] dark:text-[#141311]'
                  : 'border border-[#E4DCCB] bg-[#FFFFFF] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="space-y-4 overflow-y-auto p-5">
          <p className="text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
            {section.subtitle}
          </p>

          {section.blocks.map((block, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-4 dark:border-[#332E27] dark:bg-[#141311]"
            >
              {block.speaker && (
                <div className="mb-2 text-[11px] font-semibold tracking-wide text-[#9A6B26] uppercase dark:text-[#E2B365]">
                  {block.speaker}
                </div>
              )}
              <div
                dir="rtl"
                className="font-hebrew-study-classic text-right text-2xl leading-[2.1] text-[#1C1917] sm:text-[27px] dark:text-[#F2ECE1]"
              >
                {block.hebrew}
              </div>
              <div className="mt-3 border-t border-[#EFE8DA] pt-2.5 text-xs font-medium italic text-[#1E3A8A] dark:border-[#2C2721] dark:text-[#93C5FD]">
                {block.transliteration}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                {block.english}
              </p>
              {block.note && (
                <p className="mt-2 rounded-lg bg-[#FAF7F0] px-3 py-2 text-[11px] leading-snug text-[#575046] dark:bg-[#1E1C19] dark:text-[#CFC5B5]">
                  {block.note}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-[#E4DCCB] bg-[#FFFFFF] px-5 py-3 dark:border-[#332E27] dark:bg-[#141311]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#172E6E] dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
