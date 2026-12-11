import { Dictionary } from './pt';

export const en: Dictionary = {
  meta: {
    siteName: 'Matheus La Scala',
    titleSuffix: 'Back-end Developer',
    description:
      'Portfolio of Matheus La Scala, back-end developer (C#/.NET, Oracle PL/SQL) — a pixel-art world that changes on every visit.'
  },
  nav: {
    main: 'Main navigation',
    skip: 'Skip to content',
    home: 'Home',
    about: 'About',
    career: 'Career',
    contact: 'Contact',
    cv: 'Resume',
    shortcut: 'Shortcut: key {{key}}'
  },
  pages: {
    home: 'Home',
    about: 'About me',
    career: 'Career',
    contact: 'Contact',
    cv: 'Resume',
    notFound: 'Page not found',
    lab: 'Sprite Lab'
  },
  common: {
    close: 'Close',
    back: 'Back',
    newTab: '(opens in a new tab)',
    present: 'Present',
    yearsShort: '{{n}} yr',
    monthsShort: '{{n}} mo',
    and: 'and',
    expandPanel: 'Expand panel',
    collapsePanel: 'Collapse panel'
  },
  hud: {
    home: 'Go to home',
    forecast: 'Forecast: {{forecast}}. Open the weather almanac',
    date: '{{season}} · Day {{day}}',
    year: 'Year {{year}}',
    soundOn: 'Turn sound off',
    soundOff: 'Turn sound on',
    achievements: 'Achievements ({{n}} of {{total}})',
    language: 'Change language',
    motion: 'Reduced motion'
  },
  atmosphere: {
    time: {
      dawn: 'Dawn',
      day: 'Day',
      dusk: 'Dusk',
      night: 'Night'
    },
    season: {
      spring: 'Spring',
      summer: 'Summer',
      autumn: 'Autumn',
      winter: 'Winter'
    },
    weather: {
      clear: 'Clear sky',
      cloudy: 'Cloudy',
      rain: 'Rain',
      storm: 'Storm',
      snow: 'Snow',
      fog: 'Fog',
      windy: 'Windy'
    }
  },
  almanac: {
    title: 'Almanac',
    lead: 'The world rolls a new season, time and weather on every visit. Here you get to play weather wizard.',
    season: 'Season',
    time: 'Time of day',
    weather: 'Weather',
    reroll: 'Reroll',
    incompatible: 'Does not happen in {{season}}'
  },
  boot: {
    title: 'Generating world',
    steps: [
      'Raising mountains...',
      'Planting trees...',
      'Filling the lake...',
      'Lighting the campfire...',
      'Checking the almanac...'
    ],
    forecast: "Today's forecast",
    start: 'Press any key',
    startTouch: 'Tap to start',
    skip: 'Skip'
  },
  world: {
    enter: 'Enter',
    label: 'Pixel-art world. Use A/D or the arrow keys to walk and E to enter buildings.'
  },
  home: {
    kicker: 'Player 1 · Ready',
    ctaJourney: 'Start journey',
    ctaCv: 'Grab resume',
    ctaContact: 'Send a letter',
    speaker: 'Matheus',
    dialogue: [
      "Hi, traveler! I'm Matheus, a back-end developer specialized in C#/.NET, REST APIs and Oracle PL/SQL.",
      "Today's almanac says {{forecast}}. Come back another day: the world changes on every visit.",
      'The cabin holds my story, the quest board tells my career and the chest... well, the chest holds my resume.'
    ],
    dialogueNext: 'Next line',
    dialogueAgain: 'Back again, traveler? Pick a path: my journey, my resume or a letter.',
    talk: 'Talk to Matheus',
    closeDialogue: 'End conversation',
    stats: {
      years: 'years of XP',
      goLives: 'WMS go-lives',
      deliveries: 'PL/SQL deliveries',
      tef: 'TEF integration time'
    },
    controls: {
      title: 'Controls',
      walk: 'Walk',
      run: 'Run',
      jump: 'Jump',
      interact: 'Enter',
      travel: 'Travel',
      touch: 'Tap the ground to walk and the buildings to enter.'
    }
  },
  about: {
    title: 'Character sheet',
    class: 'Class',
    level: 'Lv.',
    xp: 'XP to level {{n}}',
    base: 'Base',
    mode: 'Mode',
    modeValue: 'Remote or hybrid',
    since: 'On the road since {{date}}',
    bio: 'Backstory',
    specialties: 'Specialties',
    education: 'Academy',
    certifications: 'Real-life achievements',
    languages: 'Languages',
    credits: 'Built with Angular and procedural pixel art.',
    lab: 'Open the Sprite Lab'
  },
  career: {
    title: 'Quest log',
    tabs: {
      quests: 'Quests',
      inventory: 'Inventory'
    },
    status: {
      active: 'In progress',
      done: 'Completed'
    },
    objectives: 'Objectives',
    rewards: 'Rewards',
    equipment: 'Equipment',
    mode: {
      remote: 'Remote',
      hybrid: 'Hybrid',
      onsite: 'On-site'
    },
    emptyQuest: 'Freshly started quest — the log for this journey is being written right now.',
    equipped: 'Equipped',
    equippedHint: 'The main build: what I use every day.',
    stats: {
      years: 'years of XP',
      companies: 'companies',
      goLives: 'go-lives',
      deliveries: 'deliveries'
    },
    categories: {
      backend: 'Back-end',
      frontend: 'Front-end',
      databases: 'Databases',
      devops: 'DevOps & deployment',
      architecture: 'Architecture & best practices',
      methods: 'Methodologies & tools'
    }
  },
  contact: {
    title: 'Village post office',
    lead: 'Write a letter and the carrier pigeon takes it straight to my inbox.',
    name: 'Your name',
    email: 'Your e-mail',
    subject: 'Subject',
    subjects: {
      job: 'Job opportunity',
      freelance: 'Freelance project',
      chat: 'Just saying hi'
    },
    message: 'Message',
    messagePlaceholder: 'Tell me about the role, the project, or just say hi...',
    send: 'Send letter',
    sent: 'Letter dispatched! Your e-mail app opened with the message ready to go.',
    channels: 'Direct channels',
    copy: 'Copy e-mail',
    copied: 'E-mail copied!',
    location: 'Location',
    mailSubject: '[Portfolio] {{subject}} — {{name}}',
    mailFrom: 'From: {{name}} <{{email}}>',
    errors: {
      required: 'Required field',
      email: 'Invalid e-mail',
      minLength: 'Write at least {{n}} characters'
    }
  },
  cv: {
    title: 'Treasure room',
    lead: 'A legendary chest holds the full resume. Open it and pick your scroll.',
    open: 'Open chest',
    opened: 'You found 2 scrolls!',
    rarity: 'Legendary item',
    download: 'Download',
    view: 'View',
    files: {
      pt: 'Currículo — Português',
      en: 'Resume — English'
    },
    quickLook: 'Quick look',
    size: '{{n}} KB · PDF'
  },
  notFound: {
    title: 'You fell into a cave!',
    text: "This trail doesn't lead anywhere. Shall we head back to the surface?",
    back: 'Back to home'
  },
  achievements: {
    title: 'Achievements',
    unlocked: 'Achievement unlocked!',
    locked: 'Locked',
    secret: 'Secret achievement',
    progress: '{{n}} of {{total}} unlocked',
    reset: 'Reset progress',
    items: {
      'first-steps': { title: 'First steps', desc: 'Walk around the world.' },
      explorer: { title: 'Explorer', desc: 'Visit every area of the map.' },
      'weather-wizard': { title: 'Weather wizard', desc: 'Change the weather in the almanac.' },
      'four-seasons': { title: 'Four seasons', desc: 'See the world in all four seasons (counts across visits).' },
      'cat-friend': { title: 'Cat friend', desc: 'Pet the cabin cat.' },
      splash: { title: 'Splash!', desc: 'Touch the lake water.' },
      miner: { title: 'Miner', desc: 'Find the crystal hidden in the dirt.' },
      polyglot: { title: 'Polyglot', desc: 'Switch the site language.' },
      loot: { title: 'Legendary loot', desc: 'Grab the resume from the chest.' },
      stargazer: { title: 'Wish granted', desc: 'Summon a shooting star in the night sky.' },
      messenger: { title: 'Carrier pigeon', desc: 'Send a letter.' },
      'campfire-chat': { title: 'Fireside chat', desc: 'Talk to Matheus.' },
      konami: { title: 'Secret code', desc: '↑ ↑ ↓ ↓ ← → ← → B A' }
    }
  },
  lab: {
    title: 'Sprite Lab',
    lead: 'Every sprite in the world, rendered with each season palette. Export a PNG, redraw it in your favourite editor and register the file in public/assets/sprites/overrides.json.',
    season: 'Season',
    zoom: 'Zoom',
    export: 'PNG',
    frames: '{{n}} frame(s)',
    override: 'overridden by PNG',
    palette: 'Season palette',
    group: {
      hero: 'Hero',
      landmark: 'Buildings',
      prop: 'Props',
      critter: 'Critters',
      tree: 'Trees',
      icon: 'Icons'
    }
  }
};
