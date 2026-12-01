import { UiLanguage } from '../types/torah';

export interface LanguageMeta {
  code: UiLanguage;
  shortCode: string;
  nativeName: string;
  englishName: string;
  dir: 'ltr' | 'rtl';
}

export const UI_LANGUAGES: LanguageMeta[] = [
  { code: 'en', shortCode: 'EN', nativeName: 'English', englishName: 'English', dir: 'ltr' },
  { code: 'he', shortCode: 'HE', nativeName: 'עברית', englishName: 'Hebrew', dir: 'rtl' },
  { code: 'es', shortCode: 'ES', nativeName: 'Español', englishName: 'Spanish', dir: 'ltr' },
  { code: 'ru', shortCode: 'RU', nativeName: 'Русский', englishName: 'Russian', dir: 'ltr' },
  { code: 'fr', shortCode: 'FR', nativeName: 'Français', englishName: 'French', dir: 'ltr' },
];

export interface TranslationDictionary {
  brand: string;
  nav: {
    practice: string;
    generator: string;
    tropes: string;
    halachot: string;
    library: string;
    sessions: string;
    export: string;
    primaryAria: string;
  };
  header: {
    favorites: string;
    favoritesTitle: string;
    feedback: string;
    feedbackTitle: string;
    shortcuts: string;
    shortcutsTitle: string;
    languageTitle: string;
    printPdf: string;
  };
  footer: {
    tagline: string;
    offlineNote: string;
    offlineDeploy: string;
    contactFeedback: string;
    offlineBanner: string;
  };
  shortcuts: {
    title: string;
    subtitle: string;
    closeAria: string;
    gotIt: string;
    pauseNotice: string;
    triggerKeys: string;
    triggerShortcuts: string;
    quickTitle: string;
    clickForAll: string;
    orWord: string;
    groups: {
      navigation: {
        title: string;
        subtitle: string;
        nextVerse: string;
        nextVerseDetail: string;
        prevVerse: string;
        scrollDown: string;
        scrollDownDetail: string;
        scrollUp: string;
        scrollUpDetail: string;
        firstVerse: string;
        lastVerse: string;
        lastVerseDetail: string;
      };
      audio: {
        title: string;
        subtitle: string;
        playStop: string;
        playStopDetail: string;
        loop: string;
        loopDetail: string;
        slowDown: string;
        slowDownDetail: string;
        speedUp: string;
        speedUpDetail: string;
        stopClose: string;
      };
      tikkunView: {
        title: string;
        subtitle: string;
        toggleLayout: string;
        toggleLayoutDetail: string;
        cycleScript: string;
        cycleScriptDetail: string;
        practiceModes: string;
        practiceModesDetail: string;
        swapColumns: string;
        swapColumnsDetail: string;
        toggleBoxes: string;
        toggleBoxesDetail: string;
        infiniteScroll: string;
        infiniteScrollDetail: string;
        toggleTheme: string;
        toggleThemeDetail: string;
      };
      reading: {
        title: string;
        subtitle: string;
        veilStudy: string;
        veilStudyDetail: string;
        tropeColors: string;
        tropeColorsDetail: string;
        highContrastNikud: string;
        highContrastNikudDetail: string;
        scaleText: string;
        scaleTextDetail: string;
        resetTextSize: string;
      };
      bookmarks: {
        title: string;
        subtitle: string;
        pinVerse: string;
        pinVerseDetail: string;
        openFavorites: string;
        openFavoritesDetail: string;
        openShortcuts: string;
      };
    };
    quick: {
      nextPrev: string;
      scrollPage: string;
      layoutScript: string;
      practiceModes: string;
      playStop: string;
      loopTempo: string;
      readingToggles: string;
      pinBookmarks: string;
    };
  };
  favoritesDrawer: {
    title: string;
    subtitle: string;
    closeAria: string;
    tabReadings: string;
    tabPins: string;
    starCurrent: string;
    starredCurrent: string;
    remove: string;
    addStar: string;
    noFavoritesTitle: string;
    noFavoritesDesc: string;
    pinCurrent: string;
    pinnedCurrent: string;
    unpin: string;
    addPin: string;
    allSaved: string;
    thisReading: string;
    searchPlaceholder: string;
    noPinsTitle: string;
    noPinsCurrentTitle: string;
    noPinsMatch: string;
    noPinsDesc: string;
    currentBadge: string;
    save: string;
    notePlaceholder: string;
    versesUnit: string;
    jump: string;
  };
  feedback: {
    title: string;
    subtitle: string;
    directEmail: string;
    copyEmail: string;
    copied: string;
    topic: string;
    topics: {
      general: string;
      feature: string;
      nikud: string;
      trope: string;
      bug: string;
    };
    yourName: string;
    yourEmail: string;
    subject: string;
    subjectPlaceholder: string;
    message: string;
    messagePlaceholder: string;
    includeContext: string;
    sendEmail: string;
    composeGmail: string;
    copyMessage: string;
    copiedMessage: string;
    sentNotice: string;
    closeAria: string;
  };
  studio: {
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    wholeTorah: string;
    thisWeek: string;
    tikkun: string;
    focus: string;
    column: string;
    fullStudy: string;
    tropeOnly: string;
    vowelsOnly: string;
    seferTorah: string;
    more: string;
    hideMore: string;
    nikudPlus: string;
    pins: string;
    guide: string;
    saved: string;
    quickAids: string;
    tropeColors: string;
    betVet: string;
    saveSession: string;
    offlineMode: string;
    shulOffline: string;
    parchment: string;
    dark: string;
    removeBoxes: string;
    showBoxes: string;
    switchColumns: string;
    infiniteScroll: string;
    veilStudy: string;
    revealStudy: string;
    size: string;
    lineHeight: string;
    synced: string;
    manual: string;
    reset: string;
    highContrastNikud: string;
    letters: string;
    vowels: string;
    dagesh: string;
    tropes: string;
    studyColumn: string;
    seferTorahScroll: string;
    fullParsha: string;
    isolateAliyah: string;
    playbackTitle: string;
    playVerse: string;
    stopVerse: string;
    loop: string;
    loopOn: string;
    tempoPace: string;
    slow: string;
    steady: string;
    brisk: string;
    vocalRegister: string;
    bass: string;
    baritone: string;
    tenor: string;
    inspectorTitle: string;
    inspectorSubtitle: string;
    hearWord: string;
    masteryTitle: string;
    reps: string;
    masteryNew: string;
    masteryLearning: string;
    masteryReview: string;
    masteryMastered: string;
    customizeTitle: string;
    customizeSubtitle: string;
    allSettings: string;
    group1Title: string;
    group2Title: string;
    group3Title: string;
    group4Title: string;
    activeSession: string;
    showFullReading: string;
  };
  beginnerGuide: {
    title: string;
    subtitle: string;
    tabGuide: string;
    tabGlossary: string;
    hide: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    step4Title: string;
    step4Desc: string;
    oneClickSetup: string;
    oneClickDesc: string;
    presetBeginner: string;
    presetGuided: string;
    presetScrollTest: string;
  };
  printModal: {
    title: string;
    subtitleSuffix: string;
    sheetLayout: string;
    twoColumnTikkun: string;
    annotatedStudy: string;
    scriptFont: string;
    fromVerse: string;
    toVerse: string;
    studyOptions: string;
    pagePreview: string;
    totalVerses: string;
    tip: string;
    wholeTorahLink: string;
    cancel: string;
    preparingPdf: string;
    printSavePdf: string;
  };
  settingsModal: {
    title: string;
    subtitle: string;
    uiLanguage: string;
    uiLanguageDesc: string;
    quickPresets: string;
    quickPresetsDesc: string;
    done: string;
  };
  views: {
    tropeTitle: string;
    tropeSubtitle: string;
    register: string;
    speed: string;
    allTropes: string;
    libraryTitle: string;
    librarySubtitle: string;
    generatorTitle: string;
    generatorSubtitle: string;
    sessionsTitle: string;
    sessionsSubtitle: string;
    exportTitle: string;
    exportSubtitle: string;
  };
}

