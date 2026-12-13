# VocabViking — game design, code and competitive review

Reviewed 13 December 2026. Scope: current repository, desktop browser play at phone viewports, power and save flows, independent simulated choices, and current competitor documentation. This is not an Android hardware test, a security certification, or evidence of human enjoyment/retention.

## Overall judgement

The next design priority is helping players see a worthwhile word, predict their swap and understand its contribution to the quest. The game has a substantial progression/reward system already. Further work should concentrate on that repeated decision and its immediate payoff, with rewards supporting it.

The existing recap, free invalid swaps, readable deliberate-word reveal, familiar-word Scout, targeted powers, local backups and offline support are useful foundations. All 1,200 campaign configurations have a replayed winning route. A winning route establishes possibility; it does not establish discoverability or enjoyable difficulty.

## Confirmed defects addressed in the Version 27 candidate

| Finding | Evidence | Change |
|---|---|---|
| Heavy refills still occupied the screen's thread | Three final-quest computations produced a 400 ms maximum frame gap in the local browser fixture | One background worker; existing word-reading and Smash beats overlap calculation. Same computation took a similar total time, with 17 ms maximum frame gaps in the observed background run |
| Reload could preserve a partially resolved action | Saving occurred after the exchange and during individual waves | Pre-action checkpoint stays saved until the whole action settles. Reload during RIVERS returned the original board, 0 points and 12 moves; completed RIVERS persisted at 360 / 11 |
| Playable counter excluded a legal wordless power pair | An all-Q test board with two adjacent charged runes reported 0 word swaps / 1 combo | Display total legal pairs; retain separate word-swap and combo counts. Explain that charged pairs count |
| Score interpolation could go below its start | Animation fraction had an upper bound but no lower bound when a frame timestamp preceded its scheduling time | Clamp both bounds |
| Old colour guidance contradicted point colours | One lesson still called colours decorative | Describe letter points, while retaining the rule that colours never need matching |
| Small-phone map cards overlapped the Play panel | At 320×568, the extras row was 60 px tall, daily/bonus cards were 78 px tall, and the following panel began before the cards ended | Size the grid row from its content; remove inherited reward-card margins in that row |

Worker failure, blocked loading and a deadline fall back to the same deterministic snapshot without spending live RNG twice. The fallback can still block while computing on browsers without workers. A freshly reloaded offline Chrome page started a new background worker and returned correct results. Raw measurements and flows: `background-v27.json`.

## Remaining priorities

### P1 — Make a good swap easier to recognise on the board

The rules combine four tasks: recognise a near-word, find its one orthogonal exchange, anticipate the whole resulting word, and decide whether it helps the current goal. Scout helps after selecting a letter, but it can turn searching into tapping arbitrary letters for answers. The separate word strip requires the eye to move away from the intended word.

Prototype an optional, continuous outline of the complete prospective word after selecting a valid neighbour; show the two exchanged letters as ghost positions before commitment. Retain the existing tap/swipe controls, invalid-swap refund, explicit reading direction and persistent recap. Introduce the preview with familiar words in uncluttered early neighbourhoods. Test whether an uncoached person can name the word before committing, rather than merely follow glowing buttons.

### P1 — Reduce whole-board refreshes further

The spread audit used two policies without consulting winning routes on levels 1, 4, 7, 14, 22, 35, 49, 70, 98, 126, 154, 182 and 200, across three modes and two layouts:

- 155/156 runs won; one classic Challenge run at level 14 exhausted its moves at 87% progress.
- 171 free whole-board refreshes occurred in 1,042 swaps, approximately one per six swaps in this sample.
- Classic Family level 35 needed six refreshes in twelve swaps under the familiar-choice policy.
- 19 of 1,215 settled-board observations contained identical-letter clumps created through play.

These observations support continuing work on board continuity despite the high simulated win rate. A refresh replaces the situation the player was planning around. It should be recovery, not a frequent part of ordinary play.

Score bounded candidate batches of incoming letters for multiple familiar next choices, outstanding quest access and longer-term vowel/consonant distribution. Preserve survivors, terrain, charged stones and chests. Test any change on the same choice samples and independently regenerate/replay routes; preserve older active quests' refill rules. A proposed tuning target is below 5% refreshes per swap on these samples, subject to human testing rather than treating that number as established optimum.

### P1 — Give the quest stronger visual priority

At 360×700 on the treasure quest, a large central score and three-star track dominate a much smaller instruction to deliver one chest. Score is optional mastery in that quest. The player's immediate question should be answered by the most prominent HUD element.

Promote the current objective and remaining moves; make optional score/stars secondary on non-score quests. Keep the requested board statistics available, but simplify their main-screen emphasis. Distinguish multi-word swaps from charged-power combinations visually even if a combined statistic remains in details.

At 320×568, compact stones measured about 37.4 px wide. Prefer compressing secondary HUD content and allowing controlled scrolling over making the actual letters and tap areas progressively smaller. Validate with browser bars, enlarged text and a physical phone; a desktop viewport is insufficient.

### P1 — Treat familiar vocabulary as designed content

The accepted lexicon has 63,202 entries; generation's familiar set has 1,065 and Scout's expanded set 1,162. This is a binary classification, not a frequency or age-appropriateness model. A dictionary definition alone does not make an entry recognisable or its explanation suitable for a child.

Create reviewed everyday, school-age and advanced tiers, with regional spelling variants. Weight opportunities toward the player's tier, while retaining valid unusual words as satisfying discoveries. Use one shared classification for generation, hints and the counter. Review high-frequency hint words and their plain-English glosses before expanding the raw word count.

