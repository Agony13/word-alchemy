/* Node tests for Word Alchemy core logic. Run: node test/test-game.js
 * Loads src/game.js with the built dictionary (src/words.json + build.py denylist).
 */
"use strict";
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
// The game script reads a global WORDS; set it before requiring.
// Use the SHIPPED dictionary: extract the WORDS array from the built index.html
// (build.py applies the denylist there), so the test checks what players get.
const built = fs.readFileSync(path.join(root, "game", "index.html"), "utf8");
const m = built.match(/const WORDS = (\[.*?\]);/s);
if (!m) { console.error("could not find WORDS in built index.html — run python3 build.py first"); process.exit(2); }
const words = JSON.parse(m[1]);
global.WORDS = words;
const WA = require(path.join(root, "src", "game.js"));

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log("  ok  " + name); }
  else { fail++; console.log("FAIL  " + name + (extra !== undefined ? " :: " + JSON.stringify(extra) : "")); }
}

// deterministic rng for reproducible tests
function seededRng(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

console.log("dictionary: " + WA.wordCount() + " words");
check("dict has common words", WA.wordCount() > 5000);
check("zebra in dict", require("fs").existsSync("/dev/null") && words.includes("zebra"));
check("aaron NOT in dict", !words.includes("aaron"));
check("aaa NOT in dict", !words.includes("aaa"));

// canForm
check("canForm basic", WA.canForm("CAT", ["C", "A", "T", "X", "Y", "Z", "Q"]));
check("canForm rejects missing letter", !WA.canForm("CAT", ["C", "A", "D", "X", "Y", "Z", "Q"]));
check("canForm respects duplicates", !WA.canForm("BOOK", ["B", "O", "K", "X", "Y", "Z", "Q"]));
check("canForm allows duplicates present", WA.canForm("BOOK", ["B", "O", "O", "K", "X", "Y", "Z"]));

// rack drawing: vowels + playable words
for (let seed = 1; seed <= 20; seed++) {
  const rack = WA.drawRack(seededRng(seed));
  const vowels = rack.filter((c) => "AEIOU".includes(c)).length;
  check("rack seed " + seed + " has >=2 vowels", vowels >= 2, rack);
  check("rack seed " + seed + " has playable words", WA.hasPlayableWord(rack, null), rack);
  check("rack seed " + seed + " has >=3 playable words", WA.findPlayableWords(rack, null).length >= 3, rack);
}

// validation
const rack = ["C", "A", "T", "E", "R", "S", "Q"];
check("validate CAT ok", WA.validateWord("cat", rack, null).ok);
check("validate CAT chainKept w/o catalyst", WA.validateWord("cat", rack, null).chainKept === true);
check("validate rejects too-short", WA.validateWord("at", rack, null).reason === "too-short");
check("validate rejects unknown word", WA.validateWord("zzqx", rack, null).reason === "not-in-dict");
check("validate rejects word not in rack", WA.validateWord("dog", rack, null).reason === "not-in-rack");
check("validate chain: CAT then TEA keeps chain", WA.validateWord("tea", rack, "T").chainKept === true);
check("validate chain: CAT then EAT breaks chain (ok, not error)",
  WA.validateWord("eat", rack, "T").ok && WA.validateWord("eat", rack, "T").chainKept === false);

// scoring
let s = WA.scoreWord("CAT", 0, false);
check("score CAT = (3+1+1) + 0 length, x1 = 5", s.total === 5, s);
s = WA.scoreWord("CAT", 0, true); // first chained word: chain 1 -> x2
check("score chained CAT x2 = 10", s.total === 10 && s.multiplier === 2, s);
s = WA.scoreWord("QUIZ", 3, true); // chain 4 -> x5 cap; Q10+U1+I1+Z10=22, volatile Q+Z=20, length +2 => 44*5=220
check("score QUIZ chain x5", s.total === 220 && s.multiplier === 5, s);
s = WA.scoreWord("CATS", 0, false);
check("score CATS length bonus", s.total === (3 + 1 + 1 + 1) + 2, s);
s = WA.scoreWord("BASKETS".slice(0, 7), 0, false); // 7-letter stone word if in dict; scoring only
check("stone bonus +50", s.stoneBonus === 50, s);

// full game simulation: brew a chain of words from real racks
(function simulate() {
  const rng = seededRng(42);
  const g = new WA.Game("zen", rng);
  let brewed = 0;
  for (let round = 0; round < 200 && !g.over; round++) {
    const options = WA.findPlayableWords(g.rack, g.catalyst);
    if (!options.length) { g.redraw(); continue; }
    // prefer a chained word (starts with catalyst) when possible
    const chained = g.catalyst ? options.filter((w) => w[0] === g.catalyst) : options;
    const pick = (chained.length ? chained : options).sort()[0];
    for (const ch of pick) {
      if (!g.typeLetter(ch)) { console.log("FAIL typeLetter " + pick + " rack " + g.rack); fail++; return; }
    }
    const r = g.brew();
    if (!r.ok) { console.log("FAIL brew " + pick + " reason " + r.reason + " rack " + g.rack); fail++; return; }
    brewed++;
  }
  check("zen game completes 10 brews", brewed === 10 && g.over, { brewed, over: g.over });
  check("zen game score > 0", g.score > 0, g.score);
  check("zen game recorded 10 words", g.wordsBrewed.length === 10);
  check("zen best chain recorded", g.bestChain >= 0);
  console.log("  simulated zen score: " + g.score + ", best word: " +
    (g.bestWord ? g.bestWord.word + " +" + g.bestWord.points : "none") +
    ", best chain: " + g.bestChain);
})();

// blitz timer
(function blitzTimer() {
  const g = new WA.Game("blitz", seededRng(7));
  check("blitz starts at 90s", g.timeLeft === 90);
  g.tick(10); // not started yet (no typing) -> no countdown
  check("blitz does not tick before first input", g.timeLeft === 90);
  g.typeLetter(g.rack[0]);
  g.tick(10);
  check("blitz ticks after start", g.timeLeft === 80, g.timeLeft);
  g.tick(80);
  check("blitz ends at 0", g.over && g.timeLeft === 0);
})();

// redraw resets chain
(function redrawTest() {
  const g = new WA.Game("zen", seededRng(99));
  const options = WA.findPlayableWords(g.rack, null);
  const pick = options.sort()[0];
  for (const ch of pick) g.typeLetter(ch);
  const r = g.brew();
  check("redraw test brewed first word", r.ok);
  check("catalyst set after brew", g.catalyst === pick[pick.length - 1]);
  g.redraw();
  check("redraw clears catalyst and chain", g.catalyst === null && g.chain === 0);
  check("redraw gives fresh playable rack", WA.hasPlayableWord(g.rack, null));
})();

// shuffle keeps the same multiset
(function shuffleTest() {
  const g = new WA.Game("zen", seededRng(5));
  const before = g.rack.slice().sort().join("");
  g.shuffle();
  check("shuffle preserves tiles", g.rack.slice().sort().join("") === before);
})();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
