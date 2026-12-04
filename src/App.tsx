import { Component, useEffect, useMemo, useRef, useState } from "react";
import { EXPANDED_WORDS } from "./expandedWordBanks";
import { SUPPLEMENTAL_FACTS, SUPPLEMENTAL_WORDS } from "./wordBanks";

type Screen = "home" | "categories" | "difficulty" | "levels" | "game" | "complete" | "settings";
type Tier = "Easy" | "Medium" | "Hard";
type Theme = "daylight" | "midnight" | "sunset";
type SoundEffect = "click" | "navigation" | "wordFound" | "correct" | "wrong" | "complete";
type AppHistoryState = {
  thinkSeek: true;
  screen: Screen;
  root?: boolean;
  guard?: boolean;
  overlay?: "pause" | "bonus";
};
type Entry = { word: string; clue: string; fact: string; tier?: Tier };
type Category = { name: string; subtitle: string; mark: string; tint: string; words: Entry[] };
type Cell = { letter: string; word?: string; words?: string[] };
type LevelData = { board: Cell[][]; entries: Entry[]; bonus: Entry };
type Coordinate = [number, number];
type SavedLevel = {
  category: string;
  tier: Tier;
  level: number;
  found: string[];
  foundPaths: Record<string, Coordinate[]>;
  bonusFound: boolean;
  seconds?: number;
  elapsedMs?: number;
  finalTimeMs?: number;
  completionAwarded: boolean;
  assignedWords?: string[];
  bonusWord?: string;
};
type CompletionResult = {
  timeMs: number;
  bestTimeMs: number;
  previousBestTimeMs?: number;
  isNewBest: boolean;
};

const CATEGORIES: Category[] = [
  {
    name: "General Knowledge",
    subtitle: "A little bit of everything",
    mark: "G",
    tint: "#ece5fa",
    words: [
      ["GALAXY", "A vast family of stars", "Our Milky Way contains at least 100 billion stars."],
      ["FOREST", "A large wooded ecosystem", "Forests cover almost a third of Earth’s land."],
      [
        "NATURE",
        "The physical world around us",
        "Nature includes every living and non-living thing.",
      ],
      ["OCEAN", "A vast body of salt water", "The ocean covers more than 70% of Earth."],
      ["PLANET", "A world orbiting a star", "Eight planets orbit our Sun."],
      ["EARTH", "Our home world", "Earth is the only known planet with surface oceans."],
      ["ANIMAL", "A living creature", "Scientists have described over 1.5 million animal species."],
      ["SPECIES", "A group able to reproduce", "Millions of species may still be undiscovered."],
      ["CLIMATE", "Long-term weather patterns", "Climate is usually measured over 30 years."],
      ["ENERGY", "The capacity to do work", "Energy changes form but is never destroyed."],
      ["ORBIT", "A curved path through space", "The Moon takes about 27 days to orbit Earth once."],
      ["ISLAND", "Land surrounded by water", "Greenland is the world’s largest island."],
      ["CULTURE", "Shared arts, customs, and ideas", "Every society develops its own culture."],
      [
        "COMPASS",
        "A tool that points north",
        "Magnetic compasses were used in China centuries ago.",
      ],
      [
        "LANGUAGE",
        "A system used to communicate",
        "More than 7,000 languages are spoken worldwide.",
      ],
      [
        "CAPITAL",
        "A country’s seat of government",
        "Some countries have more than one capital city.",
      ],
      ["DESERT", "A very dry region", "Antarctica is the world’s largest desert."],
      [
        "MUSEUM",
        "A place that preserves collections",
        "The oldest public museums opened centuries ago.",
      ],
      ["CALENDAR", "A system for organizing dates", "The modern calendar has twelve months."],
      ["VOLCANO", "A mountain built by eruptions", "Most active volcanoes lie around the Pacific."],
      ["LIBRARY", "A collection of books and media", "Libraries existed in the ancient world."],
      [
        "HORIZON",
        "Where Earth and sky appear to meet",
        "The horizon looks farther away from higher ground.",
      ],
    ].map(([word, clue, fact]) => ({ word, clue, fact })),
  },
  {
    name: "History and Myth",
    subtitle: "Ancient worlds, timeless stories",
    mark: "H",
    tint: "#f8e6d2",
    words: [
      [
        "PHARAOH",
        "An ancient Egyptian ruler",
        "Pharaohs were seen as both kings and divine figures.",
      ],
      ["EMPIRE", "Many lands ruled together", "The Roman Empire encircled the Mediterranean."],
      ["VIKING", "A Norse seafarer", "Vikings reached North America around the year 1000."],
      ["SPARTA", "A warrior city-state", "Sparta was famous for its disciplined army."],
      ["TEMPLE", "A sacred building", "Ancient temples often doubled as civic centers."],
      ["LEGEND", "A story passed through time", "Legends often mix history with imagination."],
      ["ATHENA", "Greek goddess of wisdom", "Athena was the patron goddess of Athens."],
      [
        "ODYSSEY",
        "A long adventurous journey",
        "The Odyssey is traditionally attributed to Homer.",
      ],
      ["PAPYRUS", "An ancient writing material", "Papyrus was made from a Nile river plant."],
      ["DYNASTY", "A line of family rulers", "Some dynasties ruled for hundreds of years."],
      [
        "ORACLE",
        "A source of divine prophecy",
        "The Oracle of Delphi was consulted by ancient leaders.",
      ],
      [
        "RELIC",
        "An object surviving from the past",
        "Relics help historians understand earlier lives.",
      ],
      [
        "CAESAR",
        "A title linked to Roman rulers",
        "Caesar became a title used beyond ancient Rome.",
      ],
      ["TROY", "A legendary besieged city", "Archaeologists found several ancient cities at Troy."],
      [
        "SPHINX",
        "A mythical creature with a riddle",
        "The Great Sphinx stands beside the pyramids of Giza.",
      ],
      ["SAMURAI", "A warrior of feudal Japan", "Samurai followed a code later called bushido."],
      [
        "AZTEC",
        "A civilization of central Mexico",
        "The Aztec capital stood where Mexico City is today.",
      ],
      [
        "SCROLL",
        "A rolled ancient manuscript",
        "Scrolls were used before bound books became common.",
      ],
      ["TITAN", "A powerful deity in Greek myth", "The Titans preceded the Olympian gods."],
      [
        "POMPEII",
        "A Roman city buried by a volcano",
        "Ash from Vesuvius preserved much of Pompeii.",
      ],
      ["ANUBIS", "An Egyptian god with a jackal head", "Anubis was associated with burial rites."],
      [
        "COLOSSEUM",
        "A vast Roman arena",
        "The Colosseum could hold tens of thousands of spectators.",
      ],
    ].map(([word, clue, fact]) => ({ word, clue, fact })),
  },
  {
    name: "Technology and Gaming",
    subtitle: "Big ideas. New high scores.",
    mark: "T",
    tint: "#e1ecfb",
    words: [
      ["PIXEL", "A tiny point in a digital image", "Pixel is short for picture element."],
      [
        "ROBOT",
        "A programmable machine",
        "The word robot comes from a Czech word for forced labor.",
      ],
      [
        "SERVER",
        "A computer that provides services",
        "Servers power websites, games, and cloud tools.",
      ],
      ["ARCADE", "A place full of coin games", "Video arcades boomed in the early 1980s."],
      [
        "CODING",
        "Writing instructions for computers",
        "The first programmer is often said to be Ada Lovelace.",
      ],
      [
        "CONSOLE",
        "A dedicated gaming system",
        "Home consoles brought arcade play into living rooms.",
      ],
      ["AVATAR", "A player’s digital identity", "Avatar comes from an ancient Sanskrit word."],
      ["NETWORK", "Connected computers sharing data", "The internet is a network of networks."],
      ["BROWSER", "Software for exploring the web", "The first web browser was created in 1990."],
      ["CIRCUIT", "A path for electric current", "Modern chips can contain billions of circuits."],
      ["QUEST", "A mission in a game", "Quests give players goals and narrative direction."],
      [
        "CLOUD",
        "Remote computing resources",
        "Cloud files live on connected servers, not in the sky.",
      ],
      [
        "ALGORITHM",
        "A step-by-step problem-solving method",
        "Algorithms long predate electronic computers.",
      ],
      ["JOYSTICK", "A directional game controller", "Early joysticks were used in aviation."],
      ["KEYBOARD", "A board of input keys", "The QWERTY layout dates to early typewriters."],
      [
        "DATABASE",
        "An organized store of information",
        "Databases make large collections searchable.",
      ],
      [
        "VIRTUAL",
        "Existing through software rather than physically",
        "Virtual worlds can simulate real environments.",
      ],
      [
        "FIREWALL",
        "A barrier that filters network traffic",
        "Firewalls protect devices from unwanted connections.",
      ],
      ["SPRITE", "A movable graphic in a game", "Sprites were central to early 2D games."],
      [
        "MODEM",
        "A device connecting digital networks",
        "Modem is short for modulator-demodulator.",
      ],
      ["CACHE", "Fast temporary data storage", "Caching helps apps load repeated content quickly."],
      [
        "GLITCH",
        "An unexpected technical fault",
        "Some game glitches become popular speedrunning tricks.",
      ],
    ].map(([word, clue, fact]) => ({ word, clue, fact })),
  },
  {
    name: "Science and Nature",
    subtitle: "Stay wild. Stay curious.",
    mark: "S",
    tint: "#e1eedd",
    words: [
      ["ATOM", "A basic unit of matter", "Atoms are mostly empty space."],
      ["CORAL", "A reef-building animal", "Corals are animals, not plants."],
      ["COMET", "An icy visitor to the Sun", "A comet’s tail always points away from the Sun."],
      [
        "FOSSIL",
        "Preserved evidence of ancient life",
        "Fossils can be footprints as well as bones.",
      ],
      ["NEBULA", "A cloud of gas and dust in space", "Many stars are born inside nebulae."],
      ["ORCHID", "A diverse flowering plant", "There are more than 25,000 orchid species."],
      [
        "QUARTZ",
        "A common crystal mineral",
        "Quartz is used in clocks because it vibrates precisely.",
      ],
      [
        "MAGMA",
        "Molten rock below Earth’s surface",
        "Magma becomes lava when it reaches the surface.",
      ],
      ["GRAVITY", "The force that draws masses together", "Gravity keeps planets in orbit."],
      ["HABITAT", "A species’ natural home", "Healthy habitats provide food, water, and shelter."],
      ["AURORA", "Colored lights in polar skies", "Auroras are caused by charged solar particles."],
      ["BIOME", "A large ecological community", "Deserts and rainforests are both biomes."],
      [
        "ECOSYSTEM",
        "Living things interacting with their environment",
        "Energy flows through every ecosystem.",
      ],
      ["MOLECULE", "Atoms joined by chemical bonds", "A water molecule contains three atoms."],
      [
        "ECLIPSE",
        "One space body blocking another",
        "A total solar eclipse briefly reveals the Sun’s corona.",
      ],
      [
        "MANGROVE",
        "A salt-tolerant coastal tree",
        "Mangroves protect shorelines and shelter young fish.",
      ],
      ["PLASMA", "A high-energy state of matter", "Most visible matter in the universe is plasma."],
      [
        "GENOME",
        "An organism’s complete genetic code",
        "The human genome contains billions of DNA letters.",
      ],
      ["TUNDRA", "A cold treeless biome", "Permafrost lies beneath much of the tundra."],
      ["CRYSTAL", "A solid with an ordered structure", "Snowflakes are ice crystals."],
      [
        "POLLEN",
        "Fine grains produced by seed plants",
        "Pollinators carry pollen between flowers.",
      ],
      [
        "METEOR",
        "A streak of light from space debris",
        "Most meteors burn up high in the atmosphere.",
      ],
    ].map(([word, clue, fact]) => ({ word, clue, fact })),
  },
  {
    name: "Sports and Games",
    subtitle: "Put your knowledge in play",
    mark: "P",
    tint: "#f8ebc8",
    words: [
      ["TENNIS", "A racket sport over a net", "A zero score in tennis is called love."],
      ["HOCKEY", "A fast sport played with a puck", "Modern ice hockey developed in Canada."],
      ["SPRINT", "A short race at full speed", "The 100 meters is a classic sprint event."],
      ["MEDAL", "A prize worn by a champion", "Olympic gold medals are mostly silver."],
      [
        "STADIUM",
        "A large venue for competition",
        "Ancient Greek stadiums hosted athletic festivals.",
      ],
      ["CHESS", "A strategy game with kings", "A chessboard has 64 squares."],
      ["CRICKET", "A bat-and-ball field sport", "Cricket matches can last from hours to days."],
      ["MARATHON", "A 42.195 kilometer race", "The marathon recalls a legendary Greek messenger."],
      [
        "RACKET",
        "Equipment used to strike a ball",
        "Early rackets were made with animal-gut strings.",
      ],
      ["GOALIE", "A player guarding the goal", "Goalkeepers often wear distinct uniforms."],
      [
        "TOURNAMENT",
        "A series deciding a champion",
        "Tournaments may use knockout or round-robin formats.",
      ],
      [
        "PUZZLE",
        "A game that tests ingenuity",
        "The jigsaw puzzle was invented as a teaching aid.",
      ],
      [
        "ARCHERY",
        "A sport using bows and arrows",
        "Archery has appeared in the Olympics since 1900.",
      ],
      [
        "BOWLING",
        "A game of rolling a ball at pins",
        "Ten-pin bowling uses a triangular rack of pins.",
      ],
      ["CYCLING", "Racing or traveling by bicycle", "Track cycling takes place on a velodrome."],
      ["FENCING", "A sword-based combat sport", "Modern fencing uses three different weapons."],
      ["JAVELIN", "A spear thrown for distance", "The javelin was part of the ancient pentathlon."],
      ["KAYAK", "A narrow paddled boat", "Traditional kayaks were built by Arctic peoples."],
      ["REFEREE", "An official who enforces rules", "Referees keep competition fair and safe."],
      ["SCORE", "Points earned in a contest", "Scoring systems vary widely between sports."],
      [
        "VOLLEY",
        "A hit made before the ball bounces",
        "Volleys are used in tennis and several team sports.",
      ],
      ["DOMINO", "A marked tile used in games", "Domino tiles originated in China."],
    ].map(([word, clue, fact]) => ({ word, clue, fact })),
  },
];

