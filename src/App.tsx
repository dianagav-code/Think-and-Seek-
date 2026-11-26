import { useEffect, useMemo, useRef, useState } from "react";

type Tier = "Easy" | "Medium" | "Hard";
type Screen = "home" | "difficulty" | "levels" | "game" | "complete" | "settings";
type Entry = { word: string; clue: string };
type Category = {
  name: string;
  subtitle: string;
  icon: string;
  tint: string;
  words: Entry[];
  bonus: Entry[];
};
type Save = {
  coins: number;
  completed: Record<string, number>;
  bests: Record<string, number>;
  theme: "daylight" | "midnight" | "sunset";
  sound: boolean;
  music: boolean;
};
type Puzzle = {
  targets: Entry[];
  bonus: Entry;
  grid: string[][];
  paths: Record<string, number[]>;
};

const A = "/assets";
const categories: Category[] = [
  {
    name: "General Knowledge",
    subtitle: "A little bit of everything",
    icon: `${A}/90aca.svg`,
    tint: "#ece5fa",
    words: [
      ["GALAXY", "A huge collection of stars"], ["FOREST", "A large area covered in trees"],
      ["NATURE", "The physical world around us"], ["OCEAN", "A vast body of salt water"],
      ["PLANET", "A world orbiting a star"], ["EARTH", "Our home planet"],
      ["ANIMAL", "A living creature"], ["SPECIES", "A group of related organisms"],
      ["CLIMATE", "Long-term weather patterns"], ["ENERGY", "The capacity to do work"],
      ["BRIDGE", "A structure crossing an obstacle"], ["MARKET", "A place for buying and selling"],
      ["ISLAND", "Land surrounded by water"], ["MUSEUM", "A home for collections"],
      ["LANGUAGE", "A system used to communicate"], ["JOURNEY", "Travel from one place to another"],
    ].map(([word, clue]) => ({ word, clue })),
    bonus: [
      { word: "ORBIT", clue: "The Moon takes about 27 days to orbit Earth once." },
      { word: "COMPASS", clue: "A compass needle aligns with Earth’s magnetic field." },
      { word: "LIBRARY", clue: "The oldest known library was founded over 2,600 years ago." },
    ],
  },
  {
    name: "History and Myth",
    subtitle: "Ancient worlds, timeless stories",
    icon: `${A}/d5285.svg`,
    tint: "#f8e6d2",
    words: [
      ["EMPIRE", "A group of lands ruled by one power"], ["PHARAOH", "A ruler of ancient Egypt"],
      ["TEMPLE", "A building devoted to worship"], ["VIKING", "A Norse explorer and warrior"],
      ["TROJAN", "A person from the city of Troy"], ["SPARTA", "A powerful ancient Greek city"],
      ["LEGEND", "A story passed through generations"], ["ORACLE", "A source of prophetic wisdom"],
      ["DYNASTY", "A line of hereditary rulers"], ["PAPYRUS", "Ancient Egyptian writing material"],
      ["KNIGHT", "A mounted medieval warrior"], ["CASTLE", "A fortified noble residence"],
      ["ATHENA", "Greek goddess of wisdom"], ["CAESAR", "A title used by Roman emperors"],
      ["RELIC", "An object surviving from the past"], ["SCROLL", "A rolled writing surface"],
    ].map(([word, clue]) => ({ word, clue })),
    bonus: [
      { word: "OLYMPUS", clue: "Mount Olympus was believed to be the home of the Greek gods." },
      { word: "SPHINX", clue: "The Great Sphinx faces almost exactly due east." },
    ],
  },
  {
    name: "Technology and Gaming",
    subtitle: "Big ideas. New high scores.",
    icon: `${A}/afb72.svg`,
    tint: "#e1ecfb",
    words: [
      ["PIXEL", "The smallest unit of a digital image"], ["SERVER", "A computer that provides resources"],
      ["BINARY", "A system using zero and one"], ["CODING", "Writing instructions for computers"],
      ["CONSOLE", "A dedicated gaming system"], ["AVATAR", "A player’s digital character"],
      ["ROBOT", "A programmable machine"], ["CLOUD", "Remote internet-based computing"],
      ["ARCADE", "A venue filled with coin-operated games"], ["PORTAL", "A gateway between places"],
      ["LASER", "A focused beam of light"], ["VECTOR", "A scalable mathematical graphic"],
      ["CACHE", "Fast temporary data storage"], ["MODEM", "A device connecting to a network"],
      ["QUEST", "A mission within a game"], ["LEVEL", "A stage or rank in a game"],
    ].map(([word, clue]) => ({ word, clue })),
    bonus: [
      { word: "INTERNET", clue: "The first message sent over ARPANET in 1969 was meant to be “login”." },
      { word: "JOYSTICK", clue: "Early joysticks were used to control aircraft, not games." },
    ],
  },
  {
    name: "Science and Nature",
    subtitle: "Stay wild. Stay curious.",
    icon: `${A}/2ebce.svg`,
    tint: "#e1eedd",
    words: [
      ["ATOM", "A basic unit of matter"], ["COMET", "An icy body orbiting the Sun"],
      ["CORAL", "A colony-building marine animal"], ["FOSSIL", "Preserved evidence of ancient life"],
      ["NEBULA", "A vast cloud of gas and dust"], ["ORCHID", "A diverse family of flowering plants"],
      ["GRAVITY", "The force drawing masses together"], ["HABITAT", "The natural home of an organism"],
      ["MAGNET", "An object producing a magnetic field"], ["PLASMA", "An ionized state of matter"],
      ["QUARTZ", "A common crystalline mineral"], ["TUNDRA", "A cold, treeless biome"],
      ["VOLCANO", "A vent that erupts molten rock"], ["CELL", "The basic unit of life"],
      ["ECLIPSE", "One celestial body obscures another"], ["POLLEN", "Fine grains used by seed plants"],
    ].map(([word, clue]) => ({ word, clue })),
    bonus: [
      { word: "AURORA", clue: "Auroras glow when solar particles collide with Earth’s atmosphere." },
      { word: "OCTOPUS", clue: "An octopus has three hearts and blue blood." },
    ],
  },
  {
    name: "Sports and Games",
    subtitle: "Put your knowledge in play",
    icon: `${A}/af4e2.svg`,
    tint: "#f8ebc8",
    words: [
      ["TENNIS", "A racket sport played across a net"], ["SOCCER", "The world’s most popular ball sport"],
      ["CRICKET", "A bat-and-ball game with wickets"], ["HOCKEY", "A fast sport played with a stick"],
      ["SPRINT", "A short race at maximum speed"], ["ARCHERY", "The sport of shooting arrows"],
      ["CHESS", "A strategy game with kings and queens"], ["MEDAL", "An award for athletic achievement"],
      ["RACKET", "Equipment used to strike a ball"], ["STADIUM", "A large venue for sporting events"],
      ["JERSEY", "A shirt worn by a team player"], ["PADDLE", "Equipment used in rowing or pickleball"],
      ["BOWLING", "A game of rolling a ball at pins"], ["MARATHON", "A race of 42.195 kilometres"],
      ["REFEREE", "An official enforcing the rules"], ["CHECKERS", "A strategy board game with jumping pieces"],
    ].map(([word, clue]) => ({ word, clue })),
    bonus: [
      { word: "OLYMPIC", clue: "The five Olympic rings represent the union of the inhabited continents." },
      { word: "PODIUM", clue: "A winners’ podium traditionally has three different heights." },
    ],
  },
];

