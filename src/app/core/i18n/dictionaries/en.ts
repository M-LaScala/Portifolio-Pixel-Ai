import { Dictionary } from './pt';

export const en: Dictionary = {
  meta: {
    siteName: '{{name}}',
    titleSuffix: '{{role}}',
    description:
      'Portfolio of {{name}}, back-end developer (C#/.NET, Oracle PL/SQL) — a pixel-art world that changes on every visit.'
  },
  nav: {
    main: 'Main navigation',
    skip: 'Skip to content',
    home: 'Home',
    about: 'About',
    career: 'Journey',
    projects: 'Projects',
    contact: 'Contact',
    cv: 'Resume',
    shortcut: 'Shortcut: key {{key}}'
  },
  pages: {
    home: 'Home',
    about: 'About me',
    career: 'Journey',
    projects: 'Projects',
    contact: 'Contact',
    cv: 'Resume',
    notFound: 'Page not found',
    fishing: 'Fishing notebook'
  },
  common: {
    close: 'Close',
    newTab: '(opens in a new tab)',
    present: 'Present',
    yearsShort: '{{n}} yr',
    monthsShort: '{{n}} mo',
    expandPanel: 'Expand panel',
    collapsePanel: 'Collapse panel',
    cancel: 'Cancel',
    confirm: 'Confirm'
  },
  hud: {
    home: 'Go to home',
    forecast: 'Forecast: {{forecast}}. Open the weather almanac',
    date: '{{season}} · Day {{day}}',
    year: 'Year {{year}}',
    settings: 'Settings',
    settingsNew: 'Settings (new achievement)',
    language: 'Change language',
    contact: 'Write a letter (contact)'
  },
  settings: {
    title: 'Settings',
    tabs: {
      general: 'General',
      achievements: 'Achievements',
      sprites: 'Sprites'
    },
    sound: 'Sound',
    soundOn: 'Sound on',
    soundOffHint: 'Sound is off. The volumes apply once you turn it on.',
    volume: {
      master: 'Master volume',
      music: 'Music',
      sfx: 'Effects',
      ambience: 'Ambience'
    },
    access: 'Accessibility',
    motion: 'Reduced motion',
    toggleReel: 'Fish without holding the button',
    toggleReelHint: 'One press pulls the line and another lets go. You also get longer to hook the fish.',
    motionHint: 'Less animation, a camera that does not glide and instant travel. Follows your system setting until you change it here.',
    spritesLead: 'Every visual in the game is drawn in code, pixel by pixel: {{n}} sprites in all. See each one in every season, zoom in and export it as PNG.'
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
      windy: 'Windy',
      blizzard: 'Blizzard'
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
    start: 'Press any key',
    startTouch: 'Tap to start'
  },
  world: {
    interact: 'Interact',
    fish: 'Fish',
    fishing: 'Fishing bridge',
    cat: 'Michael Jackson',
    label: 'Pixel-art world. Use A/D or the arrow keys to walk, W/S to look up and down, Space to jump and E to interact with places.',
    billboard: {
      lines: ['Interactive pixel art', 'portfolio'],
      credit: 'made by'
    }
  },
  home: {
    title: '{{name}} · Interactive pixel art portfolio',
    speaker: '{{firstName}}',
    dialogue: [
      "Hi, traveler! I'm {{firstName}}, a back-end developer specialized in C#/.NET, REST APIs and Oracle PL/SQL.",
      "Today's almanac says {{forecast}}. Come back another day: the world changes on every visit.",
      'The house holds my character sheet, the statue in the square tells my journey and the quest board shows my projects.',
      'And the chest... well, the chest holds my resume. If you want to reach me, the mailbox is by the garden gate.',
      'Oh, and if you have a minute to spare, there is a fishing bridge at the end of the village. They say there are 16 things to pull out of the water.'
    ],
    dialogueNext: 'Next line',
    lostHint: 'If you get lost, use the navigation below to find your way.',
    dialogueAgain: 'Back again, traveler? Pick a path: my journey, my projects, my resume... or some fishing at the bridge.',
    talk: 'Talk to {{firstName}}',
    closeDialogue: 'End conversation',
    stats: {
      years: 'years of XP'
    },
    controls: {
      title: 'Controls',
      walk: 'Walk',
      run: 'Run',
      jump: 'Jump',
      look: 'Look',
      interact: 'Interact',
      travel: 'Travel',
      touch: 'Tap the ground to walk and the places to interact.'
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
    inventory: 'Inventory',
    equipped: 'Equipped',
    equippedHint: 'The main build: what I use every day. Below, the rest of the backpack.',
    categories: {
      backend: 'Back-end',
      frontend: 'Front-end',
      databases: 'Databases',
      devops: 'DevOps & deployment',
      architecture: 'Architecture & best practices',
      methods: 'Methodologies & tools'
    },
    education: 'Academy',
    certifications: 'Real-life achievements',
    languages: 'Languages',
    native: 'Native',
    cefr: 'Level {{level}} on the European scale, from A1 to C2',
    credits: 'Built with Angular and procedural pixel art.'
  },
  career: {
    title: 'Journey monument',
    since: 'Developer since {{date}}',
    epigraph: 'Raised one finished quest at a time, one step at a time.',
    journey: 'Steps of the journey',
    journeyHint: 'From the top of the pedestal to its base: from the current quest to the first.',
    step: 'Step {{n}}',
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
    stats: {
      years: 'years of XP',
      companies: 'companies',
      goLives: 'go-lives',
      deliveries: 'deliveries'
    }
  },
  projects: {
    title: 'Quest board',
    lead: 'Side quests I took on my own, pinned to the village board.',
    status: {
      active: 'In progress',
      done: 'Completed'
    },
    stack: 'Tools used',
    code: 'Code',
    demo: 'See it live',
    more: 'New quests will be pinned here soon.'
  },
  contact: {
    title: 'Village post office',
    lead: 'Write a letter and drop it in the mailbox: it goes straight to my inbox.',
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
  fishing: {
    intro: 'Everything that ever came out of the lake is logged here. Each season, time and weather brings different fish.',
    progress: '{{n}} of {{total}} logged',
    unknown: '???',
    count: 'Caught {{n}}×',
    anytime: 'Any time',
    daytime: 'Daytime',
    go: 'Go fishing',
    now: 'Right now: {{forecast}}.',
    almanacHint: 'Missing one? Change the season, time and weather in the Almanac.',
    almanac: 'Open the Almanac',
    bitesNow: 'Biting now',
    hud: {
      cast: 'Cast the line',
      again: 'Cast again',
      wait: 'Wait for the float to sink…',
      nibble: 'Just a nibble… wait!',
      bite: 'A bite! Press now!',
      reel: 'Hold to reel · let go if the line gets tight',
      reelToggle: 'Press to reel · press again to let go',
      caught: 'You caught: {{name}}!',
      new: 'New in the notebook!',
      early: 'Too early! The fish swam off.',
      missed: 'It got away…',
      snapped: 'The line snapped!',
      slack: 'The line went slack and it got away.',
      notebook: 'Notebook',
      leave: 'Leave',
      space: 'Space',
      click: 'or click the screen',
      touch: 'Tap the screen'
    },
    items: {
      lambari: { name: 'Lambari', note: 'Small and restless: it nibbles the bait all the time.' },
      tilapia: { name: 'Tilapia', note: 'Likes the sun and calm water.' },
      piau: { name: 'Piau', note: 'Only leaves its hideout when it rains.' },
      pacu: { name: 'Pacu', note: 'Has almost human teeth. Don\'t ask.' },
      tucunare: { name: 'Peacock bass', note: 'Fights hard. Hold on tight!' },
      dourado: { name: 'Golden dorado', note: 'The golden king of clear days.' },
      carpa: { name: 'Carp', note: 'As patient as a code review.' },
      traira: { name: 'Trahira', note: 'Hunts at dusk. Mind the teeth.' },
      bagre: { name: 'Catfish', note: 'Whiskered and nocturnal.' },
      truta: { name: 'Trout', note: 'Loves icy water.' },
      jundia: { name: 'Jundiá', note: 'Shows up when the sun sets in winter.' },
      pintado: { name: 'Spotted sorubim', note: 'Only bites when it snows.' },
      boot: { name: 'Old boot', note: 'Deprecated, but still in production.' },
      keyboard: { name: 'Keyboard without Esc', note: 'Explains why nobody can quit Vim.' },
      duck: { name: 'Rubber duck', note: 'Listened to all your bugs without judging.' },
      'river-king': { name: 'Lake King', note: 'They say it only shows up at night, even more during storms.' }
    }
  },
  villagers: {
    guard: {
      name: 'Guard',
      lines: [
        'Welcome to the village, traveler!',
        'All quiet here. No bug got past the tower today.',
        'They say there is a chest buried past the bridge...',
        'My spear never needed a refactor.'
      ]
    },
    vendor: {
      name: 'Vendor',
      lines: [
        'Hot coffee! Makes your code compile faster!',
        'Fresh cheese bread out of the oven!',
        'Lightning energy drink: for that late-night deploy.',
        'I take payment in commits.'
      ]
    },
    dev: {
      name: 'Tired dev',
      lines: [
        'AI is going to take our jobs...',
        'Big O notation... Big O notation...',
        'O(n²)... my sleep is O(1).',
        'It works on my machine!',
        'Deploy on a Friday? Never again.',
        "It's not a bug, it's a feature.",
        'Another JavaScript framework came out while I was talking.',
        "What's the framework of the week?",
        'Coffee is my runtime.',
        'git push --force... what have I done?',
        'Forgot the semicolon. Again.'
      ]
    }
  },
  notFound: {
    title: 'You got lost in the forest!',
    text: 'This trail fades into the trees. Follow the map back to the campfire.',
    back: 'Follow the trail home'
  },
  achievements: {
    unlocked: 'Achievement unlocked!',
    secret: 'Secret achievement',
    progress: '{{n}} of {{total}} unlocked',
    reset: 'Reset progress',
    resetTitle: 'Reset progress',
    resetConfirm: 'Do you really want to reset your progress? This cannot be undone.',
    items: {
      'first-steps': { title: 'First steps', desc: 'Walk around the world.' },
      explorer: { title: 'Explorer', desc: 'Visit every area of the map.' },
      'weather-wizard': { title: 'Weather wizard', desc: 'Change the weather in the almanac.' },
      'four-seasons': { title: 'Four seasons', desc: 'See the world in all four seasons (counts across visits).' },
      'cat-friend': { title: 'Cat friend', desc: 'Pet the cabin cat.' },
      splash: { title: 'Splash!', desc: 'Touch the lake water.' },
      polyglot: { title: 'Polyglot', desc: 'Switch the site language.' },
      loot: { title: 'Legendary loot', desc: 'Grab the resume from the chest.' },
      stargazer: { title: 'Wish granted', desc: 'Summon a shooting star in the night sky.' },
      messenger: { title: 'Carrier pigeon', desc: 'Send a letter.' },
      'flat-earth': { title: 'Flat Earth', desc: 'Walk off the edge of the world and come back around.' },
      konami: { title: 'Secret code', desc: '↑ ↑ ↓ ↓ ← → ← → B A' },
      'first-catch': { title: 'First bite', desc: 'Catch something at the bridge.' },
      angler: { title: 'Dedicated angler', desc: 'Go fishing 10 times.' },
      'river-legend': { title: 'Lake legend', desc: 'Catch the Lake King.' },
      'full-notebook': { title: 'Full notebook', desc: 'Log everything in the fishing notebook.' }
    }
  },
  lab: {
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
      scenery: 'Scenery',
      fish: 'Fishing',
      icon: 'Icons'
    }
  }
};
