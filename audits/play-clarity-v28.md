# Version 28: previews, quest goals and board continuity

Checked 13 December 2026. This release implements the first three priorities from the Version 27 review.

## Word previews

Selecting a stone with Scout enabled previews a legal familiar-word swap directly on the board. A continuous outline follows every matched word, and small original letters plus larger prospective letters distinguish the proposed exchange from a committed move. RVIERS therefore visibly previews RIVERS. Alternative word/direction buttons change only the preview. Dragging previews the actual proposed neighbour, including legal uncommon words. Charged-pair combinations preview their affected cells.

Preview calculation does not change letters, moves, scores, powers or the persisted random sequence. Actual resolution still highlights and names the player's word before breaking it; Recap retains the result. Invalid exchanges remain free. Scout can still be disabled.

## Quest goals

The primary HUD shows remaining required work and one short action instruction. Mixed quests prioritise their non-score task and retain every objective with its own counter below. The progress bar follows required objectives. Score and optional mastery stars occupy a smaller, separately labelled button.

Chest text says to clear below it and drop it to the bottom. Long-word and forge goals give their actual minimum length. Regional instructions fit a phone without copying a whole rules paragraph. When familiar words can charge a useful Smash, the instruction explains that setup; a ready Smash points at the chest column.

## Refills

The old recovery diagnostic found 167 of 171 sampled Vibes triggered because no immediate familiar objective move was available; only four involved already-formed words. Rebuilding an otherwise playable board discarded useful context.

New incoming letters are fitted against an indexed familiar-word pattern, preserving every survivor, chest, charged stone and terrain cell. A bounded search improves familiar choices and prefers direct quest progress, rejecting new repeated-letter clumps and unintended automatic words. It does not consume additional random numbers. The existing background worker performs this work.

A board may remain in place when it offers enough familiar choices to charge a useful Smash, with more than the required charging turns plus an eight-turn reserve. This is a setup opportunity, not a complete future-route proof. If that opportunity disappears or turns become scarce, normal free recovery remains available. Openings and replacement boards still seek direct progress. Recovery now handles a lone crystal near a compact board's edge, where the old fixed planting orientation could fail.

Active quests adopt refill version 3 when loaded, preserving their existing score, moves, board and random state unless their current board needs free recovery. Subsequent incoming letters use the new planner. Completed saves and earned rewards are retained. This deliberately changes the future refill sequence of an active older quest.

## Measured checks

These deterministic policies choose independently of the recorded winning routes. They are not human playtests or evidence of retention.

| Sample | Previous | Version 28 |
| --- | ---: | ---: |
| 156 early/middle/final runs: wins | 155 | 154 |
| Same sample: whole-board Vibes | 171 | 56 |
| Same sample: player swaps | 1,042 | 1,316 |
| Same sample: clumped settled boards | 19 / 1,215 | 19 / 1,581 |
| 120 opening runs: wins | 117 | 117 |
| Opening sample: whole-board Vibes | 56 | 27 |

Whole-board refresh count fell 67% in the wider sample; refreshes per swap fell from 16.4% to 4.3%. The wider sample has one additional loss, and ordinary choices can still exhaust moves. Existing survivors can form clumps as they fall; the refill planner does not rewrite them. See `player-choices-v27-spread.json`, `player-choices-v27-recovery-baseline.json`, `player-choices-v28-spread.json`, `player-choices-v25.json` and `player-choices-v28-early.json` for raw records.

All 1,200 campaign routes were regenerated and independently replayed successfully across 200 levels, three modes and both board sizes. This proves a legal winning route exists from each shipped opening, not that every choice wins. The 144-test suite passes, including worker execution, interrupted saves, offline resource coverage, preview purity, first-chest routes and the edge-crystal regression.

Browser checks used the separate localhost QA origin and restored its previous save afterward. At 360×740, switching WORD → / WORD ↓ previews left score 0 and moves 12; the post-swap letters and outline changed correctly. RVIERS → RIVERS highlighted the full word, decremented the quest target and kept the board at exactly 336×336 before and after resolution. At 320×568, the chest instruction fitted its HUD and the page could scroll to powers. The feedback area has a fixed height for preview choices and resolution, preventing overlap with powers. Scout on/off was exercised with no console errors. Phone emulation does not establish real Android rendering, touch latency or unaided player understanding.

Heavy engine timings are separately recorded in `session-performance-v28.json`: 882 complete actions across two passes through 72 representative routes, with no errors. Median complete-action CPU work was 6.95 ms, p95 179.94 ms, maximum 1,123.68 ms. An action includes all its cascade waves and possible recovery, whereas the UI sends individual clear waves to its worker and overlaps computation with the word-reading beat. These exclude animation and DOM work, are not directly comparable with earlier reports using different routes, and should not be read as Android performance.