const rewards: Record<Tier, number> = { Easy: 10, Medium: 20, Hard: 30 };
const icons = {
  back: `${A}/cf6b3.svg`, gear: `${A}/d6d6d.svg`, chevron: `${A}/a895a.svg`,
  pause: `${A}/208a3.svg`, clock: `${A}/4f1cb.svg`, bulb: `${A}/1b3eb.svg`,
  sound: `${A}/84955.svg`, music: `${A}/b8ffd.svg`,
  spark: `${A}/5af65.svg`, trophy: `${A}/3273d.svg`,
  glowBlue: `${A}/71d3b.svg`, glowPink: `${A}/53b42.svg`,
  glowCompleteTop: `${A}/de53f.svg`, glowCompleteSide: `${A}/49910.svg`,
};
const defaultSave: Save = {
  coins: 240,
  completed: { "General Knowledge-Easy": 12 },
  bests: {},
  theme: "daylight",
  sound: true,
  music: true,
};

function seedRandom(seed: number) {
  let value = seed % 2147483647;
  return () => ((value = (value * 16807) % 2147483647) - 1) / 2147483646;
}
function hash(text: string) {
  return [...text].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 2166136261);
}
function scramble(word: string, random: () => number) {
  const chars = word.split("");
  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("") === word ? chars.reverse().join("") : chars.join("");
}
function createPuzzle(category: Category, tier: Tier, level: number): Puzzle {
  const random = seedRandom(hash(`${category.name}-${tier}-${level}`));
  const shuffled = [...category.words].sort(() => random() - 0.5);
  const targets = Array.from({ length: 10 }, (_, i) => shuffled[i % shuffled.length]);
  const bonus = category.bonus[(level - 1) % category.bonus.length];
  const size = 11;
  const grid = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => String.fromCharCode(65 + Math.floor(random() * 26))),
  );
  const paths: Record<string, number[]> = {};
  [...targets, bonus].forEach((entry, row) => {
    const word = entry.word.slice(0, size);
    const reverse = random() > 0.7;
    const letters = reverse ? word.split("").reverse() : word.split("");
    const start = reverse ? size - word.length : 0;
    const path: number[] = [];
    letters.forEach((letter, i) => {
      grid[row][start + i] = letter;
      path.push(row * size + start + i);
    });
    paths[entry.word] = path;
  });
  return { targets, bonus, grid, paths };
}
function key(category: Category, tier: Tier) {
  return `${category.name}-${tier}`;
}
function formatTime(total: number) {
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function Coin({ value }: { value: number }) {
  return <div className="coin"><span>✦</span><b>{value}</b></div>;
}
function Topbar({ title, coins, onBack }: { title: string; coins: number; onBack: () => void }) {
  return <div className="topbar">
    <button className="icon-button" onClick={onBack} aria-label="Go back"><img src={icons.back} alt="" /></button>
    <strong>{title}</strong><Coin value={coins} />
  </div>;
}
function Progress({ value }: { value: number }) {
  return <div className="progress"><i style={{ width: `${Math.min(100, value)}%` }} /></div>;
}

export default function App() {
  const [save, setSave] = useState<Save>(() => {
    try { return { ...defaultSave, ...JSON.parse(localStorage.getItem("think-seek-save") || "") }; }
    catch { return defaultSave; }
  });
  const [screen, setScreen] = useState<Screen>("home");
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [tier, setTier] = useState<Tier>("Easy");
  const [level, setLevel] = useState(13);
  const [page, setPage] = useState(0);
  const [found, setFound] = useState<string[]>([]);
  const [bonusFound, setBonusFound] = useState(false);
  const [bonusModal, setBonusModal] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hinted, setHinted] = useState<string | null>(null);
  const [dragStart, setDragStart] = useState<number | null>(null);
  const startTime = useRef(0);
  const category = categories[categoryIndex];
  const puzzle = useMemo(() => createPuzzle(category, tier, level), [category, tier, level]);
  const progress = save.completed[key(category, tier)] || 0;

  useEffect(() => { localStorage.setItem("think-seek-save", JSON.stringify(save)); }, [save]);
  useEffect(() => {
    if (screen !== "game" || paused || found.length === 10) return;
    const timer = window.setInterval(() => setSeconds(Math.floor((Date.now() - startTime.current) / 1000)), 1000);
    return () => window.clearInterval(timer);
  }, [screen, paused, found.length]);

  function openGame(nextLevel = level) {
    setLevel(nextLevel); setFound([]); setBonusFound(false); setBonusModal(false);
    setHinted(null); setSeconds(0); setPaused(false); startTime.current = Date.now(); setScreen("game");
  }
  function selectCategory(index: number) {
    setCategoryIndex(index); setTier("Easy");
    const next = (save.completed[`${categories[index].name}-Easy`] || 0) + 1;
    setLevel(next); setScreen("difficulty");
  }
  function unlocked(nextTier: Tier) {
    if (nextTier === "Easy") return true;
    if (nextTier === "Medium") return (save.completed[`${category.name}-Easy`] || 0) >= 25;
    return (save.completed[`${category.name}-Medium`] || 0) >= 25;
  }
  function pickTier(nextTier: Tier) {
    if (!unlocked(nextTier)) return;
    setTier(nextTier);
    const next = (save.completed[key(category, nextTier)] || 0) + 1;
    setLevel(next); setPage(Math.floor((next - 1) / 25)); setScreen("levels");
  }
  function handleSelection(end: number) {
    if (dragStart === null) return;
    const size = puzzle.grid.length;
    const sr = Math.floor(dragStart / size), sc = dragStart % size;
    const er = Math.floor(end / size), ec = end % size;
    const dr = Math.sign(er - sr), dc = Math.sign(ec - sc);
    if (!(sr === er || sc === ec || Math.abs(er - sr) === Math.abs(ec - sc))) { setDragStart(null); return; }
    const count = Math.max(Math.abs(er - sr), Math.abs(ec - sc)) + 1;
    const indices = Array.from({ length: count }, (_, i) => (sr + dr * i) * size + sc + dc * i);
    const letters = indices.map((index) => puzzle.grid[Math.floor(index / size)][index % size]).join("");
    const match = [...puzzle.targets, puzzle.bonus].find((entry) => entry.word === letters || entry.word === letters.split("").reverse().join(""));
    setDragStart(null);
    if (!match) return;
    if (match.word === puzzle.bonus.word && !bonusFound) {
      setBonusFound(true); setBonusModal(true); setSave((s) => ({ ...s, coins: s.coins + 5 }));
    } else if (!found.includes(match.word)) {
      const next = [...found, match.word]; setFound(next);
      if (next.length === 10) finishLevel();
    }
  }
  function finishLevel() {
    const id = key(category, tier), bestId = `${id}-${level}`;
    setSave((s) => ({
      ...s,
      coins: s.coins + rewards[tier],
      completed: { ...s.completed, [id]: Math.max(s.completed[id] || 0, level) },
      bests: { ...s.bests, [bestId]: Math.min(s.bests[bestId] || Infinity, Math.max(1, seconds)) },
    }));
    window.setTimeout(() => setScreen("complete"), 250);
  }
  function hint() {
    if (save.coins < 100) return;
    const next = puzzle.targets.find((entry) => !found.includes(entry.word));
    if (!next) return;
    setSave((s) => ({ ...s, coins: s.coins - 100 })); setHinted(next.word);
  }
  const themeClass = `theme-${save.theme}`;

  return <main className={themeClass}>
    <div className="app-shell">
      {screen === "home" && <Home save={save} setScreen={setScreen} selectCategory={selectCategory} openGame={openGame} />}
      {screen === "difficulty" && <Difficulty category={category} save={save} onBack={() => setScreen("home")} pickTier={pickTier} unlocked={unlocked} />}
      {screen === "levels" && <Levels category={category} tier={tier} level={level} setLevel={setLevel} page={page} setPage={setPage} save={save} onBack={() => setScreen("difficulty")} openGame={openGame} />}
      {screen === "game" && <Game category={category} tier={tier} level={level} save={save} puzzle={puzzle} found={found} setFound={setFound} finishLevel={finishLevel} bonusFound={bonusFound} setBonusFound={setBonusFound} awardBonus={() => setSave((s) => ({ ...s, coins: s.coins + 5 }))} bonusModal={bonusModal} setBonusModal={setBonusModal} seconds={seconds} paused={paused} setPaused={setPaused} hinted={hinted} hint={hint} dragStart={dragStart} setDragStart={setDragStart} handleSelection={handleSelection} onExit={() => setScreen("levels")} />}
      {screen === "complete" && <Complete category={category} tier={tier} level={level} save={save} seconds={seconds} bonusFound={bonusFound} onExit={() => setScreen("levels")} replay={() => openGame(level)} next={() => openGame(level + 1)} />}
      {screen === "settings" && <Settings save={save} setSave={setSave} onBack={() => setScreen("home")} />}
    </div>
  </main>;
}

