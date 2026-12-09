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
  tagline: "Three gaming memories, made playable.",
  tech: ["React Three Fiber", "TypeScript", "Matter.js", "WebGL"],
  role: "Solo developer & artist: every asset drawn by me",
  summary:
    "Three of my earliest gaming memories, rebuilt as small playable scenes. Each one opens on a single line: \"It started with my grandpa's Nokia.\" Then Snake on a Nokia. \"I never had a DS, so I made one from paper.\" Then a Pokémon battle on that paper DS. \"I was never bored on car rides.\" Then a slingshot game on an old iPhone. Every device, sprite and UI element in these scenes is my own art.",
  highlights: [
    "Paper DS: as a kid I didn't own a DS, so I built one out of paper. The DS in the Pokémon memory is a hand-drawn recreation of it",
    "All assets drawn by me: the Nokia, the paper DS, the iPhone, the slingshot, and the battle sprites",
    "Three small games in one: Snake, a turn-based Pokémon battle, and a slingshot game with real physics (Matter.js)",
    "Runs in the browser: all three scenes share one 3D canvas (React Three Fiber), with intro lines and transitions between memories",
  ],
  playUrl: "/play",
  repoUrl: "https://github.com/abj101/thePortfolio",
  images: [
    C + "childhood-collage.png",
    C + "childhood-snake.png",
    C + "childhood-pokemon.png",
    C + "childhood-angry-birds.png",
  ],
  captions: ["The three memories: Snake on a Nokia, a Pokémon battle on a paper DS, and a slingshot game on an iPhone", "Snake, on my grandpa's Nokia", "A Pokémon battle on the paper DS I made as a kid", "A slingshot game from long car rides, on an old iPhone"],
};

