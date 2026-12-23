# Habit Tracker

A habit tracker built with Expo SDK 58, React Native 0.88, React 19 and Expo Router.

- Daily check-off habits and "N times a day" habits, with streaks and a per-habit heatmap
- Haptic, sound and confetti rewards when you complete a habit, finish the day or finish a challenge
- Challenges (3 days after onboarding, then 7, 14 and 30) with badges
- Insights tab: consistency chart, history log and badges
- Local push reminders (native only)

All data is stored on the device (AsyncStorage). There is no backend, no account and no secrets or `.env` files.

## Prerequisites

- **Node.js 24** (`.nvmrc` is included; run `nvm use`). Expo SDK 58 accepts Node `^22.13`, `^24.3` or `>=26`.
- npm (a `package-lock.json` is committed, so use npm, not yarn or bun).
- To run on a phone: the Expo Go app, or an iOS simulator / Android emulator.
  Building for iOS needs a Mac with Xcode.

## Setup

```bash
git clone https://github.com/Aayush-Nehra/habit-tracker.git
cd habit-tracker
npm install
npx expo start
```

From the dev server, press `a` (Android), `i` (iOS) or `w` (web), or scan the QR code.
You can also run `npm run android`, `npm run ios` or `npm run web`.

Native modules used here include notifications, haptics, audio and the `@expo/ui` time picker.
If something does not work in Expo Go, create a development build with `npx expo run:android`
or `npx expo run:ios`. The `ios/` and `android/` folders are not committed (Continuous Native
Generation); configure native behaviour in `app.json` or config plugins, never by hand.
Reminders do nothing on web.

## Scripts

| Command | What it does |
|---|---|
| `npm test` | Unit tests (jest-expo). Tests sit next to the code as `*.test.ts` |
| `npm run lint` | ESLint via `expo lint` |
| `npx tsc --noEmit` | Strict typecheck |
| `npm run check:contrast` | WCAG contrast of every colour pair in `src/constants/theme.ts` |
| `npx expo-doctor` | Dependency and config diagnostics |
| `node scripts/generate-sounds.js` | Regenerates `assets/sounds/*.wav` |

Run tests, `tsc`, lint and (after touching colours) the contrast check before opening a PR.
`tsc` may complain about new routes on a fresh clone: run `npx expo start` once to generate the
typed routes in `.expo/`.

Add packages with `npx expo install <package>` so versions match the SDK.
Do not run `scripts/reset-project.js`; it belongs to the Expo template.

## Project layout

```
src/
  app/          Routes only (Expo Router): onboarding, tabs (Today, Insights, Settings), habit/[id], habit-editor
  components/   ui/ (generic controls), habits/ (habit-aware components), app-level pieces
  hooks/        use-habits (shared state), theme and header hooks
  lib/          Pure logic (habits.ts) and device services (feedback, notifications)
  constants/    theme.ts: colours, typography, spacing
assets/sounds/  Generated reward sounds
design/         Mockups and the manual accessibility test plan
docs/           Developer docs
```

## Documentation

- [docs/DESIGN.md](docs/DESIGN.md): architecture, component catalog and conventions. Read it before adding a feature.
- [CLAUDE.md](CLAUDE.md) and [AGENTS.md](AGENTS.md): project rules and commands (also used by Claude Code).
- [design/ACCESSIBILITY-TEST-PLAN.md](design/ACCESSIBILITY-TEST-PLAN.md): manual QA checklist for screen readers, pickers, haptics and large titles.

## Known gaps

- Component and screen behaviour has no automated tests, and there is no CI.
- `npm audit` reports vulnerabilities in transitive dev-tooling packages (not triaged).
- Some dependencies may be unused (see section 8 of `docs/DESIGN.md`).