function Home({ save, setScreen, selectCategory, openGame }: { save: Save; setScreen: (s: Screen) => void; selectCategory: (i: number) => void; openGame: () => void }) {
  return <section className="screen home-screen">
    <header className="brand-row"><div><h1>Think &amp; Seek</h1><p>Seek the words. Think beyond.</p></div><Coin value={save.coins} /><button className="icon-button" onClick={() => setScreen("settings")} aria-label="Settings"><img src={icons.gear} alt="" /></button></header>
    <article className="hero"><div><h2>A curious mind<br />never stops.</h2><p>General Knowledge · Easy</p><button className="gold-button" onClick={() => openGame()}>Continue level 13 <span>→</span></button></div><div className="letter-art"><b>S</b><b>E</b><b>K</b></div></article>
    <h2 className="section-title">Choose a Category</h2>
    <div className="category-list">{categories.map((item, i) => <button className="category-card" key={item.name} onClick={() => selectCategory(i)}><span style={{ background: item.tint }}><img src={item.icon} alt="" /></span><div><b>{item.name}</b><small>{item.subtitle}</small></div><img className="chev" src={icons.chevron} alt="" /></button>)}</div>
    <footer>FIVE WORLDS. ENDLESS DISCOVERY.</footer>
  </section>;
}

function Difficulty({ category, save, onBack, pickTier, unlocked }: { category: Category; save: Save; onBack: () => void; pickTier: (t: Tier) => void; unlocked: (t: Tier) => boolean }) {
  const easy = save.completed[`${category.name}-Easy`] || 0;
  return <section className="screen">
    <img className="ambient-glow glow-blue" src={icons.glowBlue} alt="" />
    <img className="ambient-glow glow-pink" src={icons.glowPink} alt="" />
    <Topbar title="Difficulty" coins={save.coins} onBack={onBack} />
    <div className="category-heading"><span style={{ background: category.tint }}><img src={category.icon} alt="" /></span><h1>{category.name}</h1></div>
    <p className="muted">Pick your kind of challenge.</p>
    {easy < 25 && <div className="unlock-card"><div><b>{easy} / 25 Easy levels</b><small>{25 - easy} to unlock Medium</small></div><Progress value={(easy / 25) * 100} /></div>}
    <div className="tier-list">{(["Easy", "Medium", "Hard"] as Tier[]).map((item) => {
      const isOpen = unlocked(item);
      const copy = item === "Easy" ? ["Seek & encircle", "Find 10 listed words. Follow your curiosity."] : item === "Medium" ? ["Unscramble & seek", "Solve 10 anagrams, then find the words."] : ["Think & discover", "Solve 10 clues, then seek the answers."];
      return <button key={item} className={`tier-card ${item === "Easy" ? "featured" : ""} ${!isOpen ? "locked" : ""}`} onClick={() => pickTier(item)}><h2>{item}</h2><b>{copy[0]}</b><p>{copy[1]}</p><strong>{rewards[item]} coins per level · +5 bonus</strong><span className="tier-action">{isOpen ? "→" : "♧"}</span></button>;
    })}</div>
    <div className="tier-foot"><p>Hard unlocks after 25 Medium levels.</p><b>Every tier has endless levels to explore.</b></div>
  </section>;
}

