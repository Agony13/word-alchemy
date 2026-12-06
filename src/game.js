/* Word Alchemy — Cauldron Chain
 *
 * A word game with one fresh twist: the chain.
 * You brew words from 7 letter tiles. The LAST letter of the word you just
 * brewed becomes the CATALYST: your next word must START with that letter to
 * keep the chain alive, and every chained word raises the score multiplier
 * (x2, x3, x4, x5). Break the chain and the multiplier resets — but you may
 * always brew any word to escape a dead end. Brew a word with all 7 tiles
 * and you forge the Philosopher's Stone (+50).
 *
 * Pure logic lives here with no DOM dependency (so node can test it);
 * the UI wiring at the bottom only runs when `document` exists.
 * In the shipped index.html, WORDS is inlined above this script.
 */
(function (root) {
  "use strict";

  var DICT = typeof WORDS !== "undefined" ? WORDS : [];
  var WORD_SET = null;
  function wordSet() {
    if (!WORD_SET) WORD_SET = new Set(DICT);
    return WORD_SET;
  }

  var LETTER_VALUES = {
    A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
    M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
    Y: 4, Z: 10,
  };
  var VOLATILE = { J: true, Q: true, X: true, Z: true }; // volatile reagents: double value
  var VOWELS = { A: true, E: true, I: true, O: true, U: true };
  var RACK_SIZE = 7;
  var MIN_WORD_LEN = 3;
  var MAX_CHAIN_MULT = 5;
  var STONE_BONUS = 50; // using all 7 tiles in one word
  var BLITZ_SECONDS = 90;
  var ZEN_TARGET_WORDS = 10;

  // Scrabble-like tile bag (frequency counts, 98 tiles).
  var BAG = (function () {
    var counts = {
      A: 9, B: 2, C: 2, D: 4, E: 12, F: 2, G: 3, H: 2, I: 9, J: 1, K: 1,
      L: 4, M: 2, N: 6, O: 8, P: 2, Q: 1, R: 6, S: 4, T: 6, U: 4, V: 2,
      W: 2, X: 1, Y: 2, Z: 1,
    };
    var bag = [];
    Object.keys(counts).forEach(function (ch) {
      for (var i = 0; i < counts[ch]; i++) bag.push(ch);
    });
    return bag;
  })();

  function drawTile(rng) {
    return BAG[Math.floor(rng() * BAG.length)];
  }

  function countVowels(rack) {
    var n = 0;
    rack.forEach(function (ch) { if (VOWELS[ch]) n++; });
    return n;
  }

  // Multiset test: can `word` be spelled from the tiles in `rack`?
  function canForm(word, rack) {
    var pool = {};
    rack.forEach(function (ch) { pool[ch] = (pool[ch] || 0) + 1; });
    for (var i = 0; i < word.length; i++) {
      var ch = word[i];
      if (!pool[ch]) return false;
      pool[ch]--;
    }
    return true;
  }

  // All dictionary words playable from this rack (optionally chained).
  function findPlayableWords(rack, catalyst) {
    var out = [];
    for (var i = 0; i < DICT.length; i++) {
      var w = DICT[i].toUpperCase();
      if (catalyst && w[0] !== catalyst) continue;
      if (canForm(w, rack)) out.push(w);
    }
    return out;
  }

  function hasPlayableWord(rack, catalyst) {
    return findPlayableWords(rack, catalyst).length > 0;
  }

  // A rack is worth playing with: at least 2 vowels and a few options.
  function drawRack(rng) {
    rng = rng || Math.random;
    var rack, guard = 0;
    do {
      rack = [];
      for (var i = 0; i < RACK_SIZE; i++) rack.push(drawTile(rng));
      guard++;
    } while (
      guard < 200 &&
      (countVowels(rack) < 2 || findPlayableWords(rack, null).length < 3)
    );
    return rack;
  }

  function refillRack(rack, used, rng) {
    rng = rng || Math.random;
    var pool = {};
    used.forEach(function (ch) { pool[ch] = (pool[ch] || 0) + 1; });
    var next = rack.map(function (ch) {
      if (pool[ch]) { pool[ch]--; return drawTile(rng); }
      return ch;
    });
    var guard = 0;
    while (guard < 200 && countVowels(next) < 2) {
      // swap one consonant for a vowel so the rack never starves
      var idx = next.findIndex(function (c) { return !VOWELS[c]; });
      if (idx < 0) break;
      next[idx] = "AEIOU"[Math.floor(rng() * 5)];
      guard++;
    }
    return next;
  }

  // Validate a candidate word. Chain breaks are legal (they just reset the
  // multiplier), so validation reports `chainKept` instead of rejecting.
  function validateWord(raw, rack, catalyst) {
    var word = (raw || "").toUpperCase().replace(/[^A-Z]/g, "");
    if (word.length < MIN_WORD_LEN)
      return { ok: false, word: word, reason: "too-short" };
    if (!wordSet().has(word.toLowerCase()))
      return { ok: false, word: word, reason: "not-in-dict" };
    if (!canForm(word, rack))
      return { ok: false, word: word, reason: "not-in-rack" };
    return {
      ok: true,
      word: word,
      chainKept: !catalyst || word[0] === catalyst,
      isStone: word.length === RACK_SIZE,
    };
  }

  // Score one brewed word. `chain` = current chain length BEFORE this word
  // (0 = no chain yet). Multiplier grows with the chain, capped at x5.
  function scoreWord(word, chain, chainKept) {
    var base = 0, volatileBonus = 0;
    for (var i = 0; i < word.length; i++) {
      var v = LETTER_VALUES[word[i]] || 1;
      base += v;
      if (VOLATILE[word[i]]) volatileBonus += v; // volatile reagents pay double
    }
    var lengthBonus = 2 * Math.max(0, word.length - MIN_WORD_LEN);
    var isStone = word.length === RACK_SIZE;
    var stoneBonus = isStone ? STONE_BONUS : 0;
    var newChain = chainKept ? chain + 1 : 0;
    // First chained word doubles: multiplier = 1 + chain steps, capped.
    var multiplier = chainKept ? Math.min(1 + newChain, MAX_CHAIN_MULT) : 1;
    var subtotal = base + lengthBonus + volatileBonus + stoneBonus;
    return {
      base: base,
      lengthBonus: lengthBonus,
      volatileBonus: volatileBonus,
      stoneBonus: stoneBonus,
      multiplier: multiplier,
      chain: newChain,
      total: subtotal * multiplier,
    };
  }

  /* ---------------- Game state machine ---------------- */

  function Game(mode, rng) {
    this.mode = mode || "blitz"; // "blitz" | "zen"
    this.rng = rng || Math.random;
    this.rack = drawRack(this.rng);
    this.current = "";
    this.catalyst = null; // last letter of last brewed word
    this.chain = 0;
    this.score = 0;
    this.wordsBrewed = []; // [{word, points, chainKept, isStone}]
    this.bestWord = null;
    this.bestChain = 0;
    this.timeLeft = this.mode === "blitz" ? BLITZ_SECONDS : null;
    this.over = false;
    this.started = false;
  }

  Game.prototype.canType = function (ch) {
    if (this.over) return false;
    var pool = {};
    this.rack.forEach(function (c) { pool[c] = (pool[c] || 0) + 1; });
    for (var i = 0; i < this.current.length; i++) pool[this.current[i]]--;
    return (pool[ch] || 0) > 0;
  };

  Game.prototype.typeLetter = function (ch) {
    ch = (ch || "").toUpperCase();
    if (!/^[A-Z]$/.test(ch)) return false;
    if (!this.canType(ch)) return false;
    if (this.current.length >= RACK_SIZE) return false;
    this.current += ch;
    this.started = true;
    return true;
  };

  Game.prototype.backspace = function () {
    if (!this.current.length) return false;
    this.current = this.current.slice(0, -1);
    return true;
  };

  Game.prototype.clearCurrent = function () {
    this.current = "";
  };

  Game.prototype.shuffle = function () {
    for (var i = this.rack.length - 1; i > 0; i--) {
      var j = Math.floor(this.rng() * (i + 1));
      var t = this.rack[i]; this.rack[i] = this.rack[j]; this.rack[j] = t;
    }
  };

  // Swap the whole rack for a fresh one; the chain is broken by the swap.
  Game.prototype.redraw = function () {
    if (this.over) return false;
    this.rack = drawRack(this.rng);
    this.current = "";
    this.catalyst = null;
    this.chain = 0;
    return true;
  };

  Game.prototype.brew = function () {
    if (this.over) return { ok: false, reason: "game-over" };
    var v = validateWord(this.current, this.rack, this.catalyst);
    if (!v.ok) return v;
    var s = scoreWord(v.word, this.chain, v.chainKept);
    this.score += s.total;
    this.chain = s.chain;
    if (this.chain > this.bestChain) this.bestChain = this.chain;
    var entry = {
      word: v.word, points: s.total, chainKept: v.chainKept,
      isStone: v.isStone, multiplier: s.multiplier,
    };
    this.wordsBrewed.push(entry);
    if (!this.bestWord || s.total > this.bestWord.points) this.bestWord = entry;
    this.catalyst = v.word[v.word.length - 1];
    this.rack = refillRack(this.rack, v.word.split(""), this.rng);
    this.current = "";
    if (this.mode === "zen" && this.wordsBrewed.length >= ZEN_TARGET_WORDS)
      this.over = true;
    return {
      ok: true, word: v.word, score: s, chainKept: v.chainKept,
      isStone: v.isStone, totalScore: this.score,
      stuck: !this.over && !hasPlayableWord(this.rack, null),
    };
  };

  Game.prototype.tick = function (dtSeconds) {
    if (this.over || this.mode !== "blitz" || !this.started) return;
    this.timeLeft -= dtSeconds;
    if (this.timeLeft <= 0) { this.timeLeft = 0; this.over = true; }
  };

  Game.prototype.wordsLeft = function () {
    return this.mode === "zen" ? ZEN_TARGET_WORDS - this.wordsBrewed.length : null;
  };

  /* ---------------- UI (browser only) ---------------- */

  var $ = function (id) { return document.getElementById(id); };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  // Tiny WebAudio blips; created lazily on first user gesture.
  var AudioFX = {
    ctx: null, muted: false,
    ensure: function () {
      if (!this.ctx) {
        try {
          var AC = window.AudioContext || window.webkitAudioContext;
          this.ctx = new AC();
        } catch (e) { this.ctx = null; }
      }
      if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    },
    tone: function (freq, dur, type, gain) {
      if (this.muted || !this.ctx) return;
      try {
        var o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = type || "sine"; o.frequency.value = freq;
        g.gain.setValueAtTime(gain || 0.08, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
        o.connect(g); g.connect(this.ctx.destination);
        o.start(); o.stop(this.ctx.currentTime + dur);
      } catch (e) { /* audio is decoration, never fatal */ }
    },
    click: function () { this.tone(520, 0.06, "triangle", 0.05); },
    brew: function () { this.tone(660, 0.09, "sine", 0.08); this.tone(880, 0.12, "sine", 0.06); },
    stone: function () { var self = this; [523, 659, 784, 1046].forEach(function (f, i) {
      setTimeout(function () { self.tone(f, 0.14, "sine", 0.09); }, i * 70); }); },
    error: function () { this.tone(160, 0.15, "sawtooth", 0.05); },
  };

  var ERROR_TEXT = {
    "too-short": "Too short — brew words of 3 letters or more.",
    "not-in-dict": "Not in the cauldron's lexicon. Try another word.",
    "not-in-rack": "Those letters aren't on your rack.",
    "game-over": "The cauldron has cooled — start a new game.",
  };

  function initGame() {
    var mode = "blitz";
    var game = new Game(mode);
    var timerId = null;
    var lastTick = null;

    function fmtTime(s) {
      s = Math.max(0, Math.ceil(s));
      return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    }

    function render() {
      $("score").textContent = game.score;
      $("chain").textContent = game.chain > 0 ? "x" + Math.min(1 + game.chain, MAX_CHAIN_MULT) + "  ·  chain " + game.chain : "—";
      $("best").textContent = loadBest();
      if (game.mode === "blitz") {
        $("time-label").textContent = "Time";
        $("time").textContent = fmtTime(game.timeLeft);
        $("time").classList.toggle("urgent", game.timeLeft <= 10 && game.started);
      } else {
        $("time-label").textContent = "Potions left";
        $("time").textContent = game.wordsLeft();
        $("time").classList.remove("urgent");
      }
      $("catalyst").textContent = game.catalyst
        ? "Catalyst: next word must start with " + game.catalyst + " to keep the chain"
        : "First word is free — any word from your rack.";
      // rack tiles
      var rackEl = $("rack");
      rackEl.innerHTML = "";
      var used = {};
      game.current.split("").forEach(function (c) { used[c] = (used[c] || 0) + 1; });
      var seen = {};
      game.rack.forEach(function (ch) {
        seen[ch] = (seen[ch] || 0) + 1;
        var spent = seen[ch] <= (used[ch] || 0);
        var tile = el("button", "tile" + (spent ? " spent" : "") + (VOLATILE[ch] ? " volatile" : ""), ch);
        tile.type = "button";
        tile.disabled = spent || game.over;
        tile.setAttribute("aria-label", "letter " + ch);
        tile.onclick = function () { AudioFX.ensure(); onType(ch); };
        rackEl.appendChild(tile);
      });
      // current word
      var cur = $("current-word");
      cur.innerHTML = "";
      if (!game.current) {
        cur.appendChild(el("span", "placeholder", game.over ? "—" : "Type or tap letters…"));
      } else {
        game.current.split("").forEach(function (c) {
          cur.appendChild(el("span", "cur-letter" + (VOLATILE[c] ? " volatile" : ""), c));
        });
      }
      $("brew-btn").disabled = game.over || game.current.length < MIN_WORD_LEN;
      $("redraw-btn").disabled = game.over;
      $("shuffle-btn").disabled = game.over;
      // end screen
      if (game.over) {
        $("end-screen").classList.remove("hidden");
        $("end-score").textContent = game.score;
        $("end-words").textContent = game.wordsBrewed.length;
        $("end-best-word").textContent = game.bestWord
          ? game.bestWord.word + " (+" + game.bestWord.points + ")" : "—";
        $("end-best-chain").textContent = game.bestChain;
        $("end-note").textContent = game.mode === "blitz"
          ? "Time's up — the cauldron has cooled."
          : "Ten potions brewed. The cauldron rests.";
        saveBest(game.score);
        $("best").textContent = loadBest();
        if (timerId) { clearInterval(timerId); timerId = null; }
      }
    }

    function say(text, kind) {
      var m = $("message");
      m.textContent = text;
      m.className = "message" + (kind ? " " + kind : "");
    }

    function logBrew(entry) {
      var log = $("history");
      var row = el("div", "history-row");
      row.appendChild(el("span", "history-word", entry.word));
      row.appendChild(el("span", "history-points", "+" + entry.points));
      if (entry.isStone) row.appendChild(el("span", "history-tag stone-tag", "PHILOSOPHER'S STONE"));
      else if (entry.chainKept && entry.multiplier > 1)
        row.appendChild(el("span", "history-tag", "chain x" + entry.multiplier));
      else if (!entry.chainKept)
        row.appendChild(el("span", "history-tag dim", "chain broken"));
      log.prepend(row);
      while (log.children.length > 8) log.removeChild(log.lastChild);
    }

    function onType(ch) {
      if (game.over) return;
      if (game.typeLetter(ch)) { AudioFX.click(); render(); }
    }

    function onBrew() {
      if (game.over) return;
      var r = game.brew();
      if (!r.ok) {
        AudioFX.error();
        say(ERROR_TEXT[r.reason] || "That word won't brew.", "error");
        render();
        return;
      }
      if (r.isStone) AudioFX.stone(); else AudioFX.brew();
      var parts = [];
      if (r.score.base) parts.push("letters " + r.score.base);
      if (r.score.lengthBonus) parts.push("length +" + r.score.lengthBonus);
      if (r.score.volatileBonus) parts.push("volatile +" + r.score.volatileBonus);
      if (r.score.stoneBonus) parts.push("STONE +" + r.score.stoneBonus);
      var msg = "Brewed " + r.word + " for +" + r.score.total;
      if (r.score.multiplier > 1) msg += "  (chain x" + r.score.multiplier + ")";
      msg += " — " + parts.join(", ") + ".";
      if (!r.chainKept) msg += " Chain broken — the next word starts a new chain.";
      if (r.isStone) msg = "PHILOSOPHER'S STONE! " + msg;
      say(msg, r.isStone ? "stone" : "good");
      logBrew({ word: r.word, points: r.score.total, chainKept: r.chainKept,
                isStone: r.isStone, multiplier: r.score.multiplier });
      if (r.stuck) say("No word can be brewed from this rack — hit Redraw for fresh tiles.", "warn");
      render();
    }

    function startTimer() {
      if (timerId) return;
      lastTick = Date.now();
      timerId = setInterval(function () {
        var now = Date.now();
        game.tick((now - lastTick) / 1000);
        lastTick = now;
        render();
        if (game.over) { clearInterval(timerId); timerId = null; }
      }, 250);
    }

    function newGame(mode) {
      game = new Game(mode);
      if (timerId) { clearInterval(timerId); timerId = null; }
      $("history").innerHTML = "";
      $("end-screen").classList.add("hidden");
      document.querySelectorAll(".mode-btn").forEach(function (b) {
        b.classList.toggle("active", b.dataset.mode === mode);
      });
      say(mode === "blitz"
        ? "90 seconds on the clock. Brew words, chain the last letter, chase the Stone."
        : "No clock — brew 10 potions. Same chain rules, same Stone.", "");
      render();
    }

    function loadBest() {
      try { return parseInt(window.localStorage.getItem("wordAlchemyBest") || "0", 10) || 0; }
      catch (e) { return 0; }
    }
    function saveBest(score) {
      try {
        var prev = loadBest();
        if (score > prev) window.localStorage.setItem("wordAlchemyBest", String(score));
      } catch (e) { /* private mode: best score just isn't kept */ }
    }

    // wire controls
    $("brew-btn").onclick = function () { AudioFX.ensure(); onBrew(); };
    $("shuffle-btn").onclick = function () {
      AudioFX.ensure(); if (game.over) return;
      game.shuffle(); AudioFX.click(); render();
    };
    $("redraw-btn").onclick = function () {
      AudioFX.ensure(); if (game.over) return;
      game.redraw(); say("Fresh tiles. The chain resets — first word is free again.", "warn"); render();
    };
    $("backspace-btn").onclick = function () { AudioFX.ensure(); game.backspace(); render(); };
    $("clear-btn").onclick = function () { AudioFX.ensure(); game.clearCurrent(); render(); };
    $("mute-btn").onclick = function () {
      AudioFX.ensure(); AudioFX.muted = !AudioFX.muted;
      $("mute-btn").textContent = AudioFX.muted ? "Sound: off" : "Sound: on";
    };
    $("again-btn").onclick = function () { AudioFX.ensure(); newGame(game.mode); };
    document.querySelectorAll(".mode-btn").forEach(function (b) {
      b.onclick = function () { AudioFX.ensure(); newGame(b.dataset.mode); };
    });
    document.addEventListener("keydown", function (e) {
      if (game.over) return;
      if (e.key === "Enter") { AudioFX.ensure(); onBrew(); }
      else if (e.key === "Backspace") { game.backspace(); render(); }
      else if (e.key === "Escape") { game.clearCurrent(); render(); }
      else if (/^[a-zA-Z]$/.test(e.key)) { AudioFX.ensure(); onType(e.key); startTimer(); }
    });
    document.addEventListener("pointerdown", function once() {
      AudioFX.ensure(); startTimer();
      document.removeEventListener("pointerdown", once);
    });
    newGame("blitz");
  }

  var api = {
    Game: Game, drawRack: drawRack, refillRack: refillRack,
    canForm: canForm, findPlayableWords: findPlayableWords,
    hasPlayableWord: hasPlayableWord, validateWord: validateWord,
    scoreWord: scoreWord, LETTER_VALUES: LETTER_VALUES,
    RACK_SIZE: RACK_SIZE, BLITZ_SECONDS: BLITZ_SECONDS,
    ZEN_TARGET_WORDS: ZEN_TARGET_WORDS, STONE_BONUS: STONE_BONUS,
    setDictionary: function (words) { DICT = words; WORD_SET = null; },
    wordCount: function () { return DICT.length; },
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else {
    root.WordAlchemy = api;
    if (typeof document !== "undefined") {
      if (document.readyState === "loading")
        document.addEventListener("DOMContentLoaded", initGame);
      else initGame();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
