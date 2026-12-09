// Covers live in public/covers; prefixed with the base path so they also load on GitHub Pages.
const C = `${import.meta.env.BASE_URL}covers/`;

export type Section = {
  heading: string;
  body?: string;
  bullets?: readonly string[];
  media?: readonly string[]; // images, .mp4 or .m3u8 (a trailer's src gets its poster); shown beside the text
  gallery?: readonly { src: string; caption?: string }[]; // one image at a time with arrows, in place of media
};

export type Project = {
  slug: string;
  title: string;
  tagline: string;
  tech: readonly string[];
  status?: "In Development" | "Playable" | "Complete" | "Coming Soon";
  role: string;
  summary?: string;
  highlights?: readonly string[];
  playUrl?: string;
  repoUrl?: string; // public repos only
  siteUrl?: string;
  sections?: readonly Section[]; // detail page; without them it's built from summary, highlights, trailer and images
  images?: readonly string[]; // files in public/covers; first one is the card cover
  thumb?: string; // 4:3 card image, when the first image crops badly
  captions?: readonly string[]; // one per image, same order, shown in the detail page gallery
  trailer?: { src: string; poster: string }; // first media of the Overview section on the detail page
};

export const FEATURED: Project = {
  slug: "my-childhood-through-games",
  title: "MY CHILDHOOD THROUGH GAMES",
  tagline: "Three games I played as a kid, rebuilt so you can play them here.",
  tech: ["React Three Fiber", "TypeScript", "Matter.js", "WebGL"],
  role: "Personal project. I drew all the art.",
  summary:
    "Three short scenes, one for each of my earliest gaming memories. Each opens with a line of text and then drops you into the game: Snake on my grandpa's Nokia, a Pokémon battle on a DS I made out of paper because I never had a real one, and a slingshot game on an old iPhone that got me through long car rides. I drew every device, sprite and menu myself.",
  highlights: [
    "The DS in the Pokémon scene is a drawing of the paper one I actually made as a kid",
    "Three small games: Snake, a turn-based Pokémon battle, and a slingshot game with real physics (Matter.js)",
    "All three run in one 3D scene in the browser (React Three Fiber), with short intro lines between them",
  ],
  playUrl: "/play",
  repoUrl: "https://github.com/abj101/thePortfolio",
  images: [
    C + "childhood-collage.png",
    C + "childhood-snake.png",
    C + "childhood-pokemon.png",
    C + "childhood-angry-birds.png",
  ],
  captions: ["All three memories side by side", "Snake, on my grandpa's Nokia", "A Pokémon battle on the paper DS I made as a kid", "A slingshot game from long car rides, on an old iPhone"],
};

