# TODO

- **Publish 0.1.0** with `jrd npm init` from here. How Big? is the first app on it, and can't install it from npm until then.
- **See it on Android and on a real device.** It has been seen on iOS, in Rific Starter's `/demos/review-prompt` on the simulator (2026-12-30).
- **Every app** (Jay, 2026-12-29: "We can come back and try that out, then apply it to all my apps, then roll it out"). In that order, after How Big? 1.2.0 is out on Google Play: see the prompt in a build, add it to all of Jay's apps, then release. For the games, `@tastic/shell` could report a win for every game on it, so each needs no code of its own.

## Decided

- **It stays its own package,** not part of `@rific/core` (Jay, 2026-12-30: "Keep it separate"). Core is a required peer of most `@rific` packages, and this needs `expo-store-review`, `expo-constants` and AsyncStorage; `splash-gate` and `updater` are their own packages too.
