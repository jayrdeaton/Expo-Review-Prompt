# CLAUDE.md

This file provides guidance to Claude Code when working in this repository.

## Overview

Asks for a store rating at the right time in an Expo app: the app reports good moments, and this decides when to show the system's prompt (`expo-store-review`).

Part of the `@rific` package ecosystem. Will be at https://www.npmjs.com/package/@rific/review-prompt once it's published.

## Commands

```bash
npm run build        # tsup, outputs CJS + ESM + types to dist/
npm run build:watch  # tsup --watch
npm run lint         # ESLint
npm run fix          # ESLint --fix
npm test             # Jest
npm run test:watch   # Jest in watch mode
npm run typecheck    # TypeScript type check (tsc --noEmit)
npm run verify       # lint + test + typecheck + build, in that order
```

Always run `npm run lint` before finishing any task.

## Release

Tag-based, using npm trusted publishing (OIDC, no token required):

```bash
npm run release:patch   # npm version patch && npm run release (or release:minor / release:major)
```

`release` itself is just `git push --follow-tags`. `preversion` runs `npm run verify` first (lint + test + typecheck + build). The `publish.yml` workflow fires on `v*` tags and delegates to the shared reusable workflow (`infinitetoken/Workflows/.github/workflows/npm-publish.yml@v1`) with `id-token: write` permission for OIDC trusted publishing.

The very first version goes up with `jrd npm init`, which also sets up the trusted publishing the workflow needs.

## Architecture

```
src/
  index.ts           - public exports: createReviewPrompt, ReviewPrompt and ReviewPromptOptions (types)
  reviewPrompt.ts    - createReviewPrompt(): storage, the queue, and the call to the native prompt
  rules.ts           - shouldAsk() and parseState(): pure, no React Native
  __mocks__/         - react-native, async-storage, expo and expo-constants, wired in jest.config.cjs's moduleNameMapper
  __tests__/         - rules.test.ts, reviewPrompt.test.ts
```

- **The agreed defaults (Jay, 2026-12-29):** three good moments, three days after the app was first opened, at most once per version. An app can change the first two.
- **At least 120 days between asks (Jay, 2026-12-30: "I don't want to annoy people"),** `minDaysBetween`, on top of once per version. Jay releases often, so once per version alone could ask the same person again within days, and use up the App Store's three prompts in 365 days. The count of good moments starts again after each ask, so the next version waits for three more.
- **Never import `expo-store-review` itself.** Its JavaScript throws as it loads in a build made without the native module, and Metro reports an error thrown while a module loads as fatal (`guardedLoadModule`), which a `catch` around `import()` or `require()` doesn't stop: a release build would crash. `requireOptionalNativeModule('ExpoStoreReview')` gives null there instead. The package is a peer so that the app installs it and Expo links its native code. The name `ExpoStoreReview` and its two methods aren't in Expo's docs, so check them (`expo-store-review/src/ExpoStoreReview.ts`) at each SDK.
- **`goodMoment()` runs one at a time,** through a queue of promises, so two together both count and only one can ask.
- **An ask counts only once `requestReview()` has resolved.** On iOS it rejects while the app is in the background, and `isAvailableAsync()` is false in TestFlight: neither uses up the version.
- **No "Rate us" button and no question before the prompt,** here or in an app: Google Play's rules don't allow the question, and a button can end in nothing. Don't add an API that invites either.
- **On the web it returns before touching storage,** since a static export runs an app's modules on a server.

## Public API

From `src/index.ts`:

- `createReviewPrompt(options?: ReviewPromptOptions): ReviewPrompt` - call once, at module scope
- `ReviewPromptOptions` (type) - `minMoments?`, `minDays?`, `minDaysBetween?`, `storageKey?`
- `ReviewPrompt` (type) - `goodMoment(): Promise<boolean>`

## Peer Dependencies

- `expo`, `expo-constants` (the app's version) and `expo-store-review` >=58.0.0, `@react-native-async-storage/async-storage` >=2.2.0, `react-native` >=0.88.0 - all required

Not part of `@rific/core`, on purpose: every app on core would take on a native module.

## Testing

- Framework: Jest (`@infinitetoken/jest-config/react-native`), fake timers for the days
- Coverage is 100% of `reviewPrompt.ts` and `rules.ts`
- Neither store says whether the prompt appeared, so seeing it needs a real build: every time in an iOS development build, never in TestFlight, and on Android only from Google Play (README, Where the prompt appears)

## Code Style

Enforced by ESLint + Prettier - run `npm run lint` before finishing any task. `eslint.config.cjs` is a bare `module.exports = require('@infinitetoken/eslint-config/react-native')` - no local rule overrides.

**Prettier config** (`@infinitetoken/eslint-config/prettier`):
- Single quotes, JSX single quotes
- No semicolons
- No trailing commas
- Print width: 1000 (effectively disabled)

**ESLint rules** (from the shared `react-native` preset, warnings unless noted):
- `simple-import-sort` - imports and exports must be sorted
- `react-native/no-inline-styles` - no inline style objects
- `react-native/no-unused-styles` - no unused StyleSheet entries
- `no-console` - no console statements
- `@typescript-eslint/no-unused-vars` - `^_`-prefixed vars/args/caught-errors are ignored
- `@typescript-eslint/no-explicit-any` - off inside `__tests__`/`__mocks__`
- `react-hooks/rules-of-hooks` - error, not a warning
- `react-hooks/exhaustive-deps`, `react-hooks/refs`, `react-hooks/immutability`, `react-hooks/preserve-manual-memoization`, `react-hooks/set-state-in-effect`
- `package-json/order-properties`, `package-json/sort-collections` - on `package.json` itself
