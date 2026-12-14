# VocabViking

A browser-first word game for desktop and Android. Swap adjacent letter stones to make English words across or down; stones glow, shatter and fall into cascades. A Viking heroine powers a row-and-column smash, with a trail between levels and five-letter rune-riddle bonus stops.

**[Play VocabViking](https://onemadpunk.github.io/VocabViking/)** in your browser, or open the same link on Android to install it.

## Play locally

Node 22 or newer. No dependencies or installation required.

```sh
npm run dev
```

Open http://localhost:4173. Use a local web server rather than opening the HTML directly, because the game uses JavaScript modules.

## Welcome

The opening screen uses one illustrated fjord scene with Skadi, the longship and faceted rune stones. It explains the word adventure and links to How to Play rather than presenting an unexplained letter grid. The main button starts a first quest, continues saved progress, or opens navigation when a travel rune is ready. The logo returns here; Rune Trail opens the level map.

The board uses chipped, bevelled stone faces and separately rendered gold-lit English letters. Skadi has a distinct copper-haired rune-smith design, with six consistent wardrobe variations in one transparent atlas. Inline SVG viewBoxes display each outfit on the trail, board, wardrobe and smash animation. New artwork was made with the built-in image generation tool; the exact prompts and asset list are in [assets/art-direction-v2.json](assets/art-direction-v2.json).

## First Voyage (version 31)

The first five quests repeat word-making before obstacles. Each opening offers three familiar targets through an adjacent in-line exchange; the board names available familiar words without automatically marking the pair. The first successful word fills the starter hammer, which has a one-time four-word head start. Smash is optional, costs no move and cannot complete the deliberate-word goal. Unused charge and earned Smash carry into the consecutive next campaign quest. Retries and replays do not repeat the starter gift.

Each first-time win adds an oak hull, mast, sail, shieldwall or voyage banner. The result shows before/after ship art, the next part and saved charge. Parts follow existing completed progress; earlier rewards and active played quests remain intact. Ice starts at quest 6, treasure at quest 10 and paired powers at quest 20. Those last two introductory lessons have a single goal. Later ship restoration and outfit rewards continue.

[Try the First Voyage separately](https://onemadpunk.github.io/VocabViking/?trial=1&voyage=1). This uses a separate save from both the main adventure and the earlier practice voyage. It can also be opened from Settings. It does not reset either existing adventure.

## Rules

- Swap orthogonal neighbours by tapping two stones or swiping between them.
- **Little Explorers accepts 3+ letters. Rune Raiders and Viking Legends require 4+ letters**, for both the player’s swap and every automatic cascade. Words read left-to-right or top-to-bottom. The game finds them automatically. Contained shorter words do not double-count.
- Invalid swaps are blocked before the stones move, without spending a move. Valid swaps use one move, even if they start several cascades.
- The board counter shows already formed words, unique word-making swaps, and swaps that immediately make multiple words or combine power runes. Tap it for details; it does not predict random refill cascades.
- Letters glow before their stones break. Remaining stones fall within their columns and new letters enter from the top.
- Longer words and valuable letters earn more. Follow-on cascades multiply points, capped at ×5.
- Every wave flashes all matched words with their individual points and the cascade multiplier. The **Recap** button beside the board message lists every word in the last move, including repeat words in later cascades and separate power/treasure bonuses. The victory screen also has an expandable last-combo recap. This recap lasts for the current visit; quest progress still saves as usual.
- **Scout** previews familiar words and the neighbour to swap, then marks word moves in teal and power actions in gold. It costs no hint and remembers your choice. **Forge ↔ / ↕** chooses the direction of your next line rune. The new rune prefers a letter involved in your swap, so its location is predictable.
- In **Rune Raiders and Viking Legends**, deliberate five-letter words forge a line rune, six letters forge a blast, and seven or more instantly fill fury on the classic board. Compact standard boards earn fury through five deliberate words, since their longest word is six letters. **Little Explorers** uses four / five / six or more. Only the player’s opening swap forges new powers; automatic cascades still score and trigger existing powers.
- Combining two line runes clears a cross; line + blast clears three rows or columns; two blasts clear a clipped 5×5 area.
- **Stars are earned:** one for clearing the quest, two for also meeting the displayed score target, three for also meeting the optional skill target using your own swaps. Automatic cascades do not satisfy deliberate-word targets. One-star wins still earn travel runes. Best stars and best score are saved independently; old cleared quests stay cleared without inventing retrospective stars.
- Every five words made with your own swaps also charges Viking Smash: select a stone to clear its row and column, earning 400 points without spending a move. Any words that fall into place can cascade afterwards.
- Rune Sight reveals a real swap; Whirlwind creates a fresh playable board. These use limited charges, not moves.
- Complete the displayed objective: score points, crack ice, unearth buried runes, land treasure at the bottom, make longer words with your swaps, forge or trigger powers, combine power pairs, or meet both goals in a mixed quest. Ice cracks when words or powers strike on or beside it; buried runes require a hit on their marked cell. Treasure survives blasts and is collected only when it lands at the bottom.
- Complete a quest to earn one navigation rune. Choose **Sail & Play** to activate it, show a short voyage and open the next puzzle. Chapter arrivals pause for the ship upgrade and outfit reveal. The rune and destination save together before the sailing animation, so progress survives a reload.
- First wins award the rune; replays improve scores without awarding another. Existing saves keep all routes they had already unlocked.
- Each seven-level chapter restores a visible ship part and opens a new region: reinforced hull, restored sail, dragon prow, painted shieldwall, then the rune core. Inspect the Wayfarer to see restoration milestones. Region arrows revisit previous chapters.
- Chapter finales show a frozen harbour, guardian serpent or volcanic passage according to the region. Quest progress lights five seals, then Skadi performs a finishing smash and opens the route.
- The map previews the next outfit and the number of quest wins or sailing stops needed. **Daily Expedition** opens a separate saved adventure with a shared date/difficulty opening and a persistent deterministic refill sequence. It changes at midnight UTC; the current run can be resumed. Optional: make two 4+ letter words with your own swaps. Completing 5 different dates unlocks the **Starlight sail**, and 12 unlock **Aurora shields**, with progress kept across breaks. Replays improve that day’s record without counting another completion or awarding campaign runes. Results can be copied for family comparisons; there is no online leaderboard or automatic sharing.
- Inspect the longship to equip unlocked sails and shields. Crimson sail unlocks after chapter 2 restoration; Coral shields after chapter 4. Cosmetic choices save per difficulty and appear on the map and during voyages.
- Recaps include original short definitions for unfamiliar entries when available. Tap a word or open **Settings → Explore the wordbook** to look it up. Loss feedback describes what was left and how to tackle that objective.
- A riddle stop unlocks after each three levels, and solving it awards one extra smash for the next quest.
- Outfits are earned cosmetics, separate from navigation runes. Three unique quest wins unlock **Stormguard**; ten unlock **Ember Raider**. Open Skadi's wardrobe on the trail, beside her in the puzzle, or from settings to preview and equip looks. The selected outfit is used on the map, in play, while boarding and in the smash animation. Each difficulty keeps its own wardrobe progress.
- Regional looks unlock when you activate the rune and arrive: **Winter Huntress** reindeer-pelt clothing at **Stormbreak Ridge (level 15)**, light **Ashrunner** summer gear at volcanic **Emberhold Ruins (level 22)**, and the **Lagoon Wanderer** swimming costume at **Blue Lagoon thermal pools (level 36)**. Once earned they can be equipped in any area. The wardrobe's **Regional looks** tab previews each outfit and its destination; chapter arrivals announce newly earned looks.
- The campaign contains **200 levels across 29 chapters, with 1,200 fixed, seeded openings across three difficulties and two board sizes**, with at least three familiar-word swaps at every start. Seven lesson slots vary by chapter, objective, terrain pattern and word length. Difficulty rises in waves, with easier recovery quests between harder puzzles. Ten ship restoration milestones are followed by Voyager ranks.
- Three difficulty profiles have separate device-local progress. Gentle mode has more moves, lower score goals and shorter long-word requirements. The final quest completes the saga; it does not reveal an unreachable level 201.
- **Tools** holds Scout, Forge, star goals and a saved cascade pace setting. Quick mode accelerates ordinary glow, break and fall animations; Reader mode gives more time. A horizontal word strip preserves every matched word and its score until the next action. Board details still include current formed words and combination counts. Stone colours consistently show letter points: blue 1, green 2–3, purple 4–5, amber 8, red 10. The printed number remains visible; arrow/blast symbols identify powers. Colours never need to match.
- Use the chapter selector to inspect the whole campaign. Future levels remain locked until reached. A played saved quest retains its existing goals, moves and progress. Untouched campaign quests adopt the new lesson when loaded, while keeping remaining boosters. Older classic score-only saves retain their original goal. Completed quests, runes, stars and outfits stay in their difficulty profile.

On phones, the trail has its own viewport-fitting scene, with a smaller section label, a prominent VocabViking brand and Play/Set Sail at the bottom of the screen. Rewards, daily expeditions and rune riddles share a compact row. Skadi and the ship dock occupy the left side, clear of the level nodes. The puzzle board adapts to the usable screen height, including space taken by browser controls.

Keyboard: arrows move between stones; Space/Enter selects; Escape cancels selection or an armed smash. Sound has a header toggle. Reduced-motion preferences disable movement effects.

## Android and offline

This is an installable progressive web app, not an APK or Play Store release. On an HTTPS host, open it in Android Chrome and use **Add to home screen / Install app**, or the in-game install button when offered. After the first successful load and service-worker installation, the app shell, word list and artwork are cached for offline play. Progress stays in the browser/device; it does not sync automatically. Settings → Save & Transfer Adventure exports a JSON file containing all difficulty profiles, active quests and earned rewards. A restore previews its levels before replacing the current save and keeps an Undo Restore copy on that device. Clearing site data removes local progress and the recovery copy, so keep an exported file separately.

## GitHub Pages

The repository is [onemadpunk/VocabViking](https://github.com/onemadpunk/VocabViking). Pushes and pull requests to `main` run the automatic checks in `.github/workflows/checks.yml`.

Publishing is a separate, manual action. In **Settings → Pages**, select **GitHub Actions** as the publishing source. Then run **Deploy VocabViking to GitHub Pages** from the repository's **Actions** tab. This tests the game and publishes only the runtime files, assets and icons. All asset URLs are relative, so a project subdirectory works. No backend, secrets or build step are needed.

The repository is public and the game is live at **https://onemadpunk.github.io/VocabViking/**. GitHub Pages uses the Actions source with HTTPS enabled. The release checks cover the game engine and all offline assets; a live word swap, scoring and artwork loading were also checked. Future game releases use the same manual publishing action. See [GitHub's workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Verification

```sh
npm run check
npm test
npm run verify:campaign
```

Campaign tests verify all 200 openings, all 1,200 board-size/level/difficulty configurations, objective accounting, charged-rune chains, treasure gravity, legacy saves and the final quest. Engine tests check word detection, legal swaps, gravity, cascade scoring, duplicate-letter riddle clues, save validation and hundreds of playable initial boards. Journey tests cover earned and spent runes, replay rewards, reloads, legacy saves, chapter crossings and all ship restoration stages. The offline checks verify that every cached resource exists.

Campaign source and checks:

- `campaign.js`: 200 level definitions and deterministic terrain recipes.
- `campaign-boards.js`: fixed starting positions used by the game.
- `campaign-levels.json`: full reviewable level catalogue.
- `node scripts/build-campaign.mjs`: regenerates and validates all 200 openings.
- `node scripts/audit-campaign.mjs`: runs one seeded heuristic playthrough per board size/level/difficulty and writes `audits/campaign-simulation.json`.

`campaign-routes.js` records a legal winning route for every one of the 1,200 campaign configurations. Campaign refills use a persisted random state, so reloading retains the same sequence. `npm run verify:campaign` independently replays the recorded swaps and available/earned boosters, checking opening and final state fingerprints and completion within the move allowance. Both CI and publishing require this replay to pass. Results are in `audits/campaign-winning-routes.json`. This proves that a winning route exists from each shipped opening; other choices can still exhaust the moves. It does not establish human difficulty or cover every possible intermediate board. `audits/campaign-simulation.json` is an older heuristic sample, not the current solvability check.

After changing gameplay, regenerate routes with `node scripts/build-campaign-routes.mjs <layout> <mode>` for each combination of `classic` / `compact` and `gentle` / `family` / `challenge`, then run `node scripts/merge-campaign-routes.mjs` and `npm run verify:campaign`. The builder searches refill seeds using legal play; it cannot bypass objectives, buy boosters or invent extra moves. Its six intermediate `audits/routes-*.json` files are local generation outputs, not release assets.

Adventure tests cover star thresholds, deliberate-swap accounting, combo geometry, the first ten teaching boards, daily seed/refill reproducibility, saved collections, campaign separation, rewards and offline cosmetic assets.

The longship is an original SVG illustration with eleven restoration stages and 99 sail/shield combinations. After editing `assets/longship.svg`, regenerate the stage assets with `node scripts/build-longships.mjs`.

The bundled Lilita One display font is by Juan Montoreano, distributed under the SIL Open Font License in `assets/fonts/OFL.txt`. It is self-hosted and cached offline so Android does not depend on Windows display fonts. Source: [Google Fonts](https://github.com/google/fonts/tree/main/ofl/lilitaone).

## Prototype scope

- A local lexicon combining the original themed words with more than 63,000 SCOWL size-50 English word forms, including British -ise/-ize and American variants. Proper-name/abbreviation source lists are excluded. Source profanity/offensive lists and project exclusions filter mature entries. This is a family game selection, not Collins or a comprehensive dictionary; reviewed plain-English glosses take priority over selected, content-filtered WordNet 3.0 definitions and labelled word-form meanings. The offline wordbook covers 59,651 of the 63,202 currently accepted entries, including every one of the 1,162 familiar guidance words. Missing entries remain explicit rather than inventing meanings. This is not Collins. Source version, archive checksum, selection and notices are in `assets/dictionary/`. Rebuild with `python scripts/build-dictionary.py` after putting the authenticated release archive in `tmp/`.
- Original generated background, rune-stone and heroine art are included in `assets/`. User reference images are not bundled.
- The smash has a timed character wind-up, a separate glowing rune-hammer strike, impact and recovery. It remains a composited effect rather than a skeletal character rig.
- The 200-level campaign uses authored lesson recipes and seeded layouts, with fixed generated opening boards. The first twenty levels follow an authored sequence, with the first five repeating word-making and later quests introducing obstacles and powers; the first ten Explorer openings offer both a short-word move and a power-making move; all standard openings provide at least three legal 4+ letter swaps. Contextual coaching explains the word-length rule. Six distinct original environment illustrations cover fjord, crystal caverns, snow, volcano, aurora and lagoon; those regions recur in later chapters. Human playtesting is still needed to tune difficulty and pacing; the catalogue is not 200 individually hand-designed puzzles.
- Maximum eight automatic cascade rounds prevent an endless chain. The board visibly refreshes if it cannot settle or has no valid move.
- WebP derivatives reduce the welcome/character/stone art from 7.53 MB to 0.74 MB; the world backdrop drops from 2.60 MB to 0.28 MB. The board preloads its 30 KB stone texture, paints a fallback immediately, and caches art before checking the network. Original PNG artwork and generation prompts remain archived in `assets/`.
- No purchases, advertising, accounts, analytics or external runtime dependencies.

### Word readability update

Version 23 defaults to Flow, including a one-time migration for existing saves. The deliberate word is highlighted for 650 ms; cascade waves get 260 ms. Simultaneous words share one reveal instead of adding a pause for each word. Reader remains an explicit Tools option with 1.6 seconds on the first wave and 0.9 seconds per cascade word. Reduced motion retains those reading times without movement effects. Hints preview the actual post-swap word(s), exchanged letters and physical swap direction. The last-move word strip and Recap remain after resolution.

Treasure has a downward marker, first-encounter instructions and tappable help: it is a collectible, cannot act as a letter, survives blasts and gives 150 bonus points when it falls to the bottom. Full-width dialog buttons wrap within phone widths. SOT/SOTS and related forms are excluded under the family vocabulary policy.

### Familiar choices and Viking Vibes

The full accepted dictionary remains available for swaps and cascades, including uncommon words. A core hand-reviewed everyday vocabulary drives planned openings, hints and smart refills. Scout and the familiar counter also include reviewed additions such as SAFE, CONE and LEGS; these guidance additions do not change the accepted dictionary or existing refill sequences. Every one of the 1,200 fixed openings has at least three familiar-word swaps. Hints prefer a familiar-word move over an obscure-only move. The board counter reports familiar swaps as a subset of all playable swaps.

Smart refills aim for two familiar choices and a way to advance an unfinished objective, modifying only newly falling letters and preserving surviving tiles, powers and terrain. Real automatic matches continue to cascade. At the eight-wave safety limit, incoming letters are chosen to settle the board where possible. If no familiar-word swap remains, the chain cannot settle, or no useful quest move or suitable earned smash remains, Viking Vibes supplies a free quiet board focused on the pending objective. A word elsewhere on the board no longer disguises a stranded chest: a treasure swap must actually lower it in a simulated clear. Score, moves, hints, shuffles, fury, treasure positions, objectives, ice, buried runes and charged powers are retained. Existing saves receive the same availability check. Campaign and daily changes remain deterministic across reloads.

The winning-route audit records recovery counts for each configuration. These are witnessed routes, not a promise about the frequency of recovery under every player's choices.

### Compact play, region rules and shipyard

New phone quests default to 6×6; desktop defaults to classic 7×8. Tools → Board size allows an explicit choice and applies on the next quest or a manual quest restart. Active played saves retain their original dimensions, moves, goals, boosters and progress. Unstarted older campaign quests adopt the new rules and preferred size without refunding spent boosters. There are 600 quiet, familiar openings for each size. Daily fairness requires the same date, difficulty and board size.

The fjord teaches harbour salvage. Later regions add crystal echoes (double the word’s points), packed snow (two layers per marked seal), cooling lava vents (deliberate long words clear around a vent), aurora links (a matched sky rune awakens a partner) and steam bursts (a matched vent clears a column). Marked spaces stay fixed as letters fall. Each mechanic has a first-encounter explanation, an accessible marker and a reminder button; its goal is listed alongside the existing quest. Played older quests retain their previous goals until their next quest.

The word reveal identifies the exact board word, its location and rewards before breaking. Power creation, ice, buried runes, treasure and regional bonuses appear in this feedback and in Recap. The shipyard compares the current ship with the next improvement and shows chapter rune progress. Later restorations add deck lanterns, cargo, golden rigging, a saga banner and an aurora wake. Chapter arrivals show the actual previous and newly restored ship, followed by the new region rule.

### Letter variety and treasure guidance

Openings and new falling letters avoid identical triples and 2×2 patches. Contextual weights discourage repeated neighbouring letters and long vowel runs while retaining ordinary doubles such as BOOK. Smart word placement also rejects new clumps. Gravity preserves surviving letters: an existing played board is not silently rewritten to remove its old repetitions.

Treasure quests label their goal as dropping a chest to the bottom, mark the supporting column and landing square, and show the remaining rows below the board. Tap the chest for instructions about the current column and its letters. Level 4 provides a free demonstration hint without spending the player's hints. Treasure hints prefer familiar swaps whose simulated clear actually lowers or delivers a chest; they state that immediate benefit. Chest movement and delivery get their own reading pause.

Phone checks cover the reported played 7×8 board and a fresh 6×6 board at 360×700 and 320×568. The move label stays inside its circle, the score header is tighter, and Tools selects remain inside their scrolling dialog. The current quest and saved progress are preserved.

Word reveals and hints now share a permanent 72-pixel feedback area below the board with treasure guidance and the word recap. Its dimensions stay constant when a word, cascade, chest message or hint appears or disappears. The board's viewport allowance no longer depends on preview visibility, preview text or whether a chest remains. Phone QA compared idle, hint, swap, cascade and chest-delivery states: the classic board retained its 312.67 × 357.75 dimensions at 360 × 700; compact retained 239.67 × 239.69 at 320 × 568. Desktop hint changes retained 315.67 × 315.69 at 1280 × 720. The fixture restores the previous QA save afterwards.


### Restart, reload and updates

Settings separates Restart this quest (starts the current quest again; completed levels and rewards remain) from Reload game (saves and resumes the same adventure). The version and Check for updates status appear beside those controls. Version 19 introduces automatic service-worker checks at launch, on returning to the tab, when connectivity returns and every five visible minutes. A replacement worker triggers a single reload after the current action is finished, no stone is selected, no pointer gesture is active and panels are closed. Failed saving postpones the reload; hidden tabs wait until visible. The current play/map/welcome view is restored with a one-use session marker. Offline games continue using their cached version.

Worker registration bypasses the HTTP cache, new offline caches revalidate their resources, and network-first shell requests revalidate before falling back offline. Increment APP_VERSION in app-updates.js, its initial Settings label and the worker cache version together for a new release. Browser QA verified that Reload game kept the reported level-4 board, score 1040 and 15 moves exactly; Restart restored the level-4 opening with 18 moves and kept 3 completed quests. Map reload also returned to the map with those completions intact. Update lifecycle tests cover deferred reload, initial installation, offline checks, saving failure and duplicate events.


### Direct swap interaction (Version 20)

Phone-sized pointer QA reproduced an ignored swipe: dragging V in RVIERS past the neighbouring I and releasing over E used no move and showed no explanation. Swipes now choose the nearest orthogonal neighbour from direction and distance instead of requiring release over that exact tile. Small tap jitter stays a tap; ambiguous diagonal and edge gestures give visible feedback. Two taps and keyboard selection still perform the same direct swap. Pointer capture keeps the gesture attached to its original stone. Selected stones mark their touching neighbours; invalid swaps retain the selected stone and show a visible, free-to-retry explanation even on chest quests.

The exchange animation uses measured tile distances, including gaps. The resulting word using both swapped letters is presented before crossing matches, with a stationary gold highlight over its exact letters and three seconds of reading time in Reader pace (2.2 seconds for cascade words). Crossing words and later falling-letter cascades have separate labels. The fixed board and feedback-area dimensions remain unchanged. There is no extra confirmation step.

Browser pointer checks used the RVIERS fixture: both two clicks and an overshooting drag produced RIVERS, lit exactly R-I-V-E-R-S and spent one move. Before the fix that same long drag was ignored. Board dimensions stayed 312.67 by 312.69 before and after. A blocked R/O swap on the reported chest board showed its explanation and retained 15 moves. QA saves were restored. Unit checks cover both board sizes, horizontal and vertical direction, overshoot, tap jitter, edges, diagonals and first-word presentation. These checks do not replace an unaided human playtest or Android hardware testing.


Version 21 moves Board size to the top of Tools with an explicit Restart quest button labelled with the selected dimensions and a reset explanation. Choosing a size alone preserves the current board; pressing Restart applies that size to this quest. Settings also puts its restart action above the difficulty choices. Phone QA changed the played classic level-4 fixture from 56 stones / 1040 points / 15 moves to a fresh level 4 with 36 stones / 0 points / 18 moves, while retaining 3 completed quests. The previous QA save was restored.


### Flow and reward presentation (Version 23)

This pass applies lessons from [Candy Crush’s clear level objectives and specials](https://candycrush.zendesk.com/hc/en-us/articles/360000754897-Which-game-modes-will-I-find) and [Wordscapes’ small goals tied to visible rewards](https://peoplefun.helpshift.com/hc/en/6-wordscapes/faq/814-what-are-daily-goals/?p=web). These sources describe those mechanics; improved retention in VocabViking remains a hypothesis for human playtesting.

- Flow combines a 180 ms exchange, 650 ms first-word highlight, 140 ms break and 260 ms fall. Cascades reveal the whole wave for 260 ms, with no extra inter-wave announcement pause. Reader is optional. Words and their actual points stay in the strip and Recap; treasure guidance shares the same fixed-height area.
- Score changes count up, a short point burst marks the hit, cascade chimes rise in pitch and a rune flies toward the visible five-part Smash meter when fury is earned. These effects run alongside resolution and add no moves, points or input delay. Reduced motion suppresses movement effects.
- The win screen foregrounds the earned navigation rune, the next outfit/ship reward and its real progress, and one Next Level button with the upcoming quest title. Score mastery moves into an optional drawer. Losing foregrounds Try Again. Existing reward unlock rules, campaign routes and score calculations stay unchanged.
- Longhouse settings use action tiles; Raid Kit shows power recipes and Flow/Reader controls; help starts with a valid RUNX → RUNE example and three short steps. More detailed rules and technical settings use labelled drawers. Board size and Restart remain explicitly labelled in Raid Kit. Optional Scout marks valid neighbours in teal and powers in gold, and uses the fixed feedback area so the board keeps its size.

This is a presentation and pacing pass, not evidence of increased retention. Android hardware and an unaided human playtest are still needed to assess the overall feel.


### Clearer move guidance (Version 24)

Scout now names familiar words before the swap, with arrows pointing to the neighbour to exchange. Its suggestions include both forged powers and existing runes that will fire. Wordless charged-rune combinations remain available; uncommon dictionary words are still accepted through normal play. The guide and familiar counter share the reviewed `GUIDE_WORDS` vocabulary in `familiar-words.js`; the established refill word set remains unchanged to preserve the campaign's verified sequences.

Hints describe the physical exchange separately from the direction of the completed word. The actual first treasure move says “Swap D with W below ↓” while LAND reads across row 5. Its two stones now show opposing down/up arrows, replacing the old horizontal arrow on every hint. The first treasure lesson gives this useful on-board example without a blocking instruction dialog or spending a hint. The chest still opens its instructions when tapped. Level 6 previews the real power pair and its cross-shaped clear.

Victory text celebrates the completed objective—treasure delivered, ice cracked or power combos unleashed. A wordless power win and its recap are presented as a power strike instead of “0 words”. See `audits/move-guidance-v24.md` for the continuous first-ten-level walkthrough and its limits.


### Playability, wordbook and portable saves (Version 25)

- New quests use a second, bounded refill pass when ordinary incoming-letter repair cannot leave a quest-progress move. It prioritises the outstanding objective and changes only new, uncharged letters. Surviving stones, treasure, powers, terrain and progress remain intact. Already active older quests keep their previous refill sequence until the next quest or Restart. All 1,200 updated winning routes have been regenerated; publishing requires an independent replay.
- `npm run audit:choices` explores two policies without reading winning routes, on levels 1–10 across both board sizes and all three modes. The same sample improved from 115/120 wins and 95 whole-board refreshes to 117/120 wins and 56 refreshes. Three runs still exhausted moves, and three sampled boards contained clumps formed by surviving letters. These are deterministic simulations, not human difficulty or enjoyment results. Full records: `audits/player-choices-v24-baseline.json` and `audits/player-choices-v25.json`.
- Scout starts enabled for new players and retains an explicit on/off choice. Point colours stay with letters as they move and fall. The board counter explains the palette; matching colours is never required.
- Wordbook definitions load on demand, leaving puzzle startup and play independent of the large definition module. The source archive is pinned by SHA-256; notices and selection details are in `assets/dictionary/definitions-source.json` and `WordNet-LICENSE.txt`. WordNet exceptions, reviewed forms and documented POS-validated Morphy rules only supply meanings for entries already in the independent accepted lexicon. They never add new playable words. Rebuild with `node scripts/build-word-definitions.mjs` after extracting the pinned archive to `tmp/wordnet/WordNet-3.0/`.
- Backups are local file downloads or pasted JSON; no upload, account or server is involved. Validation rejects malformed boards, counters, rewards, profiles and unsafe keys before writing. Restore retains the previous save for Undo Restore; failure to write does not replace in-memory play. Practice and main saves have separate backups and recovery slots.
- [Practice voyage](https://onemadpunk.github.io/VocabViking/?trial=1) starts a separate adventure without touching the main save. Settings links between the two. Practice rewards stay in practice; this is useful for an unaided first-player trial.
- Five new scenery files and the exact built-in image-generation prompts are recorded in `assets/region-art-v25.json`. The smash aims its hammer and cross-shaped impact at the selected board position. Chapter restoration reveals the real previous and new ship artwork, with reduced-motion alternatives.

Desktop Chrome's actual file picker, review, restore and Undo Restore were verified with a synthetic practice save. With DevTools set to Offline, the cached game reopened, completed a swap and cascade, loaded a previously unused WordNet definition, and retained progress after another reload. Real Android hardware, installed-app behaviour and an unaided human trial remain necessary. No claim of increased retention is made. See `audits/playtest-v25.md` for the remaining human/device checks and observed browser evidence.

### Response times (Version 26)

Swap checks scan affected lines and reuse a bounded dictionary-span cache. Quest construction reuses constant word eligibility. Word rules, deterministic refills, scores and saved quest outcomes are unchanged. `npm run audit:performance` measures two passes through 72 early/middle/final routes, computing counters and hints before each move. On this computer, the same 686 actions fell from 18.87 ms to 3.14 ms at the median, and the worst sampled action from 8.24 seconds to 0.61 seconds. These CPU timings exclude animation and DOM rendering and do not establish Android performance. The bounded cache and longer-session heap observations, raw reports and remaining device checks are in `audits/performance-v26.md`.

### Responsive refills and expert review (Version 27)

Clears and refreshes run in one module worker, warmed after startup. The first word highlight appears before computation and overlaps its existing reading beat. A private snapshot allows deterministic retry if the worker cannot load, fails or stalls. Without workers, the same engine runs locally after yielding once; that fallback can still block during a heavy computation. Offline resources include the worker and its imports.

Saves keep the pre-action board until the whole move, Smash or Whirlwind settles. Reloading mid-reveal therefore leaves that action unspent; completed actions are committed normally. The visible playable-swap total now includes charged-pair moves even when they form no word. Older colour guidance and an animation timestamp edge case were corrected, and short-phone map reward cards no longer share a fixed row that is shorter than their content.

`audits/background-v27.json` records desktop frame continuity, offline-worker and interrupted-save checks. `node scripts/audit-player-choices.mjs --spread` explores 13 early/middle/final quests using two independent policies across all modes and both layouts. Its 156 runs won 155 times, with 171 free whole-board refreshes in 1,042 swaps and 19 clumped boards in 1,215 settled observations. That refresh rate remains a design issue; automated wins are not proof of player satisfaction. The prioritised competitive/design/code review is in `audits/expert-review-v27.md`.

### Word previews, quest goals and continuity (Version 28)

Scout outlines the complete prospective word on the stones and shows which letters will exchange before committing. Alternative word/direction buttons select a preview without spending a move; dragging previews the proposed legal swap. Quest work and its action instruction now lead the HUD, with score and optional stars secondary. Mixed quests retain all required counters.

Incoming uncharged letters use a bounded, indexed familiar-word planner that preserves survivors and prefers the remaining quest. Useful Smash setup can keep a healthy board in play, with a conservative turn reserve. Active saves adopt these refills without restarting their quest. Free Viking Vibes remains a fallback. Across the same 156 sampled runs, refreshes fell from 171 to 56; wins changed from 155 to 154. The first-ten-level sample kept 117/120 wins while refreshes fell from 56 to 27. All 1,200 winning routes were regenerated and independently replayed. These are automated checks, not evidence of enjoyment or retention. Details, browser observations and limitations: `audits/play-clarity-v28.md`.

### Honest preview letters (Version 29)

Version 28's proposed replacement letters could make the opening board look already solved: EORD appeared as WORD before the exchange. The stones now retain their actual, full-size letters throughout previews. Arrows mark the pair to exchange, the outline marks the proposed word path, and the separate hint says “AFTER SWAP · WORD”. Only a committed legal exchange changes the letters. Quest rules, scores, refills and campaign routes are unchanged.

Browser verification at 360×740 confirmed that W ↔ T was rejected with all letters unchanged, score 0 and all 12 moves intact. W ↔ E then visibly formed WORD, highlighted it before clearing and spent exactly one move. The normal cascade resolved to score 620 and one required word remaining. The opening showed no replacement-letter overlays, and there were no console errors. The isolated QA save was restored afterward; no real adventure was played for this check.

### Consistent recovery and guidance (Version 30)

Recovery checks actual usable powers: Smash needs an existing charged rune to help a rune-triggering goal, a wordless charged pair counts as a valid way forward, and charged letters are evaluated where they land after swapping. One reviewed 1,162-word familiar set now serves generation, recovery, hints, Scout and counters. The accepted lexicon and exclusions are unchanged.

Quest help follows the remaining objective, including the real word length for lava vents. The board shows available Power Pairs, with multi-word swaps explained and counted separately in board details. Active saves retain progress while adopting refill version 4. See `audits/recovery-guidance-v30.md` for regressions, browser observations, campaign proof and remaining design work.
