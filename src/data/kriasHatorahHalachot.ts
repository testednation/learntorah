export type HalachaCategoryId =
  | 'preparation'
  | 'mistakes'
  | 'aliyot'
  | 'blessings'
  | 'scroll'
  | 'special';

export interface HalachaCategoryMeta {
  id: HalachaCategoryId;
  title: string;
  hebrewTitle: string;
  summary: string;
  simanRange: string;
}

export interface HalachaEntry {
  id: string;
  category: HalachaCategoryId;
  title: string;
  hebrewTitle: string;
  ruling: string;
  details: string[];
  customsNote?: string;
  sources: string;
  keywords: string[];
  /** Optional built-in Torah reference to open directly in Practice Studio */
  practiceRef?: {
    ref: string;
    label: string;
  };
}

export interface BimahMistakeScenario {
  id: string;
  question: string;
  shortLabel: string;
  verdict: 'must-repeat' | 'do-not-repeat' | 'depends';
  verdictLabel: string;
  action: string;
  explanation: string;
  example?: string;
  sources: string;
}

export interface AliyotOccasionRow {
  occasion: string;
  hebrew: string;
  aliyot: string;
  maftir: string;
  minVerses: string;
  canAddExtra: string;
}

export interface BerachaBlock {
  id: string;
  stage: string;
  title: string;
  hebrew: string;
  transliteration: string;
  translation: string;
  tip: string;
}

export const HALACHA_CATEGORIES: HalachaCategoryMeta[] = [
  {
    id: 'preparation',
    title: 'Preparation & Baal Korei',
    hebrewTitle: 'הכנה ובעל קורא',
    summary: 'Rehearsing beforehand, minyan requirement, standing posture, and Bimah readiness.',
    simanRange: 'O.C. 139, 141, 143',
  },
  {
    id: 'mistakes',
    title: 'Pronunciation & Mistakes',
    hebrewTitle: 'דקדוק וטעויות בקריאה',
    summary: 'When to stop and correct a Baal Korei, meaning-changing errors, and reading strictly from the scroll.',
    simanRange: 'O.C. 139, 142',
  },
  {
    id: 'aliyot',
    title: 'Aliyot, Order & Minimums',
    hebrewTitle: 'עליות, סדר ופסוקים',
    summary: 'Kohen/Levi/Yisrael order, minimum verses per Aliyah, stopping near breaks, and calling relatives.',
    simanRange: 'O.C. 135, 137, 138, 141',
  },
  {
    id: 'blessings',
    title: 'Blessings & Oleh Conduct',
    hebrewTitle: 'ברכות התורה והעולה',
    summary: 'Birchot HaTorah etiquette, looking at the parchment, reading along quietly, and waiting at the Bimah.',
    simanRange: 'O.C. 139, 141',
  },
  {
    id: 'scroll',
    title: 'Scroll Errors & Handling',
    hebrewTitle: 'טעות בספר תורה והגבהה',
    summary: 'Missing or cracked letters (Pesulim), switching to a second scroll, Hagbah, and Gelilah.',
    simanRange: 'O.C. 134, 143, 147',
  },
  {
    id: 'special',
    title: 'Special Readings & Shul Etiquette',
    hebrewTitle: 'קריאות מיוחדות וכבוד הקריאה',
    summary: 'Silence during Krias HaTorah, Parashat Zachor, standing passages, and making up a missed Parsha.',
    simanRange: 'O.C. 135, 146, 685',
  },
];

