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
 
  // TECHNICAL BOARD EVENTS
  {
    id: "codestorm",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "CodeStorm",
    venue: "IIIT Bhagalpur",
    category: "Technical · PyC",
    format: "Individual",
    prizePool: "INR 57,000",
    duration: "5–6 Hours (Offline)",
    description:
      "Inter-college competitive programming contest on Codeforces featuring an internal online screening, offline round, knockouts (Top 8 → Top 4), and grand finale.",
    posterUrl: "/posters/codestorm.webp",
    frameTone: "gold",
  },
  {
    id: "bit-by-bit",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Bit By Bit",
    venue: "IIIT Bhagalpur",
    category: "Technical · DevC",
    format: "Team of 2–4",
    prizePool: "INR 55,000",
    duration: "12 Hours",
    description:
      "Fast-paced 3-round hackathon (idea submission, PPT/video pitch, and 12-hour offline sprint with 10 building and 2 judging hours).",
    posterUrl: "/posters/bit-by-bit.webp",
    frameTone: "walnut",
  },
  {
    id: "game-jam",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Game Jam",
    venue: "IIIT Bhagalpur",
    category: "Technical · Vector",
    format: "Team / Open",
    prizePool: "INR 48,000",
    duration: "16 Hours",
    description:
      "Continuous 16-hour competitive game development sprint where participants design, program, and build a playable game around a revealed theme.",
    posterUrl: "/posters/game-jam.webp",
    frameTone: "bronze",
  },
  {
    id: "ml-open",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "ML-Open",
    venue: "IIIT Bhagalpur",
    category: "Technical · AIC",
    format: "Team",
    prizePool: "INR 60,000",
    duration: "24 Hours",
    description:
      "Open-ended machine learning competition tackling vision, language, audio, and tabular datasets, scored on leaderboard performance and live jury defense.",
    posterUrl: "/posters/ml-open.webp",
    frameTone: "gold",
  },
  {
    id: "osint-sprint-cyber-gauntlet",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "OSINT Sprint / Cyber Gauntlet",
    venue: "Online + IIIT Bhagalpur",
    category: "Technical · CySec",
    format: "Team of 1–3",
    prizePool: "INR 37,000", // Proposal doc lists ₹35k in table & ₹37k in budget
    duration: "12 + 12 Hours",
    description:
      "Two-stage hybrid CTF: a 12-hour online OSINT qualifier followed by a 12-hour offline multi-domain CTF for the top 50 qualifying teams.",
    posterUrl: "/posters/cyber-gauntlet.webp",
    frameTone: "walnut",
  },
  {
    id: "robothon",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Robothon",
    venue: "IIIT Bhagalpur",
    category: "Robotics · REC",
    format: "Team",
    prizePool: "INR 50,000", // Summary lists ₹50k; detailed REC section lists ₹45k
    duration: "3 Hours",
    description:
      "Problem-statement-based hardware hackathon emphasizing physical circuit design, integration, testing, and live prototype demonstration.",
    posterUrl: "/posters/robothon.webp",
    frameTone: "bronze",
  },
  {
    id: "bot-battleground",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Bot Battleground",
    venue: "IIIT Bhagalpur",
    category: "Robotics · REC",
    format: "Team",
    prizePool: "INR 60,000",
    duration: "4 Hours",
    description:
      "Three-round ground robotics showdown featuring Game Race (obstacle track), Robo Soccer, and head-to-head Robo Sumo.",
    posterUrl: "/posters/bot-battleground.webp",
    frameTone: "gold",
  },
  {
    id: "indian-probability-challenge",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Indian Probability Challenge",
    venue: "IIIT Bhagalpur",
    category: "Technical · Krypsis",
    format: "Individual / Open",
    prizePool: "INR 30,000",
    duration: "3 Hours",
    description:
      "High-level mathematics and quantitative contest testing probability theory, combinatorics, stochastic reasoning, and analytical problem-solving.",
    posterUrl: "/posters/probability-challenge.webp",
    frameTone: "walnut",
  },

  
  // CULTURAL BOARD EVENTS

  {
    id: "antarman",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Antarman",
    venue: "IIIT Bhagalpur",
    category: "Cultural · Literature Club",
    format: "TBD",
    prizePool: "INR 16,450", // From CholeBhature.pdf (230k tier)
    duration: "TBD",
    description: "Flagship literary event organized by the Literature Club of IIIT Bhagalpur.",
    posterUrl: "/posters/antarman.webp",
    frameTone: "gold",
  },
  {
    id: "knockout",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Knockout",
    venue: "IIIT Bhagalpur",
    category: "Cultural · Literature Club",
    format: "TBD",
    prizePool: "INR 17,750",
    duration: "TBD",
    description: "Competitive literary knockout event hosted by the Literature Club.",
    posterUrl: "/posters/knockout.webp",
    frameTone: "walnut",
  },
  {
    id: "nukkad-natak",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Nukkad Natak",
    venue: "IIIT Bhagalpur",
    category: "Cultural · Drama Club",
    format: "Group",
    prizePool: "INR 8,000",
    duration: "TBD",
    description: "High-energy street play competition staged by the Drama Club.",
    posterUrl: "/posters/nukkad-natak.webp",
    frameTone: "bronze",
  },
  {
    id: "spotlight",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Spotlight",
    venue: "IIIT Bhagalpur",
    category: "Cultural · Drama Club",
    format: "TBD",
    prizePool: "INR 14,700",
    duration: "TBD",
    description: "Stage dramatics showcase presented by the Drama Club.",
    posterUrl: "/posters/spotlight.webp",
    frameTone: "gold",
  },
  {
    id: "solo-groove",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Solo Groove",
    venue: "IIIT Bhagalpur",
    category: "Cultural · Dance Club",
    format: "Solo",
    prizePool: "INR 15,600",
    duration: "3–6 Min / Round",
    description:
      "Multi-round solo dance competition (online screening, offline semi-final, grand finale) welcoming classical, folk, hip-hop, contemporary, and fusion styles.",
    posterUrl: "/posters/solo-groove.webp",
    frameTone: "walnut",
  },
  {
    id: "crew-clash",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Crew Clash (Groove)",
    venue: "IIIT Bhagalpur",
    category: "Cultural · Dance Club",
    format: "Team of 2–10",
    prizePool: "INR 15,600",
    duration: "3–5 Min / Round",
    description:
      "Group dance battle across online screening, offline semi-finals, and grand finale judging choreography, synchronization, and stage presence.",
    posterUrl: "/posters/crew-clash.webp",
    frameTone: "bronze",
  },
  {
    id: "cinesnap",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Cinesnap",
    venue: "IIIT Bhagalpur",
    category: "Film & Media · Cinematography Club",
    format: "TBD",
    prizePool: "INR 19,150",
    duration: "TBD",
    description: "Cinematography competition presented by the Cinematography Club.",
    posterUrl: "/posters/cinesnap.webp",
    frameTone: "gold",
  },
  {
    id: "frame60",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Frame60",
    venue: "IIIT Bhagalpur",
    category: "Film & Media · Cinematography Club",
    format: "TBD",
    prizePool: "INR 15,950",
    duration: "TBD",
    description: "Short-form filmmaking and visual storytelling challenge by the Cinematography Club.",
    posterUrl: "/posters/frame60.webp",
    frameTone: "walnut",
  },
  {
    id: "snap-shot",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Snap Shot",
    venue: "Campus (3 Revealed Spots)",
    category: "Film & Media · Reflection",
    format: "Individual (Offline)",
    prizePool: "INR 6,000", // Reflection PDF lists ₹6k; CholeBhature lists ₹16,800
    duration: "3 Rounds",
    description:
      "Three-round campus photography challenge where organizers reveal one specific spot per round; editing is allowed and cumulative scores decide the winner.",
    posterUrl: "/posters/snap-shot.webp",
    frameTone: "bronze",
  },
  {
    id: "retro-shot",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Retro Shot",
    venue: "Online",
    category: "Film & Media · Reflection",
    format: "Individual (Online)",
    prizePool: "INR 5,000", // Reflection PDF lists ₹5k; CholeBhature lists ₹14,200
    duration: "Online Submission",
    description:
      "Online photography contest on the theme 'Retro India', capturing vintage aesthetics, heritage architecture, and nostalgia of a bygone era.",
    posterUrl: "/posters/retro-shot.webp",
    frameTone: "gold",
  },
  {
    id: "comic-zone",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Comic Zone",
    venue: "IIIT Bhagalpur",
    category: "Cultural · Art Club",
    format: "TBD",
    prizePool: "Medals + Certificates",
    duration: "TBD",
    description: "Art and illustration event hosted by the Art Club.",
    posterUrl: "/posters/comic-zone.webp",
    frameTone: "walnut",
  },
  {
    id: "sketch-hour",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Sketch Hour",
    venue: "IIIT Bhagalpur",
    category: "Cultural · Art Club",
    format: "TBD",
    prizePool: "Medals + Certificates",
    duration: "TBD",
    description: "Timed sketching competition organized by the Art Club.",
    posterUrl: "/posters/sketch-hour.webp",
    frameTone: "bronze",
  },
  {
    id: "madhubani",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Madhubani",
    venue: "IIIT Bhagalpur",
    category: "Cultural · Art Club",
    format: "TBD",
    prizePool: "INR 10,500",
    duration: "TBD",
    description: "Traditional art competition celebrating the heritage of Madhubani painting.",
    posterUrl: "/posters/madhubani.webp",
    frameTone: "gold",
  },
  {
    id: "decibel-solo",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Solo Showdown (Decibel)",
    venue: "IIIT Bhagalpur",
    category: "Cultural · Music Club",
    format: "Solo",
    prizePool: "INR 5,000", // Decibel PDF lists ₹5k; CholeBhature lists ₹15,550
    duration: "2 Rounds",
    description:
      "Solo music competition featuring 'The Showcase' open round followed by 'Musical Roulette', where finalists adapt to a random genre or style challenge.",
    posterUrl: "/posters/decibel-solo.webp",
    frameTone: "walnut",
  },
  {
    id: "decibel-band",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Band Battle (Decibel)",
    venue: "IIIT Bhagalpur",
    category: "Cultural · Music Club",
    format: "Band (Group)",
    prizePool: "INR 6,000", // Decibel PDF lists ₹6k; CholeBhature lists ₹15,550
    duration: "2 Rounds",
    description:
      "Live band competition (requires at least 6 registered bands) spanning a Band Showcase and a Grand Performance final.",
    posterUrl: "/posters/decibel-band.webp",
    frameTone: "bronze",
  },
  {
    id: "blend-4-brand",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Blend 4 Brand",
    venue: "Online",
    category: "Film & Media · Animation Club",
    format: "Team of up to 5",
    prizePool: "INR 20,000", // AC Events PDF lists ₹20k; CholeBhature lists ₹17,700
    duration: "Max 30s Reel",
    description:
      "3D/2D animation advertising challenge: teams craft a 30-second original product ad reel without using AI tools.",
    posterUrl: "/posters/blend-4-brand.webp",
    frameTone: "gold",
  },
  {
    id: "hall-of-fame",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Hall of Fame",
    venue: "Online",
    category: "Film & Media · Animation Club",
    format: "Individual (Club Members)",
    prizePool: "Exhibition & Recognition",
    duration: "Online Submission",
    description:
      "Exclusive Animation Club showcase recognizing original excellence in 3D Modelling, 3D Animation, and 2D Animation.",
    posterUrl: "/posters/hall-of-fame.webp",
    frameTone: "walnut",
  },
  {
    id: "treasure-hunt",
    dayLabel: "TBD",
    timeSlot: "TBD",
    title: "Treasure Hunt",
    venue: "IIIT Bhagalpur",
    category: "Cultural · Cultural Board",
    format: "Team",
    prizePool: "INR 16,500",
    duration: "TBD",
    description: "Campus-wide clue-solving treasure hunt independently organized by the Cultural Board.",
    posterUrl: "/posters/treasure-hunt.webp",
    frameTone: "bronze",
  },
]


