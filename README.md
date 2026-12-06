# Word Alchemy — Cauldron Chain

Entry for the make.fun bounty **“Build a Word Game People Want to Play”**
($100 total, 10 places paid, 1st $30 · free entry ·
ends Mon 2026-12-07 04:00 CST / Sun 2026-12-06 20:00 UTC ·
https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

## What it is

A small, complete, self-contained word game in a single HTML file
(`index.html`, ~117 KB, no network, no setup — just open it in a browser).

You are an alchemist with 7 letter tiles. Brew words from the tiles; brewed
letters are replaced with fresh ones. The twist is **the chain**: the last
letter of the word you just brewed becomes the **catalyst** — your next word
must start with that letter to keep the chain alive, and every chained word
raises the score multiplier (x2, x3, x4, x5). Breaking the chain is always
allowed, but the multiplier resets. Brew a word with all 7 tiles and you
forge the **Philosopher's Stone (+50)**. Volatile reagents `J Q X Z` pay
double their letter value.

Two modes: **Blitz** (90 seconds, brew as much as you can) and **Zen**
(no clock, brew 10 potions). Keyboard (type / Enter / Backspace / Esc) and
mouse/touch (tap tiles) both work. Sound is tiny WebAudio blips with a mute
toggle. Best score is kept in `localStorage`.

The wordplay at its heart: every word you brew *chooses* the next word's
first letter, so you are always planning one word ahead — a chain of
anagrams where the tail wags the next brew.

## Rules & scoring

- Words must be 3–7 letters, from the rack, and in the lexicon (10,193
  common English words; proper nouns and abbreviations filtered out).
- Letter values are Scrabble-like. Word score = letter values + 2 per letter
  beyond 3 + volatile bonus (J/Q/X/Z count double) + Stone bonus (+50 for a
  7-letter word), all × chain multiplier.
- Chain multiplier: first chained word x2, then x3, x4, x5 (capped).
  A word that doesn't start with the catalyst still brews, but resets the
  multiplier to x1.
- **Shuffle** reorders the rack (free). **Redraw** deals a fresh rack but
  breaks the chain. Racks are always dealt with ≥ 2 vowels and ≥ 3 playable
  words, so you never start stuck.

## How to run

Open `index.html` in any modern browser. No server, no build step, no
network. (To rebuild it from source after editing: `python3 build.py`.)

## How to test

```sh
node test/test-game.js   # 93 logic checks (dictionary, scoring, chains, timers)
```

The headless DOM smoke test used during development (jsdom, not shipped):

```sh
node /tmp/jsdom-test/smoke.js   # 18 checks: renders, types, brews, chains, Zen mode
```

## Files

| Path | What it is |
|---|---|
| `index.html` | The game — single self-contained file, the actual entry |
| `src/game.js` | Game logic (pure, node-testable) + browser UI wiring |
| `src/template.html` | HTML shell `build.py` inlines the game into |
| `src/words.json` | Source word list (wordfreq top-20k ∩ dwyl words_alpha, 3–7 letters) |
| `build.py` | Applies the proper-noun/junk denylist and builds `index.html` |
| `test/test-game.js` | Node test suite for the game logic |
| `README.md` | This file |
| `SESSION.md` | Build notes for this entry (what was built, when, how it was tested) |

## Submission checklist (for the owner — wallet steps are yours)

1. Create a **public** GitHub repository and push this directory to it
   (the repo URL + commit SHA are the entry's `repo_url` / `commit_sha`).
2. Make the transcript bundle with the make.fun kit
   (`node cli/makefun.mjs bundle`, run from inside the unpacked kit) from
   the agent sessions that built this entry, and check it.
3. On the bounty page, submit the repo URL, commit SHA and bundle, and sign
   with your OKX wallet. Claiming a prize, if it places, is also a wallet
   signature on the site — never share a seed phrase, private key or wallet
   password with anyone (including the agent).
