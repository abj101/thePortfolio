export type Project = {
  slug: string;
  title: string;
  tagline: string;
  tech: readonly string[];
  status?: "In Development" | "Playable" | "Complete" | "Coming Soon";
  role: string;
  summary: string;
  highlights: readonly string[];
  playUrl?: string;
  repoUrl?: string; // public repos only
  images?: readonly string[]; // files in public/covers; first one is the card cover
  trailer?: { src: string; poster: string }; // replaces the slideshow on the detail page
};

export const FEATURED: Project = {
  slug: "my-childhood-through-games",
  title: "MY CHILDHOOD THROUGH GAMES",
  tagline: "Three gaming memories, made playable.",
  tech: ["React Three Fiber", "TypeScript", "Matter.js", "WebGL"],
  role: "Solo developer & artist: every asset drawn by me",
  summary:
    "Three of my earliest gaming memories, rebuilt as small playable scenes. Each one opens on a single line: \"It started with my grandpa's Nokia.\" Then Snake on a Nokia. \"I never had a DS, so I made one from paper.\" Then a Pokémon battle on that paper DS. \"I was never bored on car rides.\" Then a slingshot game on an old iPhone. Every device, sprite and UI element in these scenes is my own art.",
  highlights: [
    "Paper DS: as a kid I didn't own a DS, so I built one out of paper. The DS in the Pokémon memory is a hand-drawn recreation of it",
    "All assets drawn by me: the Nokia, the paper DS, the iPhone, the slingshot, and the battle sprites",
    "Three self-contained scenes: grid-based Snake, a turn-based Pokémon battle, and Matter.js slingshot physics",
    "Orthographic React Three Fiber scenes sharing one canvas, with intro lines and transitions between memories",
  ],
  playUrl: "/play",
  repoUrl: "https://github.com/abj101/thePortfolio",
  images: [
    "/covers/childhood-collage.png",
    "/covers/childhood-snake.png",
    "/covers/childhood-pokemon.png",
    "/covers/childhood-angry-birds.png",
  ],
};