function Levels({ category, tier, level, setLevel, page, setPage, save, onBack, openGame }: { category: Category; tier: Tier; level: number; setLevel: (n: number) => void; page: number; setPage: (n: number) => void; save: Save; onBack: () => void; openGame: (n?: number) => void }) {
  const done = save.completed[key(category, tier)] || 0;
  const start = page * 25 + 1;
  return <section className="screen levels-screen">
    <Topbar title="Select level" coins={save.coins} onBack={onBack} />
    <h1 className="page-title">{category.name}</h1><b className="eyebrow">{tier.toUpperCase()} / {tier === "Easy" ? "SEEK & ENCIRCLE" : tier === "Medium" ? "UNSCRAMBLE & SEEK" : "THINK & DISCOVER"}</b>
    <div className="journey-card"><h2>One word closer.</h2><p>{done} levels complete</p><Progress value={(Math.min(done, 25) / 25) * 100} /></div>
    <div className="journey-title"><h3>Your journey</h3><span>∞ levels to explore</span></div>
    <div className="level-grid">{Array.from({ length: 25 }, (_, i) => start + i).map((n) => <button key={n} className={`${n <= done ? "done" : ""} ${n === level ? "selected" : ""}`} disabled={n > done + 1} onClick={() => setLevel(n)}>{n}{n <= done && <i />}</button>)}</div>
    <div className="level-pager"><button disabled={page === 0} onClick={() => setPage(page - 1)}>← Previous</button><span>{start}–{start + 24}</span><button disabled={done < start + 24} onClick={() => setPage(page + 1)}>More →</button></div>
    <button className="primary sticky-action" onClick={() => openGame(level)}>Play level {level} <span>→</span></button>
  </section>;
}