export const BIMAH_MISTAKE_SCENARIOS: BimahMistakeScenario[] = [
  {
    id: 'meaning-change',
    shortLabel: 'Meaning changed',
    question: 'Misread a letter, vowel, or word in a way that changes the meaning',
    verdict: 'must-repeat',
    verdictLabel: 'Must Go Back & Correct',
    action: 'Gabbai corrects immediately; Baal Korei repeats the word (or the entire verse if the error affects the flow of the verse).',
    explanation:
      'Any mispronunciation of a consonant or vowel that alters the meaning—even slightly—must be corrected. If already finished the Aliyah, consult the Rav whether the Oleh must re-read before the next Aliyah.',
    example: 'Reading חָלָב (chalav, milk) instead of חֵלֶב (chelev, fat), or יִרְאוּ (they will see) instead of יִירְאוּ (they will fear).',
    sources: 'Shulchan Aruch O.C. 142:1; Mishnah Berurah 142:1–4',
  },
  {
    id: 'skipped-word',
    shortLabel: 'Skipped / added word',
    question: 'Skipped a word, added a word, or skipped an entire verse',
    verdict: 'must-repeat',
    verdictLabel: 'Must Go Back & Correct',
    action: 'Return to the skipped point and read accurately forward from there so all verses are read in proper order.',
    explanation:
      'Every word of the weekly Parsha must be read in sequence. If a verse was skipped and caught later in the same Aliyah, go back to the skipped verse and re-read forward to the current place.',
    sources: 'Mishnah Berurah O.C. 137:10, 142:1; Sha’arei Ephraim 3:19–22',
  },
  {
    id: 'vowel-same-meaning',
    shortLabel: 'Vowel (same meaning)',
    question: 'Minor vowel slip that does NOT change the meaning of the word',
    verdict: 'do-not-repeat',
    verdictLabel: 'Do Not Interrupt (Rema)',
    action: 'Let the reader continue smoothly without embarrassing them, unless it is Parashat Zachor or your community follows the stricter custom.',
    explanation:
      'The Rema rules not to send the reader back for a grammatical vowel error that does not alter the meaning, to avoid public embarrassment (Talmudic sensitivity to tircha d’tzibura). Note: Many authorities (Vilna Gaon, Alter Rebbe / Chabad, and Sephardic poskim) are stricter when the reader has not yet moved past the verse, especially on clear vowel errors.',
    example: 'Swapping a Patach and Kamatz or a Segol and Tzere when the root meaning remains identical.',
    sources: 'Rema O.C. 142:1; Mishnah Berurah 142:4; Shulchan Aruch HaRav 142:1',
  },
  {
    id: 'trope-mistake',
    shortLabel: 'Wrong trope / pause',
    question: 'Chanted the wrong cantillation melody (Ta’am) or paused in the wrong place',
    verdict: 'depends',
    verdictLabel: 'Depends on Whether Pause Changes Meaning',
    action: 'If only the melody was off, continue without interrupting. If a major pause (like Etnachta or Sof Pasuk) joined or split words in a way that changes the verse’s meaning, repeat that phrase cleanly.',
    explanation:
      'Cantillation serves both as melody and punctuation. Missing a tune does not invalidate the reading, whereas breaking a sentence in a way that creates a false theological or grammatical statement should be re-read properly.',
    sources: 'Mishnah Berurah O.C. 142:4; Sha’arei Ephraim 3:15',
  },
  {
    id: 'scroll-error',
    shortLabel: 'Error in parchment',
    question: 'Discovered a missing, extra, cracked, or touching letter in the Sefer Torah',
    verdict: 'depends',
    verdictLabel: 'Inspect Immediately — May Need Second Scroll',
    action: 'Pause quietly and have a knowledgeable Gabbai or Rav inspect. If the letter is genuinely missing, extra, or invalid (Pasul), roll out a second kosher Sefer Torah and resume from where you stopped.',
    explanation:
      'Not every smudge or hairline crack invalidates a scroll (e.g., if a child who is neither unusually bright nor slow can still read the letter naturally, it is often kosher). If clearly Pasul, switch scrolls; see the Scroll Errors section for whether a new closing blessing is said.',
    sources: 'Shulchan Aruch O.C. 143:4; Mishnah Berurah 143:22–30',
  },
  {
    id: 'zachor-zeicher',
    shortLabel: 'Parashat Zachor',
    question: 'Unsure about “zeicher” vs. “zecher” (זֵכֶר / זֶכֶר) in Parashat Zachor',
    verdict: 'must-repeat',
    verdictLabel: 'Read Both Forms / Strict Precision',
    action: 'Standard Ashkenazi custom is to read the phrase twice: first תִּמְחֶה אֶת־זֵכֶר עֲמָלֵק (Tzere) and then repeat תִּמְחֶה אֶת־זֶכֶר עֲמָלֵק (Segol) to satisfy all grammatical opinions.',
    explanation:
      'Because Parashat Zachor is a Biblical obligation (De’oraita), the Mishnah Berurah rules that even minor vowel mistakes require going back and repeating clearly so the entire congregation hears every syllable accurately.',
    sources: 'Mishnah Berurah O.C. 685:18',
  },
];

