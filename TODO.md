# TODO

- **See it on Android and on a real device.** It has been seen on iOS, in Rific Starter's `/demos/review-prompt` on the simulator (2026-12-30).
- **Every app** (Jay, 2026-12-29: "We can come back and try that out, then apply it to all my apps, then roll it out").
  - **In the code and pushed, waiting for each app's next native build (2026-12-30):** How Big?, CardTastic, DuelTastic, PuckTastic, HexFleet, Swirlio, AlphaTastic, AtlasTastic, SlingScan, Lumber, Crumby and Shifting Borders. The prompt hasn't been seen in a build of any of them.
  - **Lumber's build waits until Jay is ready** (its `TODO.md`, Next release): 1.4.0 has only just passed review.
  - **Stick Duel** (`ArcheryDuel`) doesn't have it yet. Its `TODO.md` puts it before the first store build.
- **`useGoodMoment(good, settleMs)` could move here.** Six games carry the same small hook in their `reviewPrompt.ts`: it reports a good moment once a result has been up for a beat, and drops it if the player moves on first.

## Decided

- **It stays its own package,** not part of `@rific/core` (Jay, 2026-12-30: "Keep it separate"). Core is a required peer of most `@rific` packages, and this needs `expo-store-review`, `expo-constants` and AsyncStorage; `splash-gate` and `updater` are their own packages too.
- **No new app goes live without it** (Jay, 2026-12-30: "as a rule I want to add this package before anything new goes live"). The rule is in Jay's global CLAUDE.md and the `app-store-prep` skill.
- **Each game reports its own wins,** not `@tastic/shell` for all of them: HexFleet and Swirlio aren't on the shell, and only a game knows when its result has settled.
