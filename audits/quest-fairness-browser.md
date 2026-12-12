# Quest fairness browser checks — Version 22

Checked with phone-sized browser controls using the local adventure fixture. The fixture's previous QA save was restored afterwards; the user's separate local save was not changed.

- Stranded classic level 4: a familiar WORD swap elsewhere did not lower the chest. Loading restored a useful BOAT swap and preserved 430 points and 9 moves. The free treasure hint explained that the swap drops the chest one row.
- Compact family level 4: clicked swaps 22 ↔ 28, then 25 ↔ 31. The first lowered the chest; the second delivered it and showed QUEST CONQUERED. The saved state was 490 points, 16 moves, status won, fingerprint `df8ecd42`, exactly matching the recorded replay route.
- Earned Smash: armed the power and selected the chest itself on the last-row-support fixture. The chest was delivered and the quest completed. An ordinary chest tap still opens its instructions.

These checks establish browser/engine agreement for the observed cases. They do not replace Android hardware testing or an unaided human difficulty playtest. Full campaign opening coverage is recorded separately in `campaign-winning-routes.json`.