export const ALIYOT_OCCASIONS_TABLE: AliyotOccasionRow[] = [
  {
    occasion: 'Shabbat Shacharit',
    hebrew: 'שבת שחרית',
    aliyot: '7',
    maftir: '+ Maftir (8th)',
    minVerses: '3 per Aliyah',
    canAddExtra: 'Yes (Hosafot allowed)',
  },
  {
    occasion: 'Yom Kippur Shacharit',
    hebrew: 'יום כיפור שחרית',
    aliyot: '6',
    maftir: '+ Maftir (7th)',
    minVerses: '3 per Aliyah',
    canAddExtra: 'No (except on Shabbat → 7)',
  },
  {
    occasion: 'Yom Tov (Pesach, Shavuot, Sukkot, Rosh Hashanah)',
    hebrew: 'יום טוב',
    aliyot: '5',
    maftir: '+ Maftir (6th)',
    minVerses: '3 per Aliyah',
    canAddExtra: 'No (if Shabbat → 7)',
  },
  {
    occasion: 'Rosh Chodesh & Chol HaMoed',
    hebrew: 'ראש חודש וחול המועד',
    aliyot: '4',
    maftir: 'None',
    minVerses: '3 per Aliyah',
    canAddExtra: 'No',
  },
  {
    occasion: 'Monday & Thursday Shacharit',
    hebrew: 'שני וחמישי',
    aliyot: '3',
    maftir: 'None',
    minVerses: '3 each (≥ 10 total)',
    canAddExtra: 'No',
  },
  {
    occasion: 'Shabbat Mincha',
    hebrew: 'שבת מנחה',
    aliyot: '3',
    maftir: 'None',
    minVerses: '3 each (≥ 10 total)',
    canAddExtra: 'No',
  },
  {
    occasion: 'Chanukah & Purim',
    hebrew: 'חנוכה ופורים',
    aliyot: '3',
    maftir: 'None (unless Shabbat / R.C.)',
    minVerses: '3 each (≥ 10 total)',
    canAddExtra: 'No',
  },
  {
    occasion: 'Public Fast Days (Shacharit & Mincha)',
    hebrew: 'תענית ציבור',
    aliyot: '3',
    maftir: '3rd reads Haftarah at Mincha',
    minVerses: '3 each (≥ 10 total)',
    canAddExtra: 'No',
  },
];

export const BIRCHOT_HATORAH_TEXTS: BerachaBlock[] = [
  {
    id: 'barchu',
    stage: '1. Before Opening Blessing',
    title: 'Barchu & Congregational Response',
    hebrew:
      'בָּרְכוּ אֶת יְיָ הַמְּבֹרָךְ׃\nקהל ועולה: בָּרוּךְ יְיָ הַמְּבֹרָךְ לְעוֹלָם וָעֶד׃',
    transliteration:
      'Barchu et Adonai hamevorach.  →  Congregation & Oleh repeat: Baruch Adonai hamevorach l’olam va’ed.',
    translation:
      'Bless Hashem, the Blessed One.  →  Blessed is Hashem, the Blessed One, forever and ever.',
    tip: 'First look at the exact opening verse in the open scroll, then close/cover the parchment (or turn your gaze slightly aside per Sephardic custom), grip both wooden handles (Atzei Chaim), and call out Barchu clearly.',
  },
  {
    id: 'opening-beracha',
    stage: '2. Opening Blessing (Birkat HaTorah Rishonah)',
    title: 'Asher Bachar Banu',
    hebrew:
      'בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר בָּחַר בָּנוּ מִכָּל הָעַמִּים, וְנָתַן לָנוּ אֶת תּוֹרָתוֹ׃ בָּרוּךְ אַתָּה יְיָ, נוֹתֵן הַתּוֹרָה׃',
    transliteration:
      'Baruch atah Adonai Eloheinu Melech ha’olam, asher bachar banu mikol ha’amim, v’natan lanu et Torato. Baruch atah Adonai, notein haTorah.',
    translation:
      'Blessed are You, Hashem our God, King of the universe, Who chose us from all the peoples and gave us His Torah. Blessed are You, Hashem, Giver of the Torah.',
    tip: 'Open the scroll after the congregation answers Amen, and follow every word quietly along with the Baal Korei.',
  },
  {
    id: 'closing-beracha',
    stage: '3. Closing Blessing (Birkat HaTorah Acharonah)',
    title: 'Asher Natan Lanu',
    hebrew:
      'בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר נָתַן לָנוּ תּוֹרַת אֱמֶת, וְחַיֵּי עוֹלָם נָטַע בְּתוֹכֵנוּ׃ בָּרוּךְ אַתָּה יְיָ, נוֹתֵן הַתּוֹרָה׃',
    transliteration:
      'Baruch atah Adonai Eloheinu Melech ha’olam, asher natan lanu Torat emet, v’chayei olam nata b’tocheinu. Baruch atah Adonai, notein haTorah.',
    translation:
      'Blessed are You, Hashem our God, King of the universe, Who gave us a Torah of truth and planted eternal life within us. Blessed are You, Hashem, Giver of the Torah.',
    tip: 'After the final word is read, kiss the scroll with the Tallit or belt (never directly with bare lips or fingers on the parchment), close the scroll, hold both handles, and recite the closing blessing aloud.',
  },
];