export const REGISTER_URL =
  "https://unstop.com/college-fests/enyugma-27-indian-institute-of-information-technology-iiit-bhagalpur-593879"

/** Footer external/contact links. Add the official schedule URL when finalized. */
export const FOOTER_LINKS = {
  schedule: "",
  contact: "mailto:enyugma@iiitbh.ac.in",
  sponsorship: "mailto:enyugma@iiitbh.ac.in?subject=ENYUGMA%202027%20Sponsorship",
  instagram: "https://www.instagram.com/enyugma_iiitbh/",
  youtube: "https://youtube.com/@enyugmaiiitbh",
  linkedin: "https://www.linkedin.com/company/enyugma-iiitbh/",
  email: "mailto:enyugma@iiitbh.ac.in",
} as const

export const FEST_DETAILS = {
  name: "ENYUGMA",
  edition: "EDITION III · 2027",
  institution: "IIIT BHAGALPUR",
  tagline: "Where heritage corridors meet algorithmic futures",
  summary:
    "Three nocturnal days of flagship hackathons, autonomous robotics, indie soundstages, and cultural showcases inside an atmospheric sanctuary.",
  stats: [
    { label: "Events", value: "25+" },
    { label: "Social Media Reach", value: "1 Lakh+" },
    { label: "Participating Colleges", value: "40+" },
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
    url: "https://res.cloudinary.com/dgvb5dthj/video/upload/v1797804470/Something_massive_is_loading_at_IIIT_Bhagalpur..._Mark_your_calendars._The_vibe_is_about_to_sh.mp4",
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
      "At the end of the alley, the aged paper wall ignites and burns away to reveal Edition III.",
    progressStart: 0.76,
    progressEnd: 1.0,
    cameraNote: "Burn Transition",
  },
]