function Game({ category, tier, level, save, puzzle, found, setFound, finishLevel, bonusFound, setBonusFound, awardBonus, bonusModal, setBonusModal, seconds, paused, setPaused, hinted, hint, dragStart, setDragStart, handleSelection, onExit }: {
  category: Category; tier: Tier; level: number; save: Save; puzzle: Puzzle; found: string[]; setFound: (words: string[]) => void; finishLevel: () => void; bonusFound: boolean; setBonusFound: (v: boolean) => void; awardBonus: () => void; bonusModal: boolean; setBonusModal: (v: boolean) => void; seconds: number; paused: boolean; setPaused: (v: boolean) => void; hinted: string | null; hint: () => void; dragStart: number | null; setDragStart: (n: number | null) => void; handleSelection: (n: number) => void; onExit: () => void;
}) {
  const random = seedRandom(hash(`${category.name}-${tier}-${level}`));
  return <section className="screen game-screen">
    <div className="game-top"><button className="icon-button" onClick={() => setPaused(true)}><img src={icons.pause} alt="" /></button><div><h1>Level {level}</h1><p>{category.name} · {tier}</p></div><Coin value={save.coins} /></div>
    <div className="game-status"><span><img src={icons.clock} alt="" />{formatTime(seconds)}</span><b>{found.length} / 10 words</b></div><Progress value={found.length * 10} />
    <div className="word-grid" style={{ gridTemplateColumns: `repeat(${puzzle.grid.length}, 1fr)` }} onPointerLeave={() => setDragStart(null)}>
      {puzzle.grid.flat().map((letter, index) => {
        const selectedWord = Object.entries(puzzle.paths).find(([, path]) => path.includes(index) && (found.includes(Object.keys(puzzle.paths).find((w) => puzzle.paths[w] === path) || "") || (bonusFound && path === puzzle.paths[puzzle.bonus.word])));
        const hintPath = hinted && puzzle.paths[hinted]?.[0] === index;
        return <button key={index} className={`${selectedWord ? "found-cell" : ""} ${hintPath ? "hint-cell" : ""} ${dragStart === index ? "drag-cell" : ""}`} onPointerDown={() => setDragStart(index)} onPointerUp={() => handleSelection(index)}>{letter}</button>;
      })}
    </div>
    <div className="clue-label">{tier === "Easy" ? "FIND THESE WORDS" : tier === "Medium" ? "UNSCRAMBLE & FIND" : "SOLVE & FIND"}</div>
    <div className={`clues clues-${tier.toLowerCase()}`}>{puzzle.targets.map((entry) => <button key={entry.word} className={found.includes(entry.word) ? "found" : ""} onClick={() => {
      if (found.includes(entry.word)) return;
      const next = [...found, entry.word];
      setFound(next);
      if (next.length === 10) finishLevel();
    }}>{tier === "Easy" ? entry.word : tier === "Medium" ? scramble(entry.word, random) : entry.clue}</button>)}</div>
    <button className="bonus-card" onClick={() => {
      if (bonusFound) return;
      setBonusFound(true);
      awardBonus();
      setBonusModal(true);
    }}><div><b>BONUS WORD</b><strong>+5 coins</strong></div><div className="bonus-letters">{puzzle.bonus.word.split("").map((letter, i) => <span key={i}>{bonusFound || i === 0 || i === puzzle.bonus.word.length - 1 ? letter : ""}</span>)}</div><small>{bonusFound ? puzzle.bonus.clue : "A little extra discovery."}</small></button>
    <button className="hint-button" onClick={hint} disabled={save.coins < 100}><img src={icons.bulb} alt="" />{save.coins >= 100 ? "Get a hint · 100 coins" : "Earn 100 coins for a hint"}</button>
    {paused && <div className="overlay"><div className="modal pause-modal"><h2>Take a breath.</h2><p>Your timer is paused.</p><button className="primary" onClick={() => { startTime.current = Date.now() - seconds * 1000; setPaused(false); }}>Keep seeking</button><button className="text-button" onClick={onExit}>Save & exit</button></div></div>}
    {bonusModal && <div className="overlay"><div className="modal bonus-modal"><div className="medallion"><img src={icons.spark} alt="" /></div><h2>A brilliant discovery!</h2><p>You found the bonus word</p><div className="reveal">{puzzle.bonus.word.split("").map((l) => <b key={l + Math.random()}>{l}</b>)}</div><label>DID YOU KNOW?</label><strong>{puzzle.bonus.clue}</strong><em>✦ +5 coins</em><button className="primary" onClick={() => setBonusModal(false)}>Keep seeking</button></div></div>}
  </section>;
}