All 959 explicit exclusion entries were absent from accepted words and both familiar lists in the current audit. This does not prevent every offensive-looking sequence from appearing accidentally in a random grid. Define a separate strict profanity/slur board-screening policy, with tests for harmless words containing ambiguous substrings, before promising that stronger protection. Existing exclusions remain in force.

### P2 — Give each new rule time to become familiar

The opening introduces deliberate words, ice, forging, treasure, long-word goals and paired powers in six successive quests. That is good coverage but little practice between introductions. It risks making each level feel like a different set of instructions.

Prototype a short first chapter built around repeated successful word swaps, then one obstacle at a time with an on-board demonstration. Reuse existing authored content; compare the new sequence with the current one before replacing all campaign goals. Reveal side systems when their first relevant reward arrives. Keep the Rune Trail as progression between levels, as requested.

### P2 — Improve the later reward cadence and chapter identity

The six outfit entries unlock by level 36; the longship's final equipment stage arrives after chapter ten, around level 71. Later chapters continue through Voyager ranks. Six illustrated environments recur across 29 chapters, and levels after the first twenty use recurring objective/layout patterns. Distinct opening arrays are not the same as 200 distinct designed challenges.

Plan later chapter landmarks and cosmetic milestones through level 200. Use distinctive arrangement/constraint ideas and occasional authored set pieces, not only larger quotas. Keep the next reward visible and connect it to the voyage. Extend existing daily collection/share features into a clear optional collection journey, after the core loop is comfortable. Test which rewards players actually care about.

### P2 — Strengthen UI ownership and integration coverage

The 629-line game controller mixes input, animation, persistence, menus and reward presentation; eleven global stylesheets interact through the cascade. The map-card overlap was a concrete result of those cross-file assumptions.

Continue separating pure puzzle rules from display and persistence. Give the phone layout one clear owner, document action/save boundaries, and preserve worker message/request tests. Add repeatable browser smoke coverage for interrupted actions, wordless combos, treasure, restart/layout changes, backup restore and updates. The existing Node suite and ad hoc browser fixtures are useful but do not measure touch comprehension or Android rendering.

## Competitors: mechanics to learn from

The explanations below are design analysis of documented mechanics, not access to the publishers' retention experiments.

| Reference | Documented strength | Application to VocabViking |
|---|---|---|
| [Wordle / NYT Games, discussed by AP](https://apnews.com/article/4ab76097d6155a022f089d03e94807c3) | One daily word and socially comparable results | Preserve a compact shared daily challenge and clear result sharing. Make a normal session feel complete before offering another |
| [Wordscapes](https://play.google.com/store/apps/details?hl=en-US&id=com.peoplefun.wordcross) | Connecting a constrained set of letters into crossword answers, with scenery progression | Reduce the initial search burden and communicate the remaining target clearly; make a familiar word feel like a discovery |
| [Wordscapes Daily Challenge](https://peoplefun.helpshift.com/hc/en/6-wordscapes/faq/1005-what-is-the-daily-challenge/) and [Daily Goals](https://peoplefun.helpshift.com/hc/en/6-wordscapes/faq/814-what-are-daily-goals/) | Easy/Medium/Hard daily puzzles, visible collection progress, and secondary goals unlocked later | Match challenge to ability, delay side systems, and show tangible optional collection progress. Keep our offline/no-ad approach |
| [Words of Wonders](https://play.google.com/store/apps/details?hl=en-US&id=com.fugo.wow) | Letter connection tied to a journey through recognisable landmarks | Give regions a memorable arrival, visible destination and distinct puzzle character |
| [Words With Friends Instant Games: Word Strength](https://zyngasupport.helpshift.com/hc/en/78-words-with-friends-instant-games/faq/14016-how-do-i-use-word-strength/) | Feedback compares a played word with a stronger available score | Offer optional feedback that teaches why a move is useful. In our quests, objective progress often matters more than maximum points |
| [Candy Crush controls](https://candycrush.zendesk.com/hc/en-us/articles/360000750278-Controls-how-to-switch-and-match-candies) and [goals](https://candycrush.zendesk.com/hc/en-us/articles/360000754897-Which-game-modes-will-I-find) | A repeated swap/pop/fall action, purposeful special combinations and a visible level target | Maintain a readable, dependable action sequence and objective-focused excitement; show the player's intentional word before automatic cascades |

Wordscapes' current support describes its newer three-puzzle Daily Challenge; older descriptions of its retired photo collection should not be treated as current. Published mechanics are evidence of what the games do, not proof that transplanting them will increase retention here.

## Recommended sequence and acceptance checks

1. Ship the verified response/save/counter/layout corrections without changing campaign outcomes.
2. Prototype on-board prospective-word outlines and objective-first HUD on the first chapter. Keep the current version available for comparison.
3. Tune incoming-letter quality against the frozen spread audit, checking refreshes, familiar choices, clumps and legal route replay.
4. Run an unaided first-ten-quest trial with several new players across intended ages. Record first successful swap, whether the player can explain it, invalid-swap recovery, chest comprehension, help needed and voluntary continuation. No coaching through the intended move.
5. Test physical Android touch, foreground/background, rotation, installation/offline reopening and frame continuity. Then pace later chapter rewards from the observed experience.

Suggested first-trial gates: at least four of five new players name and make their first word within 30 seconds without coaching; all understand a rejected swap costs no move; treasure players can explain how a chest falls; no participant is forced to stop by a UI or save failure. These are proposed decision gates for a small formative trial, not statistical proof of market readiness. Voluntary replay/return behaviour must be observed rather than inferred from reward animations or simulated wins.
