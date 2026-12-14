# Version 32: one-screen quest results

14 December 2026. Compact the quest-result presentation while keeping the ship build and outfit rewards visible. Score, mastery stars, daily sharing and word recaps are grouped under one collapsed drawer. The action row sits outside the scrollable content, so Next Level or Try Again remains visible even when optional details are expanded. Replay uses a short label and the primary action receives focus without scrolling. No puzzle rules, rewards, campaign routes or save format changed.

The dialog uses the available dynamic viewport height and safe-area insets. Ship art, reward cards and spacing scale for short screens. Buttons retain at least 44 CSS pixels of height.

Browser observations at 320×568:

- A quest-3 win with both sail and Stormguard rewards fit in a 510-pixel dialog with zero content overflow. Next Level was fully visible and 48 pixels high. Expanding the drawer allowed details to scroll while retaining the button; Next Level opened quest 4.
- A later quest win, daily completion and a loss all had zero default content overflow. Retry and the trail action remained visible on loss.
- At 360×740, the later reward and daily flows remained readable. Daily result sharing and combo summaries remained accessible within the optional drawer.
- No console errors were observed. Previous QA main/practice saves were restored and the viewport override was reset.

Syntax checks and all 156 existing Node tests passed. This is browser viewport verification, not physical Android testing. Extremely short windows or enlarged text may need to scroll the content; the action row remains available.