export const PROJECTS: readonly Project[] = [
  {
    slug: "ward",
    title: "Ward",
    tagline:
      "An iPhone app for following pro League of Legends live, including what the official data leaves out, read straight off the broadcast.",
    tech: ["Rust", "Swift / SwiftUI", "Python", "OpenCV", "Docker"],
    status: "In Development",
    role: "Solo developer",
    siteUrl: "https://www.wardlol.com",
    sections: [
      {
        heading: "What it is",
        body: "A free iPhone and iPad app for following pro League of Legends. During a live game it shows the score, gold, items, objectives and the draft, plus the minimap when the broadcast shows it. When the game ends you get a replay you can scrub: drag along the gold chart and the map, items and score go back with you.",
        media: [C + "ward-tour.mp4"],
      },
      {
        heading: "How it works",
        body: "The official match data updates every 10 seconds, but it leaves out two things fans care about: which champions each team picked, and where the players are on the map. Watching the video for everything would be slow and costly, so Ward uses the data wherever it exists and watches the broadcast only for what's missing.",
        bullets: [
          "Light to run: the server uses about 20 MB of memory and a few kilobytes per update, instead of processing video nonstop",
          "Reads picks and bans off the broadcast by matching each slot against the official champion art (computer vision: SIFT and template matching in OpenCV)",
          "Shows a pick only once the reading holds steady, because the wrong champion is worse than the right one a few seconds late",
          "Merges both sources into one live picture of the game and pushes changes to the app as they happen, sending nothing when nothing changed (SSE with ETags)",
        ],
        media: [C + "ward-architecture.svg"],
      },
      {
        heading: "What I built",
        body: "All of it, solo: the server, the vision sidecar, the app and its website.",
        bullets: [
          "The server, which finds games on the schedule, follows them live, saves replays and sends alerts (Rust, in Docker, with 350+ automated tests)",
          "The iPhone and iPad app: live games, replays you can scrub through, schedules, standings, brackets, and team and player history (SwiftUI)",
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
    tagline: "An AI agent that learns to play a game it has never seen, from the screen alone.",
    tech: ["Python", "Vision-language models", "PyBoy", "pytest"],
    status: "In Development",
    role: "Solo developer",
    repoUrl: "https://github.com/abj101/Second-Hand",
    sections: [
      {
        heading: "What it is",
        body: "Second Hand plays video games the way a person does: it only sees the screen and presses buttons. It is never trained on the game and never reads the game's memory. Instead it works out, as it plays, what it can do, where things are and what its actions lead to. The goal isn't winning but understanding, and the first test game is Pokémon Red, starting from a brand-new save.",
      },
      {
        heading: "How it works",
        body: "Every step runs the same loop. AI models look at the screen and suggest what to do, but plain code remembers, acts and checks, so nothing becomes a fact until the game confirms it.",
        bullets: [
          "Perceive: a vision model reads all the text on screen and lists what can be done right now, like a door to walk to or a person to talk to",
          "Remember: a world model records places, characters and what leads where, each fact with its evidence and a confidence score",
          "Choose and predict: it picks one action and says what should happen, such as \"the scene changes to a new place\"",
          "Act and check: simple routines turn the choice into button presses, then it compares the prediction with what actually happened",
          "Learn: predictions that keep coming true become shortcuts that run without asking the AI at all",
        ],
        media: [C + "second-hand-loop.svg"],
      },
      {
        heading: "What I built",
        body: "All of it, solo, across more than 450 commits: the design spec, the agent and the tools to test and watch it.",
        bullets: [
          "The agent: screen capture, perception, the world model, button-press skills and the prediction check (Python, PyBoy emulator)",
          "Pinpointing: zooming in on a target before acting cut the average aiming error from 1.2% to 0.5% of the screen width",
          "A live viewer that shows each frame, the decision and the buttons pressed while a run plays",
          "Over 900 automated tests, sped up from 6.5 minutes to 40 seconds and run on Linux and Windows on every change",
        ],
      },
    ],
    images: [C + "second-hand-loop.svg"],
  },
  {
    slug: "the-lone-stick",
    title: "The Lone Stick",
    tagline: "Story-driven 2D platformer. I built how the player moves and fights from scratch.",
    tech: ["Unity 2D", "C#"],
    status: "In Development",
    role: "Gameplay Programmer (team of six)",
    summary:
      "A story-driven 2D platformer made in Unity by a team of six, coming to Steam. The story unfolds as you travel through handcrafted levels that test both your movement and your fighting. Besides programming, I'm responsible for game feel: how responsive the controls are, how clear the menus are, and the small touches that make every hit feel like it landed.",
    highlights: [
      "How the player moves and fights, the game's rules, and how other characters behave",
      "Game feel: tuning timing and feedback so every action feels responsive",
      "Building, testing and polishing the menus and on-screen interface",
      "Bringing the art and design work from the rest of the team into the game",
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
      "Play D&D together online: a live shared battle map that runs the combat rules for you.",
    tech: ["Next.js 14", "TypeScript", "Tailwind CSS", "Liveblocks"],
    status: "Coming Soon",
    role: "Lead contributor on a three-person team",
    summary:
      "A website for playing Dungeons & Dragons together online. The game master starts a session and players join with a code. Outside of fights the map works like a shared whiteboard; during a fight the site decides turn order, enforces the rules for movement and resources, and rolls attacks and damage automatically.",
    highlights: [
      "Everyone sees the same map and drawings, updated live, and the game master can switch everyone's view (Liveblocks)",
      "Follows the official 5th edition combat rules: how far you can move, how far you can hit, and free attacks when someone runs past you",
      "Full character sheets, which can also be imported from existing ones",
      "A log of everything that happened in a fight, undo for the last turn, and a lighter mode for slower devices",
    ],
    images: [C + "dnd-map.png", C + "dnd-sheet.png", C + "dnd-npc.png"],
    captions: ["The shared battle map, with the dice roller and the game master's controls", "A full character sheet, open beside the map", "Creating a custom character for the game master to place on the map"],
  },
  {
    slug: "sidedex",
    title: "Sidedex",
    tagline:
      "A planner for a hard fan-made Pokémon game, with a battle calculator that runs the game's own code.",
    tech: ["Python", "Streamlit", "SQLite", "C", "libmGBA"],
    status: "In Development",
    role: "Solo developer",
    summary:
      "A planning tool for Emerald Imperium, a challenging fan-made Pokémon game, that runs entirely on your own computer. You can look up every opponent's team, manage your own Pokémon and storage boxes, and get advice on the best move each turn. Rather than rewriting the game's battle math by hand and getting details wrong, Sidedex runs the game's actual code behind the scenes, so every damage number, ability, item and opponent decision matches the real game.",
    highlights: [
      "Keeps three copies of the game engine running in the background, ready to answer right away (prewarmed worker pool)",
      "Stays responsive while it calculates: it drops work you no longer need and remembers answers it already has (debouncing, cancellation, caching)",
      "Checks on every run that it is using the exact game version it was built for, so results can't quietly drift (pinned source commit and SHA-256 checks)",
      "Plays out every possible move many times to account for luck, then ranks them (paired sampling over the game's randomness)",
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
    tagline: "A retired ninja cat tries cooking. A 3D arcade game built in four weeks.",
    tech: ["Unity 3D", "C#"],
    status: "Playable",
    role: "Environment & Lighting (team of three)",
    summary:
      "A first-person cooking game about a retired ninja cat, made by a team of three in four weeks as a short, polished sample of an original idea. Ingredients fly out of the garden: you grab them with a grappling hook, chop them in time with a timing bar, and toss them in the soup pot before the clock runs out. I designed and built the 3D world and its lighting, from the garden outside to the restaurant kitchen.",
    highlights: [
      "The garden: ground, plants, grass and sky (low-poly 3D)",
      "Lighting and surface effects for every scene (Unity lighting and shaders)",
      "A world built to match the team's simple, colorful art style",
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
    tagline: "A two-player fighting game for the web browser, inspired by The Simpsons.",
    tech: ["Phaser 3", "JavaScript"],
    status: "Playable",
    role: "Designer & developer, with a partner",
    summary:
      "A two-player fighting game you play in a web browser, based on the BoneStorm game from The Simpsons. Two players share one keyboard and trade punches over a lava arena. Each punch needs a moment to recharge and blocking stops you from moving, so timing matters.",
    highlights: [
      "How the game is put together and moves between screens: menu, tutorial, fight, game over",
      "All the art, animation and sound effects",
      "The health system, the menus and on-screen interface, and the tutorial page",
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
    tagline: "An experimental dungeon game built to try new ways of controlling a character.",
    tech: ["Unity", "C#"],
    status: "Playable",
    role: "Production Lead & Gameplay Programmer (team of six)",
    summary:
      "An experimental dungeon game in Unity, seen from an angled top-down view and built to try new ways of controlling a character. As production lead I took a team of six from early planning to a playable demo over four short development cycles, running planning and task tracking and keeping art, design and programming in step. I also designed and built the core gameplay.",
    highlights: [
      "Led the team from planning to a playable demo across four agile sprints",
      "Combat, character behavior, the camera, menus and the core game rules",
      "Enemies that find their way to the player around obstacles (Unity NavMesh), and enemy spawning",
      "The angled camera, and making attacks land correctly in a 3D world seen from above (2D hitscan in 3D space)",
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