function Complete({ category, tier, level, save, seconds, bonusFound, onExit, replay, next }: { category: Category; tier: Tier; level: number; save: Save; seconds: number; bonusFound: boolean; onExit: () => void; replay: () => void; next: () => void }) {
  const done = save.completed[key(category, tier)] || level;
  return <section className="screen complete-screen">
    <img className="complete-glow complete-glow-top" src={icons.glowCompleteTop} alt="" />
    <img className="complete-glow complete-glow-side" src={icons.glowCompleteSide} alt="" />
    <div className="complete-top"><button className="icon-button" onClick={onExit}>×</button><Coin value={save.coins} /></div>
    <div className="trophy"><img src={icons.trophy} alt="" /></div><h1>Curiosity wins.</h1><p>Level {level} complete</p><span className="best">✦ New personal best</span>
    <div className="results"><small>COMPLETION TIME</small><div><b>{formatTime(seconds)}</b><strong>Your new benchmark</strong></div><hr /><p>Level reward <b>+{rewards[tier]}</b></p>{bonusFound && <p>Bonus word <b>+5</b></p>}</div>
    <div className="earned"><b>Coins earned</b><strong>✦ +{rewards[tier] + (bonusFound ? 5 : 0)}</strong></div>
    {tier !== "Hard" && <div className="complete-progress"><b>{Math.min(done, 25)} / 25 {tier} levels complete</b><p>{Math.max(0, 25 - done)} more to unlock {tier === "Easy" ? "Medium" : "Hard"}</p><Progress value={(Math.min(done, 25) / 25) * 100} /></div>}
    <div className="complete-actions"><button onClick={replay}>Replay</button><button className="primary" onClick={next}>Next level →</button></div>
  </section>;
}

