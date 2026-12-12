# Flow and rewards — Version 23

## Design basis

The pass uses clear goals and consequential power choices described in [Candy Crush's level guide](https://candycrush.zendesk.com/hc/en-us/articles/360000754897-Which-game-modes-will-I-find), and the connection between small challenges and visible rewards described in [Wordscapes' Daily Goals](https://peoplefun.helpshift.com/hc/en/6-wordscapes/faq/814-what-are-daily-goals/?p=web). These sources establish the mechanics, not a measured retention effect for VocabViking.

The intended loop is: recognise a word, commit the swap, get a quick readable hit, enjoy the cascade and earned power charge, see the next real reward, continue directly. Existing scoring, campaign goals, refill sequences and unlock requirements are unchanged.

## Observed browser checks

Used the separate localhost QA origin, restoring its previous save afterwards. The user's 127.0.0.1 save and public progress were not used for these plays. Temporary viewport overrides were reset.

- At 360×700, a normal compact opening showed WORD on exactly its four stones, counted the score upward, then cascaded into EVER. Both words remained in the strip. The next deliberate swap reached victory in roughly 1.7 seconds in this warm local run, and Next Level opened level 2 without an extra confirmation dialog.
- A controlled crossing-word fixture showed RIVERS + IRON together and recorded both words for +500. Flow reached its result in roughly 1.8 seconds; explicit Reader took roughly 4.4 seconds with the same +500 result. Reader remained selected after reloading. These are observed local UI timings including automation overhead, not performance guarantees for every phone or move.
- Scout on a selected E marked two legal neighbours, retained 12 moves and 3 hints, and kept the board at 312.67×312.69. Gold continues to identify power-making neighbours. Scout is optional and uses the permanent feedback area.
- The real compact treasure route still completed in two swaps for 490 points. After its first move, LAND +160 remained visible alongside the one-row chest reminder. The board stayed 312.67×312.69. Board size and Restart were reachable in the labelled Raid Kit drawer and applied 6×6 immediately on restart.
- The third quest unlocked Stormguard. Equipping it directly on the result screen retained that screen and its Next Level action; after sailing to level 4, the wardrobe reported Stormguard EQUIPPED.
- At 320×568, the revised outfit card had no horizontal overflow or title/button overlap, and Next Level remained visible in the initial victory view. Losing made Try Again the primary action.
- Longhouse and Raid Kit were inspected at 360×700 and 320×568; Longhouse was also inspected at 1280×800. No horizontal overflow was observed. Detailed help and advanced settings may scroll vertically. The help starts with the valid RUNX → RUNE exchange and three short steps.
- Browser error logs were empty in the final checked session. Syntax checks and 112 unit/regression tests passed. The publishing workflow also requires the 1,200 existing winning-route replays.

## Limits

Android hardware, unaided comprehension, enjoyment, session length and return rate were not measured. This pass improves observable pacing and reward visibility; increased enjoyment and retention remain hypotheses for human playtesting. No analytics were added.
