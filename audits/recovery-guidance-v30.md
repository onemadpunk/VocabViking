# Version 30: recovery, vocabulary and quest guidance

14 December 2026. This release addresses the four concrete problems found after the Version 29 preview correction.

## Recovery follows usable powers

A ready or chargeable Smash no longer counts as a solution to a rune-triggering goal unless a charged rune actually exists. The corresponding checks also require real ice, buried runes, treasure or regional marks when those are the outstanding objective. A score goal can still benefit from Smash's points. Recovery preserves the earned power and other progress while supplying a useful word opportunity.

Two related errors were found during regression testing. A wordless charged-rune pair now counts as quest progress, so it does not need an accompanying word to prevent unnecessary recovery. Power effects are evaluated at their post-swap positions: moving a charged letter into HOME can fire it; moving it out of HOME cannot. A regression compares this prediction with actual clear results.

## One familiar-word classification

The existing 97 reviewed guidance additions now belong to the canonical `FAMILIAR_WORDS` set. `GUIDE_WORDS` is a compatibility alias for that exact set, not a separate copy. All 1,162 entries are used consistently by generation, refills, recovery, hints, Scout and the familiar counter. SAFE is covered by a regression that checks all these decisions on a quiet near-word board.

The accepted lexicon remains 63,202 words. No newly accepted words or unreviewed guidance entries were added, and existing exclusion rules remain in place. Familiar classification is still not an age-tier or word-frequency model.

## Contextual help and distinct counters

The stars screen uses the same outstanding-goal instruction as the primary quest HUD. Completing one part of a mixed quest moves the instruction to the next unfinished task. Level 22 says to make 5+ letters rather than discussing ice. Completed quests explain that extra stars are optional. Regional loss advice gives the actual action, and incomplete non-score tasks take priority over score advice.

The main board statistic now says **POWER PAIRS** and counts touching charged-rune pairs only. Board details separately report **Word combos** (one swap making multiple words) and **Power pairs**. A swap may qualify for both; it is still counted only once in the total playable swaps. The explanation makes clear that words alone do not satisfy a power-combo quest. The quest headline explicitly says **POWER COMBO**.

## Saves and campaign verification

New games use refill version 4. Active version 2 or 3 refill saves adopt it when loaded, retaining their score, moves, random state and existing board unless that board needs free recovery. Future incoming letters can differ because the familiar vocabulary and quest-progress checks changed. Backup validation accepts both previous markers and the new one. Rewards and completed levels are retained.

Campaign routes are regenerated for these rules and independently replayed before publication. A recorded winning route establishes that each shipped opening can be won; it does not establish that every choice wins or that every intermediate board has a full guaranteed solution.

## Browser observations

On the isolated localhost QA origin at 360×740, the crossing RIVERS + IRON fixture reported one multi-word swap and zero power pairs. The first charged-rune lesson reported one power pair, zero multi-word swaps and a power-combo objective. Level 22's stars screen displayed the real 5+ letter instruction. No console errors were observed, and the previous QA save was restored. A shorter explanation keeps the counter dialog readable on small screens. This does not replace physical Android or unaided player testing.

The first power-combo lesson was also played through the UI. Swapping the indicated A and V charged stones produced Cross of Thunder, completed the objective, left 15 of 16 moves and displayed victory with 730 points after the cascade. At 320×568 the counters remained readable, the explanation scrolled and Back to the Runes returned to the untouched 12-move board. Both checks restored the previous QA save.

## Validation and limits

`npm run check`, all 149 Node tests and independent replay of all 1,200 regenerated winning routes passed. The new regressions cover shared SAFE classification, false Smash progress, wordless charged-pair progress, powers moving into and out of a completed word, contextual help and save migration. Existing counter tests distinguish word combos and power pairs, including a move that qualifies for both.

| Independent choice sample | Version 28/29 rules | Version 30 |
| --- | ---: | ---: |
| First ten levels, 120 runs: wins | 117 | 115 |
| Same early sample: Vibes | 27 | 31 |
| Same early sample: clumped settled boards | 6 / 680 | 4 / 757 |
| Early/middle/final sample, 156 runs: wins | 154 | 154 |
| Same wider sample: Vibes | 56 | 59 |
| Same wider sample: clumped settled boards | 19 / 1,581 | 32 / 1,590 |

All 60 early and all 78 wider goal-aware runs won. The five early failures came from the policy that chooses arbitrary familiar words rather than aiming at the goal; all five were the first charged-pair lesson, with no combo made. The other wider failures were Classic Family level 182 and Classic Challenge level 14, both at 93% objective progress. Neither audit encountered engine errors. These results do not establish an improvement in overall difficulty or enjoyment: the casual early policy lost more often, refreshes did not fall and wider clump observations increased. The vocabulary expansion changes both refill outcomes and available choices; the two interfaces' teaching quality is not measured by these policies. Raw reports are `player-choices-v30-early.json` and `player-choices-v30-spread.json`.

## Remaining design work

The fast introduction of new mechanics, later reward cadence and age-based vocabulary tiers remain design work. Independent choice simulations can expose awkward routes, but they do not measure whether the clearer interface teaches players successfully. In particular, the first power-combo lesson should be included in the next unaided trial. Whole-board refreshes and survivor-created letter clumps are not eliminated by these correctness fixes.

The player's report that the game still feels unrewarding warrants a separate first-play prototype. Test familiar near-word targets, fewer simultaneous choices, repeated word-making goals before obstacles, an early usable power and progress that visibly survives a short level. Wordscapes' [fixed letters and visible crossword spaces](https://peoplefun.helpshift.com/hc/en/6-wordscapes/faq/267-game-overview/?l=en&p=web) reduce an open-ended search; Candy Crush's [deliberately created special pieces](https://candycrush.zendesk.com/hc/en-us/articles/211939685-Creating-and-combining-Special-Candies) give stronger matches a practical payoff. These are design references, not evidence that borrowing them will make this game enjoyable. Keep the prototype separate from existing saves and judge it with uncoached players before changing the 200-level campaign.
