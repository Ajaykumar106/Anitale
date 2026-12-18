export type GuideCategory =
  | 'Watch Order'
  | 'Ending Explained'
  | 'Hindi OTT Guide'
  | 'Manga Continuation';

export interface GuideChecklistItem {
  id: string;
  label: string;
  meta: string;
  tag?: 'Canon' | 'Mixed' | 'Movie' | 'Skip Filler' | 'Read First';
}

export interface GuideSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  spoilerTitle?: string;
  spoilerBody?: string;
}

export interface GuideFAQ {
  question: string;
  answer: string;
}

export interface EditorialGuide {
  slug: string;
  title: string;
  subtitle: string;
  category: GuideCategory;
  readTime: string;
  updatedAt: string;
  author: string;
  coverImage: string;
  keywords: string[];
  relatedMediaTitle?: string;
  relatedMediaHref?: string;
  summary: string;
  quickVerdict: {
    label: string;
    value: string;
  }[];
  sections: GuideSection[];
  checklistTitle?: string;
  checklistDescription?: string;
  checklist?: GuideChecklistItem[];
  faqs: GuideFAQ[];
}

export const EDITORIAL_GUIDES: EditorialGuide[] = [
  {
    slug: 'naruto-watch-order-without-filler',
    title: 'Naruto & Naruto Shippuden Complete Watch Order (2026): Skip All Filler & Save 150+ Hours',
    subtitle: 'Every canon arc, essential movie placement, and exact filler episodes you can safely skip without missing a single plot twist.',
    category: 'Watch Order',
    readTime: '8 min read',
    updatedAt: 'December 2026',
    author: 'Anitale Editorial Desk',
    coverImage: 'https://image.tmdb.org/t/p/w1280/z0YhJvomqedHF85bplUJEotkN5l.jpg',
    keywords: ['Naruto watch order', 'Naruto Shippuden filler list', 'Naruto without filler', 'Naruto Hindi watch order'],
    relatedMediaTitle: 'Naruto Shippuden',
    relatedMediaHref: '/search?q=Naruto+Shippuden',
    summary: 'Naruto has 720 total episodes across Part 1 and Shippuden, and roughly 41% of them are non-canon filler. This curated watch order cuts your runtime nearly in half while keeping every emotional backstory and fight intact.',
    quickVerdict: [
      { label: 'Total Episodes', value: '720 Episodes' },
      { label: 'Essential Canon Count', value: '425 Episodes' },
      { label: 'Time Saved', value: '~118 Hours' },
      { label: 'Legal India OTT', value: 'Netflix, Crunchyroll, SonyLIV' },
    ],
    sections: [
      {
        id: 'why-skip-filler',
        heading: 'Why Skipping Filler Transforms the Naruto Experience',
        paragraphs: [
          'When Studio Pierrot adapted Masashi Kishimoto’s manga weekly from 2002 to 2017, production often caught up with the published chapters. To avoid pausing the broadcast, the studio inserted long anime-original arcs—most famously episodes 136 to 220 of original Naruto and several mid-war detours in Shippuden.',
          'For new viewers starting in 2026, watching all 720 episodes creates severe pacing fatigue right before the best arcs begin. By sticking strictly to canon episodes plus two standout canon-adjacent movies, Naruto becomes one of the tightest shonen stories ever told.',
        ],
      },
      {
        id: 'part-1-order',
        heading: 'Step 1: Original Naruto (Episodes 1–135 & Episode 220)',
        paragraphs: [
          'Start with Episode 1 through Episode 135, skipping only Episode 26 (a recap special) and the brief Tea Country detour in Episodes 102–106. Everything from the Land of Waves and Chunin Exams through the Sasuke Retrieval Arc is pure canon.',
          'Once Episode 135 wraps up, jump straight to the final 10 minutes of Episode 220—this bridges Naruto’s departure with Jiraiya for his two-and-a-half-year training journey.',
        ],
        bullets: [
          'Episodes 1–25: Land of Waves Arc (100% Canon)',
          'Episodes 27–80: Chunin Exams & Konoha Crush (100% Canon)',
          'Episodes 81–100: Search for Tsunade (100% Canon)',
          'Episodes 107–135: Sasuke Retrieval Arc (Peak Part 1)',
          'Skip Episodes 136–219 completely, watch the second half of Episode 220.',
        ],
      },
      {
        id: 'shippuden-essential',
        heading: 'Step 2: Naruto Shippuden Canon Roadmap & Movies',
        paragraphs: [
          'Shippuden begins fast with the Kazekage Rescue Mission (Episodes 1–32), slows slightly in Tenchi Bridge, and then explodes during the Akatsuki Suppression, Pain’s Assault, and Five Kage Summit arcs. Avoid the Sora filler (57–70), Three-Tails filler (90–112), and the Infinite Tsukuyomi dream fillers (427–450).',
          'Out of all 11 Naruto theatrical films, only The Last: Naruto the Movie is essential canon—watch it right after Shippuden Episode 493 and before the wedding finale in Episodes 494–500.',
        ],
        spoilerTitle: 'Optional Canon-Adjacent Backstories Worth Watching',
        spoilerBody: 'Even though Episodes 349–361 (Kakashi’s Anbu Years) and 451–458 (Itachi Shinden) are adapted from light novels rather than the core manga panels, most fans consider them mandatory emotional viewing before the final battles.',
      },
    ],
    checklistTitle: 'Interactive Naruto Canon Progress Tracker',
    checklistDescription: 'Tick off each stage as you watch. Your progress saves automatically in your browser.',
    checklist: [
      { id: 'naruto-1', label: 'Naruto Part 1: Episodes 1–100 (Land of Waves to Tsunade)', meta: '99 eps', tag: 'Canon' },
      { id: 'naruto-2', label: 'Naruto Part 1: Episodes 107–135 + Ep 220 Finale', meta: '30 eps', tag: 'Canon' },
      { id: 'naruto-3', label: 'Shippuden: Episodes 1–53 (Kazekage & Tenchi Bridge)', meta: '53 eps', tag: 'Canon' },
      { id: 'naruto-4', label: 'Shippuden: Episodes 72–89 & 113–143 (Akatsuki & Itachi)', meta: '49 eps', tag: 'Canon' },
      { id: 'naruto-5', label: 'Shippuden: Episodes 152–175 (Pain’s Assault Arc)', meta: '24 eps', tag: 'Canon' },
      { id: 'naruto-6', label: 'Shippuden: Episodes 197–222 & 243–275 (War Begins)', meta: '59 eps', tag: 'Mixed' },
      { id: 'naruto-7', label: 'Shippuden: Episodes 321–348 & 362–426 (Madara & Obito)', meta: '93 eps', tag: 'Canon' },
      { id: 'naruto-8', label: 'Shippuden: Episodes 458–493 (Final Battle & Valley of the End)', meta: '36 eps', tag: 'Canon' },
      { id: 'naruto-9', label: 'Movie: The Last: Naruto the Movie', meta: '1h 52m', tag: 'Movie' },
      { id: 'naruto-10', label: 'Shippuden: Episodes 494–500 (Konoha Hiden Wedding)', meta: '7 eps', tag: 'Canon' },
    ],
    faqs: [
      {
        question: 'Can I watch Naruto in Hindi legally in India?',
        answer: 'Yes. SonyLIV, Crunchyroll India, and Netflix carry selected seasons of Naruto with Hindi dubbing, while full Japanese audio with English subtitles is widely available across Crunchyroll and Netflix.',
      },
      {
        question: 'Should I watch Boruto immediately after Shippuden Episode 500?',
        answer: 'Watch Boruto: Naruto the Movie or jump straight to Boruto anime, but follow a manga-canon list because Boruto also includes heavy anime-original arcs.',
      },
    ],
  },
  {
    slug: 'one-piece-arc-watch-order-pacing-guide',
    title: 'One Piece Watch Order & Filler Guide: Every Canon Arc, Movie Placement & Pacing Strategy',
    subtitle: 'How to catch up on One Piece without burning out—including filler episodes to skip and where movies fit cleanly.',
    category: 'Watch Order',
    readTime: '9 min read',
    updatedAt: 'December 2026',
    author: 'Anitale Editorial Desk',
    coverImage: 'https://image.tmdb.org/t/p/w1280/2rmK7mnchw9Xr3XdiTFSxTTLXqv.jpg',
    keywords: ['One Piece watch order', 'One Piece filler guide', 'One Piece arcs list', 'One Piece movies order'],
    relatedMediaTitle: 'One Piece',
    relatedMediaHref: '/search?q=One+Piece',
    summary: 'With over 1,100 episodes, One Piece looks intimidating—but the story actually has far less filler than most long-running shonen (under 10%). The real challenge is later pacing, which this arc-by-arc guide helps you navigate.',
    quickVerdict: [
      { label: 'Filler Percentage', value: '~9% (Very Low)' },
      { label: 'Standalone Movies', value: 'Optional (Watch Film Red after Wano)' },
      { label: 'Must-Watch Filler', value: 'G-8 Arc (Eps 196–206)' },
      { label: 'Legal OTT', value: 'Netflix, Crunchyroll' },
    ],
    sections: [
      {
        id: 'one-piece-rule',
        heading: 'The Golden Rule: One Piece Filler Is Low, But Watch G-8!',
        paragraphs: [
          'Unlike Naruto or Bleach, Toei Animation kept One Piece’s pure filler arcs relatively short—around 95 episodes out of 1,100+. You can skip Warship Island (54–60), Goat Island (136–138), and Silver Mine (747–750) without losing anything.',
          'However, almost every veteran fan recommends keeping ONE filler arc: the G-8 Naval Fortress Arc (Episodes 196–206) right after Skypiea. It is genuinely hilarious, feels like an Eiichiro Oda-written story, and integrates seamlessly into the crew’s journey.',
        ],
      },
      {
        id: 'saga-order',
        heading: 'Saga-by-Saga Canon Progression',
        paragraphs: [
          'The East Blue Saga (1–61) introduces Luffy, Zoro, Nami, Usopp, and Sanji before launching into the Grand Line. From Alabasta through Water 7 and Enies Lobby (229–325), One Piece turns from an adventure comedy into an unforgettable world-building epic.',
          'After the Marineford Summit War (457–489), the series hits a two-year Timeskip starting at Episode 517, leading into Dressrosa, Whole Cake Island, Wano Country, and the Egghead Island Saga.',
        ],
        bullets: [
          'East Blue Saga: Eps 1–53 (Skip 54–60)',
          'Alabasta Saga: Eps 62–130 (Skip 131–143)',
          'Skypiea & G-8: Eps 144–206 (Keep G-8!)',
          'Water 7 / Enies Lobby: Eps 227–325',
          'Summit War: Eps 385–516 (Essential emotional climax)',
          'New World (Fish-Man to Wano): Eps 517–1085',
          'Egghead Arc: Eps 1086+',
        ],
      },
      {
        id: 'movie-placement',
        heading: 'Where Do One Piece Movies Fit?',
        paragraphs: [
          'All One Piece movies are non-canon side adventures, though characters like Shiki (Strong World) and Uta (Film: Red) exist in lore. Watch Strong World after Thriller Bark (381), Film Z after Fish-Man Island (574), Stampede after Whole Cake Island (878), and Film: Red once Wano nears completion (1030+).',
        ],
      },
    ],
    checklistTitle: 'One Piece Saga Checklist',
    checklistDescription: 'Save your saga milestone locally so you never lose your episode number.',
    checklist: [
      { id: 'op-1', label: 'East Blue Saga (Eps 1–53)', meta: '53 eps', tag: 'Canon' },
      { id: 'op-2', label: 'Alabasta Saga (Eps 62–130)', meta: '69 eps', tag: 'Canon' },
      { id: 'op-3', label: 'Skypiea + G-8 Arc (Eps 144–206)', meta: '63 eps', tag: 'Canon' },
      { id: 'op-4', label: 'Water 7 & Enies Lobby (Eps 227–325)', meta: '99 eps', tag: 'Canon' },
      { id: 'op-5', label: 'Thriller Bark & Sabaody (Eps 337–405)', meta: '69 eps', tag: 'Canon' },
      { id: 'op-6', label: 'Impel Down & Marineford (Eps 422–516)', meta: '95 eps', tag: 'Canon' },
      { id: 'op-7', label: 'Fish-Man Island to Dressrosa (Eps 517–746)', meta: '230 eps', tag: 'Canon' },
      { id: 'op-8', label: 'Zou & Whole Cake Island (Eps 751–891)', meta: '141 eps', tag: 'Canon' },
      { id: 'op-9', label: 'Wano Country Arc (Eps 892–1085)', meta: '194 eps', tag: 'Canon' },
      { id: 'op-10', label: 'Egghead Arc (Eps 1086+)', meta: 'Ongoing', tag: 'Canon' },
    ],
    faqs: [
      {
        question: 'Should I wait for the WIT Studio One Piece remake instead?',
        answer: 'The WIT Studio adaptation ("The One Piece") will start from East Blue and release gradually over years. Starting the current anime (or manga) today lets you experience Marineford and Wano right now without spoilers.',
      },
      {
        question: 'Is One Piece available in Hindi?',
        answer: 'Crunchyroll India and Cartoon Network/Netflix have released early One Piece arcs and select films with Hindi localization, while the full series streams subbed on Crunchyroll.',
      },
    ],
  },
  {
    slug: 'solo-leveling-after-anime-manga-manhwa-guide',
    title: 'Solo Leveling Watch Order & Where to Read the Manhwa After Season 2',
    subtitle: 'Exact webtoon chapters to pick up right after the anime episodes, plus how Sung Jinwoo’s power scaling evolves next.',
    category: 'Manga Continuation',
    readTime: '6 min read',
    updatedAt: 'December 2026',
    author: 'Anitale Editorial Desk',
    coverImage: 'https://image.tmdb.org/t/p/w1280/xMNH87maNLt9n2bMDYeI6db5VFm.jpg',
    keywords: ['Solo Leveling manhwa chapter after anime', 'Solo Leveling Season 2 chapter', 'Solo Leveling watch order'],
    relatedMediaTitle: 'Solo Leveling',
    relatedMediaHref: '/search?q=Solo+Leveling',
    summary: 'Finished Solo Leveling and can’t wait for the next animated season? Here is the exact mapping from A-1 Pictures’ episodes to Chugong’s full-color webtoon chapters—including small story details the anime trimmed.',
    quickVerdict: [
      { label: 'Season 1 Covers', value: 'Manhwa Chapters 1–45' },
      { label: 'Season 2 Covers', value: 'Chapters 46–110 (Jeju Island)' },
      { label: 'Total Manhwa Length', value: '200 Chapters (Completed)' },
      { label: 'Hindi Audio OTT', value: 'Crunchyroll India' },
    ],
    sections: [
      {
        id: 'season-mapping',
        heading: 'Episode-to-Chapter Conversion Table',
        paragraphs: [
          'Season 1 of Solo Leveling faithfully adapts Chapters 1 through 45, ending right as Sung Jinwoo completes the Job Change Quest and gains the Shadow Monarch class ("Arise!").',
          'Season 2 (Arise from the Shadow) accelerates through the Red Gate, Demon Castle, Return to Demon Castle (Baran fight), and climaxes at the Jeju Island Raid—covering roughly up to Chapter 110.',
        ],
        bullets: [
          'After Season 1 Finale (Ep 12): Start Manhwa Chapter 46.',
          'After Season 2 Finale (Jeju Island Climax): Start Manhwa Chapter 111.',
          'Chapters 111–179 cover the Double Dungeon Return, Japan Giant Gate, and Monarchs War.',
          'Chapters 180–200 are official Epilogue & Side Stories (definitely read these!).',
        ],
      },
      {
        id: 'what-anime-changed',
        heading: 'Why Reading Chapters 105–110 First Still Pays Off',
        paragraphs: [
          'Even if you finished the anime, skimming the last 5 chapters of the Jeju Island arc gives extra internal monologue from Jinwoo, Chairman Go Gunhee, and the Korean S-Rank hunters that sets up the global Monarch conflict.',
        ],
        spoilerTitle: 'Major Upcoming Arcs After Jeju Island (Spoiler Warning)',
        spoilerBody: 'Immediately after Jeju Island, Jinwoo investigates the System’s true creator by returning to the Cartenon Temple Double Dungeon (the smiling statue!), uncovering why Ashborn chose him instead of other humans.',
      },
    ],
    checklistTitle: 'Solo Leveling Completion Checklist',
    checklist: [
      { id: 'sl-1', label: 'Anime Season 1 (Episodes 1–12)', meta: 'Ch. 1–45', tag: 'Canon' },
      { id: 'sl-2', label: 'Anime Season 2: Arise from the Shadow', meta: 'Ch. 46–110', tag: 'Canon' },
      { id: 'sl-3', label: 'Manhwa: Ahjin Guild & Double Dungeon Return', meta: 'Ch. 111–132', tag: 'Read First' },
      { id: 'sl-4', label: 'Manhwa: International Guild Conference & Monarchs War', meta: 'Ch. 133–179', tag: 'Canon' },
      { id: 'sl-5', label: 'Manhwa Epilogue Side Stories + Solo Leveling: Ragnarok', meta: 'Ch. 180–200', tag: 'Canon' },
    ],
    faqs: [
      {
        question: 'Is Solo Leveling available in Hindi dub?',
        answer: 'Yes! Crunchyroll India produced an official Hindi, Tamil, and Telugu dub alongside the Japanese broadcast, making it one of the most accessible modern action anime in India.',
      },
      {
        question: 'Is the Solo Leveling manhwa finished?',
        answer: 'Yes, the main story ended at Chapter 179 with 21 epilogue chapters bringing the total to 200. A sequel spin-off titled Solo Leveling: Ragnarok follows Jinwoo’s son.',
      },
    ],
  },
  {
    slug: 'best-hindi-dubbed-anime-legal-india',
    title: 'Top 12 Hindi-Dubbed Anime You Can Watch Legally in India (2026 OTT Guide)',
    subtitle: 'No broken servers, no pop-up ads—here are the best studio-quality Hindi dubs streaming on Crunchyroll, Netflix, JioHotstar & Prime Video.',
    category: 'Hindi OTT Guide',
    readTime: '7 min read',
    updatedAt: 'December 2026',
    author: 'Anitale Editorial Desk',
    coverImage: 'https://image.tmdb.org/t/p/w1280/xPpXYnCWfjkt3zzE0dpCNME1pXF.jpg',
    keywords: ['Hindi dubbed anime legal', 'best Hindi anime India', 'Crunchyroll Hindi list', 'Netflix Hindi anime'],
    relatedMediaTitle: 'Demon Slayer',
    relatedMediaHref: '/search?q=Demon+Slayer',
    summary: 'Over the past three years, official Hindi anime dubbing in India has exploded. Instead of struggling with dead third-party links or robotic fan-subs, here is where the top anime officially stream in Hindi with crisp 1080p audio.',
    quickVerdict: [
      { label: 'Best Hindi Library', value: 'Crunchyroll India (₹79/mo)' },
      { label: 'Best Blockbuster Movies', value: 'Netflix & Prime Video' },
      { label: 'Free Ad-Supported Hindi', value: 'Muse India / Ani-One (YouTube)' },
      { label: 'Audio Quality', value: 'Official Studio Hindi Dub' },
    ],
    sections: [
      {
        id: 'why-official-hindi-wins',
        heading: 'How Official Hindi Dubs Changed Everything in India',
        paragraphs: [
          'Five years ago, watching anime in Hindi meant searching sketchy Telegram channels or old TV rips of Dragon Ball Z and Shinchan. Today, Crunchyroll, Netflix, and Sony YAY / SonyLIV invest in professional Mumbai voice casts for major seasonal hits—often releasing Hindi episodes just weeks after Japan.',
          'Even better, legal YouTube channels like Muse India and Ani-One Asia occasionally stream licensed anime for free with zero shady redirects.',
        ],
      },
      {
        id: 'top-picks-by-platform',
        heading: 'Must-Watch Hindi Dubbed Anime & Where Each Streams',
        paragraphs: [
          'If you want fast-paced shonen action, emotional dramas, or supernatural thrillers in Hindi, start with this curated list:',
        ],
        bullets: [
          'Solo Leveling (Crunchyroll) — High-energy Hindi voice acting for Sung Jinwoo.',
          'Jujutsu Kaisen (Crunchyroll / Netflix) — Seasons 1 & 2 + JJK 0 in Hindi.',
          'Demon Slayer (Crunchyroll / Netflix / JioCinema) — Complete arcs with crisp Hindi localization.',
          'Chainsaw Man (Crunchyroll) — Unfiltered action & comedy localized nicely.',
          'Vinland Saga (Netflix / Crunchyroll) — Deep historical drama with surprisingly mature Hindi dialogue.',
          'Spy x Family (Crunchyroll / Muse India) — Perfect family-friendly comedy in Hindi.',
          'Naruto & Naruto Shippuden (SonyLIV / Crunchyroll) — Classic binge in Hindi.',
          'Kaiju No. 8 (Crunchyroll) — Simulcast Hindi release.',
          'Suzume & Your Name (Crunchyroll / Netflix / Prime) — Shinkai movies in Hindi.',
          'Death Note & Cyberpunk: Edgerunners (Netflix) — Short, gripping weekend binges.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Which OTT subscription is cheapest for Hindi anime in India?',
        answer: 'Crunchyroll’s Fan plan starts around ₹79/month in India and includes the largest official catalog of Hindi, Tamil, and Telugu dubbed anime.',
      },
      {
        question: 'Can I watch any legal anime in Hindi completely for free?',
        answer: 'Yes—check official YouTube channels like Muse India and Ani-One Asia, and JioHotstar/Amazon MX Player rotating catalogs which carry ad-supported licensed titles.',
      },
    ],
  },
  {
    slug: 'demon-slayer-watch-order-infinity-castle-guide',
    title: 'Demon Slayer Complete Watch Order (2026): Anime Seasons, Mugen Train & Infinity Castle Trilogy',
    subtitle: 'Should you watch the Mugen Train movie or the 7-episode TV version? Here is the exact sequence plus where to continue in the manga.',
    category: 'Watch Order',
    readTime: '6 min read',
    updatedAt: 'December 2026',
    author: 'Anitale Editorial Desk',
    coverImage: 'https://image.tmdb.org/t/p/w1280/1RgPyOhN4DRs225BGTlHJqCudII.jpg',
    keywords: ['Demon Slayer watch order', 'Mugen Train movie vs episodes', 'Infinity Castle watch order'],
    relatedMediaTitle: 'Demon Slayer: Kimetsu no Yaiba',
    relatedMediaHref: '/search?q=Demon+Slayer',
    summary: 'Demon Slayer has a straightforward timeline, except for one confusing split: the Mugen Train movie versus the Entertainment District prequel episodes. Follow this exact sequence to get every Rengoku scene without watching twice.',
    quickVerdict: [
      { label: 'Total Anime Arcs', value: '4 Seasons + Infinity Castle' },
      { label: 'Mugen Train Tip', value: 'Watch Episode 1 + Movie (or Eps 1–7)' },
      { label: 'Manga Continuation', value: 'Start at Chapter 140' },
      { label: 'Legal OTT', value: 'Crunchyroll, Netflix' },
    ],
    sections: [
      {
        id: 'mugen-train-explained',
        heading: 'Mugen Train Movie vs. Mugen Train TV Arc: Which Should You Pick?',
        paragraphs: [
          'Season 2 Episode 1 ("Flame Hashira Kyojuro Rengoku") is a completely original prequel episode showing Rengoku before boarding the train. Watch this episode no matter what!',
          'After Episode 1, Episodes 2–7 simply split the Mugen Train movie into 20-minute TV chunks with minor extra dialogue. Watching the movie gives tighter cinematic pacing, while watching Episodes 2–7 gives a few extra character moments.',
        ],
      },
      {
        id: 'full-sequence',
        heading: 'Complete Demon Slayer Watch Sequence',
        paragraphs: [
          'After Mugen Train, dive straight into the Entertainment District Arc (8 episodes), followed by the Swordsmith Village Arc (11 episodes), the Hashira Training Arc (8 episodes), and finally the theatrical Infinity Castle trilogy.',
        ],
        bullets: [
          '1. Season 1: Unwavering Resolve Arc (26 episodes)',
          '2. Season 2 Part 1: Mugen Train Episode 1 + Movie (or Eps 1–7)',
          '3. Season 2 Part 2: Entertainment District Arc (11 episodes)',
          '4. Season 3: Swordsmith Village Arc (11 episodes)',
          '5. Season 4: Hashira Training Arc (8 episodes)',
          '6. Infinity Castle Movie Trilogy (Manga Chapters 140–205)',
        ],
      },
    ],
    checklistTitle: 'Demon Slayer Watch Tracker',
    checklist: [
      { id: 'ds-1', label: 'Season 1: Tanjiro Kamado Unwavering Resolve (26 eps)', meta: '26 eps', tag: 'Canon' },
      { id: 'ds-2', label: 'Mugen Train: S2 Ep 1 + Movie (or Eps 1–7)', meta: '2h 15m', tag: 'Movie' },
      { id: 'ds-3', label: 'Entertainment District Arc (11 eps)', meta: '11 eps', tag: 'Canon' },
      { id: 'ds-4', label: 'Swordsmith Village Arc (11 eps)', meta: '11 eps', tag: 'Canon' },
      { id: 'ds-5', label: 'Hashira Training Arc (8 eps)', meta: '8 eps', tag: 'Canon' },
      { id: 'ds-6', label: 'Infinity Castle Arc / Manga Ch. 140–205', meta: 'Finale', tag: 'Read First' },
    ],
    faqs: [
      {
        question: 'Where does the Demon Slayer manga start after Hashira Training Arc?',
        answer: 'Pick up right at Chapter 140 ("The Curtain Rises"), immediately after Muzan traps the Demon Slayer Corps inside Nakime’s Infinity Castle.',
      },
    ],
  },
  {
    slug: 'mcu-chronological-watch-order-guide',
    title: 'Marvel Cinematic Universe (MCU) Complete Chronological Watch Order (2026)',
    subtitle: 'From Captain America: The First Avenger to Deadpool & Wolverine and Multiverse Saga—every movie and Disney+ show in timeline order.',
    category: 'Watch Order',
    readTime: '10 min read',
    updatedAt: 'December 2026',
    author: 'Anitale Editorial Desk',
    coverImage: 'https://image.tmdb.org/t/p/w1280/7RyHsO4yDXtBv1zUU3mTpHeQ0d5.jpg',
    keywords: ['MCU chronological order', 'Marvel watch order 2026', 'Avengers watch order', 'JioHotstar Marvel order'],
    relatedMediaTitle: 'Avengers: Endgame',
    relatedMediaHref: '/search?q=Avengers+Endgame',
    summary: 'Want to rewatch the entire Marvel Cinematic Universe in in-universe chronological order rather than release order? Follow this clean checklist covering the Infinity Saga and Multiverse Saga.',
    quickVerdict: [
      { label: 'Starting Movie', value: 'Captain America: The First Avenger' },
      { label: 'Essential Saga Finale', value: 'Avengers: Endgame' },
      { label: 'Where to Watch (India)', value: 'JioHotstar (Disney+)' },
      { label: 'Where to Watch (US)', value: 'Disney+' },
    ],
    sections: [
      {
        id: 'chronological-vs-release',
        heading: 'Chronological vs. Release Order: Which Should First-Timers Choose?',
        paragraphs: [
          'If this is your very first time watching Marvel, release order preserves post-credits surprises (especially Captain Marvel and Ant-Man & The Wasp). For rewatches or viewers who love linear world history, chronological order turns the MCU into one continuous timeline from World War II to the Multiverse.',
        ],
      },
      {
        id: 'infinity-saga-timeline',
        heading: 'Infinity Saga Key Milestones',
        paragraphs: [
          'Start in 1943 with Captain America: The First Avenger, jump to 1995 with Captain Marvel, then follow Tony Stark’s emergence in Iron Man (2008). Watch Thor: Ragnarok immediately before Avengers: Infinity War so the post-credits transition hits seamlessly.',
        ],
      },
    ],
    checklistTitle: 'MCU Core Chronological Checklist',
    checklist: [
      { id: 'mcu-1', label: 'Captain America: The First Avenger (1943–1945)', meta: '2h 04m', tag: 'Canon' },
      { id: 'mcu-2', label: 'Captain Marvel (1995)', meta: '2h 03m', tag: 'Canon' },
      { id: 'mcu-3', label: 'Iron Man -> Iron Man 2 -> Thor -> The Avengers', meta: 'Phase 1', tag: 'Canon' },
      { id: 'mcu-4', label: 'Winter Soldier -> Guardians 1 & 2 -> Age of Ultron', meta: 'Phase 2', tag: 'Canon' },
      { id: 'mcu-5', label: 'Civil War -> Black Widow -> Black Panther -> Ragnarok', meta: 'Phase 3', tag: 'Canon' },
      { id: 'mcu-6', label: 'Avengers: Infinity War -> Ant-Man 2 -> Avengers: Endgame', meta: 'Saga Climax', tag: 'Canon' },
      { id: 'mcu-7', label: 'Loki S1 & S2 -> No Way Home -> Multiverse of Madness -> Deadpool & Wolverine', meta: 'Multiverse', tag: 'Canon' },
    ],
    faqs: [
      {
        question: 'Where can I watch all Marvel movies in Hindi legally?',
        answer: 'Nearly the entire MCU catalog—including Avengers, Spider-Man (select titles), and Disney+ Originals like Loki—streams in Hindi, English, Tamil, and Telugu on JioHotstar in India.',
      },
    ],
  },
  {
    slug: 'jujutsu-kaisen-watch-order-and-shibuya-explained',
    title: 'Jujutsu Kaisen Watch Order, JJK 0 Placement & Where Manga Continues After Shibuya',
    subtitle: 'When to watch Jujutsu Kaisen 0, why Hidden Inventory goes first in Season 2, and which manga chapter starts the Culling Game.',
    category: 'Manga Continuation',
    readTime: '6 min read',
    updatedAt: 'December 2026',
    author: 'Anitale Editorial Desk',
    coverImage: 'https://image.tmdb.org/t/p/w1280/qpin8cASXEVtwhzNsprHYFiOAGk.jpg',
    keywords: ['Jujutsu Kaisen watch order', 'JJK 0 when to watch', 'JJK manga chapter after Season 2'],
    relatedMediaTitle: 'Jujutsu Kaisen',
    relatedMediaHref: '/search?q=Jujutsu+Kaisen',
    summary: 'Between a prequel movie starring Yuta Okkotsu and Gojo’s flashback opening Season 2, Jujutsu Kaisen’s timeline jumps around deliberately. Here is the best watch order plus the exact manga chapter after Shibuya.',
    quickVerdict: [
      { label: 'Best JJK 0 Spot', value: 'Right After Season 1 (Ep 24)' },
      { label: 'After Season 2 Finale', value: 'Start Manga Chapter 138' },
      { label: 'Total Manga Chapters', value: '271 (Completed)' },
      { label: 'Legal OTT', value: 'Crunchyroll, Netflix' },
    ],
    sections: [
      {
        id: 'jjk-order',
        heading: 'The Ideal Sequence: Season 1 -> JJK 0 -> Season 2',
        paragraphs: [
          'Watch Season 1 (Episodes 1–24) first so you understand Cursed Energy, Domain Expansion, and Gojo’s role in Jujutsu High. Next, watch Jujutsu Kaisen 0—it introduces Yuta Okkotsu and Suguru Geto’s backstory, which becomes mandatory context right before Season 2.',
          'Season 2 opens with the 5-episode Hidden Inventory / Premature Death arc (Gojo and Geto’s teenage years) before unleashing the 18-episode Shibuya Incident.',
        ],
      },
      {
        id: 'after-shibuya',
        heading: 'Where Does the Manga Pick Up After Season 2?',
        paragraphs: [
          'Season 2 Episode 23 ("Shibuya Incident - Gate, Close") finishes Chapter 137 of Gege Akutami’s manga, ending with Yuta Okkotsu’s dramatic return to Tokyo.',
        ],
        spoilerTitle: 'What Happens Immediately in Chapter 138?',
        spoilerBody: 'Jujutsu headquarters issues an execution order against Yuji Itadori—and assigns Yuta Okkotsu himself as Yuji’s executioner, kicking off the Itadori Extermination Arc right before Kenjaku triggers the Culling Game.',
      },
    ],
    faqs: [
      {
        question: 'Should I watch Jujutsu Kaisen 0 before Season 1?',
        answer: 'You can, since it takes place one year earlier, but watching it AFTER Season 1 gives better pacing and makes Gojo’s Hidden Inventory arc hit much harder.',
      },
    ],
  },
  {
    slug: 'attack-on-titan-ending-explained-complete-analysis',
    title: 'Attack on Titan Ending Explained: Paths, Ymir’s Choice & The Final Post-Credits Scene',
    subtitle: 'A clear, spoiler-protected breakdown of Eren Yeager’s final plan, Mikasa’s choice, and what the final tree scene means centuries later.',
    category: 'Ending Explained',
    readTime: '8 min read',
    updatedAt: 'December 2026',
    author: 'Anitale Editorial Desk',
    coverImage: 'https://image.tmdb.org/t/p/w1280/rqbCbjB19amtOtFQbb3K2lgm2zv.jpg',
    keywords: ['Attack on Titan ending explained', 'Eren Yeager plan explained', 'Attack on Titan post credits tree'],
    relatedMediaTitle: 'Attack on Titan',
    relatedMediaHref: '/search?q=Attack+on+Titan',
    summary: 'Attack on Titan’s finale left millions of viewers debating Eren’s true motivation, the time-loop nature of the Attack Titan, and the haunting post-credits montage. Here is every piece explained cleanly.',
    quickVerdict: [
      { label: 'Finale Format', value: 'Final Chapters Specials 1 & 2' },
      { label: 'Watch Order Note', value: 'Watch OVA "No Regrets" after S1' },
      { label: 'Spoiler Protection', value: 'Toggle sections below' },
      { label: 'Legal OTT', value: 'Crunchyroll, Hulu' },
    ],
    sections: [
      {
        id: 'why-eren-did-it',
        heading: 'Why Couldn’t Eren Change the Future?',
        paragraphs: [
          'Because the Attack Titan perceives past, present, and future simultaneously through the Paths, Eren saw the Rumbling when he kissed Historia’s hand at the end of Season 3. At first he desperately tested alternatives (like asking Mikasa what he was to her in Marley), hoping the timeline could shift.',
          'Ultimately, Eren realized the future didn’t trap him artificially—it happened because deep down, his own desire to protect Paradis and reach a blank, free world aligned with it.',
        ],
        spoilerTitle: 'Reveal: Ymir Fritz & Mikasa’s Crucial Role',
        spoilerBody: 'For 2,000 years, Founder Ymir remained bound to King Fritz’s will out of twisted attachment. When Mikasa chose to slay Eren despite loving him unconditionally, she proved to Ymir that love doesn’t require obedience—causing Ymir to finally end the Power of the Titans.',
      },
      {
        id: 'post-credits-tree',
        heading: 'What Does the Final Post-Credits Tree Mean?',
        paragraphs: [
          'During the closing credits, Shiganshina rebuilds into a modern metropolis, enjoys generations of peace because Armin and the surviving heroes became global ambassadors, and eventually—centuries later—falls to future human warfare.',
        ],
        spoilerTitle: 'Reveal: The Boy and the Dog Entering the Giant Tree',
        spoilerBody: 'The final shot shows a lone explorer and his dog discovering the colossal tree grown over Eren’s grave—mirroring how Ymir fell into a similar tree 2,000 years earlier. Rather than guaranteeing another Titan curse, it symbolizes that human conflict and the mysterious source of life (Hallucigenia) cycle endlessly.',
      },
    ],
    faqs: [
      {
        question: 'Where do the Attack on Titan OVAs fit in the watch order?',
        answer: 'Watch "Ilse’s Notebook" and "No Regrets" (Levi’s backstory) right after Season 1, and "Lost Girls" after Season 2 for maximum impact.',
      },
    ],
  },
  {
    slug: 'dc-movies-chronological-watch-order',
    title: 'DC Movies Complete Watch Order (2026): DCEU, Standalone Batman & James Gunn DCU',
    subtitle: 'Confused by Batman, Superman, Joker, and James Gunn’s new DC Universe? Follow this exact chronological and release-order roadmap.',
    category: 'Watch Order',
    readTime: '7 min read',
    updatedAt: 'December 2026',
    author: 'Anitale Editorial Desk',
    coverImage: 'https://image.tmdb.org/t/p/w1280/b0PlSFdDwbyK0cf5RxwDpaOJQvQ.jpg',
    keywords: ['DC', 'DC movies watch order', 'DCEU', 'DCU', 'Batman', 'Superman', 'Justice League', 'DC Hindi OTT'],
    relatedMediaTitle: 'The Batman',
    relatedMediaHref: '/search?q=DC',
    summary: 'DC spans three major continuities: standalone classics (The Dark Knight Trilogy, Matt Reeves’ The Batman, Joker), the Zack Snyder / DCEU era (Man of Steel through Aquaman 2), and James Gunn’s rebooted DCU (Creature Commandos & Superman). Start with standalone hits or follow the full timeline below.',
    quickVerdict: [
      { label: 'Core DCEU Era', value: '15 Theatrical Films' },
      { label: 'New DCU Chapter 1', value: 'Gods and Monsters (2024+)' },
      { label: 'Best Starting Point', value: 'The Batman (2022) or Man of Steel' },
      { label: 'OTT in India', value: 'JioCinema / Prime Video / Netflix' },
    ],
    sections: [
      {
        id: 'standalone-essentials',
        heading: '1. Best Standalone DC Stories (No Homework Needed)',
        paragraphs: [
          'If you want elite superhero cinema without tracking 15 connected films, start with Christopher Nolan’s Dark Knight Trilogy or Matt Reeves’ grounded noir detective take in The Batman (2022).',
          'Both exist in self-contained universes and remain available with Hindi, Tamil, Telugu, and English audio tracks across major Indian streaming platforms.',
        ],
        bullets: [
          'Batman Begins (2005) → The Dark Knight (2008) → The Dark Knight Rises (2012)',
          'Joker (2019) — Oscar-winning standalone origin study',
          'The Batman (2022) → The Penguin (2024 HBO Series)',
        ],
      },
      {
        id: 'dceu-snyder-timeline',
        heading: '2. Complete DCEU Chronological Order (Snyder Era)',
        paragraphs: [
          'For fans wanting the interconnected Justice League arc, watch Man of Steel first, followed by Zack Snyder’s Justice League (the 4-hour director’s cut replaces the 2017 theatrical version), Peacemaker Season 1, and The Flash.',
        ],
        bullets: [
          'Wonder Woman (1918 setting) → Wonder Woman 1984 (1984 setting)',
          'Man of Steel (2013) → Batman v Superman: Dawn of Justice Ultimate Edition (2016)',
          'Suicide Squad (2016) → Birds of Prey (2020) → Aquaman (2018)',
          'Shazam! (2019) → Zack Snyder’s Justice League (2021)',
          'The Suicide Squad (2021) → Peacemaker S1 → Black Adam → Shazam 2 → The Flash → Blue Beetle → Aquaman 2',
        ],
      },
      {
        id: 'new-dcu-reboot',
        heading: '3. James Gunn’s New DCU (Chapter 1: Gods and Monsters)',
        paragraphs: [
          'The Flash reset the timeline into James Gunn’s unified DC Universe. Everything moving forward connects movies, animated shows, and live-action series with consistent cast continuity.',
        ],
        bullets: [
          'Creature Commandos (Animated Series — DCU Kickoff)',
          'Superman (2025) & Peacemaker Season 2',
          'Supergirl: Woman of Tomorrow & Lanterns',
        ],
      },
    ],
    faqs: [
      {
        question: 'Do I need to watch older DCEU movies before James Gunn’s Superman?',
        answer: 'No. Gunn’s DCU serves as a clean jumping-on point while carrying over selected storylines like The Suicide Squad and Peacemaker.',
      },
    ],
  },
  {
    slug: 'bleach-watch-order-without-filler',
    title: 'Bleach Watch Order Without Filler: Exact Canon Episodes & TYBW Roadmap',
    subtitle: 'Cut nearly 45% of bloated filler arcs out of original Bleach so you can speed smoothly into Thousand-Year Blood War.',
    category: 'Watch Order',
    readTime: '6 min read',
    updatedAt: 'December 2026',
    author: 'Anitale Editorial Desk',
    coverImage: 'https://image.tmdb.org/t/p/w1280/o0NsbcIvsllg6CJX0FBFY8wWbsn.jpg',
    keywords: ['Bleach watch order', 'Bleach filler list', 'Bleach TYBW', 'Thousand-Year Blood War', 'anime guide'],
    relatedMediaTitle: 'Bleach',
    relatedMediaHref: '/search?q=Bleach',
    summary: 'Original Bleach (2004–2012) has 163 filler episodes out of 366—almost half the show. Skipping the Bount, New Captain Amagai, and Zanpakuto Rebellion fillers drops your binge from 140 hours down to crisp Soul Society, Arrancar, and Fullbring canon before the movie-grade Thousand-Year Blood War anime.',
    quickVerdict: [
      { label: 'Original Episodes', value: '366 (Watch 203 Canon)' },
      { label: 'Time Saved', value: '60+ Hours' },
      { label: 'Sequel', value: 'Bleach: TYBW (2022–Present)' },
      { label: 'OTT Platforms', value: 'JioHotstar / Netflix / Crunchyroll' },
    ],
    sections: [
      {
        id: 'canon-episode-ranges',
        heading: 'Exact Canon Episode Ranges to Watch',
        paragraphs: [
          'Follow these verified canon blocks from Ichigo’s Soul Reaper awakening straight into the Hueco Mundo invasion and Lost Agent arc.',
        ],
        bullets: [
          'Canon Block 1: Episodes 1–32, 34–49, 51–63 (Substitute & Soul Society Arcs)',
          'SKIP: Episodes 64–108 (Bount Filler Arc)',
          'Canon Block 2: Episodes 109–127, 138–146, 150–167 (Arrancar Arrival & Hueco Mundo)',
          'SKIP: Episodes 168–189 (New Captain Shusuke Amagai Filler)',
          'Canon Block 3: Episodes 190–203, 206–212, 215–226 (Fake Karakura Town)',
          'SKIP: Episodes 227–265 (Zanpakuto Unknown Tales Filler — watch later as bonus only)',
          'Canon Block 4: Episodes 266–286, 288–297, 300–302, 306–310, 342–366 (Ulquiorra Climax & Fullbring)',
          'Continue Directly: Bleach: Thousand-Year Blood War Parts 1, 2, 3 & 4 (100% Canon)',
        ],
      },
    ],
    faqs: [
      {
        question: 'Are any Bleach movies canon?',
        answer: 'Memories of Nobody (Movie 1) introduces concepts briefly referenced in TYBW, making it a fun optional watch after Soul Society.',
      },
    ],
  },
  {
    slug: 'dragon-ball-complete-watch-order',
    title: 'Dragon Ball Watch Order (2026): Dragon Ball, Z Kai, Super, Broly & Daima',
    subtitle: 'Should you watch DBZ or Z Kai, and where do the Super movies and Dragon Ball Daima fit? Full canonical order inside.',
    category: 'Watch Order',
    readTime: '6 min read',
    updatedAt: 'December 2026',
    author: 'Anitale Editorial Desk',
    coverImage: 'https://image.tmdb.org/t/p/w1280/yF1eOkaYvwiORauRCPWznV9xVvi.jpg',
    keywords: ['Dragon Ball watch order', 'Dragon Ball Z Kai', 'Dragon Ball Super', 'Dragon Ball Daima', 'Goku'],
    relatedMediaTitle: 'Dragon Ball',
    relatedMediaHref: '/search?q=Dragon+Ball',
    summary: 'Choosing Dragon Ball Z Kai over the 291-episode original Z saves 124 filler episodes while staying closer to Akira Toriyama’s manga pacing. Combine that with Dragon Ball Super, DBS: Broly, DBS: Super Hero, and Dragon Ball Daima for the complete Goku Saga.',
    quickVerdict: [
      { label: 'Classic Start', value: 'Dragon Ball (153 Eps)' },
      { label: 'Best Z Version', value: 'DBZ Kai (167 Eps)' },
      { label: 'Latest Series', value: 'Dragon Ball Daima / Super' },
      { label: 'Hindi Availability', value: 'Cartoon Network / Crunchyroll' },
    ],
    sections: [
      {
        id: 'goku-chronology',
        heading: 'Canonical Goku Watch Order',
        paragraphs: [
          'Watching original Dragon Ball first makes Vegeta, Piccolo, and Frieza moments hit infinitely harder because you see Goku grow from a tailed kid into Earth’s protector.',
        ],
        bullets: [
          '1. Dragon Ball (Episodes 1–153) — Young Goku & World Tournaments',
          '2. Dragon Ball Z Kai (Episodes 1–167) — Saiyan, Frieza, Cell & Majin Buu Sagas',
          '3. Dragon Ball Daima (Set immediately after Buu Saga, before Beerus arrives)',
          '4. Dragon Ball Super (Episodes 1–131 — Battle of Gods through Tournament of Power)',
          '5. Dragon Ball Super: Broly (Movie) → Dragon Ball Super: Super Hero (Movie)',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is Dragon Ball GT canon?',
        answer: 'No, GT is an anime-original side timeline. However, SSJ4 fans still love watching it separately after finishing Z.',
      },
    ],
  },
  {
    slug: 'harry-potter-watch-order-guide',
    title: 'Harry Potter Movies in Order (2026) + Fantastic Beasts Chronological Guide',
    subtitle: 'All 8 Hogwarts films plus Fantastic Beasts in exact chronological sequence with Indian OTT streaming details.',
    category: 'Hindi OTT Guide',
    readTime: '5 min read',
    updatedAt: 'December 2026',
    author: 'Anitale Editorial Desk',
    coverImage: 'https://image.tmdb.org/t/p/w1280/wuMc08IPKEatf9rnMNXvIDxqP4W.jpg',
    keywords: ['Harry Potter watch order', 'Harry Potter Hindi', 'Wizarding World', 'Fantastic Beasts', 'JioCinema'],
    relatedMediaTitle: 'Harry Potter',
    relatedMediaHref: '/search?q=Harry+Potter',
    summary: 'Whether it is a winter marathon in Hindi or English, release order preserves every twist in the Wizarding World. Here is the clean 8-film Hogwarts sequence followed by the 1920s Fantastic Beasts prequels.',
    quickVerdict: [
      { label: 'Core Hogwarts Films', value: '8 Movies (19h 39m)' },
      { label: 'Prequel Trilogy', value: 'Fantastic Beasts (3 Films)' },
      { label: 'Hindi OTT in India', value: 'JioCinema / Prime Video' },
      { label: 'Best Order', value: 'Harry Potter 1–8 First' },
    ],
    sections: [
      {
        id: 'hogwarts-order',
        heading: 'All 8 Harry Potter Movies in Release Order',
        paragraphs: [
          'Always watch the main eight Harry Potter movies first before starting Fantastic Beasts, because Hogwarts history spoils major prequel reveals if inverted.',
        ],
        bullets: [
          '1. Philosopher’s Stone (2001) • 2. Chamber of Secrets (2002)',
          '3. Prisoner of Azkaban (2004) • 4. Goblet of Fire (2005)',
          '5. Order of the Phoenix (2007) • 6. Half-Blood Prince (2009)',
          '7. Deathly Hallows Part 1 (2010) • 8. Deathly Hallows Part 2 (2011)',
        ],
      },
    ],
    faqs: [
      {
        question: 'Where can I stream Harry Potter in Hindi?',
        answer: 'In India, the complete 8-movie collection rotates between JioCinema (JioHotstar) and Amazon Prime Video with Hindi, Tamil, Telugu, and English audio.',
      },
    ],
  },
];

export function getGuideBySlug(slug: string): EditorialGuide | undefined {
  return EDITORIAL_GUIDES.find((g) => g.slug === slug);
}

export function findRelatedGuide(title: string): EditorialGuide | undefined {
  const normalized = title.toLowerCase();
  return EDITORIAL_GUIDES.find((g) => {
    if (g.relatedMediaTitle && normalized.includes(g.relatedMediaTitle.toLowerCase())) {
      return true;
    }
    if (normalized.includes('naruto') && g.slug.includes('naruto')) return true;
    if (normalized.includes('one piece') && g.slug.includes('one-piece')) return true;
    if (normalized.includes('solo leveling') && g.slug.includes('solo-leveling')) return true;
    if (normalized.includes('demon slayer') && g.slug.includes('demon-slayer')) return true;
    if (normalized.includes('kimetsu') && g.slug.includes('demon-slayer')) return true;
    if (normalized.includes('jujutsu kaisen') && g.slug.includes('jujutsu-kaisen')) return true;
    if ((normalized.includes('attack on titan') || normalized.includes('shingeki')) && g.slug.includes('attack-on-titan')) return true;
    if ((normalized.includes('avengers') || normalized.includes('spider-man') || normalized.includes('iron man') || normalized.includes('captain america')) && g.slug.includes('mcu-chronological')) return true;
    if ((normalized.includes('batman') || normalized.includes('superman') || normalized.includes('joker') || normalized.includes('aquaman') || normalized.includes('justice league') || normalized.includes('flash') || normalized.includes('dc ')) && g.slug.includes('dc-movies')) return true;
    if (normalized.includes('bleach') && g.slug.includes('bleach')) return true;
    if ((normalized.includes('dragon ball') || normalized.includes('goku')) && g.slug.includes('dragon-ball')) return true;
    if (normalized.includes('harry potter') && g.slug.includes('harry-potter')) return true;
    return false;
  });
}
