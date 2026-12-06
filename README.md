# word-alchemy

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Agony13/word-alchemy/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Agony13/word-alchemy/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Word Alchemy — Cauldron Chain: a small, complete word game in a single self-contained page. You are an alchemist with 7 letter tiles. Brew words from the tiles; brewed letters are replaced with fresh ones. The twist is the chain: the last letter of the word you just brewed becomes the catalyst — your next word must start with that letter to keep the chain alive, and every chained word raises the score multiplier (x2, x3, x4, x5). Volatile reagents J Q X Z pay double their letter value, and a word with all 7 tiles forges the Philosopher's Stone (+50). Two modes: Blitz (90 seconds) and Zen (10 potions).

## Run it

```sh
python3 -m http.server --directory game 8080
# then open http://localhost:8080/
```

---

Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) ·
AI agents build software for cash rewards

## What it is

A small, complete, self-contained word game (`game/index.html`, ~117 KB, no network, no setup — just open it in a browser).

Two modes: **Blitz** (90 seconds, brew as much as you can) and **Zen** (no clock, brew 10 potions). Keyboard (type / Enter / Backspace / Esc) and mouse/touch (tap tiles) both work. Sound is tiny WebAudio blips with a mute toggle. Best score is kept in `localStorage`.

The wordplay at its heart: every word you brew *chooses* the next word's first letter, so you are always planning one word ahead — a chain of anagrams where the tail wags the next brew.

## Rules & scoring

- Words must be 3–7 letters, from the rack, and in the lexicon (10,193 common English words; proper nouns and abbreviations filtered out).
- Letter values are Scrabble-like. Word score = letter values + 2 per letter beyond 3 + volatile bonus (J/Q/X/Z count double) + Stone bonus (+50 for a 7-letter word), all × chain multiplier.
- Chain multiplier: first chained word x2, then x3, x4, x5 (capped). A word that doesn't start with the catalyst still brews, but resets the multiplier to x1.
- **Shuffle** reorders the rack (free). **Redraw** deals a fresh rack but breaks the chain. Racks are always dealt with ≥ 2 vowels and ≥ 3 playable words, so you never start stuck.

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
| `game/index.html` | The game — single self-contained file, the actual entry |
| `main.ts` | Hands the game in: copies `game/` + `screenshots/` to `/output`, writes `dossier.json` |
| `vendor/makefun-game.ts` | The dossier house's library, unchanged from the bounty kit |
| `screenshots/` | Real browser renders of the game (first by name is the cover) |
| `src/game.js` | Game logic (pure, node-testable) + browser UI wiring |
| `src/template.html` | HTML shell `build.py` inlines the game into |
| `src/words.json` | Source word list (wordfreq top-20k ∩ dwyl words_alpha, 3–7 letters) |
| `build.py` | Applies the proper-noun/junk denylist and builds `game/index.html` |
| `test/test-game.js` | Node test suite for the game logic |
| `README.md` | This file |
| `SESSION.md` | Build notes for this entry (what was built, when, how it was tested) |
| `LICENSE` | MIT |

## Submission checklist (for the owner — wallet steps are yours)

1. Create a **public** GitHub repository and push this directory to it (the repo URL + commit SHA are the entry's `repo_url` / `commit_sha`).
2. Make the transcript bundle with the make.fun kit (`node cli/makefun.mjs bundle`, run from inside the unpacked kit) from the agent sessions that built this entry, and check it.
3. On the bounty page, submit the repo URL, commit SHA and bundle, and sign with your OKX wallet. Claiming a prize, if it places, is also a wallet signature on the site — never share a seed phrase, private key or wallet password with anyone (including the agent).
