export interface VideoReel {
  id: string
  title: string
  subtitle: string
  location: string
  url: string
  fallbackUrl: string
  accentHex: string
}

export interface ExhibitionChapter {
  id: string
  numeral: string
  title: string
  years: string
  description: string
  progressStart: number
  progressEnd: number
  cameraNote: string
}

export interface FestEvent {
  id: string
  dayLabel: string
  timeSlot: string
  title: string
  venue: string
  category: string
  format: string
  prizePool: string
  duration: string
  description: string
  posterUrl: string
  frameTone?: "gold" | "walnut" | "bronze"
}

export const FEST_EVENTS: FestEvent[] = [
  {
    id: "codesprint-finals",
    dayLabel: "DAY 1",
    timeSlot: "10:00",
    title: "CodeSprint Finals",
    venue: "Main Auditorium",
    category: "Technical",
    format: "Team of 2–4",
    prizePool: "INR 40,000",
    duration: "4 Hours",
    description:
      "Timed algorithmic and systems round featuring live leaderboard freezes and final code defense.",
    posterUrl: "/posters/codesprint.webp",
    frameTone: "gold",
  },
  {
    id: "lantern-echoes",
    dayLabel: "DAY 1",
    timeSlot: "19:30",
    title: "Lantern Echoes",
    venue: "Open Air Amphitheatre",
    category: "Cultural",
    format: "Solo / Duo",
    prizePool: "INR 25,000",
    duration: "3 Hours",
    description:
      "Acoustic and ambient synth showcase staged under warm courtyard lighting.",
    posterUrl: "/posters/lantern-echoes.webp",
    frameTone: "walnut",
  },
  {
    id: "robo-labyrinth",
    dayLabel: "DAY 2",
    timeSlot: "11:00",
    title: "Robo Labyrinth",
    venue: "Workshop Courtyard",
    category: "Robotics",
    format: "Team of 3–5",
    prizePool: "INR 35,000",
    duration: "3.5 Hours",
    description:
      "Autonomous micromouse bots navigate a shifting walled maze scored on run time and precision.",
    posterUrl: "/posters/robo-labyrinth.webp",
    frameTone: "bronze",
  },
  {
    id: "monochrome-reel",
    dayLabel: "DAY 2",
    timeSlot: "16:00",
    title: "Monochrome Reel",
    venue: "Seminar Hall B",
    category: "Film & Media",
    format: "Team of 2–6",
    prizePool: "INR 20,000",
    duration: "2.5 Hours",
    description:
      "Short-film screening shot within 48 hours on campus, judged on pacing, framing, and sound design.",
    posterUrl: "/posters/monochrome-reel.webp",
    frameTone: "gold",
  },
  {
    id: "foundry-pitch",
    dayLabel: "DAY 3",
    timeSlot: "14:00",
    title: "Foundry Pitch",
    venue: "Senate Room",
    category: "E-Cell",
    format: "Team of 1–3",
    prizePool: "INR 50,000",
    duration: "3 Hours",
    description:
      "Early-stage hardware and software prototypes pitched to alumni founders and mentors.",
    posterUrl: "/posters/foundry-pitch.webp",
    frameTone: "walnut",
  },
]


export const FEST_DETAILS = {
  name: "ENYUGMA",
  edition: "EDITION XII · 2027",
  institution: "IIIT BHAGALPUR",
  tagline: "Where Heritage Corridors Meet Algorithmic Futures",
  summary:
    "Three nocturnal days of flagship hackathons, autonomous robotics, indie soundstages, and cultural showcases inside an atmospheric sanctuary.",
  stats: [
    { label: "Events & Arenas", value: "30+" },
    { label: "Campus Footfall", value: "15K+" },
    { label: "Nonstop Hours", value: "72" },
  ],
  tracks: [
    {
      title: "Code & Robotics",
      meta: "36-Hr Hackathon · Robo-Wars · AI Arena",
    },
    {
      title: "Nocturnal Soundstage",
      meta: "Indie Headliners · EDM Night · Acoustic Courtyard",
    },
    {
      title: "Craft, Design & Film",
      meta: "Motion Projection · UI Sprints · Street Photography",
    },
    {
      title: "Heritage & Cultural",
      meta: "Classical Ensemble · Choreography · Theatre",
    },
  ],
}

export const VIDEO_REELS: VideoReel[] = [
  {
    id: "aftermovie",
    title: "Enyugma Aftermovie Reel",
    subtitle: "Chapter I — Courtyard & Lights",
    location: "Medieval Alley Projection",
    url: "https://lorem.video/720p",
    fallbackUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    accentHex: "#e8a849",
  },
  {
    id: "pro-nite",
    title: "Nocturnal Soundstage",
    subtitle: "Chapter II — Dusk Resonances",
    location: "Central Amphitheatre",
    url: "https://lorem.video/cat_128kbps",
    fallbackUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    accentHex: "#d9b36c",
  },
  {
    id: "craft-code",
    title: "Craft & Code Labs",
    subtitle: "Chapter III — Dawn Sprint",
    location: "Innovation Pavilion",
    url: "https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4",
    fallbackUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    accentHex: "#7db89e",
  },
]

export const EXHIBITION_CHAPTERS: ExhibitionChapter[] = [
  {
    id: "alley-entry",
    numeral: "I",
    title: "The Alley Threshold",
    years: "00% — 20%",
    description:
      "Stepping past the carved haveli doors into the lantern-lit stone alley of Enyugma 2027.",
    progressStart: 0.0,
    progressEnd: 0.2,
    cameraNote: "Alley Entrance",
  },
  {
    id: "past-glimpses",
    numeral: "II",
    title: "Sanctuary Gallery",
    years: "20% — 55%",
    description:
      "Walk between carved stone pillars past framed portrait canvases awaiting glimpses from past editions.",
    progressStart: 0.2,
    progressEnd: 0.55,
    cameraNote: "Portrait Corridor",
  },
  {
    id: "alley-projection",
    numeral: "III",
    title: "Living Film Arch",
    years: "55% — 76%",
    description:
      "Scroll cadence scrubs the festival projection frame-by-frame ahead of the parchment seal.",
    progressStart: 0.55,
    progressEnd: 0.76,
    cameraNote: "Sanctuary Arch",
  },
  {
    id: "paper-burn",
    numeral: "IV",
    title: "The Paper Seal",
    years: "76% — 100%",
    description:
      "At the end of the alley, the aged paper wall ignites and burns away to reveal Edition XII.",
    progressStart: 0.76,
    progressEnd: 1.0,
    cameraNote: "Burn Transition",
  },
]
