# Version 26 — response times and remaining device checks

## Measured CPU improvement

`npm run audit:performance` runs two passes through 72 representative winning routes: levels 1, 4, 7, 22, 35, 49, 70, 98, 126, 154, 182 and 200 in all modes and both layouts. Before every action it computes the visible counters and a hint, then runs the actual engine. Both the Version 25 baseline and Version 26 completed 144 quests / 686 actions with identical opening and final fingerprints.

| CPU operation | V25 median / 95th / maximum (ms) | V26 median / 95th / maximum (ms) |
|---|---|---|
| Quest opening | 6.57 / 19.14 / 35.88 | 2.16 / 6.35 / 15.60 |
| Board counters | 5.07 / 10.00 / 12.18 | 0.23 / 0.53 / 1.48 |
| Hint selection | 5.20 / 10.14 / 11.86 | 0.31 / 0.96 / 3.25 |
| Move, refills and cascades | 18.87 / 232.73 / 8244.35 | 3.14 / 51.69 / 606.04 |

The complete local run took 96.4 seconds before and 11.1 seconds after. These are observations on this Windows computer using Node, excluding DOM work and animation waits. Background load and garbage collection vary; these are not Android frame rates or latency guarantees. The slowest remaining sample is a final-level emergency refresh, so a physical low-end phone check remains important.

The changes are computational: scan only the rows/columns touched by a proposed swap, build each line once, retain up to 2,048 dictionary-span entries, and reuse quest-constant word eligibility. They do not change accepted words, match ordering, longer-word ownership, refills, random consumption, scoring or route outcomes. The line cache retains no game boards or saves; returned matches are fresh copies. Its fixed bound prevents its size growing with every quest.

After forced collection, the sampled engine heap settled around 13.3–13.6 MiB in the later samples. This does not establish browser DOM/audio memory behaviour or absence of all leaks. Raw records: `session-performance-v25-baseline.json` and `session-performance.json`.

## Browser checks

- At 360×700, the compact crossing-word fixture previewed “MAKE RIVERS + IRON” and “Swap V with I right”. One swap showed both words, then retained their 360 + 140 points in the strip. It used exactly one move and completed the two-word objective.
- The board stayed 312.67×312.69 px before and after. Browser error logs were empty. Settings' status read Version 26 / update check complete. The previous localhost QA save and viewport were restored; the user's 127.0.0.1 save was not played.
- Desktop Chrome offline launch, actual swap/cascade, new lazy-loaded definition and reload/resume passed. Its real Windows file picker, backup review, restore and undo passed. Details are recorded in `playtest-v25.md`.

## Still requires people or hardware

Physical Android touch, installation, offline app reopening, frame smoothness and a first-time player's unaided understanding and enjoyment remain unverified. Use the separate practice voyage; do not infer enjoyment or retention from automated routes.
