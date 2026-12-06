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

- Game: **Word Alchemy — Cauldron Chain**, single self-contained `game/index.html`
  (116,903 bytes, zero external references). Two modes (Blitz 90s, Zen 10
  potions), catalyst-chain multiplier (x2–x5), volatile reagents J/Q/X/Z at
  double value, Philosopher's Stone +50 for a 7-tile word, shuffle/redraw,
  keyboard + tap input, WebAudio blips with mute, best score in localStorage.
  (Moved from the repo root into `game/` during the hand-in restructure below;
  rebuilt byte-identical apart from the footer path.)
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

## Restructure for the hand-in (Sun 2026-12-06 ~02:30 CST)

The first `check` of the bundle (commit `b479abd`) failed 3 checks, so the
entry was restructured in a second agent session (same make.fun watch
lineage) and re-committed as `aa4aa6c`:

- `index.html` moved to `game/index.html`; `build.py` and `test/test-game.js`
  retargeted; rebuild verified byte-identical apart from the footer path
  ("Open game/index.html and play").
- `main.ts` added at the root (node22): copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.
  Its logic is identical to the kit starter's `main.ts` — only the header
  comment describes Word Alchemy (verified with `diff`).
- `vendor/makefun-game.ts` copied unchanged from the bounty kit
  (sha256 `dc671875…6129`, matches the kit manifest).
- MIT `LICENSE` added, carrying `SPDX-License-Identifier: MIT`.
- `README.md` rewritten from the kit template (3 live make.fun badges, run
  instructions, footer) with the game rules and file table below. The badges
  guess owner `Agony13` / repo `word-alchemy` — correct them once the public
  repo exists.
- `screenshots/` added: 3 real headless-Chrome renders
  (`/opt/meta-chromium/chrome` + CDP, script kept outside the repo at
  `~/workspace/goals/goal/hidden_files/make-fun/capture-screenshots.mjs`),
  1280x663, each under the 256 KiB cap — 1-start (Blitz, fresh rack),
  2-play (brewed AQUA for +50, chain x2, catalyst A), 3-zen (Zen mode,
  10 potions left). All three were opened and eyeballed: real game, no
  blank or error page. (Chrome note: this Meta build refuses to start
  without a WebGL domain policy file — header
  `hatch-webgl-allowed-domains-v1` + a sorted registrable domain, passed
  with `--hatch-webgl-allowed-domains-file` and its SHA-256.)

Verification of the restructured entry (this session):

- `node test/test-game.js`: 93/93 passed again after the move.
- `MAKEFUN_OUTPUT_DIR=out node main.ts`: exit 0, `dossier.json` written
  (schema `makefun/dossier/v1`, cover 0, 3 images, no refusals).
- `check` against `aa4aa6c` with the (stale, build-session-only) bundle:
  **14 passed, 0 failed**, 5 skipped, 5 at submission — `license_osi`,
  `entrypoint` and `thinking_reproduces` (88.9% of counted lines) now pass.
  The final bundle must be regenerated from both sessions (build session
  `ddee4b77` + this session `7e318224`) with `--no-discover`, after this
  session ends so its usage rows are written; then `check` again.
- The stale bundle was moved aside to
  `~/workspace/goals/goal/hidden_files/make-fun/transcripts-b479abd.tar.gz`
  so it cannot be mistaken for the final one.

## Still to do (daytime run / owner)

- [ ] Create a public GitHub repo and push this directory (connector cannot
      create repos — 403 earlier; use the web UI, as for muse-dsh-memory-sync).
      The repo must be created after 2026-12-02T19:40:12Z (it will be) and
      its owner must be the make.fun account's GitHub login, or the commit
      must carry `.makefun/owner.json` naming one of the account's wallets.
- [x] Download the makefun kit, run `bundle --dry-run` / `bundle` from the
      recorded sessions of this build, and `check` the bundle. (Done this
      session; final re-bundle by the parent agent after this session ends,
      then `check` again.)
- [ ] Report to the user (deferred to the next daytime run per the night
      rule): title, prize, deadline in CST, entry location, and that only
      his own OKX-wallet signature on the site is left.
- [ ] Nothing was submitted, entered or signed in this run. No wallet keys,
      seed phrase or password was asked for or used.
