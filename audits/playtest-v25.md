# VocabViking Version 25 — playability evidence and human trial

## Verified in development

- Six new regression checks cover backup round trips, damaged-file rejection, quota failure and recovery, stable point colours, complete familiar-word definitions and incoming-letter repair. The full suite currently contains 129 tests.
- Two independent choice policies explored the first ten levels in all three modes and both layouts, without consulting recorded winning routes. Wins rose from 115/120 to 117/120; emergency refreshes fell from 95 in 552 swaps to 56 in 542 swaps. The three remaining losses and three survivor-created letter clumps are recorded, not hidden. These are small, deterministic samples, not people or a general difficulty guarantee.
- All 1,200 new campaign routes were regenerated from legal swaps and earned/available powers, with no generation failures, and their independent replay passed.
- At 360×700, selecting a letter previewed WHOA left and HOME below. Making HOME gave +240, used one move, and retained the board at 312.67 px wide. Letter colours and accessible point labels matched the value of each letter.
- A real JSON download was produced through the game. Broken pasted JSON was rejected. Restoring the reviewed export returned to the exact 240-point, 11-move quest; Undo Restore returned to the prior fresh attempt. The file-chooser automation was interrupted; it is not counted as a successful file-import UI check.
- At 320×568, BICYCLE loaded its local definition and source; RIVERS showed its plain-English meaning. The wordbook had no horizontal overflow and its full return button fitted. An overshooting V → I drag on RVIERS made RIVERS, used one move and kept the board width stable at 239.67 px.
- The selected smash targeted its actual board coordinates, won the ice objective for +400 and reached chapter 2 with the previous and new ship assets. That check exposed a horizontal scroll on the restoration card. After correction, the 320 px card measured 268 px client width and 268 px scroll width, with no horizontal overflow. The final 320×568 recheck placed Continue's bottom at 500.34 px, fully inside the initial view.
- The volcano map used its actual new environment artwork with no hue filter. Five generated WebP scenery files total about 920 KB. Their prompts and paths are in `assets/region-art-v25.json`.
- Browser error logs were empty in the observed run. The separate localhost QA adventure was restored and temporary viewport changes reset. The user's 127.0.0.1 adventure and public campaign were not played.
- Android Debug Bridge reported no attached devices. Physical Android performance, touch and offline installation are **not verified**.
- Practice began at level 1 while a separate main adventure remained at level 22; the main quest fingerprint was identical after returning. The latest word-form lookup showed “HOPPED — Verb form of hop: Jump lightly.”
- The isolated offline-server attempt could not be reached by the browser. A native Chrome DevTools attempt also did not reach its offline control; no offline setting was applied. End-to-end offline operation remains a manual check. The service-worker fallback, complete offline resource manifest and failed-update preservation tests passed.

## Unaided first-player trial — not performed

Use the public `?trial=1` practice voyage after the release is live. It has a separate save, so the player's existing main adventure is safe. Ask a person who has not used this revised version to play Rune Raiders. Do not explain swaps or solve words for them.

Record the version, phone model, Chrome version and whether the app is installed or in a tab. Record observations without names or personal data. No telemetry or automatic sending is built in.

| Check | What to observe | Result |
|---|---|---|
| First swap | Can they make it and name the word without coaching? | Not tested |
| After the pop | Do they understand that surviving letters fall and the next move uses the new board? | Not tested |
| Mistake | Is a rejected swap clearly free and easy to recover from? | Not tested |
| Treasure, level 4 | Do they clear beneath the chest rather than try to use it as a letter? | Not tested |
| Longer words, level 5 | Can they find the required word length using Scout if wanted? | Not tested |
| Power pair, level 6 | Do they understand the swap and see the row-and-column result? | Not tested |
| Chapter arrival | Do the rune, ship improvement and next quest feel connected? | Not tested |
| Ten levels | Where do they hesitate, need help, get bored or want another level? | Not tested |

If they cannot explain their first word, fail to grasp the next move, or want to stop out of confusion, record the exact board and attempted pair and treat that as a failure requiring another change. A working automated route does not override this result.

## Android device checks — not performed

1. Open the release in Chrome; confirm Version 25 in Settings. Try both tapping neighbours and short/overshooting swipes near board edges, without diagonals or row wrapping.
2. Play several moves at normal speed and with sound. Check visible word reading, animation smoothness, taps during animation, accidental scrolling, rotating the phone and background/resume.
3. Install the PWA using Chrome. After the initial download, close it, enable flight mode and reopen; play a quest and look up a word not previously searched. Turn connectivity back on and check the safe update path.
4. Download a backup, choose that file in Restore, inspect the review, cancel once, then restore. Verify the same board, score and moves. Test Undo Restore. Repeat on a second browser/device to confirm transfer.
5. Check a 320 px layout, enlarged text, reduced motion and an installed full-screen view. Any clipping, unreadable target, missing control or scroll trap is a defect.

Enjoyment, session length and returning voluntarily must be assessed through people. They have not been inferred from tests or reward animations.