export const KRIAS_HATORAH_HALACHOT: HalachaEntry[] = [
  // 1. Preparation & Baal Korei
  {
    id: 'prep-rehearse-advance',
    category: 'preparation',
    title: 'Preparing the Reading Beforehand',
    hebrewTitle: 'הכנת הקריאה מראש',
    ruling:
      'A Baal Korei must thoroughly prepare and rehearse the reading before going up to the Bimah, even if they are an experienced scholar.',
    details: [
      'The Shulchan Aruch rules that no one should read publicly from a Sefer Torah without first reviewing the text two or three times aloud with its vowels (Nikud) and cantillation (Ta’amim).',
      'Preparing in advance prevents halting, errors, and unnecessary delay for the congregation (tircha d’tzibura).',
      'Always verify unfamiliar words, Kamatz Katan, Shva Na, and the exact Parsha breaks (Petucha/Setuma) in a reliable Tikkun before Shabbat.',
    ],
    customsNote:
      'Many Baalei Korei review Shnayim Mikra v’Echad Targum alongside their Tikkun practice on Thursday/Friday so both meaning and scroll layout are fresh.',
    sources: 'Shulchan Aruch O.C. 139:1; Mishnah Berurah 139:2',
    keywords: ['prepare', 'rehearse', 'practice', 'beforehand', 'baal korei', 'tikkun', '139'],
  },
  {
    id: 'prep-minyan-ten',
    category: 'preparation',
    title: 'Requirement of a Minyan (Ten Adult Men)',
    hebrewTitle: 'קריאת התורה בעשרה',
    ruling:
      'Public Torah reading with blessings (Barchu and Birchot HaTorah) requires a full Minyan of ten adult males (above Bar Mitzvah).',
    details: [
      'If fewer than ten are present, the Sefer Torah is not taken out for public Krias HaTorah with blessings.',
      'If a Minyan was present when Krias HaTorah began and someone leaves mid-reading leaving fewer than ten, finish the current Aliyah (and if six remain, some allow completing the required minimum Aliyot without Kaddish—consult your Rav).',
      'Everyone in the Minyan should listen attentively so at least ten people hear the reading.',
    ],
    sources: 'Shulchan Aruch O.C. 143:1; Mishnah Berurah 143:1–6',
    keywords: ['minyan', 'ten', 'bar mitzvah', 'quorum', '143', 'leave'],
  },
  {
    id: 'prep-standing-no-leaning',
    category: 'preparation',
    title: 'Standing Erect Without Leaning on the Bimah',
    hebrewTitle: 'עמידה בקריאה בלא סמיכה',
    ruling:
      'Both the Baal Korei and the Oleh must stand upright throughout the reading and should not lean heavily on the Bimah table.',
    details: [
      'Standing mirrors the awe of Sinai, where God commanded Moses, “And you, stand here with Me” (Deuteronomy 5:28).',
      'Lightly resting a hand on the wooden rollers (Atzei Chaim) is permitted and customary for the Oleh, but leaning one’s body weight on the table should be avoided unless one is elderly or weak.',
      'At least two people (normally the Baal Korei and the Oleh, plus ideally a Gabbai) stand at the Bimah during Krias HaTorah.',
    ],
    sources: 'Shulchan Aruch O.C. 141:1, 141:4; Mishnah Berurah 141:1–5',
    keywords: ['stand', 'standing', 'lean', 'leaning', 'bimah', 'posture', '141'],
  },
  {
    id: 'prep-no-touching-parchment',
    category: 'preparation',
    title: 'Using a Yad & Never Touching Parchment Directly',
    hebrewTitle: 'איסור נגיעה בקלף בידיים',
    ruling:
      'Never touch the bare parchment of a Sefer Torah with bare hands; use a pointer (Yad) or a Tallit/cloth.',
    details: [
      'Natural oils on human skin can smudge ink and show disrespect to the sacred scroll (Shabbat 14a).',
      'When pointing out the place to the Oleh, touch the margin gently with the tip of the Yad or the corner of a Tallit—avoid scraping the ink with a metal Yad.',
      'Between Aliyot (or while pausing for a Mi Shebeirach), close the scroll or drape the Bimah cover over the parchment.',
    ],
    sources: 'Shulchan Aruch O.C. 147:1; O.C. 139:5; Mishnah Berurah 147:1',
    keywords: ['yad', 'pointer', 'touch', 'parchment', 'klaf', 'cover', 'tallit', '147'],
  },

  // 2. Pronunciation & Mistakes
  {
    id: 'mistakes-read-from-scroll',
    category: 'mistakes',
    title: 'Never Read Even One Word by Heart',
    hebrewTitle: 'אין קורין בעל פה אפילו תיבה אחת',
    ruling:
      'Every single word read aloud must be read while actively looking at the words written inside the Sefer Torah.',
    details: [
      'Even if a Baal Korei knows the entire Parsha by heart, reciting even a single word without looking at the parchment violates the halacha of “Written Torah may not be recited orally.”',
      'If the reader accidentally looks up or loses their place and finishes a phrase from memory, they should look back at the scroll and re-read those words from inside the parchment.',
      'Similarly, the Baal Korei must wait until the congregation finishes answering “Amen” before beginning the first word of the Aliyah.',
    ],
    sources: 'Shulchan Aruch O.C. 139:1, 139:6; Mishnah Berurah 139:1, 139:24',
    keywords: ['memory', 'by heart', 'look', 'parchment', 'inside', 'amen', '139'],
  },
  {
    id: 'mistakes-meaning-vs-minor',
    category: 'mistakes',
    title: 'When to Correct Mistakes During Reading',
    hebrewTitle: 'טעויות המשנות את המשמעות',
    ruling:
      'If a mistake changes the meaning of a word or skips/adds a letter or word, the reader must go back and correct it. If a vowel or trope slip does not change meaning, the Rema rules not to interrupt.',
    details: [
      'Meaning-changing errors include swapping consonants (e.g., ב/כ, ד/ר, ה/ח), misreading singular vs. plural, tense shifts, or wrong vowels that turn one word into another (e.g., מֵת vs. מָת, חָלָב vs. חֵלֶב).',
      'When correcting, repeat cleanly from the beginning of the misread word—or from the start of the clause/verse if needed for natural sense.',
      'Gabbaim should correct calmly and respectfully in a moderate voice, never shaming the Baal Korei.',
    ],
    customsNote:
      'Ashkenazi mainstream follows the Rema (do not send back if meaning is unchanged). Chabad (Shulchan Aruch HaRav), followers of the Vilna Gaon, and many Sephardic communities are stricter about correcting clear vowel mistakes even when meaning is unaffected, provided it does not embarrass the reader.',
    sources: 'Shulchan Aruch & Rema O.C. 142:1; Mishnah Berurah 142:4; Shulchan Aruch HaRav 142:1',
    keywords: ['mistake', 'error', 'correct', 'gabbai', 'meaning', 'vowel', 'trope', 'chabad', 'rema', '142'],
  },
  {
    id: 'mistakes-divine-name',
    category: 'mistakes',
    title: 'Handling Mistakes Involving God’s Name (Shem Hashem)',
    hebrewTitle: 'טעות הסמוכה לשם ה׳',
    ruling:
      'If an error occurs right before or after God’s Name, repeat the entire phrase carefully so God’s Name is never pronounced in vain or isolated.',
    details: [
      'Never repeat God’s Name by itself as an isolated correction; always read at least a complete meaningful clause or the entire verse from its beginning.',
      'Be especially careful with the spelling of יְיָ vs. אֱלֹהִים and with the vowelization of יְהוִה (pronounced Elokim when vocalized with Chirik under the Vav/Heh, as in אֲדֹנָי יְהוִה).',
      'In a verse containing an error after Hashem’s Name, you may start repeating from the word immediately after Hashem’s Name if it makes clear sense, to avoid pronouncing the Name again unnecessarily.',
    ],
    sources: 'Sha’arei Ephraim 3:17–18; Mishnah Berurah O.C. 142:1',
    keywords: ['hashem', 'god', 'name', 'shem', 'elokim', 'adonai', 'repeat', 'in vain'],
  },
  {
    id: 'mistakes-clarity-audibility',
    category: 'mistakes',
    title: 'Clear Enunciation, Begedkefet & Audibility',
    hebrewTitle: 'חיתוך האותיות והשמעה לציבור',
    ruling:
      'The Baal Korei must read loudly enough for the entire congregation to hear and articulate distinct letters, dagesh, and pauses between similar adjacent letters.',
    details: [
      'Pause slightly between two words when the first ends with the same letter that starts the next (e.g., עַל־לְבָבְךָ, בְּכָל־לְבָבְךָ) so the letters do not blur together.',
      'Distinguish clearly between hard and soft Begedkefet letters (בּ/ב, כּ/כ, פּ/פ) and pronounce Kamatz Katan, Shva Na, and Mappik Heh accurately.',
      'Maintain a steady, dignified tempo—neither rushing so words swallow each other nor dragging out unnecessarily.',
    ],
    sources: 'Mishnah Berurah O.C. 142:4; Sha’arei Ephraim 3:1–12',
    keywords: ['pronunciation', 'begedkefet', 'dagesh', 'kamatz katan', 'shva na', 'loud', 'audible', 'clarity'],
  },

  // 3. Aliyot, Order & Minimums
  {
    id: 'aliyot-order-kohen-levi',
    category: 'aliyot',
    title: 'Order of Aliyot: Kohen, Levi, Yisrael',
    hebrewTitle: 'סדר העליות — כהן, לוי, ישראל',
    ruling:
      'The first Aliyah is always given to a Kohen, the second to a Levi, and the remaining Aliyot to Yisraelim (for peace and honor).',
    details: [
      'If no Kohen is present in shul, a Levi or Yisrael is called “Bimkom Kohen” (in place of a Kohen), and a Levi is NOT called for the second Aliyah so no one suspects the first oleh was a disqualified Kohen.',
      'If a Kohen is present but no Levi is present, the same Kohen remains at the Bimah and receives the second Aliyah as well (with fresh opening and closing blessings).',
      'A Kohen may NOT waive his right to the first Aliyah while remaining in the room, though in some circumstances he may step outside before the Gabbai calls up the first Aliyah.',
    ],
    sources: 'Shulchan Aruch O.C. 135:3–8; Mishnah Berurah 135:9–28',
    keywords: ['kohen', 'levi', 'yisrael', 'order', 'bimkom', 'first aliyah', '135'],
  },
  {
    id: 'aliyot-min-verses-breaks',
    category: 'aliyot',
    title: 'Minimum 3 Verses & Stopping Near Parsha Breaks',
    hebrewTitle: 'שלושה פסוקים ושיור בפרשה',
    ruling:
      'Every Aliyah must contain at least 3 verses (and at least 10 total verses on Monday/Thursday/Shabbat Mincha), and one should not stop or start within 2 verses of a Parsha break.',
    details: [
      'Do not end an Aliyah leaving only 1 or 2 verses before a Petucha (פ) or Setuma (ס) paragraph break, lest someone entering think the next oleh read fewer than 3 verses.',
      'Likewise, do not begin an Aliyah fewer than 3 verses after a paragraph break (unless the entire paragraph is very short and read in full).',
      'If an Aliyah accidentally ended with only 2 verses, the Oleh must continue reading at least a third verse before the closing blessing; if they already said the closing blessing, consult the Rav.',
    ],
    sources: 'Shulchan Aruch O.C. 137:1–2, 138:1; Mishnah Berurah 138:1–6',
    keywords: ['3 verses', 'three verses', '10 verses', 'minimum', 'petucha', 'setuma', 'parsha break', '137', '138'],
  },
  {
    id: 'aliyot-ending-good-note',
    category: 'aliyot',
    title: 'Starting & Ending on a Positive Note (Tochecha)',
    hebrewTitle: 'פתיחה וסיום בדבר טוב',
    ruling:
      'Begin and conclude every Aliyah on a positive or neutral verse rather than a verse of rebuke, tragedy, or harsh punishment.',
    details: [
      'When splitting long Aliyot or adding extra Aliyot (Hosafot) on Shabbat, verify that both the ending verse and the next opening verse are fitting.',
      'During the Tochecha (rebukes in Bechukotai and Ki Tavo), the entire section is read continuously in a single Aliyah, in a subdued lower tone, starting with good verses before it and ending with comforting verses after it.',
    ],
    practiceRef: {
      ref: 'Leviticus 26:3-46',
      label: 'Bechukotai (Tochecha)',
    },
    sources: 'Shulchan Aruch O.C. 138:1, 428:6; Mishnah Berurah 138:1',
    keywords: ['positive', 'good note', 'tochecha', 'rebuke', 'bechukotai', 'ki tavo', 'end aliyah', '138'],
  },
  {
    id: 'aliyot-relatives',
    category: 'aliyot',
    title: 'Calling Close Relatives Consecutively',
    hebrewTitle: 'עליית קרובים בזה אחר זה',
    ruling:
      'Do not call a father and son, grandfather and grandson, or two brothers to consecutive Aliyot (due to Ayin Hara).',
    details: [
      'Separating them with at least one unrelated Oleh in between resolves the issue completely.',
      'Many communities permit calling a relative for Maftir right after Shevi’i (since Half-Kaddish separates them), or calling a relative for an Aliyah immediately followed by another relative for Hagbah/Gelilah.',
      'If two relatives were mistakenly called back-to-back, the second one should still go up rather than cause public embarrassment.',
    ],
    sources: 'Shulchan Aruch O.C. 141:6; Rema O.C. 141:6; Mishnah Berurah 141:18–23',
    keywords: ['relatives', 'father', 'son', 'brothers', 'consecutive', 'maftir', 'ayin hara', '141'],
  },

  // 4. Blessings & Oleh Conduct
  {
    id: 'blessings-oleh-reads-along',
    category: 'blessings',
    title: 'The Oleh Must Read Along Quietly Word-for-Word',
    hebrewTitle: 'העולה קורא בלחש עם השליח ציבור',
    ruling:
      'So that the Oleh’s blessings are not in vain, the Oleh should follow inside the Sefer Torah and quietly pronounce every word together with the Baal Korei.',
    details: [
      'The Oleh’s voice should be loud enough for himself to hear, yet quiet enough not to confuse the Baal Korei or be heard over him by the congregation.',
      'Before reciting the opening blessing, the Baal Korei points to the first word so the Oleh sees the exact passage he is blessing over, then closes/covers the scroll during the blessing so it does not look like the blessing is written inside the Torah.',
      'Hold both Atzei Chaim (wooden handles) during both the opening and closing blessings; during the reading itself, hold at least the right handle (or both).',
    ],
    sources: 'Shulchan Aruch O.C. 139:4, 141:2; Mishnah Berurah 139:15–19, 141:10–13',
    keywords: ['oleh', 'read along', 'quietly', 'whisper', 'beracha', 'blessing', 'handles', 'atzei chaim', '139', '141'],
  },
  {
    id: 'blessings-barchu-audibility',
    category: 'blessings',
    title: 'Reciting Barchu & Birchot HaTorah Clearly',
    hebrewTitle: 'השמעת ברכו וברכות התורה',
    ruling:
      'The Oleh must call out “Barchu” and the blessings loudly enough for the congregation to hear and respond “Baruch Hashem Hamevorach L’olam Va’ed” and “Amen.”',
    details: [
      'Wait for the congregation to finish “Baruch Hashem Hamevorach L’olam Va’ed,” then the Oleh repeats that response himself before beginning “Baruch Atah Hashem... Asher Bachar Banu.”',
      'The Baal Korei must wait until the congregation completes “Amen” before reading the first verse.',
      'If a guest or Bar Mitzvah boy is nervous about the blessings, the Gabbai may quietly prompt him word-by-word.',
    ],
    sources: 'Shulchan Aruch O.C. 139:6–11; Mishnah Berurah 139:24–33',
    keywords: ['barchu', 'amen', 'loud', 'blessing', 'birchot hatorah', 'bar mitzvah', '139'],
  },
  {
    id: 'blessings-waiting-bimah',
    category: 'blessings',
    title: 'Waiting at the Bimah & Route to/from Seat',
    hebrewTitle: 'המתנה בבימה ודרך ההליכה',
    ruling:
      'After finishing an Aliyah, step slightly to the side of the Bimah and wait until the next Oleh finishes his Aliyah before returning to your seat.',
    details: [
      'Walk up to the Bimah via the shortest route from your seat (showing eagerness for the mitzvah) and return to your seat via the longer route (showing reluctance to leave the Torah).',
      'Some communities wait until the next Oleh finishes his entire Aliyah; others step down once the next Oleh has begun reading a few verses (follow your shul’s custom).',
      'The final Oleh (or Maftir) waits until the scroll is rolled and lifted (Hagbah) or returned.',
    ],
    sources: 'Shulchan Aruch O.C. 141:7; Rema O.C. 141:7; Mishnah Berurah 141:24–27',
    keywords: ['wait', 'bimah', 'route', 'shortest', 'longest', 'step down', 'return', '141'],
  },

  // 5. Scroll Errors & Handling
  {
    id: 'scroll-pasul-found',
    category: 'scroll',
    title: 'Discovering a Pasul (Invalid Letter) Mid-Reading',
    hebrewTitle: 'נמצאה טעות בספר תורה באמצע הקריאה',
    ruling:
      'If a disqualifying error (missing/extra letter, or broken/merged letter that loses its shape) is discovered mid-Aliyah, stop immediately, take out a second kosher Sefer Torah, and complete the reading.',
    details: [
      'In the second Sefer Torah, resume from the exact verse where you stopped (or from the beginning of the interrupted verse) so the Oleh completes at least 3 verses in total; many authorities prefer reading at least 3 verses in the new scroll if feasible.',
      'Closing blessing rule (Shulchan Aruch & Mishnah Berurah): The Oleh does NOT say a new opening blessing on the second scroll—he simply finishes reading and recites the closing blessing once at the end. (Note: Some Ashkenazi poskim discuss exceptions if stopped before 3 verses—always confirm with the shul Rav.)',
      'Do not leave an invalid Sefer Torah on the Bimah unmarked; tie its belt around the outside of the mantle (Me’il) so it is clearly identified for a Sofer to repair.',
    ],
    sources: 'Shulchan Aruch O.C. 143:4; Mishnah Berurah 143:22–32',
    keywords: ['pasul', 'scroll', 'error', 'missing letter', 'extra letter', 'cracked', 'second sefer torah', 'sofer', '143'],
  },
  {
    id: 'scroll-hagbah-gelilah',
    category: 'scroll',
    title: 'Hagbah (Lifting) & Gelilah (Dressing the Scroll)',
    hebrewTitle: 'הגבהה וגלילה',
    ruling:
      'During Hagbah, open the scroll wide enough to show at least three columns of script so the congregation can see the writing and recite “V’zot HaTorah.”',
    details: [
      'When rolling the scroll closed (Gelilah), align the seam between two parchment sheets right in the center so stress does not tear through written text.',
      'Fasten the binder (Gartel/sash) on the upper third of the scroll (so the Torah stays neatly bound when opened next time), then place the mantle (Me’il) and ornaments respectfully.',
      'Stand up respectfully whenever the Sefer Torah is being carried or lifted, until it is placed back in the Aron Kodesh or rests on the Bimah.',
    ],
    sources: 'Shulchan Aruch O.C. 134:2, 147:5–7; Y.D. 282:2; Mishnah Berurah 134:8–14',
    keywords: ['hagbah', 'gelilah', 'lifting', 'rolling', 'three columns', 'seam', 'stand', '134', '147'],
  },

  // 6. Special Readings & Shul Etiquette
  {
    id: 'special-silence-no-talking',
    category: 'special',
    title: 'Silence During Krias HaTorah (No Talking)',
    hebrewTitle: 'איסור שיחה בשעת קריאת התורה',
    ruling:
      'Once the Sefer Torah is opened for reading, it is forbidden to converse—even in words of Torah—and everyone should listen attentively.',
    details: [
      'The Shulchan Aruch explicitly prohibits speaking while the Torah is being read; between Aliyot (while the scroll is closed/covered), brief necessary Torah study or urgent quiet remarks are permitted by some authorities, though quiet decorum is best.',
      'Leaving the synagogue mid-Aliyah is disrespectful to the Torah; if one must step out, wait until the pause between two Aliyot.',
      'Follow along inside a Chumash quietly—listening to the Baal Korei takes precedence over finishing Shnayim Mikra.',
    ],
    sources: 'Shulchan Aruch O.C. 146:1–2; Mishnah Berurah 146:1–12',
    keywords: ['talking', 'silence', 'quiet', 'decorum', 'leave', 'chumash', 'listen', '146'],
  },
  {
    id: 'special-zachor-deoraita',
    category: 'special',
    title: 'Parashat Zachor & Four Special Shabbatot',
    hebrewTitle: 'פרשת זכור וארבע פרשיות',
    ruling:
      'Hearing Parashat Zachor (the Shabbat before Purim) is a Biblical mitzvah (De’oraita), requiring maximum pronunciation accuracy and attentive listening by every adult.',
    details: [
      'Unlike ordinary Shabbatot, the Baal Korei and congregation should have explicit intent to fulfill the Biblical mitzvah of remembering Amalek.',
      'Because of the two vowel traditions on זֵכֶר / זֶכֶר (“zeicher” vs. “zecher”), standard Ashkenazi practice repeats the phrase תִּמְחֶה אֶת־זֵכֶר עֲמָלֵק once with Tzere and once with Segol.',
      'Women also make a special effort to hear Parashat Zachor (many shuls arrange a dedicated reading if needed). Parashat Parah likewise carries heightened stringency.',
    ],
    practiceRef: {
      ref: 'Deuteronomy 25:17-19',
      label: 'Parashat Zachor',
    },
    sources: 'Shulchan Aruch O.C. 685:7; Mishnah Berurah 685:14–18',
    keywords: ['zachor', 'amalek', 'zeicher', 'zecher', 'purim', 'parah', 'deoraita', '685'],
  },
  {
    id: 'special-standing-passages',
    category: 'special',
    title: 'Standing & Special Melodies for Key Passages',
    hebrewTitle: 'עמידה בקריאות מיוחדות וניגונים',
    ruling:
      'Many communities rise and/or use special traditional melodies for passages like the Ten Commandments, Song of the Sea (Az Yashir), and the end of each Book (Chazak).',
    details: [
      'Aseret HaDibrot (Yitro & Va’etchanan): Widely customary to stand and read with the Ta’am Elyon (upper cantillation) publicly on Shabbat and Shavuot. (Note: Rambam opposed rising for Aseret HaDibrot so people wouldn’t think it’s holier than the rest of the Torah; follow your community’s minhag.)',
      'Shirat HaYam (Beshalach / 7th Day Pesach): Customary in many Ashkenazi and Chabad shuls to stand for Az Yashir and chant the classic Shirah melody.',
      'End of each of the Five Books: Before the final verse (or right after the final verse completes, before the closing blessing), the congregation calls out “Chazak, Chazak, v’Nitchazeik!” and the Baal Korei repeats it.',
    ],
    practiceRef: {
      ref: 'Exodus 15:1-19',
      label: 'Shirat HaYam (Az Yashir)',
    },
    sources: 'Mishnah Berurah O.C. 146:18, 494:1; Rema O.C. 139:11 (Chazak)',
    keywords: ['standing', 'aseret hadibrot', 'ten commandments', 'shirat hayam', 'az yashir', 'chazak', 'melody'],
  },
  {
    id: 'special-missed-parsha',
    category: 'special',
    title: 'Making Up a Missed Weekly Parsha',
    hebrewTitle: 'השלמת פרשה שלא נקראה בשבת',
    ruling:
      'If a congregation could not read the weekly Parsha on Shabbat (e.g., no Minyan or no kosher Sefer Torah), they read both the missed Parsha and the new Parsha together on the following Shabbat.',
    details: [
      'Both Parshiyot are combined within the 7 Aliyot of the next Shabbat so the unbroken annual cycle of Torah reading is preserved.',
      'This makeup applies only to a missed Shabbat reading—a missed Monday, Thursday, or Shabbat Mincha reading is not made up later.',
      'If a single individual missed hearing the Parsha while the community did read it, he should still complete Shnayim Mikra v’Echad Targum privately.',
    ],
    sources: 'Shulchan Aruch O.C. 135:2; Mishnah Berurah 135:4–8',
    keywords: ['missed', 'parsha', 'makeup', 'skipped shabbat', 'double', 'cycle', '135'],
  },
];