const TIER_INFO: Record<Tier, { label: string; description: string; reward: number }> = {
  Easy: {
    label: "Seek & encircle",
    description: "Find 10 listed words. Follow your curiosity.",
    reward: 10,
  },
  Medium: {
    label: "Unscramble & seek",
    description: "Solve 10 anagrams, then find the words.",
    reward: 20,
  },
  Hard: {
    label: "Think & discover",
    description: "Solve 10 clues, then seek the answers.",
    reward: 30,
  },
};

const keyFor = (category: string, tier: Tier) => `${category}:${tier}`;
const COIN_ZERO_MIGRATION_KEY = "think-seek-zero-starting-coins-v1";
const LEVEL_SAVES_KEY = "think-seek-level-saves-v1";
const USED_WORDS_KEY = "think-seek-used-words-v1";
const GLOBAL_USED_WORDS_KEY = "__all__";
const BEST_TIMES_KEY = "think-seek-best-times-v1";
const levelSaveKey = (category: string, tier: Tier, level: number) =>
  `${keyFor(category, tier)}:${level}`;
const readLevelSaves = (): Record<string, SavedLevel> => {
  try {
    const saved = localStorage.getItem(LEVEL_SAVES_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
};
const readLevelSave = (category: string, tier: Tier, level: number) =>
  readLevelSaves()[levelSaveKey(category, tier, level)];
const writeLevelSave = (save: SavedLevel) => {
  const saves = readLevelSaves();
  saves[levelSaveKey(save.category, save.tier, save.level)] = save;
  localStorage.setItem(LEVEL_SAVES_KEY, JSON.stringify(saves));
};
const readUsedWords = (): Record<string, string[]> => {
  try {
    const saved = localStorage.getItem(USED_WORDS_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
};
const writeUsedWords = (used: Record<string, string[]>) => {
  localStorage.setItem(USED_WORDS_KEY, JSON.stringify(used));
};
const readBestTimes = (): Record<string, number> => {
  try {
    const saved = localStorage.getItem(BEST_TIMES_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
};
const recordBestTime = (
  category: string,
  tier: Tier,
  level: number,
  timeMs: number,
): CompletionResult => {
  const bestTimes = readBestTimes();
  const key = levelSaveKey(category, tier, level);
  const previousBestTimeMs = bestTimes[key];
  const isNewBest = previousBestTimeMs === undefined || timeMs < previousBestTimeMs;
  if (isNewBest) {
    bestTimes[key] = timeMs;
    localStorage.setItem(BEST_TIMES_KEY, JSON.stringify(bestTimes));
  }
  return {
    timeMs,
    bestTimeMs: isNewBest ? timeMs : previousBestTimeMs,
    previousBestTimeMs,
    isNewBest,
  };
};
const readCompletionResult = (category: string, tier: Tier, level: number): CompletionResult => {
  const saved = readLevelSave(category, tier, level);
  const timeMs = saved?.finalTimeMs ?? saved?.elapsedMs ?? (saved?.seconds ?? 0) * 1000;
  const bestTimeMs = readBestTimes()[levelSaveKey(category, tier, level)] ?? timeMs;
  return {
    timeMs,
    bestTimeMs,
    isNewBest: timeMs > 0 && timeMs === bestTimeMs,
  };
};
const tierForEntry = (entry: Entry): Tier => {
  if (entry.tier) return entry.tier;
  if (entry.word.length <= 6) return "Easy";
  if (entry.word.length <= 8) return "Medium";
  return "Hard";
};
const categoryEntries = (category: Category) => {
  const supplemental = SUPPLEMENTAL_WORDS[category.name];
  const expanded = EXPANDED_WORDS[category.name];
  const extras: Entry[] = supplemental
    ? [
        ...supplemental.Easy.map((word) => ({
          word,
          tier: "Easy" as Tier,
          clue: `A common ${category.name.toLowerCase()} word`,
          fact: SUPPLEMENTAL_FACTS[word],
        })),
        ...supplemental.Medium.map((word) => ({
          word,
          tier: "Medium" as Tier,
          clue: `A more specific ${category.name.toLowerCase()} term`,
          fact: SUPPLEMENTAL_FACTS[word],
        })),
        ...supplemental.Hard.map(([word, clue]) => ({
          word,
          clue,
          tier: "Hard" as Tier,
          fact: clue,
        })),
      ]
    : [];
  const expandedEntries: Entry[] = expanded
    ? (["Easy", "Medium", "Hard"] as Tier[]).flatMap((tier) =>
        expanded[tier].map((entry) => ({ ...entry, tier })),
      )
    : [];
  return [
    ...new Map(
      [...expandedEntries, ...category.words, ...extras].map((entry) => [entry.word, entry]),
    ).values(),
  ];
};
const getLevelAssignment = (category: Category, tier: Tier, level: number) => {
  const size = tier === "Easy" ? 10 : 12;
  const allEntries = categoryEntries(category).filter((entry) => entry.word.length <= size);
  const eligibleEntries =
    tier === "Easy" ? allEntries.filter((entry) => entry.word.length <= 8) : allEntries;
  const byWord = new Map(allEntries.map((entry) => [entry.word, entry]));
  const saved = readLevelSave(category.name, tier, level);
  const savedWords = [
    ...(saved?.assignedWords ?? []),
    ...(saved?.bonusWord ? [saved.bonusWord] : []),
  ];
  if (
    saved?.assignedWords?.length === 10 &&
    saved.bonusWord &&
    new Set(savedWords).size === 11 &&
    savedWords.every((word) => byWord.has(word))
  ) {
    const usedHistory = readUsedWords();
    usedHistory[category.name] = [
      ...new Set([
        ...(usedHistory[category.name] ?? []),
        ...(usedHistory[GLOBAL_USED_WORDS_KEY] ?? []).filter((word) => byWord.has(word)),
        ...savedWords,
      ]),
    ];
    writeUsedWords(usedHistory);
    return {
      entries: saved.assignedWords.map((word) => byWord.get(word)!),
      bonus: byWord.get(saved.bonusWord)!,
    };
  }

  const usedHistory = readUsedWords();
  const historyWords = [
    ...new Set([
      ...(usedHistory[category.name] ?? []),
      ...(usedHistory[GLOBAL_USED_WORDS_KEY] ?? []).filter((word) => byWord.has(word)),
    ]),
  ];
  const used = new Set(historyWords);
  const retained = [...new Set(saved?.found ?? [])]
    .map((word) => byWord.get(word))
    .filter((entry): entry is Entry => !!entry)
    .slice(0, 10);
  const retainedWords = new Set(retained.map((entry) => entry.word));
  const preferred = shuffle(
    eligibleEntries.filter(
      (entry) =>
        tierForEntry(entry) === tier && !used.has(entry.word) && !retainedWords.has(entry.word),
    ),
    mulberry32(hash(`${category.name}-${tier}-${level}-preferred`)),
  );
  const available = [...retained, ...preferred];
  const picked = available.slice(0, 11);
  if (picked.length < 11)
    throw new Error(`Not enough unused ${tier.toLowerCase()} words for ${category.name}.`);
  const entries = picked.slice(0, 10);
  const bonus = picked[10];
  const assignedWords = entries.map((entry) => entry.word);
  const pickedWords = picked.map((entry) => entry.word);
  usedHistory[category.name] = [...new Set([...historyWords, ...pickedWords])];
  writeUsedWords(usedHistory);
  writeLevelSave({
    ...saved,
    category: category.name,
    tier,
    level,
    found: saved?.found ?? [],
    foundPaths: saved?.foundPaths ?? {},
    bonusFound: saved?.bonusFound ?? false,
    seconds: saved?.seconds ?? 0,
    elapsedMs: saved?.elapsedMs ?? (saved?.seconds ?? 0) * 1000,
    finalTimeMs: saved?.finalTimeMs,
    completionAwarded: saved?.completionAwarded ?? false,
    assignedWords,
    bonusWord: bonus.word,
  });
  return { entries, bonus };
};
const resetLevelProgress = (category: string, tier: Tier, level: number) => {
  const saved = readLevelSave(category, tier, level);
  if (!saved) return;
  writeLevelSave({
    ...saved,
    found: [],
    foundPaths: {},
    bonusFound: false,
    seconds: 0,
    elapsedMs: 0,
    finalTimeMs: undefined,
    completionAwarded: false,
  });
};
const mulberry32 = (seed: number) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const hash = (text: string) =>
  [...text].reduce((n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
const shuffle = <T,>(items: T[], random: () => number) => [...items].sort(() => random() - 0.5);
const scramble = (word: string, seed: number) => {
  if (word.length < 4) return word;
  const middle = word.slice(1, -1);
  let mixed = shuffle([...middle], mulberry32(seed)).join("");
  if (mixed === middle) {
    const movableIndex = [...middle].findIndex((letter) => letter !== middle[0]);
    if (movableIndex > 0)
      mixed = middle.slice(1, movableIndex + 1) + middle[0] + middle.slice(movableIndex + 1);
  }
  return word[0] + mixed + word.at(-1);
};
const formatTime = (milliseconds: number) => {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
};

function makeLevel(
  category: Category,
  tier: Tier,
  level: number,
  assignment: { entries: Entry[]; bonus: Entry },
): LevelData {
  const size = tier === "Easy" ? 10 : 12;
  const seed = hash(`${category.name}-${tier}-${level}`);
  const random = mulberry32(seed);
  const entries = assignment.entries;
  const bonus = assignment.bonus;
  const words = [...entries.map((entry) => entry.word), bonus.word];
  const directions: Coordinate[] = [
    [1, 0],
    [0, 1],
    [1, 1],
    [-1, 1],
    [-1, 0],
    [0, -1],
    [-1, -1],
    [1, -1],
  ];
  let letters = Array.from({ length: size }, () => Array<string>(size).fill(""));
  let placements: { word: string; cells: Coordinate[] }[] = [];
  let generated = false;
  for (let reset = 0; reset < 300 && !generated; reset++) {
    const trialLetters = Array.from({ length: size }, () => Array<string>(size).fill(""));
    const trialPlacements: { word: string; cells: Coordinate[] }[] = [];
    let allPlaced = true;
    for (const word of words) {
      let placed = false;
      for (let attempt = 0; attempt < 400 && !placed; attempt++) {
        const [dx, dy] = directions[Math.floor(random() * directions.length)];
        const x = Math.floor(random() * size);
        const y = Math.floor(random() * size);
        const endX = x + dx * (word.length - 1);
        const endY = y + dy * (word.length - 1);
        if (endX < 0 || endX >= size || endY < 0 || endY >= size) continue;
        const cells = [...word].map((_, index) => [x + dx * index, y + dy * index] as Coordinate);
        if (
          cells.some(
            ([cellX, cellY], index) =>
              trialLetters[cellY][cellX] && trialLetters[cellY][cellX] !== word[index],
          )
        )
          continue;
        cells.forEach(([cellX, cellY], index) => {
          trialLetters[cellY][cellX] = word[index];
        });
        trialPlacements.push({ word, cells });
        placed = true;
      }
      if (!placed) {
        allPlaced = false;
        break;
      }
    }
    if (allPlaced) {
      letters = trialLetters;
      placements = trialPlacements;
      generated = true;
    }
  }

  const searchWords = [...words].sort((first, second) => second.length - first.length);
  let searches = 0;
  const placeWord = (wordIndex: number): boolean => {
    if (wordIndex === searchWords.length) return true;
    if (++searches > 250_000) return false;
    const word = searchWords[wordIndex];
    const candidates: { cells: Coordinate[]; overlap: number; order: number }[] = [];
    for (const [dx, dy] of directions) {
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const endX = x + dx * (word.length - 1);
          const endY = y + dy * (word.length - 1);
          if (endX < 0 || endX >= size || endY < 0 || endY >= size) continue;
          const cells = [...word].map((_, index) => [x + dx * index, y + dy * index] as Coordinate);
          if (
            cells.some(
              ([cellX, cellY], index) =>
                letters[cellY][cellX] && letters[cellY][cellX] !== word[index],
            )
          )
            continue;
          candidates.push({
            cells,
            overlap: cells.filter(([cellX, cellY]) => letters[cellY][cellX]).length,
            order: random(),
          });
        }
      }
    }
    candidates.sort(
      (first, second) => second.overlap - first.overlap || first.order - second.order,
    );
    const limit = wordIndex === 0 ? 48 : 240;
    for (const candidate of candidates.slice(0, limit)) {
      const changed: Coordinate[] = [];
      candidate.cells.forEach(([x, y], index) => {
        if (!letters[y][x]) {
          letters[y][x] = word[index];
          changed.push([x, y]);
        }
      });
      placements.push({ word, cells: candidate.cells });
      if (placeWord(wordIndex + 1)) return true;
      placements.pop();
      changed.forEach(([x, y]) => {
        letters[y][x] = "";
      });
    }
    return false;
  };
  if (!generated) {
    letters = Array.from({ length: size }, () => Array<string>(size).fill(""));
    placements = [];
    generated = placeWord(0);
  }
  if (!generated) throw new Error(`Unable to place all words for ${category.name} level ${level}.`);
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const board = letters.map((row) =>
    row.map((letter) => ({
      letter: letter || alphabet[Math.floor(random() * alphabet.length)],
    })),
  ) as Cell[][];
  placements.forEach(({ word, cells }) =>
    cells.forEach(([x, y]) => {
      const cell = board[y][x];
      cell.word ??= word;
      cell.words = [...(cell.words ?? []), word];
    }),
  );
  return { board, entries, bonus };
}

function Header({
  title,
  coins,
  onBack,
  onSettings,
}: {
  title: string;
  coins?: number;
  onBack?: () => void;
  onSettings?: () => void;
}) {
  return (
    <header className="app-header">
      {onBack ? (
        <button className="icon-button" onClick={onBack} aria-label="Go back">
          ‹
        </button>
      ) : (
        <span />
      )}
      <strong>{title}</strong>
      <div className="header-actions">
        {coins !== undefined && (
          <span className="coin-pill">
            <i>✦</i>
            {coins}
          </span>
        )}
        {onSettings && (
          <button className="icon-button settings-glyph" onClick={onSettings} aria-label="Settings">
            ◉
          </button>
        )}
      </div>
    </header>
  );
}

class LevelErrorBoundary extends Component<
  { children: React.ReactNode; onExit: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.error("Unable to load gameplay level.", error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section className="page">
        <Header title="Level unavailable" onBack={this.props.onExit} />
        <div className="content level-load-error">
          <h1>We couldn’t prepare this puzzle.</h1>
          <p>Your progress is safe. Return to the level list and try opening it again.</p>
          <button className="primary-button" onClick={this.props.onExit}>
            Return to levels
          </button>
        </div>
      </section>
    );
  }
}

function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [exitOpen, setExitOpen] = useState(false);
  const screenRef = useRef<Screen>("home");
  const backPending = useRef(false);
  const allowExit = useRef(false);
  const [category, setCategory] = useState(0);
  const [tier, setTier] = useState<Tier>("Easy");
  const [level, setLevel] = useState(1);
  const [levelPage, setLevelPage] = useState(0);
  const [completionResult, setCompletionResult] = useState<CompletionResult | null>(null);
  const [coins, setCoins] = useState(() => {
    const saved = localStorage.getItem("think-seek-coins");
    if (localStorage.getItem(COIN_ZERO_MIGRATION_KEY) !== "done") {
      localStorage.setItem(COIN_ZERO_MIGRATION_KEY, "done");
      if (saved === null || saved === "240") return 0;
    }
    if (saved === null) return 0;
    const value = Number(saved);
    return Number.isFinite(value) ? value : 0;
  });
  const [progress, setProgress] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem("think-seek-progress-v2");
    return saved ? JSON.parse(saved) : {};
  });
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem("think-seek-theme") as Theme) || "daylight",
  );
  const [sound, setSound] = useState(() => localStorage.getItem("think-seek-sound") !== "off");
  const [music, setMusic] = useState(() => localStorage.getItem("think-seek-music") !== "off");
  const soundEnabled = useRef(sound);
  const effectsAudio = useRef<AudioContext | null>(null);
  const lastEffect = useRef<Record<string, number>>({});
  const ambientAudio = useRef<{
    context: AudioContext;
    gain: GainNode;
    source: AudioBufferSourceNode;
  } | null>(null);
  const [notice, setNotice] = useState("");
  const playSound = (effect: SoundEffect) => {
    if (!soundEnabled.current) return;
    const now = performance.now();
    const cooldown = effect === "click" ? 55 : effect === "wrong" ? 140 : 90;
    if (now - (lastEffect.current[effect] ?? 0) < cooldown) return;
    lastEffect.current[effect] = now;

    const AudioContextClass = window.AudioContext;
    if (!AudioContextClass) return;
    const context = effectsAudio.current ?? new AudioContextClass();
    effectsAudio.current = context;
    void context.resume();

    const patterns: Record<SoundEffect, Array<[number, number, number, number, OscillatorType]>> = {
      click: [[520, 0, 0.045, 0.035, "sine"]],
      navigation: [
        [420, 0, 0.07, 0.025, "sine"],
        [620, 0.045, 0.08, 0.025, "sine"],
      ],
      wordFound: [
        [523.25, 0, 0.11, 0.055, "sine"],
        [659.25, 0.07, 0.13, 0.06, "sine"],
        [783.99, 0.14, 0.16, 0.055, "sine"],
      ],
      correct: [
        [659.25, 0, 0.13, 0.055, "triangle"],
        [880, 0.09, 0.2, 0.06, "triangle"],
      ],
      wrong: [
        [240, 0, 0.1, 0.035, "sine"],
        [190, 0.07, 0.13, 0.03, "sine"],
      ],
      complete: [
        [523.25, 0, 0.16, 0.055, "triangle"],
        [659.25, 0.1, 0.18, 0.06, "triangle"],
        [783.99, 0.2, 0.18, 0.065, "triangle"],
        [1046.5, 0.32, 0.3, 0.055, "triangle"],
      ],
    };

    const start = context.currentTime + 0.006;
    patterns[effect].forEach(([frequency, delay, duration, volume, type]) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start + delay);
      gain.gain.setValueAtTime(0.0001, start + delay);
      gain.gain.exponentialRampToValueAtTime(volume, start + delay + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + delay + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start + delay);
      oscillator.stop(start + delay + duration + 0.02);
    });
  };
  const go = (next: Screen, options: { replace?: boolean } = {}) => {
    if (next !== screenRef.current) playSound("navigation");
    const state: AppHistoryState = { thinkSeek: true, screen: next };
    if (options.replace) window.history.replaceState(state, "");
    else window.history.pushState(state, "");
    screenRef.current = next;
    setExitOpen(false);
    setScreen(next);
  };
  const navigateBack = () => {
    if (screenRef.current === "home") {
      setExitOpen(true);
      return;
    }
    if (backPending.current) return;
    backPending.current = true;
    window.history.back();
    window.setTimeout(() => {
      backPending.current = false;
    }, 450);
  };
  const exitGame = () => {
    setExitOpen(false);
    allowExit.current = true;
    window.close();
    window.setTimeout(() => window.history.go(-2), 50);
  };

  useEffect(() => {
    screenRef.current = screen;
  }, [screen]);
  useEffect(() => {
    const current = window.history.state as AppHistoryState | null;
    if (!current?.thinkSeek) {
      window.history.replaceState(
        { thinkSeek: true, screen: "home", root: true } satisfies AppHistoryState,
        "",
      );
      window.history.pushState(
        { thinkSeek: true, screen: "home", guard: true } satisfies AppHistoryState,
        "",
      );
    } else if (current.root) {
      window.history.pushState(
        { thinkSeek: true, screen: "home", guard: true } satisfies AppHistoryState,
        "",
      );
    } else {
      screenRef.current = current.screen;
      setScreen(current.screen);
    }

    const handlePopState = (event: PopStateEvent) => {
      if (allowExit.current) return;
      backPending.current = false;
      const state = event.state as AppHistoryState | null;
      if (screenRef.current === "home" && (!state?.thinkSeek || state.root)) {
        setExitOpen(true);
        window.history.pushState(
          { thinkSeek: true, screen: "home", guard: true } satisfies AppHistoryState,
          "",
        );
        return;
      }
      if (!state?.thinkSeek) return;
      if (state.screen !== screenRef.current) playSound("navigation");
      screenRef.current = state.screen;
      setExitOpen(false);
      setScreen(state.screen);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);
  useEffect(() => localStorage.setItem("think-seek-coins", String(coins)), [coins]);
  useEffect(
    () => localStorage.setItem("think-seek-progress-v2", JSON.stringify(progress)),
    [progress],
  );
  useEffect(() => localStorage.setItem("think-seek-theme", theme), [theme]);
  useEffect(() => {
    soundEnabled.current = sound;
    localStorage.setItem("think-seek-sound", sound ? "on" : "off");
  }, [sound]);
  useEffect(() => localStorage.setItem("think-seek-music", music ? "on" : "off"), [music]);
  useEffect(() => {
    if (!music) return;
    const beginOnFirstInteraction = () => startAmbientMusic();
    window.addEventListener("pointerdown", beginOnFirstInteraction, { once: true });
    return () => window.removeEventListener("pointerdown", beginOnFirstInteraction);
  }, [music]);
  useEffect(
    () => () => {
      if (ambientAudio.current) {
        ambientAudio.current.source.stop();
        void ambientAudio.current.context.close();
      }
      if (effectsAudio.current) void effectsAudio.current.close();
    },
    [],
  );

  const createPlayfulMusicLoop = (context: AudioContext) => {
    const duration = 8;
    const sampleRate = context.sampleRate;
    const buffer = context.createBuffer(2, duration * sampleRate, sampleRate);
    const channels = [buffer.getChannelData(0), buffer.getChannelData(1)];
    const addTone = (
      frequency: number,
      start: number,
      length: number,
      volume: number,
      pan = 0,
      brightness = 0.22,
    ) => {
      const firstSample = Math.floor(start * sampleRate);
      const sampleCount = Math.floor(length * sampleRate);
      for (
        let index = 0;
        index < sampleCount && firstSample + index < channels[0].length;
        index++
      ) {
        const time = index / sampleRate;
        const attack = Math.min(1, time / 0.018);
        const release = Math.max(0, 1 - time / length);
        const envelope = attack * release * release;
        const wave =
          Math.sin(Math.PI * 2 * frequency * time) +
          brightness * Math.sin(Math.PI * 4 * frequency * time) +
          brightness * 0.35 * Math.sin(Math.PI * 6 * frequency * time);
        channels[0][firstSample + index] += wave * envelope * volume * (1 - pan * 0.35);
        channels[1][firstSample + index] += wave * envelope * volume * (1 + pan * 0.35);
      }
    };
    const addPercussion = (start: number, volume: number) => {
      const firstSample = Math.floor(start * sampleRate);
      const sampleCount = Math.floor(0.055 * sampleRate);
      for (let index = 0; index < sampleCount; index++) {
        const envelope = Math.exp((-index / sampleRate) * 75);
        const noise = Math.sin(index * 12.9898 + start * 78.233) * 43758.5453;
        const sample = (noise - Math.floor(noise) - 0.5) * envelope * volume;
        channels[0][firstSample + index] += sample;
        channels[1][firstSample + index] += sample;
      }
    };

    const melody = [
      523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46, 659.25, 783.99, 987.77, 783.99,
      587.33, 659.25, 783.99, 523.25,
    ];
    const bass = [130.81, 146.83, 164.81, 146.83];
    const chords = [
      [261.63, 329.63, 392],
      [293.66, 349.23, 440],
      [329.63, 392, 493.88],
      [293.66, 349.23, 440],
    ];

    melody.forEach((frequency, index) => {
      addTone(frequency, index * 0.5, 0.42, 0.085, index % 2 ? 0.35 : -0.35, 0.38);
      addPercussion(index * 0.5, index % 2 ? 0.018 : 0.028);
    });
    bass.forEach((frequency, index) => {
      addTone(frequency, index * 2, 1.7, 0.045, 0, 0.08);
      chords[index].forEach((chordTone, toneIndex) => {
        addTone(chordTone, index * 2, 1.75, 0.018, (toneIndex - 1) * 0.3, 0.05);
      });
    });
    return buffer;
  };

  const startAmbientMusic = () => {
    if (ambientAudio.current) {
      void ambientAudio.current.context.resume();
      return;
    }
    const AudioContextClass = window.AudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.18, context.currentTime);
    gain.connect(context.destination);
    const source = context.createBufferSource();
    source.buffer = createPlayfulMusicLoop(context);
    source.loop = true;
    source.connect(gain);
    source.start();
    ambientAudio.current = { context, gain, source };
  };

  const stopAmbientMusic = () => {
    if (!ambientAudio.current) return;
    ambientAudio.current.source.stop();
    void ambientAudio.current.context.close();
    ambientAudio.current = null;
  };

  const toggleMusic = () => {
    const next = !music;
    setMusic(next);
    if (next) startAmbientMusic();
    else stopAmbientMusic();
  };

  const completed = (targetTier = tier) =>
    progress[keyFor(CATEGORIES[category].name, targetTier)] ?? 0;
  const unlocked = (targetTier: Tier) =>
    targetTier === "Easy" ||
    (targetTier === "Medium" && completed("Easy") >= 25) ||
    (targetTier === "Hard" && completed("Medium") >= 25);

  const selectTier = (nextTier: Tier) => {
    if (!unlocked(nextTier)) {
      setNotice(
        `${nextTier} unlocks after 25 ${nextTier === "Medium" ? "Easy" : "Medium"} levels.`,
      );
      window.setTimeout(() => setNotice(""), 2600);
      return;
    }
    setTier(nextTier);
    setLevel(Math.max(1, completed(nextTier) + 1));
    setLevelPage(Math.floor(completed(nextTier) / 25));
    go("levels");
  };

  return (
    <main
      className={`app theme-${theme}`}
      onPointerDownCapture={(event) => {
        const button = (event.target as HTMLElement).closest<HTMLButtonElement>("button");
        if (button && !button.disabled && !button.hasAttribute("data-cell")) playSound("click");
      }}
    >
      <div className="screen-transition" key={screen}>
        {screen === "home" && (
          <Home
            music={music}
            onToggleMusic={toggleMusic}
            onPlay={() => go("categories")}
            onSettings={() => go("settings")}
          />
        )}
        {screen === "categories" && (
          <Categories
            coins={coins}
            selected={category}
            onBack={navigateBack}
            onSettings={() => go("settings")}
            onSelect={(index) => {
              setCategory(index);
              go("difficulty");
            }}
          />
        )}
        {screen === "difficulty" && (
          <Difficulty
            category={CATEGORIES[category]}
            coins={coins}
            completed={completed}
            unlocked={unlocked}
            onBack={navigateBack}
            onSelect={selectTier}
          />
        )}
        {screen === "levels" && (
          <Levels
            category={CATEGORIES[category]}
            tier={tier}
            coins={coins}
            completed={completed()}
            selected={level}
            page={levelPage}
            onPage={setLevelPage}
            onBack={navigateBack}
            onSelect={setLevel}
            onPlay={() => go("game")}
          />
        )}
        {screen === "game" && (
          <LevelErrorBoundary
            key={`${CATEGORIES[category].name}-${tier}-${level}`}
            onExit={navigateBack}
          >
            <Game
              category={CATEGORIES[category]}
              tier={tier}
              level={level}
              coins={coins}
              setCoins={setCoins}
              music={music}
              playSound={playSound}
              onToggleMusic={toggleMusic}
              onExit={navigateBack}
              onComplete={(result) => {
                setCompletionResult(result);
                go("complete", { replace: true });
              }}
            />
          </LevelErrorBoundary>
        )}
        {screen === "complete" && (
          <Complete
            category={CATEGORIES[category]}
            tier={tier}
            level={level}
            coins={coins}
            result={
              completionResult ?? readCompletionResult(CATEGORIES[category].name, tier, level)
            }
            onLevels={navigateBack}
            onReplay={() => {
              resetLevelProgress(CATEGORIES[category].name, tier, level);
              setCompletionResult(null);
              go("game", { replace: true });
            }}
            onNext={() => {
              setCompletionResult(null);
              setLevel((value) => value + 1);
              go("game", { replace: true });
            }}
            onRecord={() => {
              setProgress((current) => ({
                ...current,
                [keyFor(CATEGORIES[category].name, tier)]: Math.max(
                  current[keyFor(CATEGORIES[category].name, tier)] ?? 0,
                  level,
                ),
              }));
            }}
          />
        )}
        {screen === "settings" && (
          <Settings
            theme={theme}
            sound={sound}
            music={music}
            setTheme={setTheme}
            setSound={setSound}
            onToggleMusic={toggleMusic}
            onBack={navigateBack}
          />
        )}
      </div>
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
      {exitOpen && (
        <div className="modal-shade">
          <div className="pause-modal exit-modal" role="dialog" aria-modal="true">
            <h2>Do you want to exit the game?</h2>
            <div className="exit-actions">
              <button className="text-button" onClick={() => setExitOpen(false)}>
                Cancel
              </button>
              <button className="primary-button" onClick={exitGame}>
                Exit
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function Home({
  music,
  onToggleMusic,
  onPlay,
  onSettings,
}: {
  music: boolean;
  onToggleMusic: () => void;
  onPlay: () => void;
  onSettings: () => void;
}) {
  const letters = ["A", "?", "T", "J", "R", "?", "E", "K", "?", "M", "X", "W", "Y"];
  return (
    <section className="home-screen">
      <MusicToggle music={music} onToggle={onToggleMusic} className="home-music-toggle" />
      <div className="home-glows" />
      {letters.map((letter, i) => (
        <span key={i} className={`floating-letter letter-${i}`}>
          {letter}
        </span>
      ))}
      <div className="brand-block">
        <h1>Think &amp; Seek</h1>
        <p>Seek the words. Think beyond.</p>
      </div>
      <div className="home-actions">
        <button className="yellow-button" onClick={onPlay}>
          PLAY
        </button>
        <button className="yellow-button settings-button" onClick={onSettings}>
          SETTINGS
        </button>
      </div>
    </section>
  );
}

function Categories({
  coins,
  onBack,
  onSettings,
  onSelect,
}: {
  coins: number;
  selected: number;
  onBack: () => void;
  onSettings: () => void;
  onSelect: (index: number) => void;
}) {
  return (
    <section className="page">
      <Header title="Category" coins={coins} onBack={onBack} onSettings={onSettings} />
      <div className="content">
        <div className="adventure-card">
          <div>
            <h2>
              A curious mind
              <br />
              never stops.
            </h2>
            <p>General Knowledge · Easy</p>
            <button onClick={() => onSelect(0)}>
              Start level 1 <b>→</b>
            </button>
          </div>
          <div className="seek-tiles">
            <i>S</i>
            <i>E</i>
            <i>K</i>
          </div>
        </div>
        <h2 className="display-heading category-heading">Choose a Category</h2>
        <div className="category-list">
          {CATEGORIES.map((item, index) => (
            <button className="category-card" key={item.name} onClick={() => onSelect(index)}>
              <span className="category-mark" style={{ background: item.tint }}>
                {item.mark}
              </span>
              <span>
                <strong>{item.name}</strong>
                <small>{item.subtitle}</small>
              </span>
              <b>›</b>
            </button>
          ))}
        </div>
        <p className="footer-note">FIVE WORLDS. ENDLESS DISCOVERY.</p>
      </div>
    </section>
  );
}

function Difficulty({
  category,
  coins,
  completed,
  unlocked,
  onBack,
  onSelect,
}: {
  category: Category;
  coins: number;
  completed: (tier?: Tier) => number;
  unlocked: (tier: Tier) => boolean;
  onBack: () => void;
  onSelect: (tier: Tier) => void;
}) {
  return (
    <section className="page">
      <Header title="Difficulty" coins={coins} onBack={onBack} />
      <div className="content">
        <div className="topic-title">
          <span style={{ background: category.tint }}>{category.mark}</span>
          <h1>{category.name}</h1>
        </div>
        <p className="subhead">Pick your kind of challenge.</p>
        <div className="unlock-card">
          <div>
            <strong>{Math.min(completed("Easy"), 25)} / 25 Easy levels</strong>
            <small>{Math.max(0, 25 - completed("Easy"))} to unlock Medium</small>
          </div>
          <div className="progress-track">
            <i style={{ width: `${Math.min(100, (completed("Easy") / 25) * 100)}%` }} />
          </div>
        </div>
        <div className="tier-list">
          {(["Easy", "Medium", "Hard"] as Tier[]).map((item) => (
            <button
              key={item}
              onClick={() => onSelect(item)}
              className={`tier-card ${item === "Easy" ? "featured" : ""} ${!unlocked(item) ? "locked" : ""}`}
            >
              <div>
                <h2>{item}</h2>
                <strong>{TIER_INFO[item].label}</strong>
                <p>{TIER_INFO[item].description}</p>
                <small>{TIER_INFO[item].reward} coins per level&nbsp; · &nbsp;+5 bonus</small>
              </div>
              <b>{unlocked(item) ? "→" : <span className="lock-shape" />}</b>
            </button>
          ))}
        </div>
        <p className="center-note">
          Hard unlocks after 25 Medium levels.
          <strong>Every tier has endless levels to explore.</strong>
        </p>
      </div>
    </section>
  );
}

function Levels({
  category,
  tier,
  coins,
  completed,
  selected,
  page,
  onPage,
  onBack,
  onSelect,
  onPlay,
}: {
  category: Category;
  tier: Tier;
  coins: number;
  completed: number;
  selected: number;
  page: number;
  onPage: (page: number) => void;
  onBack: () => void;
  onSelect: (level: number) => void;
  onPlay: () => void;
}) {
  const first = page * 25 + 1;
  const levels = Array.from({ length: 25 }, (_, i) => first + i);
  return (
    <section className="page">
      <Header title="Select level" coins={coins} onBack={onBack} />
      <div className="content levels-content">
        <h1 className="display-heading title-nowrap">{category.name}</h1>
        <p className="eyebrow">
          {tier.toUpperCase()} &nbsp;/&nbsp; {TIER_INFO[tier].label.toUpperCase()}
        </p>
        <div className="discovery-card">
          <h2>{completed < 25 ? "One word closer." : "Endless discovery."}</h2>
          <p>
            {completed < 25
              ? `${completed} of 25 levels complete`
              : `${completed} levels complete · keep going`}
          </p>
          <div className="progress-track">
            <i style={{ width: `${Math.min(100, (completed / 25) * 100)}%` }} />
          </div>
        </div>
        <div className="journey-header">
          <h3>Your journey</h3>
          <span>∞ levels to explore</span>
        </div>
        <div className="level-grid">
          {levels.map((item) => (
            <button
              key={item}
              disabled={item > completed + 1}
              className={`${item <= completed ? "done" : ""} ${item === selected ? "selected" : ""}`}
              onClick={() => onSelect(item)}
            >
              {item}
              {item <= completed && <i />}
            </button>
          ))}
        </div>
        <div className="level-pagination">
          <button disabled={page === 0} onClick={() => onPage(page - 1)}>
            ← Previous 25
          </button>
          <span>
            {first}–{first + 24}
          </span>
          <button onClick={() => onPage(page + 1)}>Next 25 →</button>
        </div>
        <p className="center-note compact">
          {completed < 25
            ? `Complete 25 ${tier} levels to unlock the next tier.`
            : "Milestone complete. Infinite levels are now open."}
        </p>
        <button className="primary-button" onClick={onPlay}>
          Play level {selected} &nbsp;→
        </button>
      </div>
    </section>
  );
}

function Game({
  category,
  tier,
  level,
  coins,
  setCoins,
  music,
  playSound,
  onToggleMusic,
  onExit,
  onComplete,
}: {
  category: Category;
  tier: Tier;
  level: number;
  coins: number;
  setCoins: React.Dispatch<React.SetStateAction<number>>;
  music: boolean;
  playSound: (effect: SoundEffect) => void;
  onToggleMusic: () => void;
  onExit: () => void;
  onComplete: (result: CompletionResult) => void;
}) {
  const assignment = useMemo(
    () => getLevelAssignment(category, tier, level),
    [category, level, tier],
  );
  const data = useMemo(
    () => makeLevel(category, tier, level, assignment),
    [assignment, category, level, tier],
  );
  const saved = useMemo(
    () => readLevelSave(category.name, tier, level),
    [category.name, level, tier],
  );
  const validWords = useMemo(
    () => new Set([...data.entries.map((entry) => entry.word), data.bonus.word]),
    [data],
  );
  const [found, setFound] = useState<string[]>(() =>
    (saved?.found ?? []).filter((word) => validWords.has(word) && word !== data.bonus.word),
  );
  const [foundPaths, setFoundPaths] = useState<Record<string, Coordinate[]>>(() =>
    Object.fromEntries(
      Object.entries(saved?.foundPaths ?? {}).filter(([word]) => validWords.has(word)),
    ),
  );
  const [bonusFound, setBonusFound] = useState(saved?.bonusFound ?? false);
  const [bonusOpen, setBonusOpen] = useState(false);
  const initialElapsedMs = saved?.finalTimeMs ?? saved?.elapsedMs ?? (saved?.seconds ?? 0) * 1000;
  const [elapsedMs, setElapsedMs] = useState(initialElapsedMs);
  const [finalTimeMs, setFinalTimeMs] = useState<number | null>(saved?.finalTimeMs ?? null);
  const [completionAwarded, setCompletionAwarded] = useState(saved?.completionAwarded ?? false);
  const [paused, setPaused] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const [hint, setHint] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ start: Coordinate; end: Coordinate } | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    start: Coordinate;
    end: Coordinate;
  } | null>(null);
  const elapsedBase = useRef(initialElapsedMs);
  const runStartedAt = useRef<number | null>(null);
  const latestSave = useRef<SavedLevel>({
    category: category.name,
    tier,
    level,
    found,
    foundPaths,
    bonusFound,
    seconds: Math.floor(elapsedMs / 1000),
    elapsedMs,
    finalTimeMs: finalTimeMs ?? undefined,
    completionAwarded,
    assignedWords: assignment.entries.map((entry) => entry.word),
    bonusWord: assignment.bonus.word,
  });
  const recorded = useRef(false);
  latestSave.current = {
    category: category.name,
    tier,
    level,
    found,
    foundPaths,
    bonusFound,
    seconds: Math.floor(elapsedMs / 1000),
    elapsedMs,
    finalTimeMs: finalTimeMs ?? undefined,
    completionAwarded,
    assignedWords: assignment.entries.map((entry) => entry.word),
    bonusWord: assignment.bonus.word,
  };

  const currentElapsedMs = () =>
    elapsedBase.current + (runStartedAt.current === null ? 0 : Date.now() - runStartedAt.current);
  const stopTimer = () => {
    const value = currentElapsedMs();
    elapsedBase.current = value;
    runStartedAt.current = null;
    latestSave.current.seconds = Math.floor(value / 1000);
    latestSave.current.elapsedMs = value;
    return value;
  };

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        const value = stopTimer();
        setElapsedMs(value);
        setPageVisible(false);
      } else {
        setPageVisible(true);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);
  useEffect(() => {
    if (paused || bonusOpen || found.length === 10 || !pageVisible) {
      const value = stopTimer();
      setElapsedMs(value);
      return;
    }

    runStartedAt.current = Date.now();
    const updateDisplay = () => {
      const value = currentElapsedMs();
      latestSave.current.seconds = Math.floor(value / 1000);
      latestSave.current.elapsedMs = value;
      setElapsedMs(value);
    };
    const timer = window.setInterval(updateDisplay, 250);
    return () => {
      window.clearInterval(timer);
      stopTimer();
    };
  }, [bonusOpen, found.length, pageVisible, paused]);
  useEffect(() => () => writeLevelSave(latestSave.current), []);
  useEffect(() => {
    if (!paused && !bonusOpen) return;
    const previousOverflow = document.body.style.overflow;
    const previousOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.overscrollBehavior = previousOverscroll;
    };
  }, [bonusOpen, paused]);
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as AppHistoryState | null;
      if (state?.overlay !== "pause") setPaused(false);
      if (state?.overlay !== "bonus") setBonusOpen(false);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);
  useEffect(() => {
    if (found.length === 10 && !recorded.current) {
      recorded.current = true;
      playSound("complete");
      const completedTime = finalTimeMs ?? stopTimer();
      if (finalTimeMs === null) setFinalTimeMs(completedTime);
      const result = recordBestTime(category.name, tier, level, completedTime);
      if (!completionAwarded) {
        const completedSave: SavedLevel = {
          category: category.name,
          tier,
          level,
          found,
          foundPaths,
          bonusFound,
          seconds: Math.floor(completedTime / 1000),
          elapsedMs: completedTime,
          finalTimeMs: completedTime,
          completionAwarded: true,
          assignedWords: assignment.entries.map((entry) => entry.word),
          bonusWord: assignment.bonus.word,
        };
        writeLevelSave(completedSave);
        setCompletionAwarded(true);
        setCoins((value) => value + TIER_INFO[tier].reward);
      }
      window.setTimeout(() => onComplete(result), 500);
    }
  }, [
    bonusFound,
    assignment,
    category.name,
    completionAwarded,
    found,
    foundPaths,
    finalTimeMs,
    level,
    onComplete,
    playSound,
    setCoins,
    tier,
  ]);
  useEffect(() => {
    writeLevelSave({
      category: category.name,
      tier,
      level,
      found,
      foundPaths,
      bonusFound,
      seconds: Math.floor(elapsedMs / 1000),
      elapsedMs,
      finalTimeMs: finalTimeMs ?? undefined,
      completionAwarded,
      assignedWords: assignment.entries.map((entry) => entry.word),
      bonusWord: assignment.bonus.word,
    });
  }, [
    assignment,
    bonusFound,
    category.name,
    completionAwarded,
    elapsedMs,
    finalTimeMs,
    found,
    foundPaths,
    level,
    tier,
  ]);

  const selection = drag ? cellsBetween(drag.start, drag.end) : [];
  const openOverlay = (overlay: "pause" | "bonus") => {
    const state = window.history.state as AppHistoryState | null;
    if (state?.overlay === overlay) return;
    window.history.pushState({ thinkSeek: true, screen: "game", overlay }, "");
    if (overlay === "pause") setPaused(true);
    else setBonusOpen(true);
  };
  const closeOverlay = (overlay: "pause" | "bonus") => {
    const state = window.history.state as AppHistoryState | null;
    if (state?.overlay === overlay) window.history.back();
    else if (overlay === "pause") setPaused(false);
    else setBonusOpen(false);
  };
  const returnToLevels = () => {
    writeLevelSave(latestSave.current);
    const state = window.history.state as AppHistoryState | null;
    if (state?.overlay === "pause") window.history.go(-2);
    else onExit();
  };
  const cellAtPoint = (clientX: number, clientY: number) => {
    const target = document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>("[data-cell]");
    if (!target?.dataset.cell) return null;
    return target.dataset.cell.split(",").map(Number) as Coordinate;
  };
  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const currentDrag = dragRef.current;
    if (!currentDrag || currentDrag.pointerId !== event.pointerId) return;
    event.preventDefault();
    const end = cellAtPoint(event.clientX, event.clientY) ?? currentDrag.end;
    const cells = cellsBetween(currentDrag.start, end);
    const selectedCells = cells.map(([x, y]) => data.board[y]?.[x]);
    const letters = selectedCells.every(Boolean)
      ? selectedCells.map((cell) => cell.letter).join("")
      : "";
    const match = [...data.entries, data.bonus].find(
      (entry) => entry.word === letters || entry.word === [...letters].reverse().join(""),
    );
    if (match) {
      if (match.word === data.bonus.word) {
        if (!bonusFound) {
          playSound("correct");
          setFoundPaths((current) => ({ ...current, [match.word]: cells }));
          setBonusFound(true);
          openOverlay("bonus");
          setCoins((value) => value + 5);
        }
      } else if (!found.includes(match.word)) {
        playSound("wordFound");
        setFoundPaths((current) => ({ ...current, [match.word]: cells }));
        if (found.length === 9) {
          const completedTime = stopTimer();
          setElapsedMs(completedTime);
          setFinalTimeMs(completedTime);
        }
        setFound((current) => [...current, match.word]);
      }
    } else if (cells.length > 1) {
      playSound("wrong");
    }
    dragRef.current = null;
    setDrag(null);
  };
  const cancelDrag = () => {
    dragRef.current = null;
    setDrag(null);
  };
  const useHint = () => {
    if (coins < 100) return;
    const target = data.entries.find((entry) => !found.includes(entry.word));
    if (!target) return;
    setCoins((value) => value - 100);
    setHint(target.word);
    window.setTimeout(() => setHint(null), 2600);
  };

  return (
    <section className="page game-page">
      <div className="game-header content">
        <button
          className="icon-button pause-button"
          onClick={() => openOverlay("pause")}
          aria-label="Pause"
        >
          Ⅱ
        </button>
        <div>
          <h1>Level {level}</h1>
          <p>
            {category.name} · {tier}
          </p>
        </div>
        <div className="game-header-tools">
          <MusicToggle music={music} onToggle={onToggleMusic} />
          <span className="coin-pill">
            <i>✦</i>
            {coins}
          </span>
        </div>
      </div>
      <div className="content game-content">
        <div className="game-meta">
          <span className="timer">◷ &nbsp;{formatTime(elapsedMs)}</span>
          <strong>{found.length} / 10 words</strong>
        </div>
        <div className="progress-track slim">
          <i style={{ width: `${found.length * 10}%` }} />
        </div>
        <div
          className="letter-grid"
          style={{ gridTemplateColumns: `repeat(${data.board.length}, 1fr)` }}
          onPointerDown={(event) => {
            if (dragRef.current) return;
            const target = (event.target as HTMLElement).closest<HTMLElement>("[data-cell]");
            if (!target?.dataset.cell) return;
            event.preventDefault();
            const start = target.dataset.cell.split(",").map(Number) as Coordinate;
            event.currentTarget.setPointerCapture(event.pointerId);
            dragRef.current = { pointerId: event.pointerId, start, end: start };
            setDrag({ start, end: start });
          }}
          onPointerUp={finishDrag}
          onPointerCancel={cancelDrag}
          onLostPointerCapture={cancelDrag}
          onPointerMove={(event) => {
            const currentDrag = dragRef.current;
            if (!currentDrag || currentDrag.pointerId !== event.pointerId) return;
            event.preventDefault();
            const end = cellAtPoint(event.clientX, event.clientY);
            if (!end || coordinatesEqual([end], [currentDrag.end])) return;
            dragRef.current = { ...currentDrag, end };
            setDrag({ start: currentDrag.start, end });
          }}
        >
          {data.board.map((row, y) =>
            row.map((cell, x) => {
              const active = selection.some(([sx, sy]) => sx === x && sy === y);
              const solved = Object.values(foundPaths).some((path) =>
                path.some(([wordX, wordY]) => wordX === x && wordY === y),
              );
              const hinted = cell.words?.includes(hint ?? "") && cell.letter === hint?.[0];
              return (
                <button
                  key={`${x}-${y}`}
                  data-cell={`${x},${y}`}
                  className={`${active ? "active" : ""} ${solved ? "solved" : ""} ${hinted ? "hinted" : ""}`}
                >
                  {cell.letter}
                </button>
              );
            }),
          )}
        </div>
        <p className="word-label">
          {tier === "Easy"
            ? "FIND THESE WORDS"
            : tier === "Medium"
              ? "UNSCRAMBLE, THEN SEEK"
              : "SOLVE THE CLUES, THEN SEEK"}
        </p>
        <div className={`word-list ${tier === "Hard" ? "clue-list" : ""}`}>
          {data.entries.map((entry, index) => (
            <span key={entry.word} className={found.includes(entry.word) ? "found" : ""}>
              {tier === "Easy"
                ? entry.word
                : tier === "Medium"
                  ? scramble(entry.word, level * 31 + index)
                  : entry.clue}
            </span>
          ))}
        </div>
        <button className="bonus-card" onClick={() => bonusFound && openOverlay("bonus")}>
          <span>
            <strong>BONUS WORD</strong>
            <b>+5 coins</b>
          </span>
          <div>
            {[...data.bonus.word].map((letter, i) => (
              <i key={i}>
                {bonusFound || i === 0 || i === data.bonus.word.length - 1 ? letter : ""}
              </i>
            ))}
          </div>
          <small>{bonusFound ? "Tap to revisit the trivia." : "A little extra discovery."}</small>
        </button>
        <button className="hint-button" onClick={useHint} disabled={coins < 100}>
          ⌕ &nbsp; Get a hint &nbsp;·&nbsp; 100 coins
        </button>
      </div>
      {paused && (
        <div className="modal-shade">
          <div className="pause-modal">
            <h2>Discovery paused.</h2>
            <p>Your timer is taking a breath.</p>
            <button className="primary-button" onClick={() => closeOverlay("pause")}>
              Keep seeking
            </button>
            <button className="text-button" onClick={returnToLevels}>
              Return to levels
            </button>
          </div>
        </div>
      )}
      {bonusOpen && (
        <div className="modal-shade">
          <div className="bonus-modal">
            <div className="spark-medal">
              <img src="/assets/c0574.svg" alt="" />
            </div>
            <h2>A brilliant discovery!</h2>
            <p>You found the bonus word</p>
            <div
              className="revealed-word"
              style={{ gridTemplateColumns: `repeat(${data.bonus.word.length}, minmax(0, 1fr))` }}
            >
              {[...data.bonus.word].map((letter, i) => (
                <i key={i}>{letter}</i>
              ))}
            </div>
            <strong>DID YOU KNOW?</strong>
            <p className="fact">{data.bonus.fact}</p>
            <span className="bonus-reward">✦ &nbsp;+5 coins</span>
            <button className="primary-button" onClick={() => closeOverlay("bonus")}>
              Keep seeking
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function coordinatesEqual(first: Coordinate[], second: Coordinate[] | undefined) {
  return (
    !!second &&
    first.length === second.length &&
    first.every(([x, y], index) => x === second[index][0] && y === second[index][1])
  );
}

function cellsBetween(start: Coordinate, end: Coordinate) {
  const [sx, sy] = start;
  const [ex, ey] = end;
  const dx = ex - sx;
  const dy = ey - sy;
  const distanceX = Math.abs(dx);
  const distanceY = Math.abs(dy);
  const steps = Math.max(distanceX, distanceY);
  if (!steps) return [start];

  let stepX = Math.sign(dx);
  let stepY = Math.sign(dy);
  if (distanceX >= distanceY * 2) stepY = 0;
  else if (distanceY >= distanceX * 2) stepX = 0;

  return Array.from(
    { length: steps + 1 },
    (_, i) => [sx + stepX * i, sy + stepY * i] as [number, number],
  );
}

function Complete({
  category,
  tier,
  level,
  coins,
  result,
  onLevels,
  onReplay,
  onNext,
  onRecord,
}: {
  category: Category;
  tier: Tier;
  level: number;
  coins: number;
  result: CompletionResult;
  onLevels: () => void;
  onReplay: () => void;
  onNext: () => void;
  onRecord: () => void;
}) {
  const recorded = useRef(false);
  useEffect(() => {
    if (recorded.current) return;
    recorded.current = true;
    onRecord();
  }, [onRecord]);
  return (
    <section className="page complete-page">
      <div className="content">
        <div className="complete-top">
          <button className="icon-button" onClick={onLevels}>
            ×
          </button>
          <span className="coin-pill">
            <i>✦</i>
            {coins}
          </span>
        </div>
        <div className="achievement">
          <img src="/assets/3273d.svg" alt="" />
        </div>
        <h1 className="display-heading">Curiosity wins.</h1>
        <p>Level {level} complete</p>
        <span className="best-pill">
          ✦ &nbsp;
          {result.isNewBest
            ? "New personal best"
            : `Personal best ${formatTime(result.bestTimeMs)}`}
        </span>
        <div className="results-card">
          <small>COMPLETION TIME</small>
          <div>
            <strong>{formatTime(result.timeMs)}</strong>
            <b>
              {result.isNewBest
                ? result.previousBestTimeMs
                  ? `${Math.max(1, Math.round((result.previousBestTimeMs - result.timeMs) / 1000))} seconds faster`
                  : "First completion"
                : `Best ${formatTime(result.bestTimeMs)}`}
            </b>
          </div>
          <p>
            {result.previousBestTimeMs
              ? `Previous best  ${formatTime(result.previousBestTimeMs)}`
              : `Personal best  ${formatTime(result.bestTimeMs)}`}
          </p>
          <hr />
          <p>
            <span>Level reward</span>
            <b>+{TIER_INFO[tier].reward}</b>
          </p>
          <p>
            <span>{category.name} discovery</span>
            <b className="purple">+5</b>
          </p>
        </div>
        <div className="earned-card">
          <strong>Coins earned</strong>
          <b>✦ &nbsp;+{TIER_INFO[tier].reward + 5}</b>
        </div>
        <div className="complete-progress">
          <strong>
            {level} / 25 {tier} levels complete
          </strong>
          <p>
            {level < 25 ? `${25 - level} more to unlock the next tier` : "Infinite levels unlocked"}
          </p>
          <div className="progress-track slim">
            <i style={{ width: `${Math.min(100, (level / 25) * 100)}%` }} />
          </div>
        </div>
        <div className="complete-actions">
          <button onClick={onReplay}>Replay</button>
          <button className="primary-button" onClick={onNext}>
            Next level &nbsp;→
          </button>
        </div>
      </div>
    </section>
  );
}

function Settings({
  theme,
  sound,
  music,
  setTheme,
  setSound,
  onToggleMusic,
  onBack,
}: {
  theme: Theme;
  sound: boolean;
  music: boolean;
  setTheme: (theme: Theme) => void;
  setSound: (value: boolean) => void;
  onToggleMusic: () => void;
  onBack: () => void;
}) {
  return (
    <section className="page">
      <Header title="Settings" onBack={onBack} />
      <div className="content settings-content">
        <h1 className="display-heading">Settings</h1>
        <p className="subhead">Customize your app experience.</p>
        <p className="section-label">SOUND &amp; MUSIC</p>
        <div className="preferences">
          <SettingRow
            mark=")))"
            title="Sound effects"
            text="Turn sound effects on or off."
            value={sound}
            onChange={() => setSound(!sound)}
          />
          <SettingRow
            mark="♪"
            title="Background music"
            text="Turn background music on or off."
            value={music}
            onChange={onToggleMusic}
          />
        </div>
        <p className="section-label">THEME</p>
        <div className="theme-list">
          {(["daylight", "midnight", "sunset"] as Theme[]).map((item) => (
            <button
              key={item}
              className={`theme-card ${theme === item ? "selected" : ""}`}
              onClick={() => setTheme(item)}
            >
              {theme === item && <i>✓</i>}
              <span className={`theme-preview ${item}`}>
                <b />
                <em>S</em>
                <em>E</em>
                <em>E</em>
                <em>K</em>
              </span>
              <strong>{item[0].toUpperCase() + item.slice(1)}</strong>
            </button>
          ))}
        </div>
        <div className="take-time">
          <span>♧</span>
          <div>
            <strong>Your progress is saved automatically.</strong>
            <p>
              Continue playing anytime without losing
              <br />
              your progress.
            </p>
          </div>
        </div>
        <p className="footer-note">THINK &amp; SEEK &nbsp;·&nbsp; VERSION 1.0</p>
      </div>
    </section>
  );
}

function MusicToggle({
  music,
  onToggle,
  className = "",
}: {
  music: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <button
      className={`music-toggle ${music ? "on" : "off"} ${className}`}
      onClick={onToggle}
      aria-label={music ? "Turn background music off" : "Turn background music on"}
      aria-pressed={music}
      title={music ? "Music on" : "Music off"}
    >
      ♪
    </button>
  );
}

function SettingRow({
  mark,
  title,
  text,
  value,
  onChange,
}: {
  mark: string;
  title: string;
  text: string;
  value: boolean;
  onChange: () => void;
}) {
  return (
    <button className="setting-row" onClick={onChange}>
      <span className="setting-mark">{mark}</span>
      <span>
        <strong>{title}</strong>
        <small>{text}</small>
      </span>
      <i className={`toggle ${value ? "on" : ""}`}>
        <b />
      </i>
    </button>
  );
}

export default App;
