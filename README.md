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

## Rules

- Swap orthogonal neighbours by tapping two stones or swiping between them.
- **Little Explorers accepts 3+ letters. Rune Raiders and Viking Legends require 4+ letters**, for both the player’s swap and every automatic cascade. Words read left-to-right or top-to-bottom. The game finds them automatically. Contained shorter words do not double-count.
- Invalid swaps are blocked before the stones move, without spending a move. Valid swaps use one move, even if they start several cascades.
- The board counter shows already formed words, unique word-making swaps, and swaps that immediately make multiple words or combine power runes. Tap it for details; it does not predict random refill cascades.
- Letters glow before their stones break. Remaining stones fall within their columns and new letters enter from the top.
- Longer words and valuable letters earn more. Follow-on cascades multiply points, capped at ×5.
- Every wave flashes all matched words with their individual points and the cascade multiplier. The **Recap** button beside the board message lists every word in the last move, including repeat words in later cascades and separate power/treasure bonuses. The victory screen also has an expandable last-combo recap. This recap lasts for the current visit; quest progress still saves as usual.
- **Plan** marks neighbours that can forge a power after you select a stone. **Forge ↔ / ↕** chooses the direction of your next four-letter rune. The new rune prefers a letter involved in your swap, so its location is predictable.
- Four-letter words leave a charged line rune. Five-letter words leave a blast rune. Include its letter in another word to trigger it, or swap two neighbouring charged stones to combine their powers. Six-letter words instantly charge Skadi.
- Combining two line runes clears a cross; line + blast clears three rows or columns; two blasts clear a clipped 5×5 area.
- **Stars are earned:** one for clearing the quest, two for also meeting the displayed score target, three for also meeting the optional skill target using your own swaps. Automatic cascades do not satisfy deliberate-word targets. One-star wins still earn travel runes. Best stars and best score are saved independently; old cleared quests stay cleared without inventing retrospective stars.
- Every five matched words also charges Viking Smash: select a stone to clear its row and column, earning 400 points without spending a move. Any words that fall into place can cascade afterwards.
- Rune Sight reveals a real swap; Whirlwind creates a fresh playable board. These use limited charges, not moves.
- Complete the displayed objective: score points, crack ice, unearth buried runes, land treasure at the bottom, make longer words, or meet both goals in a mixed quest. Ice cracks when words or powers strike on or beside it; buried runes require a hit on their marked cell. Treasure survives blasts and is collected only when it lands at the bottom.
- Complete a quest to earn one navigation rune. Take it to the longship and choose **Activate & Sail** to reveal the next stop. The rune and destination save together before the sailing animation, so progress survives a reload.
- First wins award the rune; replays improve scores without awarding another. Existing saves keep all routes they had already unlocked.
- Each seven-level chapter restores a visible ship part and opens a new region: reinforced hull, restored sail, dragon prow, painted shieldwall, then the rune core. Inspect the Wayfarer to see restoration milestones. Region arrows revisit previous chapters.
- Chapter finales show a frozen harbour, guardian serpent or volcanic passage according to the region. Quest progress lights five seals, then Skadi performs a finishing smash and opens the route.
- The map previews the next outfit and the number of quest wins or sailing stops needed. **Daily Expedition** opens a separate saved adventure with a shared date/difficulty opening and a persistent deterministic refill sequence. It changes at midnight UTC; the current run can be resumed. Optional: make two 4+ letter words with your own swaps. Completing 5 different dates unlocks the **Starlight sail**, and 12 unlock **Aurora shields**, with progress kept across breaks. Replays improve that day’s record without counting another completion or awarding campaign runes. Results can be copied for family comparisons; there is no online leaderboard or automatic sharing.
- Inspect the longship to equip unlocked sails and shields. Crimson sail unlocks after chapter 2 restoration; Coral shields after chapter 4. Cosmetic choices save per difficulty and appear on the map and during voyages.
- Recaps include original short definitions for unfamiliar entries when available. Tap a word or open **Settings → Explore the wordbook** to look it up. Loss feedback describes what was left and how to tackle that objective.
- A riddle stop unlocks after each three levels, and solving it awards one extra smash for the next quest.
- Outfits are earned cosmetics, separate from navigation runes. Three unique quest wins unlock **Stormguard**; ten unlock **Ember Raider**. Open Skadi's wardrobe on the trail, beside her in the puzzle, or from settings to preview and equip looks. The selected outfit is used on the map, in play, while boarding and in the smash animation. Each difficulty keeps its own wardrobe progress.
- Regional looks unlock when you activate the rune and arrive: **Winter Huntress** reindeer-pelt clothing at **Stormbreak Ridge (level 15)**, light **Ashrunner** summer gear at volcanic **Emberhold Ruins (level 22)**, and the **Lagoon Wanderer** swimming costume at **Blue Lagoon thermal pools (level 36)**. Once earned they can be equipped in any area. The wardrobe's **Regional looks** tab previews each outfit and its destination; chapter arrivals announce newly earned looks.
- The campaign contains **200 levels across 29 chapters, with 400 fixed, seeded openings for the two word-length rules**, with at least three legal word-producing swaps at every start. Seven lesson slots vary by chapter, objective, terrain pattern and word length. Difficulty rises in waves, with easier recovery quests between harder puzzles. The first five ship restoration milestones are followed by Voyager ranks.
- Three difficulty profiles have separate device-local progress. Gentle mode has more moves, lower score goals and shorter long-word requirements. The final quest completes the saga; it does not reveal an unreachable level 201.
- Use the chapter selector to inspect the whole campaign. Future levels remain locked until reached. A saved classic quest continues with its original score goal; new campaign objectives begin on the next quest, or after an explicit restart in settings.

