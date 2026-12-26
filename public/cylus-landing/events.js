// Organiser copy and proposed programme. Station indices are zero-based.
const PAITHALMALA_PHOTO = ''; // Optional duotone replacement
const info = {
  date: '23–25 Jan',
  venue: 'IEEE SB',
  speakers: 'The programme includes a technical talk on January 23, a panel discussion on January 24 and financial literacy and MD sessions on January 25.',
  workshops: 'Planned categories include technical training, cybersecurity, web development and Figma design.',
  registration: 'Registration is closed. CYLUS pass prices in INR, eligibility, inclusions and any additional charges have not been announced. No payment is being accepted here.',
  email: 'ieeesb@vjec.ac.in',
  address: 'IEEE Student Branch VJEC<br>Vimal Jyothi Engineering College<br>Chemperi, Kannur, Kerala, India',
  about: 'IEEE Student Branch VJEC brings students together for workshops, technical talks, software and hardware project competitions, a panel discussion, games and a proposed Paithalmala trek. The main event venue is not yet confirmed.',
  coordinates: 'IEEE SB / VJEC',
  field: 'The proposed January 24 trek takes place at Paithalmala in Kerala’s Kannur district.',
  logistics: 'Participation is subject to eligibility, weather and safety conditions. Check with the organizers before planning travel.',
  pack: 'Start with walking shoes and a refillable water bottle. Follow the organizers’ safety briefing and packing instructions.',
  days: [
    ['Participant registration', 'Inauguration', 0, 'Candlelight dinner', 'Icebreakers and interactive sessions'],
    ['Breakfast', 3, 'Lunch', 4, 5, 'Dinner', 7],
    ['Breakfast', 1, 2, 'Lunch', 'Financial literacy session', 'MD session', 5, 6, 'Dinner and event conclusion']
  ],
};
const acts = ['Act I — Build','Act II — Explore','Act III — Celebrate'];
// Destination for the related information below each poster.
const related = [
  ['speakers','Guest sessions'], ['schedule','Programme'],
  ['schedule','Programme'], ['field','Field guide'],
  ['schedule','Programme'], ['schedule','Programme'],
  ['schedule','Programme'], ['tickets','Tickets']
];
const stations = [
  {
    "id": "talks",
    "name": "TECHNICAL TALK",
    "theme": "THE SIGNAL",
    "act": 0,
    "hook": "Meet other students at the opening technical session.",
    "description": "The first day pairs a technical talk with an inauguration and evening icebreakers.",
    "chips": ["23 JAN", "TECHNICAL SESSION", "DAY 1"],
    "title": ["TECHNICAL", "TALK"],
    "icons": "calendar mic chat",
    "cue": "Explore",
    "caption": "Mic / Input — 01"
  },
  {
    "id": "workshops",
    "name": "WORKSHOPS",
    "theme": "THE LAB",
    "act": 0,
    "hook": "Learn by working on a problem.",
    "description": "Parallel workshops are planned for the third morning.",
    "chips": ["HANDS-ON", "25 JAN", "PARALLEL TRACKS"],
    "title": ["WORKSHOPS"],
    "icons": "hand laptop layers",
    "cue": "Explore",
    "caption": "Bench / Tools — 02"
  },
  {
    "id": "hackathon",
    "name": "PROJECT COMPETITIONS",
    "theme": "THE BUILD",
    "act": 0,
    "hook": "From a working idea to a project demonstration.",
    "description": "Students can present software and hardware projects in the planned competitions on January 25.",
    "chips": ["DAY 3", "SOFTWARE", "HARDWARE"],
    "title": ["PROJECTS"],
    "icons": "team clock code",
    "cue": "Explore",
    "caption": "Build / Break / Ship"
  },
  {
    "id": "paithalmala",
    "name": "PAITHALMALA TREK",
    "theme": "THE ASCENT",
    "act": 1,
    "hook": "Spend the morning in the hills.",
    "description": "The second day includes a proposed trek at Paithalmala, subject to weather and safety checks.",
    "chips": ["24 JAN", "OUTDOORS", "SAFETY BRIEFING"],
    "title": ["PAITHALMALA", "THE TREK"],
    "icons": "hill route pack",
    "cue": "Explore",
    "caption": "Route / Summit"
  },
  {
    "id": "treasure-hunt",
    "name": "PANEL DISCUSSION",
    "theme": "THE EXCHANGE",
    "act": 1,
    "hook": "Hear different perspectives on a shared question.",
    "description": "The proposed second-day panel follows lunch and precedes interactive games.",
    "chips": ["24 JAN", "DAY 2", "DISCUSSION"],
    "title": ["PANEL", "DISCUSSION"],
    "icons": "team pin target",
    "cue": "Explore",
    "caption": "Panel / 05"
  },
  {
    "id": "games",
    "name": "INTERACTIVE GAMES",
    "theme": "THE ARENA",
    "act": 1,
    "hook": "Meet other participants through play.",
    "description": "Interactive games are planned for the second and third days.",
    "chips": ["24 JAN", "25 JAN", "GAMES"],
    "title": ["INTERACTIVE", "GAMES"],
    "icons": "team levels game",
    "cue": "Explore",
    "caption": "Round 01"
  },
  {
    "id": "campfire",
    "name": "CAMPFIRE",
    "theme": "THE CIRCLE",
    "act": 2,
    "hook": "Share stories from the three days.",
    "description": "A campfire is planned before dinner and the close of CYLUS on January 25, subject to safety conditions.",
    "chips": ["DAY 3", "EVENING", "25 JAN"],
    "title": ["CAMPFIRE"],
    "icons": "moon music flame",
    "cue": "Explore",
    "caption": "Ring / Ember / Story"
  },
  {
    "id": "prom",
    "name": "DJ SESSION",
    "theme": "THE FLOOR",
    "act": 2,
    "hook": "An evening of music.",
    "description": "A DJ session is planned after dinner on January 24.",
    "chips": ["24 JAN", "DAY 2", "MUSIC"],
    "title": ["DJ", "SESSION"],
    "icons": "disc levels star",
    "cue": "Explore",
    "caption": "Tempo / Light / Floor"
  }
];
