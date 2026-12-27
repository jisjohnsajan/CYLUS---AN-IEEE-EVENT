// Organiser copy and programme. Station indices are zero-based.
const PAITHALMALA_PHOTO = ''; // Optional duotone replacement
const info = {
  date: '23–25 Jan',
  venue: 'IEEE SB',
  speakers: 'Dr. B. S. Manoj, Chair of IEEE Kerala Section, gives the opening technical talk on January 23. The panel discussion follows on January 24. January 25 features the Session on Financial Literacy and the MD Session.',
  hackathon: 'Hackathon prize pool: &#8377;10,000.',
  workshops: 'CyberShield: Exploring Cybersecurity & Ethical Hacking<br>WebCraft: Modern Web Development<br>DesignX: UI/UX Design with Figma<br>Agentic AI: Building Intelligent AI Agents',
  registration: 'Registration is closed. You can review ticket prices now, but payments are not yet open.',
  email: 'ieeesb@vjec.ac.in',
  address: 'IEEE Student Branch VJEC<br>Vimal Jyothi Engineering College<br>Chemperi, Kannur, Kerala, India',
  about: 'IEEE Student Branch VJEC brings students together for workshops, technical talks, a hackathon, a Reels Competition, a panel discussion, games and the Paithalmala trek. The main event venue is not yet confirmed.',
  coordinates: 'IEEE SB / VJEC',
  field: 'The proposed January 24 trek takes place at Paithalmala in Kerala’s Kannur district.',
  logistics: 'Participation is subject to eligibility, weather and safety conditions. Check with the organizers before planning travel.',
  pack: 'Start with walking shoes and a refillable water bottle. Follow the organizers’ safety briefing and packing instructions.',
  days: [
    [
      ['4:30–5:45 PM','Registration'],
      ['5:45–6:30 PM','Inauguration with Dr. B. S. Manoj, Chair, IEEE Kerala Section'],
      ['6:30–7:00 PM',0], ['7:00–8:00 PM','Dinner'],
      ['8:00–9:45 PM','Icebreaking / Interactive Session']
    ],
    [
      ['7:00–8:00 AM','Breakfast'], ['8:00 AM–1:00 PM',3], ['1:00–2:00 PM','Lunch'],
      ['2:00–4:00 PM',4], ['4:00–4:30 PM','Tea Break'], ['4:30–6:00 PM',5],
      ['6:00–7:00 PM','Dinner'], ['7:00–9:30 PM',7]
    ],
    [
      ['8:00–8:45 AM','Breakfast'], ['9:00 AM–12:00 PM',1], ['9:00 AM–12:00 PM',2],
      ['12:00–1:00 PM','Lunch'], ['1:00–2:00 PM','Session on Financial Literacy'],
      ['2:00–4:00 PM','MD Session'], ['4:00–4:30 PM','Tea Break'],
      ['4:30–6:30 PM',5], ['6:30–8:30 PM',6], ['8:30–9:45 PM','Dinner']
    ]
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
    "description": "Choose one workshop on January 25, from 9 AM to noon.",
    "chips": ["HANDS-ON", "25 JAN", "PARALLEL TRACKS"],
    "title": ["WORKSHOPS"],
    "icons": "hand laptop layers",
    "cue": "Explore",
    "caption": "Bench / Tools — 02"
  },
  {
    "id": "hackathon",
    "name": "HACKATHON",
    "theme": "THE BUILD",
    "act": 0,
    "hook": "Build a working prototype in three hours.",
    "description": "Take on the Hackathon on January 25 from 9 AM to noon. It runs alongside the four workshops.",
    "chips": ["DAY 3", "9 AM – NOON", "₹10,000"],
    "title": ["HACKATHON"],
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
    "hook": "One question. Many viewpoints.",
    "description": "Join the panel on January 24 from 2 to 4 PM to hear how different speakers approach the same question.",
    "chips": ["24 JAN", "DAY 2", "DISCUSSION"],
    "title": ["PANEL", "DISCUSSION"],
    "icons": "team pin target",
    "cue": "Explore",
    "caption": "Panel / 03"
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
    "name": "DJ NIGHT",
    "theme": "THE FLOOR",
    "act": 2,
    "hook": "An evening of music.",
    "description": "DJ Night starts after dinner on January 24.",
    "chips": ["24 JAN", "DAY 2", "MUSIC"],
    "title": ["DJ", "NIGHT"],
    "icons": "disc levels star",
    "cue": "Explore",
    "caption": "Tempo / Light / Floor"
  }
];