On phones, the trail has its own viewport-fitting scene, with a smaller section label, a prominent VocabViking brand and Play/Set Sail at the bottom of the screen. Rewards, daily expeditions and rune riddles share a compact row. Skadi and the ship dock occupy the left side, clear of the level nodes. The puzzle board adapts to the usable screen height, including space taken by browser controls.

Keyboard: arrows move between stones; Space/Enter selects; Escape cancels selection or an armed smash. Sound has a header toggle. Reduced-motion preferences disable movement effects.

## Android and offline

This is an installable progressive web app, not an APK or Play Store release. On an HTTPS host, open it in Android Chrome and use **Add to home screen / Install app**, or the in-game install button when offered. After the first successful load and service-worker installation, the app shell, word list and artwork are cached for offline play. Progress stays in the browser/device; it does not sync between devices. Clearing site data removes it.

## GitHub Pages

The repository is [onemadpunk/VocabViking](https://github.com/onemadpunk/VocabViking). Pushes and pull requests to `main` run the automatic checks in `.github/workflows/checks.yml`.

Publishing is a separate, manual action. In **Settings → Pages**, select **GitHub Actions** as the publishing source. Then run **Deploy VocabViking to GitHub Pages** from the repository's **Actions** tab. This tests the game and publishes only the runtime files, assets and icons. All asset URLs are relative, so a project subdirectory works. No backend, secrets or build step are needed.

The repository is public and the game is live at **https://onemadpunk.github.io/VocabViking/**. GitHub Pages uses the Actions source with HTTPS enabled. The release checks cover the game engine and all offline assets; a live word swap, scoring and artwork loading were also checked. Future game releases use the same manual publishing action. See [GitHub's workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Verification

```sh
npm run check
npm test
```

Campaign tests verify all 200 openings, all 600 level/difficulty configurations, objective accounting, charged-rune chains, treasure gravity, legacy saves and the final quest. Engine tests check word detection, legal swaps, gravity, cascade scoring, duplicate-letter riddle clues, save validation and hundreds of playable initial boards. Journey tests cover earned and spent runes, replay rewards, reloads, legacy saves, chapter crossings and all ship restoration stages. The offline checks verify that every cached resource exists.

Campaign source and checks:

- `campaign.js`: 200 level definitions and deterministic terrain recipes.
- `campaign-boards.js`: fixed starting positions used by the game.
- `campaign-levels.json`: full reviewable level catalogue.
- `node scripts/build-campaign.mjs`: regenerates and validates all 200 openings.
- `node scripts/audit-campaign.mjs`: runs one seeded heuristic playthrough per level/difficulty and writes `audits/campaign-simulation.json`.

The recorded automated sample completed without runtime errors: 200/200 gentle wins, 200/200 family wins and 200/200 challenge wins. The bot uses full board knowledge and free/earned powers. This is a regression and feasibility sample, not proof of human difficulty or guaranteed wins under every random refill.

Adventure tests cover star thresholds, deliberate-swap accounting, combo geometry, the first ten teaching boards, daily seed/refill reproducibility, saved collections, campaign separation, rewards and offline cosmetic assets.

The longship is an original SVG illustration with six restoration stages and 54 sail/shield combinations. After editing `assets/longship.svg`, regenerate the stage assets with `node scripts/build-longships.mjs`.

The bundled Lilita One display font is by Juan Montoreano, distributed under the SIL Open Font License in `assets/fonts/OFL.txt`. It is self-hosted and cached offline so Android does not depend on Windows display fonts. Source: [Google Fonts](https://github.com/google/fonts/tree/main/ofl/lilitaone).

## Prototype scope

- A curated wordbook of about 4,300 entries with over 150 original short definitions rather than a comprehensive dictionary. Some legitimate words and inflections are not accepted yet. It uses British spelling with some common alternative forms.
- Original generated background, rune-stone and heroine art are included in `assets/`. User reference images are not bundled.
- The smash is a composited character animation with impact effects; it is not a rigged skeletal character animation.
- The 200-level campaign uses authored lesson recipes and seeded layouts, with fixed generated opening boards. The first ten Explorer openings offer both a short-word move and a power-making move; all standard openings provide at least three legal 4+ letter swaps. Contextual coaching explains the word-length rule. Region art themes repeat after the first six chapters. Human playtesting is still needed to tune difficulty and pacing; the catalogue is not 200 individually hand-designed puzzles.
- Maximum eight automatic cascade rounds prevent an endless chain. The board visibly refreshes if it cannot settle or has no valid move.
- No purchases, advertising, accounts, analytics or external runtime dependencies.
