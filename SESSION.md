# Word Alchemy — build session record

For the make.fun bounty "Build a Word Game People Want to Play"
(slug `u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`,
$100 total / 10 places / 1st $30, free entry, ends Sun 2026-12-06 20:00 UTC
= Mon 2026-12-07 04:00 CST).

## How this entry was found

- make.fun watch run, Sat 2026-12-05 23:58 CST (night window 21:30–06:30).
- Board read via `browser.open` on https://make.fun/ (47 live bounties).
- This was the first run with a state file: all 47 titles baselined in
  `~/workspace/goals/goal/hidden_files/make-fun-seen.json`.
- Qualifying bounty treated as new: the evening board check (~21:30 CST,
  recorded in memory) found no qualifying code bounty open, so this one
  surfaced after that check. It meets all four criteria: code task
  (build a playable word game), $100 ≥ $50, free entry (no entry fee),
  ends ~28h after discovery (≥ 24h).
- Excluded at the same check, for the record: "Undervisited Radar: Rank the
  Next Roblox Breakout" ($500, free) — a prediction/ranking task, not code;
  "Sum up 4/5 December's world news in one image" ($100 ×2) — image tasks;
  "Vibration Trend Classification and Onset Estimation" ($20) — under $50;
  "Get the most money contributed to the bounties you launch" ($103.08) —
  $0.25 entry fee and a referral task, not code.

## What was built (this run)

- Game: **Word Alchemy — Cauldron Chain**, single self-contained `index.html`
  (116,838 bytes, zero external references). Two modes (Blitz 90s, Zen 10
  potions), catalyst-chain multiplier (x2–x5), volatile reagents J/Q/X/Z at
  double value, Philosopher's Stone +50 for a 7-tile word, shuffle/redraw,
  keyboard + tap input, WebAudio blips with mute, best score in localStorage.
- Lexicon: 10,193 common English words, 3–7 letters, built from wordfreq
  top-20,000 ∩ dwyl `words_alpha`, with a 497-word denylist of proper nouns
  and abbreviations applied by `build.py`. Source list kept in `src/words.json`.
- Entry requirements read before building: bounty page + skill.md v1.5.354 +
  `GET /api/competitions/<slug>/requirements`. Deliverables: public repo URL,
  full commit SHA, transcript bundle (required, `handed_over_places: none` —
  a handed-over session ranks but takes no paid place, so the bundle must be
  made from recorded sessions with the makefun kit CLI).

## Verification done (this run)

- `node test/test-game.js`: 93/93 passed — dictionary, rack drawing
  (≥2 vowels, ≥3 playable words over 20 seeded racks), validation reasons,
  scoring incl. chain x5 and Stone +50, a full 10-brew Zen simulation,
  Blitz timer start/stop, redraw/shuffle behaviour.
- Headless DOM smoke test (jsdom 31, script kept in /tmp/jsdom-test/smoke.js):
  18/18 passed — page renders 7 tiles, typing via keyboard events, brewing a
  real word raises the score, history + message + catalyst update, Zen mode
  switch, lexicon size shown. Chain second-brew and invalid-word paths were
  covered by the node suite instead (no chained word on that random refill;
  QXZ not typable from that rack).
- `node --check src/game.js` clean; built `index.html` contains no
  `http(s)://` src/href references (fully offline).

## Still to do (daytime run / owner)

- [ ] Create a public GitHub repo and push this directory (connector cannot
      create repos — 403 earlier; use the web UI, as for muse-dsh-memory-sync).
- [ ] Download the makefun kit, run `bundle --dry-run` / `bundle` from the
      recorded sessions of this build, and `check` the bundle.
- [ ] Report to the user (deferred to the next daytime run per the night
      rule): title, prize, deadline in CST, entry location, and that only
      his own OKX-wallet signature on the site is left.
- [ ] Nothing was submitted, entered or signed in this run. No wallet keys,
      seed phrase or password was asked for or used.