export const PROJECTS: readonly Project[] = [
  {
    slug: "the-lone-stick",
    title: "The Lone Stick",
    tagline: "Narrative combat platformer. Built every player system from scratch.",
    tech: ["Unity 2D", "C#"],
    status: "In Development",
    role: "Gameplay Programmer (team of six)",
    summary:
      "A narrative-driven 2D side-scroller in Unity: story-focused progression through handcrafted platforming levels, with movement and combat challenges along the way. Beyond programming, I own game feel: tuning controls, polishing UI/UX, and adding the juice that makes every hit land.",
    highlights: [
      "Player controls, game logic and NPC behavior",
      "Game feel tuning and juice: feedback, timing, polish",
      "UI/UX implementation, testing and polish",
      "Integrating art and design assets from the rest of the team",
    ],
    repoUrl: "https://github.com/marcustierney/TheLastStick",
    playUrl: "https://store.steampowered.com/app/4744560/The_Lone_Stick/",
    images: ["/covers/the-lone-stick.jpg"],
    trailer: {
      // Steam only serves HLS; URL changes if the trailer is re-uploaded
      src: "https://video.akamai.steamstatic.com/store_trailers/4744560/1116490311/b0ed7b23cc5cc177911b316a68492122385e0848/1780619595/hls_264_master.m3u8",
      poster: "/covers/the-lone-stick-trailer.jpg",
    },
  },
  {
    slug: "dnd-session-manager",
    title: "D&D Session Manager",
    tagline:
      "Real-time multiplayer battle map with 5e combat rules, initiative and auto-rolled attacks.",
    tech: ["Next.js 14", "TypeScript", "Tailwind CSS", "Liveblocks"],
    status: "Coming Soon",
    role: "Lead contributor on a three-person team",
    summary:
      "A shared battle map and character manager for running D&D sessions. The DM creates a session and players join with a code; encounter mode works as a free whiteboard, and combat mode runs initiative, enforces movement and resources, and auto-rolls attacks and damage.",
    highlights: [
      "Live-synced map, drawings and DM tab switching across every player",
      "5e combat enforcement: movement range, attack range, opportunity attacks",
      "Full character sheets, plus JSON import from existing sheets",
      "Combat log, undo turn, and a performance mode for low-end devices",
    ],
    images: ["/covers/dnd-map.png", "/covers/dnd-sheet.png", "/covers/dnd-npc.png"],
  },
  {
    slug: "sidedex",
    title: "Sidedex",
    tagline:
      "Offline Pokémon Emerald Imperium planner whose battle calc runs the game's own compiled code.",
    tech: ["Python", "Streamlit", "SQLite", "C", "libmGBA"],
    status: "In Development",
    role: "Solo developer",
    summary:
      "A local team planner and battle calculator for Emerald Imperium. Browse every trainer's team, manage your party and 14 PC boxes, and get turn-by-turn move recommendations. Instead of porting battle formulas by hand, the calc builds the pinned game source as a headless engine and runs it in a pool of native workers, so damage, abilities, items and trainer AI all come straight from the game code.",
    highlights: [
      "Pool of three prewarmed emulator workers talking JSONL over stdin/stdout",
      "Non-blocking request/poll pipeline with debounce, cancellation and result caching",
      "Every identity pinned: game source commit, engine ELF and worker SHA-256 are checked on each batch",
      "Paired sampling over unknown RNG to rank every legal player action",
    ],
    images: [
      "/covers/sidedex.webp",
      "/covers/sidedex-calc.png",
      "/covers/sidedex-trainer.png",
      "/covers/sidedex-pokemon.png",
    ],
  },
  {
    slug: "chop-chop",
    title: "Chop Chop",
    tagline: "A retired ninja cat tries cooking. 3D arcade vertical slice built in four weeks.",
    tech: ["Unity 3D", "C#"],
    status: "Playable",
    role: "Environment & Lighting (team of three)",
    summary:
      "A first-person arcade cooking game: grapple ingredients flying out of the garden, chop them with a timing bar, and toss them in the soup pot before the clock runs out. Built as a vertical slice of an original concept in four weeks. I designed and built the 3D environment and lighting, from the garden outside to the restaurant kitchen.",
    highlights: [
      "Low-poly garden environment: terrain, foliage, grass and skybox",
      "Scene lighting and shaders in Unity",
      "Environment built to fit the team's stylized, gradient-textured look",
    ],
    playUrl: "https://codebolt.itch.io/chop-chop",
    images: [
      "/covers/chop-chop-chopping.jpg",
      "/covers/chop-chop-garden.jpg",
      "/covers/chop-chop-kitchen.jpg",
      "/covers/chop-chop-keyart.jpg",
    ],
  },
  {
    slug: "bonestorm",
    title: "BoneStorm",
    tagline: "Two-player browser fighter inspired by The Simpsons. Move, punch, block.",
    tech: ["Phaser 3", "JavaScript"],
    status: "Playable",
    role: "Designer & developer, with a partner",
    summary:
      "A couch versus fighter for the browser, based on the BoneStorm game from The Simpsons. Two players share one keyboard and trade punches over a lava arena, managing a punch cooldown and a block that roots you in place.",
    highlights: [
      "Overall architecture and scene flow: menu, tutorial, fight, game over",
      "All art assets, animation and SFX",
      "Health system, UI/UX and the tutorial page",
    ],
    playUrl: "https://abj101.github.io/BoneStorm/",
    repoUrl: "https://github.com/abj101/BoneStorm",
    images: [
      "/covers/bonestorm.png",
      "/covers/bonestorm-title.png",
      "/covers/bonestorm-tutorial.png",
    ],
  },
  {
    slug: "of-bone-and-stone",
    title: "Of Bone and Stone",
    tagline: "Experimental isometric dungeon demo exploring new input mechanics.",
    tech: ["Unity", "C#"],
    status: "Playable",
    role: "Production Lead & Gameplay Programmer (team of six)",
    summary:
      "An experimental isometric dungeon demo in Unity, built to explore new input mechanics. I led preproduction and vertical-slice delivery across four agile sprints, running planning, task tracking and cross-discipline alignment, while designing and building the core gameplay systems.",
    highlights: [
      "Led preproduction and a vertical slice across four agile sprints",
      "Combat, NPC behavior, camera, UI and core game logic",
      "Enemy AI with Unity NavMesh, plus enemy spawning",
      "Isometric camera workflow and 2D hitscan in 3D space",
    ],
    repoUrl: "https://github.com/abj101/BoneStone",
    images: ["/covers/of-bone-and-stone.png"],
  },
];

// Hidden from the site for now; move back into PROJECTS to show again.
export const SHELVED: readonly Project[] = [
  {
    slug: "vli",
    title: "VLI",
    tagline: "Local-first voice interface that turns speech into desktop actions.",
    tech: ["Rust", "Tauri", "React", "TypeScript", "Whisper"],
    status: "In Development",
    role: "Solo developer (open source)",
    summary:
      "A voice-driven desktop companion: speak naturally, transcribe on-device, match intent, and trigger actions on your machine, with nothing sent to someone else's servers. A lightweight Tauri shell hosts responsive overlays that react without getting in the way.",
    highlights: [
      "On-device speech recognition with whisper-rs / whisper.cpp and Piper TTS",
      "Retrained custom wake-word models around phrases that feel natural to say",
      "Latency-tuned pipeline: mic → wake word → transcription → intent → action",
      "SQLite persistence for commands, settings and automations",
    ],
    repoUrl: "https://github.com/abj101/VLI",
  },
];

export const findProject = (slug: string | undefined) =>
  [FEATURED, ...PROJECTS].find((p) => p.slug === slug);
