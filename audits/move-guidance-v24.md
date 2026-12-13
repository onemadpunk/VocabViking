# Move guidance — Version 24

## What changed

- Scout suggests reviewed familiar words, previews the word and physical swap direction, and remembers its setting. Teal marks word moves; gold marks rune creation, rune activation and charged-rune combinations. It examines the four neighbours rather than searching the whole board twice per selection.
- The familiar counter uses the same reviewed guidance vocabulary. SAFE, CONE, LEGS and other everyday forms missing from the earlier core are now included. The full accepted dictionary and established refill vocabulary are unchanged. GEED remains legal but is not suggested by Scout.
- Hint wording and the arrows painted on the two stones now follow the physical exchange. Word locations remain separate. This fixes the old always-horizontal hint badge, including the vertical move that makes LAND across the board.
- First-time treasure guidance is a real on-board example without a blocking dialog or hint charge. The first power-pair lesson names CROSS OF THUNDER and explains that it clears a row and column.
- Victory celebrates the completed objective. Wordless power wins and recaps no longer lead with a zero-word count.

## Continuous browser walkthrough

Played compact Rune Raiders levels 1–10 continuously using normal browser controls and the recorded legal routes, with Scout enabled. No quest was replaced between these levels. Earned Smashes were used on levels 8 and 10; no hints or shuffles were spent. Stormguard was earned at level 3 and equipped, Ironbound hull was awarded on the voyage to level 8, and Ember Raider unlocked after level 10.

| Level | Final score | Moves remaining |
|---|---:|---:|
| 1 | 860 | 10 |
| 2 | 980 | 13 |
| 3 | 220 | 16 |
| 4 | 490 | 16 |
| 5 | 1,260 | 17 |
| 6 | 410 | 15 |
| 7 | 1,600 | 17 |
| 8 | 2,580 | 14 |
| 9 | 2,440 | 18 |
| 10 | 1,800 | 14 |

The saved level-10 fingerprint was `62df68fe`, exactly matching its recorded winning route. This confirms that guidance, counter and presentation changes did not alter the observed run's deterministic outcome.

At 360×700, selecting L offered SAFE above and omitted the GEED swap. Moves stayed at 12 and hints at 3. Selecting E previewed WHOA left and HOME below. Scout remained on after reload. The board stayed 312.67×312.69 before and after selection.

The final treasure-hint check showed “MAKE LAND / Swap D with W below ↓ / This swap drops the chest 1 row”, no open dialog, 18 moves and 3 hints. Computed painted badge content was ↓ on cell 22 and ↑ on cell 28. Committing it made LAND for 160 points and left the chest one row from delivery, with 17 moves remaining.

The final 320×568 combo check previewed the actual cross-shaped clear and then showed “1 power combo unleashed”, 410 points and “POWER STRIKE · +410” in Recap. The primary Next Level action remained visible. Browser error logs were empty.

The separate localhost QA save was restored after each sequence, temporary viewports were reset, and temporary QA tabs were closed. The user's separate 127.0.0.1 save and public campaign were not played for these checks.

## Validation and limits

123 unit/regression tests passed, including vocabulary membership, exact preview words, mode length rules, power predictions, input directions, mixed-goal victory wording and offline module coverage. Publishing also requires the full 1,200-route replay.

This was a scripted functional walkthrough with known winning routes, not an unaided novice playtest. It does not establish enjoyment or retention, or performance on Android hardware. Familiarity remains a reviewed selection rather than a guarantee that every player knows every suggested word.
