# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Habit tracker built with Expo SDK 58 / React Native 0.88 / React 19 / Expo Router. See [AGENTS.md](AGENTS.md) for the project rules (notably: Expo APIs change every SDK, so check the versioned docs at `https://docs.expo.dev/versions/v58.0.0/` or `https://docs.expo.dev/llms.txt` before writing Expo/RN code, and always add packages with `npx expo install`).

## Commands

There is no test runner configured.

```bash
npx expo start        # dev server (also: npm run android | ios | web)
npm run lint          # expo lint (ESLint 9, eslint-config-expo)
npx tsc --noEmit      # typecheck (strict); run this and lint before finishing a task
npx expo-doctor       # dependency / config diagnostics
```

`npm` is used (`package-lock.json`), so use `npx`, not `bunx`. `ios/` and `android/` do not exist (Continuous Native Generation): configure native behavior in `app.json` / config plugins, never by hand. `scripts/reset-project.js` is the Expo template's reset script; don't run it.

## Architecture

- **Routing**: Expo Router with files under `src/app/` only (`_layout.tsx` = root `Stack` with `headerShown: false`, wrapped in a React Navigation `ThemeProvider` and the `AnimatedSplashOverlay`; `index.tsx` = the single habits screen). Typed routes and the React Compiler are enabled in `app.json` (`experiments`), so avoid manual `useMemo`/`useCallback` memoization for performance and keep components compiler-friendly.
- **Path aliases**: `@/*` → `src/*`, `@/assets/*` → `assets/*`.
- **Web output is `"server"`** (SSR/static render). Code rendered on web must not mismatch between server and client; `index.tsx` shows the pattern (`useSyncExternalStore` with a server snapshot to render the locale-dependent date label client-only).
- **State/persistence**: all habit logic lives in `src/hooks/use-habits.ts`. `useHabits()` holds `Habit[]` in React state and mirrors every change to AsyncStorage under key `habits:v1` (fire-and-forget writes inside the state updater; load on mount, `loaded` flag gates UI). A habit is `{ id, name, completions: string[] }` where completions are local-time `YYYY-MM-DD` keys from `dateKey()`. `currentStreak()` counts consecutive days ending today, or yesterday if today isn't done. If the stored shape changes, bump the storage key version.
- **Theming**: `src/constants/theme.ts` defines `Colors` (light/dark), `Fonts`, `Spacing`, `MaxContentWidth`. `useTheme()` returns the active palette via `useColorScheme()`; `ThemedText` / `ThemedView` consume it. Use these rather than hardcoding colors (the blue accent `#3c87f7` is currently a local constant in `index.tsx`).
- **Platform splits**: files use the `.web.ts(x)` suffix for web variants (`use-color-scheme.web.ts`, `animated-icon.web.tsx`); keep native and web variants' exports in sync.
- Much of `src/components/` (`animated-icon`, `hint-row`, `web-badge`, `external-link`, `ui/collapsible`) is leftover from the Expo starter template, not habit-tracker features.