export const TRANSLATIONS: Record<UiLanguage, TranslationDictionary> = {
  en: {
    brand: 'Tikun Korim',
    nav: {
      practice: 'Practice',
      generator: 'Generator',
      tropes: 'Trope Guide',
      halachot: 'Halachot',
      library: 'Library',
      sessions: 'Sessions',
      export: 'Export',
      primaryAria: 'Primary navigation',
    },
    header: {
      favorites: 'Favorites',
      favoritesTitle: 'Open Favorites & Pinned Verses (B)',
      feedback: 'Feedback',
      feedbackTitle: 'Contact & Feedback',
      shortcuts: 'Shortcuts',
      shortcutsTitle: 'Keyboard Shortcuts (?)',
      languageTitle: 'Change interface language',
      printPdf: 'Print PDF',
    },
    footer: {
      tagline: 'Ashkenazic & Chabad Torah Cantillation Practice Studio',
      offlineNote: 'Offline-first for synagogue study',
      offlineDeploy: 'Offline / Deploy',
      contactFeedback: 'Contact & Feedback',
      offlineBanner: 'Offline Mode — All cached readings & trope audio are active.',
    },
    shortcuts: {
      title: 'Keyboard Shortcuts',
      subtitle: 'Navigate verses, control cantillation audio, and adjust reading aids hands-free',
      closeAria: 'Close keyboard shortcuts',
      gotIt: 'Got It',
      pauseNotice: 'Shortcuts automatically pause while typing in search fields, forms, or bookmark notes.',
      triggerKeys: 'Keys',
      triggerShortcuts: 'Shortcuts',
      quickTitle: 'Quick Keyboard Shortcuts',
      clickForAll: 'Click for all',
      orWord: 'or',
      groups: {
        navigation: {
          title: 'Navigation & Scrolling',
          subtitle: 'Move through verses, chapters, and infinite scroll',
          nextVerse: 'Next verse',
          nextVerseDetail: 'Auto-loads the next Torah chapter with Infinite Scroll',
          prevVerse: 'Previous verse',
          scrollDown: 'Scroll down one page',
          scrollDownDetail: 'Steps to next verse in Focus view',
          scrollUp: 'Scroll up one page',
          scrollUpDetail: 'Steps to previous verse in Focus view',
          firstVerse: 'Jump to first verse',
          lastVerse: 'Jump to last loaded verse',
          lastVerseDetail: 'Also fetches the next chapter if Infinite Scroll is on',
        },
        audio: {
          title: 'Audio Playback',
          subtitle: 'Control cantillation audio without leaving the text',
          playStop: 'Play or stop active verse',
          playStopDetail: 'Chants the selected verse with Ashkenaz/Chabad tropes',
          loop: 'Toggle verse loop',
          loopDetail: 'Repeats the current verse continuously for drilling',
          slowDown: 'Slow down tempo (−0.1×)',
          slowDownDetail: 'Minimum 0.6× for careful beginner practice',
          speedUp: 'Speed up tempo (+0.1×)',
          speedUpDetail: 'Maximum 1.4× for fluent reading pace',
          stopClose: 'Stop audio / close overlay',
        },
        tikkunView: {
          title: 'Tikkun View & Script',
          subtitle: 'Switch layouts, Hebrew scripts, practice modes, and columns instantly',
          toggleLayout: 'Toggle Double Tikkun / Focus view',
          toggleLayoutDetail: 'Switches between side-by-side Tikkun and single-verse Focus',
          cycleScript: 'Cycle Hebrew script font',
          cycleScriptDetail: 'Ashkenaz STAM, Arizal, Sepharadi, Yemenite, Vilna, Rashi & more (Shift+F reverses)',
          practiceModes: 'Switch practice mode',
          practiceModesDetail: '1 Full Study · 2 Trope Only · 3 Vowels Only · 4 Sefer Torah',
          swapColumns: 'Swap Tikkun columns',
          swapColumnsDetail: 'Flips Study and Sefer Torah columns left ↔ right',
          toggleBoxes: 'Toggle verse boxes',
          toggleBoxesDetail: 'Removes or restores borders around verses in Tikkun view',
          infiniteScroll: 'Toggle Infinite Scroll',
          infiniteScrollDetail: 'Automatically loads the next chapter as you read',
          toggleTheme: 'Toggle Parchment / Dark theme',
          toggleThemeDetail: 'Switches between warm parchment light and dark mode',
        },
        reading: {
          title: 'Reading Aids & Bookmarks',
          subtitle: 'Self-test clarity, text scaling, pins, and overlays',
          veilStudy: 'Toggle Veil Study Column',
          veilStudyDetail: 'Blurs vowels in Two-Column Tikkun mode to test yourself',
          tropeColors: 'Toggle Trope Colors',
          tropeColorsDetail: 'Color-codes words by cantillation pause hierarchy',
          highContrastNikud: 'Toggle High-Contrast Nikud',
          highContrastNikudDetail: 'Separates vowels, dagesh, and tropes in stark ink',
          scaleText: 'Increase / decrease Hebrew text size',
          scaleTextDetail: 'Dynamically adjusts font size and line height',
          resetTextSize: 'Reset Hebrew text size (100%)',
        },
        bookmarks: {
          title: 'Bookmarks & Overlays',
          subtitle: 'Save tricky verses and open quick drawers anywhere',
          pinVerse: 'Pin or unpin active verse',
          pinVerseDetail: 'Saves the active verse to your quick-jump list',
          openFavorites: 'Open Favorites & Pinned Verses',
          openFavoritesDetail: 'Opens saved readings and pinned verse bookmarks anywhere',
          openShortcuts: 'Open or close Keyboard Shortcuts',
        },
      },
      quick: {
        nextPrev: 'Next / Prev verse',
        scrollPage: 'Smooth scroll page',
        layoutScript: 'Double / Focus · Script',
        practiceModes: 'Study / Trope / Vowels / Scroll',
        playStop: 'Play / Stop audio',
        loopTempo: 'Loop / Tempo',
        readingToggles: 'Veil / Nikud+ / Colors',
        pinBookmarks: 'Pin verse / Favorites',
      },
    },
    favoritesDrawer: {
      title: 'Favorites & Bookmarks',
      subtitle: 'Jump straight to starred readings and pinned verses',
      closeAria: 'Close favorites and bookmarks drawer',
      tabReadings: 'Favorite Readings',
      tabPins: 'Pinned Verses',
      starCurrent: 'Star Current Reading',
      starredCurrent: 'Starred',
      remove: 'Remove',
      addStar: '+ Star',
      noFavoritesTitle: 'No favorite readings yet',
      noFavoritesDesc: 'Star any Parsha, Aliyah, or chapter to keep it one click away in the header.',
      pinCurrent: 'Pin Current Verse',
      pinnedCurrent: 'Pinned',
      unpin: 'Unpin',
      addPin: '+ Pin',
      allSaved: 'All Saved',
      thisReading: 'This Reading',
      searchPlaceholder: 'Filter by Parsha, verse, or note...',
      noPinsTitle: 'No pinned verses yet',
      noPinsCurrentTitle: 'No pinned verses in this reading',
      noPinsMatch: 'No matching bookmarks',
      noPinsDesc: 'Press P or click the pin icon on any verse to save tricky tropes or Aliyah starts.',
      currentBadge: 'Current',
      save: 'Save',
      notePlaceholder: 'e.g., Shalshelet trope, watch Kamatz Katan...',
      versesUnit: 'verses',
      jump: 'Jump',
    },
    feedback: {
      title: 'Contact & Feedback',
      subtitle: 'Send suggestions, questions, or Torah text notes to',
      directEmail: 'Direct email:',
      copyEmail: 'Copy Email',
      copied: 'Copied',
      topic: 'Topic',
      topics: {
        general: 'General Feedback',
        feature: 'Feature Request',
        nikud: 'Torah Text / Nikud Note',
        trope: 'Cantillation / Trope',
        bug: 'Bug Report',
      },
      yourName: 'Your Name (optional)',
      yourEmail: 'Your Email (optional)',
      subject: 'Subject',
      subjectPlaceholder: 'Brief summary of your question, suggestion, or correction',
      message: 'Message',
      messagePlaceholder: 'Share feedback, report a nikud/trope detail, or request a new feature...',
      includeContext: 'Include current Parsha & font settings to help with support',
      sendEmail: 'Send via Email App',
      composeGmail: 'Compose in Gmail',
      copyMessage: 'Copy Message',
      copiedMessage: 'Copied Message',
      sentNotice: 'Your email draft was opened in your mail app. If it did not launch, use Compose in Gmail or Copy Message above.',
      closeAria: 'Close contact form',
    },
    studio: {
      step1: 'Choose Reading',
      step2: 'Practice Mode',
      step3: 'Script & Clarity',
      step4: 'Tools & Help',
      wholeTorah: 'Whole Torah',
      thisWeek: 'This Week',
      tikkun: 'Tikkun',
      focus: 'Focus',
      column: 'Column',
      fullStudy: 'Full Study',
      tropeOnly: 'Trope Only',
      vowelsOnly: 'Vowels Only',
      seferTorah: 'Sefer Torah',
      more: 'More',
      hideMore: 'Hide More',
      nikudPlus: 'Nikud+',
      pins: 'Pins',
      guide: 'Guide',
      saved: 'Saved',
      quickAids: 'Quick Aids:',
      tropeColors: 'Trope Colors',
      betVet: 'Bet/Vet',
      saveSession: 'Save Session',
      offlineMode: 'Offline Mode',
      shulOffline: 'Shul Offline',
      parchment: 'Parchment',
      dark: 'Dark',
      removeBoxes: 'Remove Boxes',
      showBoxes: 'Show Boxes',
      switchColumns: 'Switch Columns',
      infiniteScroll: 'Infinite Scroll',
      veilStudy: 'Veil Study',
      revealStudy: 'Reveal Study',
      size: 'Size',
      lineHeight: 'Line Height',
      synced: 'Synced',
      manual: 'Manual',
      reset: 'Reset',
      highContrastNikud: 'High-Contrast Nikud:',
      letters: 'Letters',
      vowels: 'Vowels (Nikud)',
      dagesh: 'Dagesh / Shin-Sin',
      tropes: 'Tropes',
      studyColumn: 'Study Column',
      seferTorahScroll: 'Sefer Torah Scroll',
      fullParsha: 'Full Parsha',
      isolateAliyah: 'Isolate Aliyah',
      playbackTitle: 'Cantillation Playback',
      playVerse: 'Play Verse Tropes',
      stopVerse: 'Stop Verse',
      loop: 'Loop',
      loopOn: 'Loop On',
      tempoPace: 'Tempo Pace',
      slow: 'Slow',
      steady: 'Steady',
      brisk: 'Brisk',
      vocalRegister: 'Vocal Register',
      bass: 'Bass',
      baritone: 'Baritone',
      tenor: 'Tenor',
      inspectorTitle: 'Trope & Word Inspector',
      inspectorSubtitle: 'Click any Hebrew word to hear its melody & rules',
      hearWord: 'Hear Word',
      masteryTitle: 'Verse Mastery',
      reps: 'reps',
      masteryNew: 'New',
      masteryLearning: 'Learning',
      masteryReview: 'Needs Review',
      masteryMastered: 'Mastered',
      customizeTitle: 'Customize Studio',
      customizeSubtitle: 'Grouped into 4 numbered sections — click any group to expand',
      allSettings: 'All Settings',
      group1Title: 'Script & Letter Clarity',
      group2Title: 'Study Marks & Guidance',
      group3Title: 'Page Layout & Scrolling',
      group4Title: 'Text Size & Fine Spacing',
      activeSession: 'Active Session:',
      showFullReading: 'Show Full Reading',
    },
    beginnerGuide: {
      title: 'New to Torah Reading? Start Here in 4 Easy Steps',
      subtitle: 'Everything in the toolbar and settings is numbered and grouped so you can learn at your own pace.',
      tabGuide: '4-Step Guide',
      tabGlossary: 'Terms Glossary',
      hide: 'Hide',
      step1Title: 'Pick a Passage',
      step1Desc: "You open automatically on this week's Parsha. Click Whole Torah or an Aliyah (1–7) to focus on one short section.",
      step2Title: 'Click Any Word to Hear It',
      step2Desc: 'Read the vocalized Study column first. Click any Hebrew word to hear its cantillation melody and see its pronunciation cues.',
      step3Title: 'Test on the Scroll Side',
      step3Desc: 'When ready, click Veil Study (or press V) to blur the vowels and read from the unpointed Sefer Torah column.',
      step4Title: 'Pin & Scroll Easily',
      step4Desc: 'Pin tricky verses (P) to jump back fast, and use arrow keys or Space to scroll seamlessly.',
      oneClickSetup: 'One-Click Setup:',
      oneClickDesc: 'Pick a ready-made preset instead of tweaking individual toggles.',
      presetBeginner: '1. First-Time Beginner',
      presetGuided: '2. Classic Tikkun Study',
      presetScrollTest: '3. Sefer Torah Self-Test',
    },
    printModal: {
      title: 'Print or Save PDF Study Sheet',
      subtitleSuffix: 'Vector-sharp Hebrew & cantillation marks via browser Print to PDF',
      sheetLayout: 'Sheet Layout',
      twoColumnTikkun: 'Two-Column Tikkun',
      annotatedStudy: 'Annotated Study Sheet',
      scriptFont: 'Hebrew Script Font (9 Scripts)',
      fromVerse: 'From Verse',
      toVerse: 'To Verse',
      studyOptions: 'Study Guidance Options',
      pagePreview: 'Page Preview',
      totalVerses: 'total verses',
      tip: 'Tip: In the print dialog, choose "Save as PDF" as the destination for a clean offline PDF copy.',
      wholeTorahLink: 'Need the Whole Torah (PDF, EPUB, Offline HTML or Deployable ZIP)? Open Export Hub →',
      cancel: 'Cancel',
      preparingPdf: 'Preparing PDF...',
      printSavePdf: 'Print / Save PDF',
    },
    settingsModal: {
      title: 'Settings',
      subtitle: 'Customize Stam script, Ish Matzliach dikduk marks, tracking, leading, language, and offline preferences',
      uiLanguage: 'Interface Language',
      uiLanguageDesc: 'Choose the display language for menus, labels, and shortcuts',
      quickPresets: 'Quick Presets (Not sure what to pick?)',
      quickPresetsDesc: 'Apply a balanced bundle of settings in one click, or customize each numbered group below.',
      done: 'Done',
    },
    views: {
      tropeTitle: 'Ashkenazic & Chabad Trope Guide',
      tropeSubtitle: "Every cantillation mark (ta'am) serves two roles at once: punctuation showing how words group together, and a traditional musical motif. Tap any trope below to hear its melody.",
      register: 'Register:',
      speed: 'Speed:',
      allTropes: 'All Tropes',
      libraryTitle: 'Offline Torah Library',
      librarySubtitle: 'Browse all 5 books of the Torah, 54 weekly Parshiyot, 378 Aliyot, favorites, and custom readings.',
      generatorTitle: 'Custom Tikkun Generator',
      generatorSubtitle: 'Build printable two-column Tikkun sheets for any Parsha, Aliyah, chapter range, or pasted Hebrew text.',
      sessionsTitle: 'Practice Sessions & Progress',
      sessionsSubtitle: 'Create focused drills for specific Aliyot, track mastery, and back up your progress offline.',
      exportTitle: 'Whole Torah Export & Offline Deploy',
      exportSubtitle: 'Download PDF or EPUB editions, save a standalone offline HTML study app, or export a deployable site.',
    },
  },

  he: {
    brand: 'תיקון קוראים',
    nav: {
      practice: 'תרגול',
      generator: 'מחולל תיקון',
      tropes: 'מדריך טעמים',
      halachot: 'הלכות',
      library: 'ספרייה',
      sessions: 'סשנים',
      export: 'ייצוא',
      primaryAria: 'ניווט ראשי',
    },
    header: {
      favorites: 'מועדפים',
      favoritesTitle: 'פתח מועדפים ופסוקים מוצמדים (B)',
      feedback: 'משוב',
      feedbackTitle: 'יצירת קשר ומשוב',
      shortcuts: 'קיצורים',
      shortcutsTitle: 'קיצורי מקלדת (?)',
      languageTitle: 'החלף שפת ממשק',
      printPdf: 'הדפסה / PDF',
    },
    footer: {
      tagline: 'סטודיו לתרגול קריאת התורה וטעמי המקרא (אשכנז וחב״ד)',
      offlineNote: 'עובד במצב לא מקוון ללימוד בבית הכנסת',
      offlineDeploy: 'אופליין / פריסה',
      contactFeedback: 'יצירת קשר ומשוב',
      offlineBanner: 'מצב לא מקוון — כל הפרשות והשמעת הטעמים זמינות ללא אינטרנט.',
    },
    shortcuts: {
      title: 'קיצורי מקלדת',
      subtitle: 'ניווט בין פסוקים, שליטה בהשמעת טעמים וכלי קריאה ללא עכבר',
      closeAria: 'סגור חלון קיצורי מקלדת',
      gotIt: 'הבנתי',
      pauseNotice: 'קיצורי המקלדת מושהים אוטומטית בזמן הקלדה בתיבות חיפוש, טפסים או הערות.',
      triggerKeys: 'מקשים',
      triggerShortcuts: 'קיצורים',
      quickTitle: 'קיצורי מקלדת מהירים',
      clickForAll: 'לחץ לרשימה המלאה',
      orWord: 'או',
      groups: {
        navigation: {
          title: 'ניווט וגלילה',
          subtitle: 'מעבר בין פסוקים, פרקים וגלילה אינסופית',
          nextVerse: 'פסוק הבא',
          nextVerseDetail: 'טוען אוטומטית את הפרק הבא בגלילה אינסופית',
          prevVerse: 'פסוק קודם',
          scrollDown: 'גלילה עמוד למטה',
          scrollDownDetail: 'עובר לפסוק הבא בתצוגת מיקוד',
          scrollUp: 'גלילה עמוד למעלה',
          scrollUpDetail: 'עובר לפסוק הקודם בתצוגת מיקוד',
          firstVerse: 'קפיצה לפסוק הראשון',
          lastVerse: 'קפיצה לפסוק האחרון שנטען',
          lastVerseDetail: 'טוען גם את הפרק הבא אם גלילה אינסופית פעילה',
        },
        audio: {
          title: 'שליטה בהשמעת טעמים',
          subtitle: 'הפעלה, חזרה וקצב קריאה בלי לעזוב את הטקסט',
          playStop: 'נגן או עצור פסוק פעיל',
          playStopDetail: 'משמיע את הפסוק בטעמי אשכנז / חב״ד',
          loop: 'חזרה רציפה על פסוק',
          loopDetail: 'חוזר על הפסוק שוב ושוב לשינון',
          slowDown: 'האט קצב קריאה (−0.1×)',
          slowDownDetail: 'מינימום 0.6× לתרגול איטי למתחילים',
          speedUp: 'הגבר קצב קריאה (+0.1×)',
          speedUpDetail: 'מקסימום 1.4× לקריאה שוטפת',
          stopClose: 'עצור שמע / סגור חלון',
        },
        tikkunView: {
          title: 'תצוגת תיקון וכתב סת״ם',
          subtitle: 'מעבר מיידי בין פריסות, כתבים, מצבי תרגול ועמודות',
          toggleLayout: 'מעבר בין תיקון דו-עמודי למיקוד',
          toggleLayoutDetail: 'מחליף בין תצוגת שתי עמודות לתצוגת פסוק בודד',
          cycleScript: 'החלפת גופן כתב עברי',
          cycleScriptDetail: 'אשכנז, אריז״ל, ספרדי, תימני, וילנה, רש״י ועוד (Shift+F אחורה)',
          practiceModes: 'החלפת מצב תרגול',
          practiceModesDetail: '1 מלא · 2 טעמים בלבד · 3 ניקוד בלבד · 4 ספר תורה',
          swapColumns: 'החלפת צדדי עמודות התיקון',
          swapColumnsDetail: 'מחליף ימין ↔ שמאל בין עמודת הלימוד לספר התורה',
          toggleBoxes: 'הצגה / הסרת מסגרות פסוקים',
          toggleBoxesDetail: 'מסיר או מחזיר קווי מסגרת סביב הפסוקים בתיקון',
          infiniteScroll: 'הפעלה / כיבוי גלילה אינסופית',
          infiniteScrollDetail: 'טוען אוטומטית את הפרק הבא בהמשך הגלילה',
          toggleTheme: 'מעבר בין קלף בהיר למצב כהה',
          toggleThemeDetail: 'מחליף בין עיצוב קלף בהיר לתצוגה כהה',
        },
        reading: {
          title: 'עזרי קריאה וסימניות',
          subtitle: 'בחינה עצמית, גודל כתב, הצמדת פסוקים ומועדפים',
          veilStudy: 'טשטוש עמודת הלימוד',
          veilStudyDetail: 'מטשטש ניקוד בתיקון דו-עמודי לבחינה מול ספר התורה',
          tropeColors: 'הפעלה/כיבוי צבעי טעמים',
          tropeColorsDetail: 'צובע מילים לפי דרגת הפסקה של הטעם',
          highContrastNikud: 'ניקוד בניגודיות גבוהה',
          highContrastNikudDetail: 'מפריד צבעונית בין ניקוד, דגש וטעמים',
          scaleText: 'הגדלה / הקטנה של גודל הכתב',
          scaleTextDetail: 'מתאים אוטומטית גודל גופן וגובה שורה',
          resetTextSize: 'איפוס גודל כתב (100%)',
        },
        bookmarks: {
          title: 'סימניות, מועדפים ועזרה',
          subtitle: 'שמירת פסוקים מאתגרים ופתיחה מהירה מכל מסך',
          pinVerse: 'הצמדה / הסרת הצמדה לפסוק',
          pinVerseDetail: 'שומר את הפסוק הפעיל ברשימת הסימניות שלך',
          openFavorites: 'פתיחת מועדפים ופסוקים מוצמדים',
          openFavoritesDetail: 'פותח פרשות שמורות וסימניות מכל מקום באפליקציה',
          openShortcuts: 'פתיחה או סגירה של קיצורי מקלדת',
        },
      },
      quick: {
        nextPrev: 'פסוק הבא / קודם',
        scrollPage: 'גלילת עמוד חלקה',
        layoutScript: 'תיקון / מיקוד · כתב',
        practiceModes: 'מלא / טעמים / ניקוד / ס״ת',
        playStop: 'נגן / עצור שמע',
        loopTempo: 'חזרה / קצב',
        readingToggles: 'טשטוש / ניקוד+ / צבעים',
        pinBookmarks: 'הצמד פסוק / מועדפים',
      },
    },
    favoritesDrawer: {
      title: 'מועדפים וסימניות',
      subtitle: 'קפיצה מיידית לפרשות שמורות ולפסוקים מוצמדים',
      closeAria: 'סגור חלון מועדפים וסימניות',
      tabReadings: 'פרשות מועדפות',
      tabPins: 'פסוקים מוצמדים',
      starCurrent: 'שמור פרשה נוכחית למועדפים',
      starredCurrent: 'במועדפים',
      remove: 'הסר',
      addStar: '+ שמור',
      noFavoritesTitle: 'אין עדיין פרשות במועדפים',
      noFavoritesDesc: 'סמן בכוכב כל פרשה, עלייה או פרק כדי לחזור אליהם בלחיצה אחת מהכותרת.',
      pinCurrent: 'הצמד פסוק נוכחי',
      pinnedCurrent: 'מוצמד',
      unpin: 'הסר הצמדה',
      addPin: '+ הצמד',
      allSaved: 'כל השמורים',
      thisReading: 'בקריאה זו',
      searchPlaceholder: 'חיפוש לפי פרשה, פסוק או הערה...',
      noPinsTitle: 'אין עדיין פסוקים מוצמדים',
      noPinsCurrentTitle: 'אין פסוקים מוצמדים בקריאה זו',
      noPinsMatch: 'לא נמצאו סימניות תואמות',
      noPinsDesc: 'לחץ על P או על סמל הסיכה בכל פסוק כדי לשמור טעמים מאתגרים או התחלות עלייה.',
      currentBadge: 'נוכחי',
      save: 'שמור',
      notePlaceholder: 'לדוגמה: שלשלת, לשים לב לקמץ קטן...',
      versesUnit: 'פסוקים',
      jump: 'קפוץ',
    },
    feedback: {
      title: 'יצירת קשר ומשוב',
      subtitle: 'שלחו הצעות, שאלות או הערות על נוסח התורה אל',
      directEmail: 'דוא״ל ישיר:',
      copyEmail: 'העתק כתובת',
      copied: 'הועתק',
      topic: 'נושא',
      topics: {
        general: 'משוב כללי',
        feature: 'בקשת תכונה חדשה',
        nikud: 'הערה על נוסח / ניקוד',
        trope: 'טעמי המקרא / מנגינה',
        bug: 'דיווח על תקלה',
      },
      yourName: 'שמך (אופציונלי)',
      yourEmail: 'האימייל שלך (אופציונלי)',
      subject: 'נושא ההודעה',
      subjectPlaceholder: 'תקציר קצר של השאלה, ההצעה או התיקון',
      message: 'הודעה',
      messagePlaceholder: 'שתפו משוב, דווחו על פרט בניקוד/טעמים או הציעו שיפור...',
      includeContext: 'צרף את הפרשה הנוכחית והגדרות הגופן לעזרה בתמיכה',
      sendEmail: 'שלח באפליקציית הדוא״ל',
      composeGmail: 'כתוב ב-Gmail',
      copyMessage: 'העתק הודעה',
      copiedMessage: 'ההודעה הועתקה',
      sentNotice: 'טיוטת האימייל נפתחה בתוכנת הדוא״ל שלך. אם לא נפתחה, בחר "כתוב ב-Gmail" או "העתק הודעה".',
      closeAria: 'סגור טופס יצירת קשר',
    },
    studio: {
      step1: 'בחירת קריאה',
      step2: 'מצב תרגול',
      step3: 'כתב ובהירות',
      step4: 'כלים ועזרה',
      wholeTorah: 'כל התורה',
      thisWeek: 'פרשת השבוע',
      tikkun: 'תיקון',
      focus: 'מיקוד',
      column: 'עמוד',
      fullStudy: 'מלא',
      tropeOnly: 'טעמים בלבד',
      vowelsOnly: 'ניקוד בלבד',
      seferTorah: 'ספר תורה',
      more: 'עוד',
      hideMore: 'פחות',
      nikudPlus: 'ניקוד+',
      pins: 'סימניות',
      guide: 'מדריך',
      saved: 'נשמר',
      quickAids: 'עזרים מהירים:',
      tropeColors: 'צבעי טעמים',
      betVet: 'דגש בּ/ב',
      saveSession: 'שמור סשן',
      offlineMode: 'מצב אופליין',
      shulOffline: 'אופליין בית כנסת',
      parchment: 'קלף בהיר',
      dark: 'מצב כהה',
      removeBoxes: 'הסר מסגרות',
      showBoxes: 'הצג מסגרות',
      switchColumns: 'החלף עמודות',
      infiniteScroll: 'גלילה אינסופית',
      veilStudy: 'טשטש עמודת לימוד',
      revealStudy: 'חשוף עמודת לימוד',
      size: 'גודל',
      lineHeight: 'גובה שורה',
      synced: 'מסונכרן',
      manual: 'ידני',
      reset: 'איפוס',
      highContrastNikud: 'ניקוד בניגודיות גבוהה:',
      letters: 'אותיות',
      vowels: 'ניקוד',
      dagesh: 'דגש / שׁ-שׂ',
      tropes: 'טעמים',
      studyColumn: 'עמודת לימוד',
      seferTorahScroll: 'עמודת ספר תורה',
      fullParsha: 'כל הפרשה',
      isolateAliyah: 'בודד עלייה',
      playbackTitle: 'השמעת טעמי המקרא',
      playVerse: 'נגן טעמי הפסוק',
      stopVerse: 'עצור השמעה',
      loop: 'חזרה',
      loopOn: 'חזרה פעילה',
      tempoPace: 'קצב קריאה',
      slow: 'איטי',
      steady: 'רגיל',
      brisk: 'מהיר',
      vocalRegister: 'גובה קול',
      bass: 'בס',
      baritone: 'בריטון',
      tenor: 'טנור',
      inspectorTitle: 'מנתח טעמים ומילים',
      inspectorSubtitle: 'לחץ על כל מילה כדי לשמוע את הטעם ולראות כללי קריאה',
      hearWord: 'שמע מילה',
      masteryTitle: 'שליטה בפסוק',
      reps: 'חזרות',
      masteryNew: 'חדש',
      masteryLearning: 'בלמידה',
      masteryReview: 'לחזרה',
      masteryMastered: 'שולט',
      customizeTitle: 'התאמת הסטודיו',
      customizeSubtitle: 'מחולק ל-4 קבוצות ממוספרות — לחץ לפתיחה',
      allSettings: 'כל ההגדרות',
      group1Title: 'כתב סת״ם ובהירות אותיות',
      group2Title: 'סימני דקדוק ועזרי לימוד',
      group3Title: 'פריסת עמוד וגלילה',
      group4Title: 'גודל טקסט ומרווחים',
      activeSession: 'סשן פעיל:',
      showFullReading: 'הצג קריאה מלאה',
    },
    beginnerGuide: {
      title: 'חדשים בקריאת התורה? התחילו ב-4 צעדים פשוטים',
      subtitle: 'כל הפקדים ממוספרים ומאורגנים בקבוצות כדי שתוכלו ללמוד בקצב שלכם.',
      tabGuide: 'מדריך ב-4 צעדים',
      tabGlossary: 'מילון מונחים',
      hide: 'הסתר',
      step1Title: 'בחרו קטע לקריאה',
      step1Desc: 'המערכת נפתחת אוטומטית בפרשת השבוע. לחצו על כל התורה או על עלייה (1–7) כדי להתמקד בקטע קצר.',
      step2Title: 'לחצו על מילה להשמעה',
      step2Desc: 'קראו תחילה בעמודת הלימוד המנוקדת. לחצו על כל מילה כדי לשמוע את טעם המקרא ולראות כללי דקדוק.',
      step3Title: 'תרגלו בעמודת ספר התורה',
      step3Desc: 'כשתהיו מוכנים, לחצו על טשטש עמודת לימוד (או מקש V) כדי לבחון את עצמכם מול הכתב ללא ניקוד.',
      step4Title: 'הצמידו וגללו בקלות',
      step4Desc: 'הצמידו פסוקים קשים (P) לחזרה מהירה, והשתמשו בחצים או ברווח לגלילה חלקה.',
      oneClickSetup: 'הגדרה בלחיצה אחת:',
      oneClickDesc: 'בחרו ערכה מוכנה במקום לשנות כל מתג בנפרד.',
      presetBeginner: '1. מתחילים',
      presetGuided: '2. תיקון קוראים קלאסי',
      presetScrollTest: '3. מבחן ספר תורה',
    },
    printModal: {
      title: 'הדפסה או שמירה כ-PDF',
      subtitleSuffix: 'טקסט עברי חד בווקטור עם ניקוד וטעמים דרך הדפסת הדפדפן',
      sheetLayout: 'פריסת דף',
      twoColumnTikkun: 'תיקון דו-עמודי',
      annotatedStudy: 'דף לימוד מוער',
      scriptFont: 'גופן עברי (9 כתבים)',
      fromVerse: 'מפסוק',
      toVerse: 'עד פסוק',
      studyOptions: 'אפשרויות תצוגה ודקדוק',
      pagePreview: 'תצוגה מקדימה',
      totalVerses: 'פסוקים בסך הכל',
      tip: 'טיפ: בחלון ההדפסה בחרו "שמור כ-PDF" כדי ליצור קובץ ללימוד ללא אינטרנט.',
      wholeTorahLink: 'צריכים את כל התורה (PDF, EPUB, HTML לא מקוון או ZIP)? פתחו מרכז הייצוא ←',
      cancel: 'ביטול',
      preparingPdf: 'מכין PDF...',
      printSavePdf: 'הדפס / שמור PDF',
    },
    settingsModal: {
      title: 'הגדרות',
      subtitle: 'התאמת כתב סת״ם, סימני איש מצליח, מרווחים, שפת ממשק ומצב לא מקוון',
      uiLanguage: 'שפת הממשק',
      uiLanguageDesc: 'בחרו את השפה לתפריטים, תוויות וקיצורי מקלדת',
      quickPresets: 'ערכות מהירות (לא בטוחים מה לבחור?)',
      quickPresetsDesc: 'החילו שילוב הגדרות מאוזן בלחיצה אחת, או התאימו ידנית כל סעיף.',
      done: 'סיום',
    },
    views: {
      tropeTitle: 'מדריך טעמי המקרא (אשכנז וחב״ד)',
      tropeSubtitle: 'לכל טעם יש שני תפקידים: פיסוק שמראה אילו מילים מתחברות יחד, ומנגינה מסורתית. לחצו על כל טעם להשמעה.',
      register: 'קול:',
      speed: 'קצב:',
      allTropes: 'כל הטעמים',
      libraryTitle: 'ספריית התורה הלא-מקוונת',
      librarySubtitle: 'עיון בכל חמשת חומשי התורה, 54 פרשות השבוע, 378 עליות, מועדפים וקריאות מותאמות.',
      generatorTitle: 'מחולל תיקון קוראים מותאם',
      generatorSubtitle: 'בנו דפי תיקון דו-עמודיים להדפסה עבור כל פרשה, עלייה, טווח פרקים או טקסט מודבק.',
      sessionsTitle: 'סשנים והתקדמות בתרגול',
      sessionsSubtitle: 'צרו יחידות אימון ממוקדות לעליות, עקבו אחר שליטה וגבו את ההתקדמות שלכם.',
      exportTitle: 'ייצוא כל התורה ופריסה לא מקוונת',
      exportSubtitle: 'הורידו מהדורות PDF או EPUB, שמרו קובץ HTML עצמאי או ייצאו חבילת אתר לפריסה.',
    },
  },

  es: {
    brand: 'Tikun Korim',
    nav: {
      practice: 'Práctica',
      generator: 'Generador',
      tropes: 'Guía de Te\'amim',
      halachot: 'Halajot',
      library: 'Biblioteca',
      sessions: 'Sesiones',
      export: 'Exportar',
      primaryAria: 'Navegación principal',
    },
    header: {
      favorites: 'Favoritos',
      favoritesTitle: 'Abrir Favoritos y Versículos Fijados (B)',
      feedback: 'Contacto',
      feedbackTitle: 'Contacto y Comentarios',
      shortcuts: 'Atajos',
      shortcutsTitle: 'Atajos de Teclado (?)',
      languageTitle: 'Cambiar idioma de la interfaz',
      printPdf: 'Imprimir PDF',
    },
    footer: {
      tagline: 'Estudio de Cantilación de la Torá (Ashkenaz y Jabad)',
      offlineNote: 'Funciona sin conexión para el estudio en la sinagoga',
      offlineDeploy: 'Offline / Desplegar',
      contactFeedback: 'Contacto y Comentarios',
      offlineBanner: 'Modo sin conexión — Todas las lecturas y audios de cantilación siguen activos.',
    },
    shortcuts: {
      title: 'Atajos de Teclado',
      subtitle: 'Navega por versículos, controla el audio y ajusta la lectura sin usar el ratón',
      closeAria: 'Cerrar atajos de teclado',
      gotIt: 'Entendido',
      pauseNotice: 'Los atajos se pausan automáticamente al escribir en búsquedas, formularios o notas.',
      triggerKeys: 'Teclas',
      triggerShortcuts: 'Atajos',
      quickTitle: 'Atajos Rápidos',
      clickForAll: 'Ver todos',
      orWord: 'o',
      groups: {
        navigation: {
          title: 'Navegación y Desplazamiento',
          subtitle: 'Muévete entre versículos, capítulos y desplazamiento infinito',
          nextVerse: 'Siguiente versículo',
          nextVerseDetail: 'Carga automáticamente el siguiente capítulo con desplazamiento infinito',
          prevVerse: 'Versículo anterior',
          scrollDown: 'Desplazar una página abajo',
          scrollDownDetail: 'Avanza al siguiente versículo en vista Enfoque',
          scrollUp: 'Desplazar una página arriba',
          scrollUpDetail: 'Vuelve al versículo anterior en vista Enfoque',
          firstVerse: 'Ir al primer versículo',
          lastVerse: 'Ir al último versículo cargado',
          lastVerseDetail: 'También carga el capítulo siguiente si el desplazamiento infinito está activo',
        },
        audio: {
          title: 'Reproducción de Audio',
          subtitle: 'Controla la cantilación sin apartar la vista del texto',
          playStop: 'Reproducir o detener versículo activo',
          playStopDetail: 'Canta el versículo seleccionado con te\'amim Ashkenaz/Jabad',
          loop: 'Alternar repetición en bucle',
          loopDetail: 'Repite continuamente el versículo actual para practicar',
          slowDown: 'Reducir velocidad (−0.1×)',
          slowDownDetail: 'Mínimo 0.6× para práctica pausada de principiantes',
          speedUp: 'Aumentar velocidad (+0.1×)',
          speedUpDetail: 'Máximo 1.4× para lectura fluida',
          stopClose: 'Detener audio / cerrar ventana',
        },
        tikkunView: {
          title: 'Vista Tikun y Escritura',
          subtitle: 'Cambia entre vista doble/enfoque, caligrafías, modos y columnas',
          toggleLayout: 'Alternar vista Doble Tikun / Enfoque',
          toggleLayoutDetail: 'Cambia entre Tikun de dos columnas y enfoque por versículo',
          cycleScript: 'Cambiar escritura hebrea',
          cycleScriptDetail: 'Ashkenaz, Arizal, Sefardí, Yemenita, Vilna, Rashi y más (Shift+F atrás)',
          practiceModes: 'Cambiar modo de práctica',
          practiceModesDetail: '1 Completo · 2 Solo Te\'amim · 3 Solo Vocales · 4 Sefer Torá',
          swapColumns: 'Intercambiar columnas del Tikun',
          swapColumnsDetail: 'Invierte izquierda ↔ derecha las columnas de estudio y rollo',
          toggleBoxes: 'Ocultar / mostrar marcos de versículos',
          toggleBoxesDetail: 'Quita o muestra los bordes en la vista Tikun',
          infiniteScroll: 'Alternar desplazamiento infinito',
          infiniteScrollDetail: 'Carga automáticamente el siguiente capítulo al leer',
          toggleTheme: 'Alternar tema Pergamino / Oscuro',
          toggleThemeDetail: 'Cambia entre pergamino claro y modo oscuro',
        },
        reading: {
          title: 'Ayudas de Lectura y Marcadores',
          subtitle: 'Autoevaluación, tamaño de letra, marcadores y ventanas',
          veilStudy: 'Velar columna de estudio',
          veilStudyDetail: 'Difumina las vocales en modo Tikun para probar tu lectura del rollo',
          tropeColors: 'Alternar colores de te\'amim',
          tropeColorsDetail: 'Colorea las palabras según la fuerza de pausa musical',
          highContrastNikud: 'Alternar Nikud de alto contraste',
          highContrastNikudDetail: 'Separa vocales, daguesh y te\'amim con máximo contraste',
          scaleText: 'Aumentar / reducir tamaño de letra',
          scaleTextDetail: 'Ajusta dinámicamente el tamaño y el interlineado hebreo',
          resetTextSize: 'Restablecer tamaño de letra (100%)',
        },
        bookmarks: {
          title: 'Marcadores y Ventanas Rápidas',
          subtitle: 'Guarda versículos difíciles y abre paneles desde cualquier vista',
          pinVerse: 'Fijar o quitar versículo activo',
          pinVerseDetail: 'Guarda el versículo seleccionado en tu lista de acceso rápido',
          openFavorites: 'Abrir Favoritos y Versículos Fijados',
          openFavoritesDetail: 'Abre lecturas favoritas y marcadores en toda la aplicación',
          openShortcuts: 'Abrir o cerrar Atajos de Teclado',
        },
      },
      quick: {
        nextPrev: 'Versículo sig. / ant.',
        scrollPage: 'Desplazar página',
        layoutScript: 'Doble / Enfoque · Escritura',
        practiceModes: 'Completo / Te\'amim / Vocales / Rollo',
        playStop: 'Reproducir / Detener',
        loopTempo: 'Bucle / Velocidad',
        readingToggles: 'Velo / Nikud+ / Colores',
        pinBookmarks: 'Fijar / Favoritos',
      },
    },
    favoritesDrawer: {
      title: 'Favoritos y Marcadores',
      subtitle: 'Accede al instante a tus lecturas favoritas y versículos fijados',
      closeAria: 'Cerrar panel de favoritos',
      tabReadings: 'Lecturas Favoritas',
      tabPins: 'Versículos Fijados',
      starCurrent: 'Guardar Lectura Actual',
      starredCurrent: 'En Favoritos',
      remove: 'Quitar',
      addStar: '+ Favorito',
      noFavoritesTitle: 'Aún no hay lecturas favoritas',
      noFavoritesDesc: 'Marca con estrella cualquier Parashá, Aliyá o capítulo para abrirlo desde el encabezado.',
      pinCurrent: 'Fijar Versículo Actual',
      pinnedCurrent: 'Fijado',
      unpin: 'Quitar',
      addPin: '+ Fijar',
      allSaved: 'Todos',
      thisReading: 'Esta Lectura',
      searchPlaceholder: 'Filtrar por Parashá, versículo o nota...',
      noPinsTitle: 'Aún no hay versículos fijados',
      noPinsCurrentTitle: 'No hay versículos fijados en esta lectura',
      noPinsMatch: 'Sin coincidencias',
      noPinsDesc: 'Pulsa P o el icono de chincheta en cualquier versículo para guardar pasajes difíciles.',
      currentBadge: 'Actual',
      save: 'Guardar',
      notePlaceholder: 'Ej.: Shalshelet, cuidar Kamatz Katán...',
      versesUnit: 'versículos',
      jump: 'Ir',
    },
    feedback: {
      title: 'Contacto y Comentarios',
      subtitle: 'Envía sugerencias, preguntas o notas sobre el texto de la Torá a',
      directEmail: 'Correo directo:',
      copyEmail: 'Copiar Correo',
      copied: 'Copiado',
      topic: 'Tema',
      topics: {
        general: 'Comentarios Generales',
        feature: 'Solicitud de Función',
        nikud: 'Nota de Texto / Nikud',
        trope: 'Cantilación / Te\'amim',
        bug: 'Reporte de Error',
      },
      yourName: 'Tu Nombre (opcional)',
      yourEmail: 'Tu Correo (opcional)',
      subject: 'Asunto',
      subjectPlaceholder: 'Resumen breve de tu consulta, sugerencia o corrección',
      message: 'Mensaje',
      messagePlaceholder: 'Comparte comentarios, detalla un nikud/ta\'am o sugiere una mejora...',
      includeContext: 'Incluir Parashá actual y ajustes de fuente para soporte',
      sendEmail: 'Enviar por App de Correo',
      composeGmail: 'Redactar en Gmail',
      copyMessage: 'Copiar Mensaje',
      copiedMessage: 'Mensaje Copiado',
      sentNotice: 'Se abrió tu borrador en tu aplicación de correo. Si no se abrió, usa Redactar en Gmail o Copiar Mensaje.',
      closeAria: 'Cerrar formulario de contacto',
    },
    studio: {
      step1: 'Elegir Lectura',
      step2: 'Modo de Práctica',
      step3: 'Escritura y Claridad',
      step4: 'Herramientas y Ayuda',
      wholeTorah: 'Toda la Torá',
      thisWeek: 'Esta Semana',
      tikkun: 'Tikun',
      focus: 'Enfoque',
      column: 'Columna',
      fullStudy: 'Completo',
      tropeOnly: 'Solo Te\'amim',
      vowelsOnly: 'Solo Vocales',
      seferTorah: 'Séfer Torá',
      more: 'Más',
      hideMore: 'Ocultar',
      nikudPlus: 'Nikud+',
      pins: 'Fijados',
      guide: 'Guía',
      saved: 'Guardado',
      quickAids: 'Ayudas rápidas:',
      tropeColors: 'Colores Te\'amim',
      betVet: 'Bet/Vet',
      saveSession: 'Guardar Sesión',
      offlineMode: 'Modo Offline',
      shulOffline: 'Offline Sinagoga',
      parchment: 'Pergamino',
      dark: 'Oscuro',
      removeBoxes: 'Sin Bordes',
      showBoxes: 'Con Bordes',
      switchColumns: 'Invertir Columnas',
      infiniteScroll: 'Scroll Infinito',
      veilStudy: 'Velar Estudio',
      revealStudy: 'Mostrar Estudio',
      size: 'Tamaño',
      lineHeight: 'Interlineado',
      synced: 'Enlazado',
      manual: 'Manual',
      reset: 'Restablecer',
      highContrastNikud: 'Nikud Alto Contraste:',
      letters: 'Letras',
      vowels: 'Vocales (Nikud)',
      dagesh: 'Daguesh / Shin-Sin',
      tropes: 'Te\'amim',
      studyColumn: 'Columna de Estudio',
      seferTorahScroll: 'Rollo de la Torá',
      fullParsha: 'Parashá Completa',
      isolateAliyah: 'Aislar Aliyá',
      playbackTitle: 'Reproducción de Cantilación',
      playVerse: 'Reproducir Versículo',
      stopVerse: 'Detener',
      loop: 'Bucle',
      loopOn: 'Bucle Activo',
      tempoPace: 'Velocidad',
      slow: 'Lento',
      steady: 'Normal',
      brisk: 'Rápido',
      vocalRegister: 'Registro Vocal',
      bass: 'Bajo',
      baritone: 'Barítono',
      tenor: 'Tenor',
      inspectorTitle: 'Inspector de Palabras y Te\'amim',
      inspectorSubtitle: 'Haz clic en cualquier palabra para oír su melodía y reglas',
      hearWord: 'Oír Palabra',
      masteryTitle: 'Dominio del Versículo',
      reps: 'reps',
      masteryNew: 'Nuevo',
      masteryLearning: 'Aprendiendo',
      masteryReview: 'Repasar',
      masteryMastered: 'Dominado',
      customizeTitle: 'Personalizar Estudio',
      customizeSubtitle: 'Organizado en 4 secciones numeradas — haz clic para desplegar',
      allSettings: 'Todos los Ajustes',
      group1Title: 'Escritura y Claridad de Letras',
      group2Title: 'Marcas de Estudio y Guía',
      group3Title: 'Diseño y Desplazamiento',
      group4Title: 'Tamaño y Espaciado Fino',
      activeSession: 'Sesión Activa:',
      showFullReading: 'Mostrar Lectura Completa',
    },
    beginnerGuide: {
      title: '¿Nuevo en la lectura de la Torá? Comienza en 4 pasos',
      subtitle: 'Todas las opciones están numeradas y agrupadas para aprender a tu propio ritmo.',
      tabGuide: 'Guía de 4 Pasos',
      tabGlossary: 'Glosario',
      hide: 'Ocultar',
      step1Title: 'Elige un Pasaje',
      step1Desc: 'Se abre automáticamente en la Parashá de esta semana. Haz clic en Toda la Torá o en una Aliyá (1–7).',
      step2Title: 'Toca una Palabra para Oírla',
      step2Desc: 'Lee primero la columna de Estudio vocalizada. Toca cualquier palabra hebrea para escuchar su melodía.',
      step3Title: 'Pruébate en el Rollo',
      step3Desc: 'Cuando estés listo, pulsa Velar Estudio (o tecla V) para difuminar vocales y leer desde el Séfer Torá.',
      step4Title: 'Fija y Desplázate Fácil',
      step4Desc: 'Fija versículos difíciles (P) para volver rápido y usa flechas o Espacio para desplazarte.',
      oneClickSetup: 'Ajuste en un clic:',
      oneClickDesc: 'Elige un perfil preconfigurado en lugar de ajustar cada botón.',
      presetBeginner: '1. Principiante',
      presetGuided: '2. Estudio Tikun Clásico',
      presetScrollTest: '3. Examen Séfer Torá',
    },
    printModal: {
      title: 'Imprimir o Guardar Hoja PDF',
      subtitleSuffix: 'Hebreo vectorial nítido y marcas de cantilación mediante Imprimir a PDF',
      sheetLayout: 'Diseño de Hoja',
      twoColumnTikkun: 'Tikun Dos Columnas',
      annotatedStudy: 'Hoja de Estudio Anotada',
      scriptFont: 'Tipografía Hebrea (9 Escrituras)',
      fromVerse: 'Desde Versículo',
      toVerse: 'Hasta Versículo',
      studyOptions: 'Opciones de Guía de Estudio',
      pagePreview: 'Vista Previa',
      totalVerses: 'versículos en total',
      tip: 'Consejo: En el diálogo de impresión elige "Guardar como PDF" para obtener una copia sin conexión.',
      wholeTorahLink: '¿Necesitas toda la Torá (PDF, EPUB, HTML offline o ZIP)? Abrir Centro de Exportación →',
      cancel: 'Cancelar',
      preparingPdf: 'Preparando PDF...',
      printSavePdf: 'Imprimir / Guardar PDF',
    },
    settingsModal: {
      title: 'Configuración',
      subtitle: 'Personaliza la escritura Stam, marcas Ish Matzliach, espaciado, idioma y modo sin conexión',
      uiLanguage: 'Idioma de la Interfaz',
      uiLanguageDesc: 'Elige el idioma para menús, etiquetas y atajos de teclado',
      quickPresets: 'Perfiles Rápidos (¿No sabes qué elegir?)',
      quickPresetsDesc: 'Aplica una combinación equilibrada en un clic o ajusta cada sección numerada.',
      done: 'Listo',
    },
    views: {
      tropeTitle: 'Guía de Te\'amim Ashkenaz y Jabad',
      tropeSubtitle: 'Cada marca de cantilación cumple dos funciones: puntuación y motivo musical tradicional. Toca cualquiera para escucharla.',
      register: 'Registro:',
      speed: 'Velocidad:',
      allTropes: 'Todos',
      libraryTitle: 'Biblioteca Offline de la Torá',
      librarySubtitle: 'Explora los 5 libros de la Torá, 54 Parashiot semanales, 378 Aliyot, favoritos y lecturas guardadas.',
      generatorTitle: 'Generador de Tikun Personalizado',
      generatorSubtitle: 'Crea hojas imprimibles en dos columnas para cualquier Parashá, Aliyá, rango de capítulos o texto hebreo.',
      sessionsTitle: 'Sesiones de Práctica y Progreso',
      sessionsSubtitle: 'Crea rutinas para Aliyot específicas, registra tu dominio y respalda tu avance sin conexión.',
      exportTitle: 'Exportar Toda la Torá y Despliegue Offline',
      exportSubtitle: 'Descarga ediciones PDF o EPUB, guarda una app HTML sin conexión o exporta un sitio desplegable.',
    },
  },

  ru: {
    brand: 'Тикун Корим',
    nav: {
      practice: 'Практика',
      generator: 'Генератор',
      tropes: 'Таамим',
      halachot: 'Галахот',
      library: 'Библиотека',
      sessions: 'Сессии',
      export: 'Экспорт',
      primaryAria: 'Основная навигация',
    },
    header: {
      favorites: 'Избранное',
      favoritesTitle: 'Открыть избранное и закладки (B)',
      feedback: 'Связь',
      feedbackTitle: 'Обратная связь и контакты',
      shortcuts: 'Клавиши',
      shortcutsTitle: 'Горячие клавиши (?)',
      languageTitle: 'Сменить язык интерфейса',
      printPdf: 'Печать PDF',
    },
    footer: {
      tagline: 'Студия чтения Торы и кантилляции (Ашкеназ и Хабад)',
      offlineNote: 'Автономная работа для учёбы в синагоге',
      offlineDeploy: 'Офлайн / Деплой',
      contactFeedback: 'Обратная связь',
      offlineBanner: 'Офлайн-режим — все сохранённые главы и аудио таамим доступны.',
    },
    shortcuts: {
      title: 'Горячие клавиши',
      subtitle: 'Навигация по стихам, управление аудио и настройками чтения без мыши',
      closeAria: 'Закрыть окно горячих клавиш',
      gotIt: 'Понятно',
      pauseNotice: 'Горячие клавиши автоматически отключаются при вводе текста в поиск, формы или заметки.',
      triggerKeys: 'Клавиши',
      triggerShortcuts: 'Клавиши',
      quickTitle: 'Быстрые клавиши',
      clickForAll: 'Показать все',
      orWord: 'или',
      groups: {
        navigation: {
          title: 'Навигация и прокрутка',
          subtitle: 'Переход по стихам, главам и бесконечная прокрутка',
          nextVerse: 'Следующий стих',
          nextVerseDetail: 'Автоматически подгружает следующую главу при бесконечной прокрутке',
          prevVerse: 'Предыдущий стих',
          scrollDown: 'Прокрутить страницу вниз',
          scrollDownDetail: 'Переходит к следующему стиху в режиме Фокус',
          scrollUp: 'Прокрутить страницу вверх',
          scrollUpDetail: 'Переходит к предыдущему стиху в режиме Фокус',
          firstVerse: 'К первому стиху',
          lastVerse: 'К последнему загруженному стиху',
          lastVerseDetail: 'Подгружает следующую главу, если включена бесконечная прокрутка',
        },
        audio: {
          title: 'Управление аудио',
          subtitle: 'Воспроизведение кантилляции не отрываясь от текста',
          playStop: 'Воспроизвести / остановить стих',
          playStopDetail: 'Озвучивает выбранный стих мелодиями Ашкеназ/Хабад',
          loop: 'Повтор текущего стиха',
          loopDetail: 'Непрерывно повторяет стих для заучивания',
          slowDown: 'Замедлить темп (−0.1×)',
          slowDownDetail: 'Минимум 0.6× для спокойной практики начинающих',
          speedUp: 'Ускорить темп (+0.1×)',
          speedUpDetail: 'Максимум 1.4× для беглого чтения',
          stopClose: 'Остановить звук / закрыть окно',
        },
        tikkunView: {
          title: 'Вид Тикуна и почерк',
          subtitle: 'Мгновенное переключение раскладки, шрифта, режимов и колонок',
          toggleLayout: 'Двойной Тикун / Фокус на стихе',
          toggleLayoutDetail: 'Переключает двухколоночный Тикун и режим одного стиха',
          cycleScript: 'Сменить почерк иврита',
          cycleScriptDetail: 'Ашкеназ, Аризаль, Сефардский, Йеменский, Вильна, Раши (Shift+F назад)',
          practiceModes: 'Переключить режим практики',
          practiceModesDetail: '1 Полный · 2 Таамим · 3 Огласовки · 4 Свиток Торы',
          swapColumns: 'Поменять колонки Тикуна местами',
          swapColumnsDetail: 'Меняет левую и правую колонки (Учебная ↔ Свиток)',
          toggleBoxes: 'Скрыть / показать рамки стихов',
          toggleBoxesDetail: 'Убирает или возвращает границы стихов в Тикуне',
          infiniteScroll: 'Бесконечная прокрутка',
          infiniteScrollDetail: 'Автоматически подгружает следующую главу Торы',
          toggleTheme: 'Светлая (Пергамент) / Тёмная тема',
          toggleThemeDetail: 'Переключает дневную и ночную цветовую схему',
        },
        reading: {
          title: 'Чтение и закладки',
          subtitle: 'Самопроверка, масштаб шрифта, закладки и избранное',
          veilStudy: 'Скрыть огласовки (вуаль)',
          veilStudyDetail: 'Размывает учебную колонку Тикуна для проверки по свитку',
          tropeColors: 'Цвета таамим',
          tropeColorsDetail: 'Подсвечивает слова по силе музыкальной паузы',
          highContrastNikud: 'Высококонтрастный никуд',
          highContrastNikudDetail: 'Чётко разделяет цветом гласные, дагеш и таамим',
          scaleText: 'Увеличить / уменьшить шрифт',
          scaleTextDetail: 'Динамически меняет размер текста и межстрочный интервал',
          resetTextSize: 'Сбросить размер текста (100%)',
        },
        bookmarks: {
          title: 'Закладки и быстрые окна',
          subtitle: 'Сохранение сложных мест и доступ из любого раздела',
          pinVerse: 'Закрепить / открепить стих',
          pinVerseDetail: 'Добавляет активный стих в список быстрых закладок',
          openFavorites: 'Открыть Избранное и Закладки',
          openFavoritesDetail: 'Открывает избранные главы и закреплённые стихи везде',
          openShortcuts: 'Открыть / закрыть горячие клавиши',
        },
      },
      quick: {
        nextPrev: 'След. / пред. стих',
        scrollPage: 'Плавная прокрутка',
        layoutScript: 'Тикун / Фокус · Почерк',
        practiceModes: 'Полный / Таамим / Никуд / Свиток',
        playStop: 'Играть / Стоп',
        loopTempo: 'Повтор / Темп',
        readingToggles: 'Вуаль / Никуд+ / Цвета',
        pinBookmarks: 'Закрепить / Избранное',
      },
    },
    favoritesDrawer: {
      title: 'Избранное и закладки',
      subtitle: 'Мгновенный переход к избранным главам и закреплённым стихам',
      closeAria: 'Закрыть панель избранного',
      tabReadings: 'Избранные главы',
      tabPins: 'Закреплённые стихи',
      starCurrent: 'Добавить текущую главу',
      starredCurrent: 'В избранном',
      remove: 'Удалить',
      addStar: '+ В избранное',
      noFavoritesTitle: 'Избранных глав пока нет',
      noFavoritesDesc: 'Отметьте звёздочкой любую недельную главу или алию для быстрого доступа из шапки.',
      pinCurrent: 'Закрепить текущий стих',
      pinnedCurrent: 'Закреплён',
      unpin: 'Открепить',
      addPin: '+ Закрепить',
      allSaved: 'Все',
      thisReading: 'В этой главе',
      searchPlaceholder: 'Поиск по главе, стиху или заметке...',
      noPinsTitle: 'Закреплённых стихов пока нет',
      noPinsCurrentTitle: 'В этой главе нет закреплённых стихов',
      noPinsMatch: 'Закладки не найдены',
      noPinsDesc: 'Нажмите P или значок булавки у любого стиха, чтобы сохранить сложные таамим.',
      currentBadge: 'Текущая',
      save: 'Сохранить',
      notePlaceholder: 'Напр.: Шальшелет, проверить камац катан...',
      versesUnit: 'стихов',
      jump: 'Перейти',
    },
    feedback: {
      title: 'Обратная связь и контакты',
      subtitle: 'Отправляйте предложения, вопросы или замечания по тексту Торы на',
      directEmail: 'Прямой e-mail:',
      copyEmail: 'Копировать адрес',
      copied: 'Скопировано',
      topic: 'Тема',
      topics: {
        general: 'Общий отзыв',
        feature: 'Запрос функции',
        nikud: 'Замечание по тексту / никуду',
        trope: 'Кантилляция / таамим',
        bug: 'Сообщить об ошибке',
      },
      yourName: 'Ваше имя (необязательно)',
      yourEmail: 'Ваш e-mail (необязательно)',
      subject: 'Заголовок',
      subjectPlaceholder: 'Кратко опишите вопрос, идею или исправление',
      message: 'Сообщение',
      messagePlaceholder: 'Поделитесь отзывом, укажите деталь в никуде/таамим или предложите улучшение...',
      includeContext: 'Прикрепить текущую главу и настройки шрифта',
      sendEmail: 'Отправить через почту',
      composeGmail: 'Написать в Gmail',
      copyMessage: 'Копировать текст',
      copiedMessage: 'Текст скопирован',
      sentNotice: 'Черновик письма открыт в почтовом клиенте. Если клиент не открылся, нажмите «Написать в Gmail» или «Копировать текст».',
      closeAria: 'Закрыть форму обратной связи',
    },
    studio: {
      step1: 'Выбор чтения',
      step2: 'Режим практики',
      step3: 'Шрифт и чёткость',
      step4: 'Инструменты',
      wholeTorah: 'Вся Тора',
      thisWeek: 'Эта неделя',
      tikkun: 'Тикун',
      focus: 'Фокус',
      column: 'Столбец',
      fullStudy: 'Полный',
      tropeOnly: 'Только таамим',
      vowelsOnly: 'Только никуд',
      seferTorah: 'Свиток Торы',
      more: 'Ещё',
      hideMore: 'Скрыть',
      nikudPlus: 'Никуд+',
      pins: 'Закладки',
      guide: 'Гид',
      saved: 'Сохранено',
      quickAids: 'Быстрые помощники:',
      tropeColors: 'Цвета таамим',
      betVet: 'Бет/Вет',
      saveSession: 'Сохранить сессию',
      offlineMode: 'Офлайн-режим',
      shulOffline: 'Офлайн синагоги',
      parchment: 'Пергамент',
      dark: 'Тёмная',
      removeBoxes: 'Без рамок',
      showBoxes: 'С рамками',
      switchColumns: 'Поменять колонки',
      infiniteScroll: 'Бесконечная лента',
      veilStudy: 'Скрыть огласовки',
      revealStudy: 'Показать огласовки',
      size: 'Размер',
      lineHeight: 'Интервал',
      synced: 'Связано',
      manual: 'Вручную',
      reset: 'Сброс',
      highContrastNikud: 'Контрастный никуд:',
      letters: 'Буквы',
      vowels: 'Гласные',
      dagesh: 'Дагеш / Шин-Син',
      tropes: 'Таамим',
      studyColumn: 'Учебная колонка',
      seferTorahScroll: 'Свиток Торы',
      fullParsha: 'Вся глава',
      isolateAliyah: 'Открыть алию',
      playbackTitle: 'Озвучка таамим',
      playVerse: 'Воспроизвести стих',
      stopVerse: 'Остановить',
      loop: 'Повтор',
      loopOn: 'Повтор вкл.',
      tempoPace: 'Темп чтения',
      slow: 'Медленно',
      steady: 'Ровно',
      brisk: 'Быстро',
      vocalRegister: 'Регистр голоса',
      bass: 'Бас',
      baritone: 'Баритон',
      tenor: 'Тенор',
      inspectorTitle: 'Разбор слова и таама',
      inspectorSubtitle: 'Нажмите на любое слово, чтобы услышать мелодию и правила',
      hearWord: 'Слушать',
      masteryTitle: 'Освоение стиха',
      reps: 'повт.',
      masteryNew: 'Новый',
      masteryLearning: 'Учу',
      masteryReview: 'Повторить',
      masteryMastered: 'Освоен',
      customizeTitle: 'Настройка студии',
      customizeSubtitle: '4 пронумерованных раздела — нажмите, чтобы раскрыть',
      allSettings: 'Все настройки',
      group1Title: 'Почерк и чёткость букв',
      group2Title: 'Знаки чтения и подсказки',
      group3Title: 'Макет и прокрутка',
      group4Title: 'Размер текста и отступы',
      activeSession: 'Активная сессия:',
      showFullReading: 'Показать всю главу',
    },
    beginnerGuide: {
      title: 'Впервые учитесь читать Тору? 4 простых шага',
      subtitle: 'Все элементы панели пронумерованы и сгруппированы для комфортного обучения.',
      tabGuide: 'Гид: 4 шага',
      tabGlossary: 'Словарь терминов',
      hide: 'Скрыть',
      step1Title: 'Выберите отрывок',
      step1Desc: 'Сразу открывается недельная глава. Нажмите «Вся Тора» или выберите алию (1–7) для короткой тренировки.',
      step2Title: 'Нажмите на слово для звука',
      step2Desc: 'Сначала читайте колонку с огласовками. Нажмите на любое слово, чтобы услышать мелодию и увидеть подсказки.',
      step3Title: 'Проверьте себя по свитку',
      step3Desc: 'Когда будете готовы, нажмите «Скрыть огласовки» (клавиша V) и читайте по неогласованной колонке.',
      step4Title: 'Закладки и прокрутка',
      step4Desc: 'Закрепляйте трудные стихи (P) для быстрого возврата и листайте стрелками или Пробелом.',
      oneClickSetup: 'Быстрый выбор:',
      oneClickDesc: 'Примените готовый профиль вместо ручной настройки каждого пункта.',
      presetBeginner: '1. Новичок',
      presetGuided: '2. Классический Тикун',
      presetScrollTest: '3. Тест по свитку',
    },
    printModal: {
      title: 'Печать или сохранение PDF',
      subtitleSuffix: 'Чёткий векторный иврит и знаки кантилляции через печать браузера',
      sheetLayout: 'Макет листа',
      twoColumnTikkun: 'Тикун в 2 колонки',
      annotatedStudy: 'Учебный лист с заметками',
      scriptFont: 'Шрифт иврита (9 стилей)',
      fromVerse: 'Со стиха',
      toVerse: 'По стих',
      studyOptions: 'Параметры отображения',
      pagePreview: 'Предпросмотр',
      totalVerses: 'всего стихов',
      tip: 'Совет: в окне печати выберите «Сохранить как PDF» для автономного файла.',
      wholeTorahLink: 'Нужна вся Тора (PDF, EPUB, офлайн HTML или ZIP)? Открыть центр экспорта →',
      cancel: 'Отмена',
      preparingPdf: 'Подготовка PDF...',
      printSavePdf: 'Печать / Сохранить PDF',
    },
    settingsModal: {
      title: 'Настройки',
      subtitle: 'Почерк Стам, знаки Иш Мацлиах, интервалы, язык интерфейса и офлайн-режим',
      uiLanguage: 'Язык интерфейса',
      uiLanguageDesc: 'Выберите язык меню, подписей и подсказок',
      quickPresets: 'Готовые профили (не знаете, с чего начать?)',
      quickPresetsDesc: 'Примените сбалансированный набор настроек в один клик или настройте вручную ниже.',
      done: 'Готово',
    },
    views: {
      tropeTitle: 'Справочник таамим (Ашкеназ и Хабад)',
      tropeSubtitle: 'Каждый знак кантилляции выполняет две роли: пунктуация и традиционный напев. Нажмите на любой знак, чтобы услышать его.',
      register: 'Регистр:',
      speed: 'Темп:',
      allTropes: 'Все знаки',
      libraryTitle: 'Офлайн-библиотека Торы',
      librarySubtitle: 'Все 5 книг Торы, 54 недельные главы, 378 алий, избранное и пользовательские тексты.',
      generatorTitle: 'Генератор листов Тикуна',
      generatorSubtitle: 'Создавайте двухколоночные листы для печати по любой главе, алие или вставленному тексту.',
      sessionsTitle: 'Сессии практики и прогресс',
      sessionsSubtitle: 'Создавайте тренировки по отдельным алиёт, отслеживайте прогресс и делайте резервные копии.',
      exportTitle: 'Экспорт всей Торы и офлайн-версия',
      exportSubtitle: 'Скачайте PDF или EPUB, сохраните автономный HTML-файл или ZIP-архив для размещения на хостинге.',
    },
  },

  fr: {
    brand: 'Tikun Korim',
    nav: {
      practice: 'Pratique',
      generator: 'Générateur',
      tropes: 'Guide Téamim',
      halachot: 'Halakhot',
      library: 'Bibliothèque',
      sessions: 'Sessions',
      export: 'Exporter',
      primaryAria: 'Navigation principale',
    },
    header: {
      favorites: 'Favoris',
      favoritesTitle: 'Ouvrir les Favoris et Versets Épinglés (B)',
      feedback: 'Contact',
      feedbackTitle: 'Contact et Avis',
      shortcuts: 'Raccourcis',
      shortcutsTitle: 'Raccourcis Clavier (?)',
      languageTitle: 'Changer la langue de l’interface',
      printPdf: 'Imprimer PDF',
    },
    footer: {
      tagline: 'Studio de Cantillation de la Torah (Ashkénaze & Habad)',
      offlineNote: 'Fonctionne hors ligne pour l’étude à la synagogue',
      offlineDeploy: 'Hors ligne / Déployer',
      contactFeedback: 'Contact et Avis',
      offlineBanner: 'Mode hors ligne — Toutes les lectures en cache et l’audio des téamim restent actifs.',
    },
    shortcuts: {
      title: 'Raccourcis Clavier',
      subtitle: 'Naviguez entre les versets, contrôlez l’audio et réglez la lecture sans souris',
      closeAria: 'Fermer les raccourcis clavier',
      gotIt: 'Compris',
      pauseNotice: 'Les raccourcis se mettent en pause automatiquement lors de la saisie dans un champ texte ou une note.',
      triggerKeys: 'Touches',
      triggerShortcuts: 'Raccourcis',
      quickTitle: 'Raccourcis Rapides',
      clickForAll: 'Tout afficher',
      orWord: 'ou',
      groups: {
        navigation: {
          title: 'Navigation et Défilement',
          subtitle: 'Parcourez les versets, chapitres et le défilement infini',
          nextVerse: 'Verset suivant',
          nextVerseDetail: 'Charge automatiquement le chapitre suivant en défilement infini',
          prevVerse: 'Verset précédent',
          scrollDown: 'Descendre d’une page',
          scrollDownDetail: 'Passe au verset suivant en mode Focus',
          scrollUp: 'Monter d’une page',
          scrollUpDetail: 'Revient au verset précédent en mode Focus',
          firstVerse: 'Aller au premier verset',
          lastVerse: 'Aller au dernier verset chargé',
          lastVerseDetail: 'Charge aussi le chapitre suivant si le défilement infini est actif',
        },
        audio: {
          title: 'Lecture Audio',
          subtitle: 'Contrôlez la cantillation sans quitter le texte',
          playStop: 'Lire ou arrêter le verset actif',
          playStopDetail: 'Chante le verset sélectionné selon la cantillation Ashkénaze/Habad',
          loop: 'Activer / désactiver la boucle',
          loopDetail: 'Répète le verset en continu pour la mémorisation',
          slowDown: 'Ralentir le tempo (−0.1×)',
          slowDownDetail: 'Minimum 0.6× pour une pratique posée',
          speedUp: 'Accélérer le tempo (+0.1×)',
          speedUpDetail: 'Maximum 1.4× pour une lecture fluide',
          stopClose: 'Arrêter l’audio / fermer la fenêtre',
        },
        tikkunView: {
          title: 'Vue Tikoun et Calligraphie',
          subtitle: 'Basculez la vue, les polices hébraïques, les modes et les colonnes',
          toggleLayout: 'Basculer Double Tikoun / Focus',
          toggleLayoutDetail: 'Alterne entre les deux colonnes côte à côte et la vue verset unique',
          cycleScript: 'Changer de calligraphie hébraïque',
          cycleScriptDetail: 'Ashkénaze, Arizal, Séfarade, Yéménite, Vilna, Rachi… (Shift+F inverse)',
          practiceModes: 'Changer de mode de pratique',
          practiceModesDetail: '1 Complet · 2 Téamim · 3 Voyelles · 4 Sefer Torah',
          swapColumns: 'Inverser les colonnes du Tikoun',
          swapColumnsDetail: 'Permute gauche ↔ droite Étude et Sefer Torah',
          toggleBoxes: 'Afficher / masquer les cadres',
          toggleBoxesDetail: 'Masque ou affiche les bordures autour des versets',
          infiniteScroll: 'Basculer le défilement infini',
          infiniteScrollDetail: 'Charge automatiquement le chapitre suivant en lisant',
          toggleTheme: 'Basculer thème Parchemin / Sombre',
          toggleThemeDetail: 'Alterne entre mode parchemin clair et mode sombre',
        },
        reading: {
          title: 'Aides de Lecture et Signets',
          subtitle: 'Auto-évaluation, taille du texte, signets et favoris',
          veilStudy: 'Voiler la colonne d’étude',
          veilStudyDetail: 'Floute les voyelles en mode Tikoun pour lire depuis le Sefer Torah',
          tropeColors: 'Couleurs des téamim',
          tropeColorsDetail: 'Colore les mots selon la force de pause musicale',
          highContrastNikud: 'Nikoud haut contraste',
          highContrastNikudDetail: 'Sépare nettement voyelles, daguesh et téamim par couleur',
          scaleText: 'Agrandir / réduire la police hébraïque',
          scaleTextDetail: 'Ajuste dynamiquement la taille et l’interligne',
          resetTextSize: 'Réinitialiser la taille du texte (100%)',
        },
        bookmarks: {
          title: 'Signets et Fenêtres Rapides',
          subtitle: 'Enregistrez les passages délicats et ouvrez vos listes partout',
          pinVerse: 'Épingler / retirer le verset actif',
          pinVerseDetail: 'Ajoute le verset sélectionné à votre liste d’accès rapide',
          openFavorites: 'Ouvrir Favoris et Versets Épinglés',
          openFavoritesDetail: 'Ouvre vos lectures favorites et signets depuis n’importe quelle vue',
          openShortcuts: 'Ouvrir ou fermer les Raccourcis Clavier',
        },
      },
      quick: {
        nextPrev: 'Verset suiv. / préc.',
        scrollPage: 'Défilement fluide',
        layoutScript: 'Double / Focus · Police',
        practiceModes: 'Complet / Téamim / Voyelles / Rouleau',
        playStop: 'Lire / Arrêter',
        loopTempo: 'Boucle / Tempo',
        readingToggles: 'Voile / Nikoud+ / Couleurs',
        pinBookmarks: 'Épingler / Favoris',
      },
    },
    favoritesDrawer: {
      title: 'Favoris et Signets',
      subtitle: 'Accédez instantanément à vos lectures favorites et versets épinglés',
      closeAria: 'Fermer le panneau des favoris',
      tabReadings: 'Lectures Favorites',
      tabPins: 'Versets Épinglés',
      starCurrent: 'Mettre la lecture en favori',
      starredCurrent: 'En favori',
      remove: 'Retirer',
      addStar: '+ Favori',
      noFavoritesTitle: 'Aucune lecture favorite',
      noFavoritesDesc: 'Ajoutez une étoile à une Paracha, une Aliya ou un chapitre pour y accéder depuis l’en-tête.',
      pinCurrent: 'Épingler le verset actuel',
      pinnedCurrent: 'Épinglé',
      unpin: 'Retirer',
      addPin: '+ Épingler',
      allSaved: 'Tous',
      thisReading: 'Cette Lecture',
      searchPlaceholder: 'Filtrer par Paracha, verset ou note...',
      noPinsTitle: 'Aucun verset épinglé',
      noPinsCurrentTitle: 'Aucun verset épinglé dans cette lecture',
      noPinsMatch: 'Aucun signet correspondant',
      noPinsDesc: 'Appuyez sur P ou sur l’épingle d’un verset pour sauvegarder un passage difficile.',
      currentBadge: 'Actuel',
      save: 'Enregistrer',
      notePlaceholder: 'Ex. : Chalchélet, attention au Kamats Katan...',
      versesUnit: 'versets',
      jump: 'Aller',
    },
    feedback: {
      title: 'Contact et Avis',
      subtitle: 'Envoyez vos suggestions, questions ou remarques sur le texte de la Torah à',
      directEmail: 'E-mail direct :',
      copyEmail: 'Copier l’adresse',
      copied: 'Copié',
      topic: 'Sujet',
      topics: {
        general: 'Avis Général',
        feature: 'Suggestion de Fonction',
        nikud: 'Note Texte / Nikoud',
        trope: 'Cantillation / Téamim',
        bug: 'Signaler un Bug',
      },
      yourName: 'Votre Nom (facultatif)',
      yourEmail: 'Votre E-mail (facultatif)',
      subject: 'Objet',
      subjectPlaceholder: 'Bref résumé de votre question, suggestion ou correction',
      message: 'Message',
      messagePlaceholder: 'Partagez un retour, signalez un détail de nikoud/taam ou proposez une idée...',
      includeContext: 'Inclure la Paracha actuelle et les réglages de police',
      sendEmail: 'Envoyer via Messagerie',
      composeGmail: 'Rédiger dans Gmail',
      copyMessage: 'Copier le Message',
      copiedMessage: 'Message Copié',
      sentNotice: 'Votre brouillon s’est ouvert dans votre messagerie. Sinon, utilisez Rédiger dans Gmail ou Copier le Message.',
      closeAria: 'Fermer le formulaire de contact',
    },
    studio: {
      step1: 'Choisir la Lecture',
      step2: 'Mode de Pratique',
      step3: 'Écriture et Clarté',
      step4: 'Outils et Aide',
      wholeTorah: 'Toute la Torah',
      thisWeek: 'Cette Semaine',
      tikkun: 'Tikoun',
      focus: 'Focus',
      column: 'Colonne',
      fullStudy: 'Complet',
      tropeOnly: 'Téamim seuls',
      vowelsOnly: 'Voyelles seules',
      seferTorah: 'Sefer Torah',
      more: 'Plus',
      hideMore: 'Masquer',
      nikudPlus: 'Nikoud+',
      pins: 'Signets',
      guide: 'Guide',
      saved: 'Enregistré',
      quickAids: 'Aides rapides :',
      tropeColors: 'Couleurs Téamim',
      betVet: 'Bet/Vet',
      saveSession: 'Sauver Session',
      offlineMode: 'Mode Hors Ligne',
      shulOffline: 'Hors Ligne Shoul',
      parchment: 'Parchemin',
      dark: 'Sombre',
      removeBoxes: 'Sans Cadres',
      showBoxes: 'Avec Cadres',
      switchColumns: 'Inverser Colonnes',
      infiniteScroll: 'Défilement Infini',
      veilStudy: 'Voiler Étude',
      revealStudy: 'Afficher Étude',
      size: 'Taille',
      lineHeight: 'Interligne',
      synced: 'Lié',
      manual: 'Manuel',
      reset: 'Réinitialiser',
      highContrastNikud: 'Nikoud Haut Contraste :',
      letters: 'Lettres',
      vowels: 'Voyelles',
      dagesh: 'Daguesh / Chin-Sin',
      tropes: 'Téamim',
      studyColumn: 'Colonne d’Étude',
      seferTorahScroll: 'Rouleau de la Torah',
      fullParsha: 'Paracha Complète',
      isolateAliyah: 'Isoler Aliya',
      playbackTitle: 'Lecture de Cantillation',
      playVerse: 'Écouter le Verset',
      stopVerse: 'Arrêter',
      loop: 'Boucle',
      loopOn: 'Boucle Active',
      tempoPace: 'Tempo',
      slow: 'Lent',
      steady: 'Normal',
      brisk: 'Rapide',
      vocalRegister: 'Registre Vocal',
      bass: 'Basse',
      baritone: 'Baryton',
      tenor: 'Ténor',
      inspectorTitle: 'Inspecteur de Mots et Téamim',
      inspectorSubtitle: 'Cliquez sur un mot hébreu pour entendre sa mélodie et ses règles',
      hearWord: 'Écouter',
      masteryTitle: 'Maîtrise du Verset',
      reps: 'rép.',
      masteryNew: 'Nouveau',
      masteryLearning: 'En cours',
      masteryReview: 'À revoir',
      masteryMastered: 'Maîtrisé',
      customizeTitle: 'Personnaliser le Studio',
      customizeSubtitle: '4 groupes numérotés — cliquez pour déplier',
      allSettings: 'Tous les Réglages',
      group1Title: 'Écriture et Clarté des Lettres',
      group2Title: 'Repères d’Étude et Guide',
      group3Title: 'Mise en Page et Défilement',
      group4Title: 'Taille et Espacement Fin',
      activeSession: 'Session Active :',
      showFullReading: 'Afficher toute la lecture',
    },
    beginnerGuide: {
      title: 'Débutant en lecture de la Torah ? Commencez en 4 étapes',
      subtitle: 'Toutes les options sont numérotées et regroupées pour progresser à votre rythme.',
      tabGuide: 'Guide en 4 Étapes',
      tabGlossary: 'Glossaire',
      hide: 'Masquer',
      step1Title: 'Choisir un Passage',
      step1Desc: 'L’application s’ouvre sur la Paracha de la semaine. Cliquez sur Toute la Torah ou sur une Aliya (1–7).',
      step2Title: 'Cliquer sur un Mot pour l’Écouter',
      step2Desc: 'Lisez d’abord la colonne d’Étude vocalisée. Cliquez sur un mot hébreu pour entendre son taam.',
      step3Title: 'Se Tester sur le Rouleau',
      step3Desc: 'Cliquez sur Voiler Étude (ou touche V) pour flouter les voyelles et lire depuis le Sefer Torah.',
      step4Title: 'Épingler et Défiler',
      step4Desc: 'Épinglez les versets délicats (P) pour y revenir vite et utilisez les flèches ou Espace.',
      oneClickSetup: 'Configuration en un clic :',
      oneClickDesc: 'Choisissez un profil prêt à l’emploi au lieu de régler chaque option.',
      presetBeginner: '1. Grand Débutant',
      presetGuided: '2. Étude Tikoun Classique',
      presetScrollTest: '3. Test Sefer Torah',
    },
    printModal: {
      title: 'Imprimer ou Enregistrer en PDF',
      subtitleSuffix: 'Hébreu vectoriel net et téamim via l’impression PDF du navigateur',
      sheetLayout: 'Mise en page',
      twoColumnTikkun: 'Tikoun Deux Colonnes',
      annotatedStudy: 'Fiche d’Étude Annotée',
      scriptFont: 'Police Hébraïque (9 Écritures)',
      fromVerse: 'Du Verset',
      toVerse: 'Au Verset',
      studyOptions: 'Options d’Étude',
      pagePreview: 'Aperçu de la Page',
      totalVerses: 'versets au total',
      tip: 'Astuce : dans la boîte d’impression, choisissez « Enregistrer au format PDF » pour un fichier hors ligne.',
      wholeTorahLink: 'Besoin de toute la Torah (PDF, EPUB, HTML hors ligne ou ZIP) ? Ouvrir l’Espace Export →',
      cancel: 'Annuler',
      preparingPdf: 'Préparation PDF...',
      printSavePdf: 'Imprimer / Enregistrer PDF',
    },
    settingsModal: {
      title: 'Paramètres',
      subtitle: 'Personnalisez l’écriture Stam, les repères Ish Matzliach, les espacements, la langue et le mode hors ligne',
      uiLanguage: 'Langue de l’Interface',
      uiLanguageDesc: 'Choisissez la langue des menus, libellés et raccourcis',
      quickPresets: 'Profils Rapides (Vous hésitez ?)',
      quickPresetsDesc: 'Appliquez une configuration équilibrée en un clic ou ajustez chaque groupe numéroté.',
      done: 'Terminer',
    },
    views: {
      tropeTitle: 'Guide des Téamim (Ashkénaze & Habad)',
      tropeSubtitle: 'Chaque signe de cantillation joue un double rôle : ponctuation et motif musical traditionnel. Touchez un signe pour l’écouter.',
      register: 'Registre :',
      speed: 'Vitesse :',
      allTropes: 'Tous',
      libraryTitle: 'Bibliothèque Hors Ligne de la Torah',
      librarySubtitle: 'Parcourez les 5 livres de la Torah, 54 Parachiot, 378 Aliyot, favoris et lectures personnalisées.',
      generatorTitle: 'Générateur de Tikoun Personnalisé',
      generatorSubtitle: 'Créez des fiches Tikoun imprimables en deux colonnes pour toute Paracha, Aliya ou texte hébreu.',
      sessionsTitle: 'Sessions de Pratique et Progrès',
      sessionsSubtitle: 'Créez des exercices ciblés par Aliya, suivez votre maîtrise et sauvegardez vos progrès hors ligne.',
      exportTitle: 'Export de Toute la Torah et Déploiement',
      exportSubtitle: 'Téléchargez en PDF ou EPUB, enregistrez une app HTML autonome ou exportez un site prêt à déployer.',
    },
  },
};