function Settings({ save, setSave, onBack }: { save: Save; setSave: (s: Save) => void; onBack: () => void }) {
  const update = (patch: Partial<Save>) => setSave({ ...save, ...patch });
  return <section className="screen settings-screen"><Topbar title="Settings" coins={save.coins} onBack={onBack} />
    <h1 className="settings-title">Make yourself at home.</h1><p className="muted">A little atmosphere goes a long way.</p><b className="settings-label">SOUND & MUSIC</b>
    <div className="audio-card">{[["sound", "Sound effects", "Every swipe, a little delight"], ["music", "Background music", "Set the mood for discovery"]].map(([field, title, copy]) => <div key={field}><img src={field === "sound" ? icons.sound : icons.music} alt="" /><span><b>{title}</b><small>{copy}</small></span><button className={`toggle ${save[field as "sound" | "music"] ? "on" : ""}`} onClick={() => update({ [field]: !save[field as "sound" | "music"] })}><i /></button></div>)}</div>
    <b className="settings-label">YOUR THEME</b><div className="themes">{(["daylight", "midnight", "sunset"] as const).map((theme) => <button key={theme} className={save.theme === theme ? "active" : ""} onClick={() => update({ theme })}><div className={`preview ${theme}`}><i /><span>S</span><span>E</span><span>E</span><span>K</span></div><b>{theme[0].toUpperCase() + theme.slice(1)}</b></button>)}</div>
    <div className="save-note"><img src={icons.bulb} alt="" /><div><b>No rush. Just discovery.</b><p>Your progress is saved as you play.<br />Come back whenever curiosity calls.</p></div></div><footer>THINK &amp; SEEK · VERSION 1.0</footer>
  </section>;
}