export const PROJECTS: readonly Project[] = [
  {
    slug: "ward",
    title: "Ward",
    tagline:
      "An iPhone app for following pro League of Legends games live, with details the official data doesn't include.",
    tech: ["Rust", "Swift / SwiftUI", "Python", "OpenCV", "Docker"],
    status: "In Development",
    role: "Personal project",
    siteUrl: "https://www.wardlol.com",
    sections: [
      {
        heading: "What it is",
        body: "Ward is a free iPhone and iPad app for following pro League of Legends. During a live game it shows the score, gold, items, objectives and the draft. When the broadcast shows the minimap, Ward shows where the players are too. After the game you get a replay: drag along the gold chart and the map, items and score rewind with you.",
        media: [C + "ward-tour.mp4"],
      },
      {
        heading: "How it works",
        body: "The official match data updates every 10 seconds, but it doesn't say which champions each team picked or where the players are on the map. Ward reads those two things from the broadcast video and takes everything else from the data. Only watching the video for what's missing keeps the server small and cheap to run.",
        bullets: [
          "The server runs in about 20 MB of memory and sends a few kilobytes per update",
          "Picks and bans are read by matching each slot on screen against the official champion art (OpenCV, using SIFT and template matching)",
          "A pick only appears once the reading stops changing. Showing the right champion a few seconds late beats showing the wrong one",
          "Both sources are merged into one game state, and the app only gets an update when something actually changed (server-sent events with ETags)",
        ],
        media: [C + "ward-architecture.svg"],
      },
      {
        heading: "What I built",
        body: "I designed and built all of it: the server, the video reader, the app and the website.",
        bullets: [
          "A Rust server in Docker that finds games on the schedule, follows them live, saves replays and sends alerts. It has over 350 automated tests",
          "The SwiftUI app, with live games, replays, schedules, standings, brackets, and history for every team and player",
          "Live updates on the Lock Screen, a home screen widget, and alerts for the teams and players you follow",
        ],
        gallery: [
          { src: C + "ward-matches.jpg", caption: "Every match, by day, week or month" },
          { src: C + "ward-league.jpg", caption: "Schedule, standings and bracket for each league" },
          { src: C + "ward-map.jpg", caption: "A finished game, with champions on the map" },
          { src: C + "ward-scrub.jpg", caption: "The same game scrubbed back to a Baron kill at 26:54" },
          { src: C + "ward-scoreboard.jpg", caption: "Gold chart and scoreboard for all ten players" },
          { src: C + "ward-player.jpg", caption: "A player's items, with one opened" },
          { src: C + "ward-runes.jpg", caption: "Runes and abilities, explained on tap" },
          { src: C + "ward-team.jpg", caption: "A team's whole career: titles, seasons and stats" },
        ],
      },
    ],
    images: [
      C + "ward-thumb.jpg",
      C + "ward-league.jpg",
      C + "ward-player.jpg",
      C + "ward-runes.jpg",
      C + "ward-team.jpg",
    ],
    trailer: { src: C + "ward-tour.mp4", poster: C + "ward-tour.jpg" },
  },
  {
    slug: "second-hand",
    title: "Second Hand",
    tagline: "An AI agent that plays games it has never seen, using only what's on screen.",
    tech: ["Python", "Vision-language models", "PyBoy", "pytest"],
    status: "In Development",
    role: "Personal project",
    repoUrl: "https://github.com/abj101/Second-Hand",
    sections: [
      {
        heading: "What it is",
        body: "Second Hand plays a video game the way a person would. It sees the screen and presses buttons, and that's all. It isn't trained on the game and can't read the game's memory, so it has to work out as it goes what it can do, where things are and what its actions cause. I'm testing it on Pokémon Red from a new save, and I care more about whether it understands the game than whether it wins.",
        media: [C + "second-hand-viewer.jpg"],
      },
      {
        heading: "How it works",
        body: "Each step runs the same loop. AI models look at the screen and suggest what to do. Ordinary code handles remembering, acting and checking, and nothing is saved as a fact until the game confirms it.",
        bullets: [
          "Perceive. A vision model reads the text on screen and lists what can be done right now, like walking to a door or talking to someone",
          "Remember. A world model stores places, characters and what leads where. Each fact keeps its evidence and a confidence score",
          "Choose and predict. It picks one action and says what it expects, for example \"the screen changes to a new area\"",
          "Act and check. Simple routines turn the choice into button presses, then the prediction is compared with what happened",
          "Learn. Predictions that keep coming true become shortcuts that run without calling the AI",
        ],
        media: [C + "second-hand-loop.svg"],
      },
      {
        heading: "What I built",
        body: "Over more than 450 commits I wrote the design spec, the agent, and the tools to test it and watch it run.",
        bullets: [
          "The agent itself: screen capture, perception, the world model, button-press skills and the prediction check (Python, with the PyBoy emulator)",
          "Zooming in on a target before acting cut the average aiming error from 1.2% to 0.5% of the screen width",
          "A live viewer that shows each frame, the decision and the buttons pressed during a run",
          "Over 900 automated tests that run on Linux and Windows on every change. I got the full run down from 6.5 minutes to 40 seconds",
          "Scripts that grade each run against the game's real memory, which the agent itself never reads",
        ],
        media: [C + "second-hand-tools.svg"],
      },
    ],
    images: [C + "second-hand-loop.svg"],
  },
  {
    slug: "the-lone-stick",
    title: "The Lone Stick",
    tagline: "A story-driven 2D platformer, made by a team of six and coming to Steam.",
    tech: ["Unity 2D", "C#"],
    status: "In Development",
    role: "Gameplay programmer on a team of six",
    summary:
      "A 2D platformer in Unity, made by a team of six. The story plays out across levels that test both movement and combat. I program how the player moves and fights, and I'm in charge of game feel: how quickly the controls respond, how easy the menus are to read, and the feedback that makes a hit feel solid.",
    highlights: [
      "Player movement and combat, built from scratch",
      "The game's rules and how enemies behave",
      "Tuning the timing and feedback on player actions",
      "Building and testing the menus and HUD",
      "Getting the rest of the team's art and level design into the game",
    ],
    repoUrl: "https://github.com/marcustierney/TheLastStick",
    playUrl: "https://store.steampowered.com/app/4744560/The_Lone_Stick/",
    thumb: C + "the-lone-stick-thumb.jpg",
    images: [C + "the-lone-stick.jpg"],
    captions: ["The Lone Stick's title art"],
    trailer: {
      // Steam only serves HLS; URL changes if the trailer is re-uploaded
      src: "https://video.akamai.steamstatic.com/store_trailers/4744560/1116490311/b0ed7b23cc5cc177911b316a68492122385e0848/1780619595/hls_264_master.m3u8",
      poster: C + "the-lone-stick-trailer.jpg",
    },
  },
  {
    slug: "dnd-session-manager",
    title: "D&D Session Manager",
    tagline:
      "A website for playing D&D online, with a shared battle map that handles the combat rules.",
    tech: ["Next.js 14", "TypeScript", "Tailwind CSS", "Liveblocks"],
    status: "Coming Soon",
    role: "Lead contributor on a team of three",
    summary:
      "A site for running Dungeons & Dragons online, built by a team of three. The game master starts a session and players join with a code. Outside combat the map is a shared whiteboard. In combat the site tracks turn order, enforces the rules for movement and resources, and rolls attacks and damage.",
    highlights: [
      "Everyone sees the same map and drawings live, and the game master can move everyone's view at once (Liveblocks)",
      "Combat follows the 5th edition rules for movement, reach, and free attacks when someone runs past you",
      "Full character sheets, which can also be imported",
      "A combat log, undo for the last turn, and a lighter mode for slower devices",
    ],
    images: [C + "dnd-map.png", C + "dnd-sheet.png", C + "dnd-npc.png"],
    captions: ["The shared battle map, with the dice roller and the game master's controls", "A full character sheet, open beside the map", "Creating a custom character for the game master to place on the map"],
  },
  {
    slug: "sidedex",
    title: "Sidedex",
    tagline:
      "A planner for a hard Pokémon fan game, with a battle calculator that runs the game's own code.",
    tech: ["Python", "Streamlit", "SQLite", "C", "libmGBA"],
    status: "In Development",
    role: "Personal project",
    summary:
      "Sidedex is a planning tool for Emerald Imperium, a difficult fan-made Pokémon game. It runs on your own computer. You can look up every opponent's team, manage your Pokémon and boxes, and see which move is best each turn. Rewriting the battle math by hand would mean getting edge cases wrong, so Sidedex runs the game's real code in the background. Damage, abilities, items and opponent choices all come out the same as in the game.",
    highlights: [
      "Three copies of the game engine stay running in the background, so answers come back right away (a prewarmed worker pool)",
      "The app stays responsive during calculations by dropping work you no longer need and reusing earlier answers (debouncing, cancellation and caching)",
      "Every run checks that it's using the exact game build it was made for (a pinned source commit and SHA-256 checks)",
      "Each possible move is played out many times to account for luck, then the moves are ranked (paired sampling over the game's randomness)",
    ],
    thumb: C + "sidedex-thumb.jpg",
    images: [
      C + "sidedex.webp",
      C + "sidedex-calc.png",
      C + "sidedex-trainer.png",
      C + "sidedex-pokemon.png",
    ],
    captions: ["The whole planner: your team, the opponent's team, damage and the recommended move", "Damage for each of your moves, and the best action with its chance of winning", "An opponent's team, with each Pokémon's stats, ability and moves", "One of your Pokémon: stats, ability and moves"],
  },
  {
    slug: "chop-chop",
    title: "Chop Chop",
    tagline: "A first-person cooking game about a retired ninja cat, made by a team of three in four weeks.",
    tech: ["Unity 3D", "C#"],
    status: "Playable",
    role: "Environment and lighting on a team of three",
    summary:
      "You play a retired ninja cat making soup. Ingredients fly out of the garden, and you grab them with a grappling hook, chop them using a timing bar, and drop them in the pot before time runs out. Three of us made it in four weeks as a short, finished slice of an original idea. I built the 3D world and lit it, from the garden to the restaurant kitchen.",
    highlights: [
      "Built the garden's ground, plants, grass and sky in low-poly 3D",
      "Lit every scene and set up the surface effects (Unity lighting and shaders)",
      "Kept the world in the team's simple, colorful art style",
    ],
    playUrl: "https://codebolt.itch.io/chop-chop",
    images: [
      C + "chop-chop-chopping.jpg",
      C + "chop-chop-garden.jpg",
      C + "chop-chop-kitchen.jpg",
      C + "chop-chop-keyart.jpg",
    ],
    captions: ["Chopping a carrot in time with the timing bar", "Grappling ingredients out of the garden I built", "The restaurant kitchen, looking out at the garden", "Key art: the retired ninja cat"],
  },
  {
    slug: "bonestorm",
    title: "BoneStorm",
    tagline: "A two-player browser fighting game based on the one in The Simpsons, made by a team of two.",
    tech: ["Phaser 3", "JavaScript"],
    status: "Playable",
    role: "Designer and developer on a team of two",
    summary:
      "Two players share one keyboard and fight over a lava arena. Punches need a moment to recharge and you can't move while blocking, so timing decides the fight. A partner and I made it in Phaser 3, based on the BoneStorm game from The Simpsons.",
    highlights: [
      "The game's structure and the flow between the menu, tutorial, fight and game over screens",
      "All of the art, animation and sound effects",
      "The health system, the menus and HUD, and the tutorial",
    ],
    playUrl: "https://abj101.github.io/BoneStorm/",
    repoUrl: "https://github.com/abj101/BoneStorm",
    images: [
      C + "bonestorm.png",
      C + "bonestorm-title.png",
      C + "bonestorm-tutorial.png",
    ],
    captions: ["Two players face off in the arena", "The title screen, with my art credit", "The tutorial: both players share one keyboard"],
  },
  {
    slug: "of-bone-and-stone",
    title: "Of Bone and Stone",
    tagline: "An experimental dungeon game about new ways to control a character, made by a team of six.",
    tech: ["Unity", "C#"],
    status: "Playable",
    role: "Production lead and gameplay programmer on a team of six",
    summary:
      "A dungeon game in Unity, seen from an angled top-down camera. I was production lead for a team of six. Over four sprints I ran planning and task tracking and kept art, design and code moving together, from the first idea to a playable demo. I also designed and programmed the core gameplay.",
    highlights: [
      "Combat, character behavior, the camera, menus and the core rules",
      "Enemies that find a path around obstacles to reach the player (Unity NavMesh), and enemy spawning",
      "Hit detection that works in a 3D world seen from above (2D hitscan in 3D space)",
    ],
    repoUrl: "https://github.com/abj101/BoneStone",
    images: [C + "of-bone-and-stone.png"],
    captions: ["The skeleton hero in the dungeon, seen from the angled top-down camera"],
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
    role: "Personal project (open source)",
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
