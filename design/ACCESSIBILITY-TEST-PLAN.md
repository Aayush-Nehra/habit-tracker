# Manual accessibility and design QA

Automated checks cover colour contrast (`npm run check:contrast`), types, lint and unit tests for the pure logic (`npm test`); none of them exercise the UI. Everything
below needs a real device or simulator. Run it on **iOS (VoiceOver)**, **Android (TalkBack)** and
**web**, in **light and dark** unless a row says otherwise. Note failures with screen + setting.

## Setup matrix

| Setting | iOS | Android |
|---|---|---|
| Screen reader | Settings > Accessibility > VoiceOver | Settings > Accessibility > TalkBack |
| Text size 200% | Settings > Accessibility > Display & Text Size > Larger Text (max) | Settings > Display > Font size and Display size (max) |
| Bold text / high contrast | Bold Text, Increase Contrast | High contrast text |
| Reduce Motion | Settings > Accessibility > Motion | Remove animations |
| Dark mode | Settings > Display | Settings > Display |

Use a fresh install, then a second pass with 4+ habits (daily and count), a running challenge, and
about two weeks of history (log some days, skip some).

## 1. Onboarding
- [ ] "Step N of 5" is read as one item; each title is announced as a heading.
- [ ] Each "How it works" row is read as one item (title, then explanation); its emoji is not read aloud.
- [ ] The suggestion cards are announced as radio buttons ("Drink water, 4 times a day, selected").
- [ ] The decorative emoji in titles are not read aloud.
- [ ] "Continue" on the habit step is disabled until a name exists (announced as dimmed/disabled).
- [ ] Final step: the "Start a 3-day challenge" switch is announced with its state; turning it off leaves Today showing the challenge start card.
- [ ] "Skip setup" (welcome) and "Skip for now" (habit step) are announced with their hints and land on Today with the empty state.
- [ ] Today: "End challenge" asks for confirmation and leaves habits and history intact.
- [ ] "Back" returns to the previous step and keeps the chosen habit.
- [ ] Reminders step: buttons visible without scrolling at 100% text; reachable at 200%.

## 2. Today
- [ ] Large title collapses on scroll (iOS). The "+" header button is announced as "New habit".
- [ ] The summary block reads "Today, N of M habits done" as one stop; the challenge button is a separate stop.
- [ ] A daily habit reads as a checkbox with checked/unchecked; a count habit reads "Log X, 1 of 4".
- [ ] Tapping a count habit (not complete) announces "X, 2 of 4"; undoing a daily habit announces "marked not done".
- [ ] Completed habits move to **Done** and show a "Done" pill. The card keeps its pop animation as it moves.
- [ ] A completed habit is distinguishable in greyscale (colour filter) and with colour-blind simulation.
- [ ] Card body: "name, status, streak. Opens habit details".
- [ ] 200% text: check circle shows `n/target` without clipping; titles wrap instead of truncating.
- [ ] Empty state shows when there are no habits; the button creates one.

## 3. Celebrations
- [ ] Completing a habit announces "X done. N day streak" and shows the toast for about 4 seconds, clear of the notch.
- [ ] Completing the last habit shows the full card: focus lands on the title, the card is announced, nothing behind it is reachable (iOS).
- [ ] Android back button and iOS two-finger "Z" dismiss the card.
- [ ] **Reduce Motion on:** no confetti, no zoom/spring, no pop on the check; the progress bar changes instantly.
- [ ] Sounds and haptics follow the Settings toggles.

## 4. New / edit habit
- [ ] Cancel and Save are in the header. Save is dimmed until there is a name, and announced disabled.
- [ ] Keyboard "Done" saves. The keyboard never covers a field; the form scrolls to it.
- [ ] "How often" reads as a radio group; "Several times" reveals the stepper.
- [ ] Stepper: one element, swipe up/down changes the value ("5 times a day"); limits at 2 and 20.
- [ ] Reminder switch reveals a time row. iOS: the compact picker opens. Android: the system dialog opens and returns the chosen time. Web: preset hour chips.
- [ ] Edit: opened from the detail screen's Edit button, prefilled; saving keeps history and streaks.
- [ ] Delete (edit sheet only) asks for confirmation (system alert on iOS/Android, browser confirm on web) and returns to the tabs.

## 5. Habit detail
- [ ] Header "Edit" works; the log button label matches state (Mark as done today / Mark as not done / Log one now / Undo last entry).
- [ ] The heatmap is one element reading "… completed N of M days". "Show recent days" expands a readable list and reports expanded/collapsed.
- [ ] Greyscale: missed (outline), partial (half fill) and done (filled with a check) all differ.
- [ ] Empty cells are visible against both backgrounds. Month labels do not collide at 200% text.

## 6. Insights
- [ ] 7 / 30 day control reads as a radio group and changes the chart and summary.
- [ ] The chart is one element: summary plus per-day percentages (7 days); summary only for 30.
- [ ] Perfect days show a check cap. 30-day axis labels do not overlap at 200% text.
- [ ] History groups under "This week" / "Last week" / "Week of …" and each group is a heading.
- [ ] By-habit rows say "name, N% in the last 30 days. Opens habit details".
- [ ] Empty state appears with no habits.

## 7. Settings
- [ ] Switches announce their label and state. Sounds/Haptics persist.
- [ ] Reminders on: time pickers appear. Changing a time reschedules (check a notification arrives at the new time on device).
- [ ] Deny notification permission: the alert offers "Open Settings", and a "Notifications are blocked" row appears; allowing it in system settings and returning clears the row.
- [ ] Erase all data asks for confirmation (system alert on iOS/Android, browser confirm on web).

## 8. Cross-cutting
- [ ] Tab bar: three icons with labels, active tab clearly different (filled icon + accent). Icons match system style on iOS and Android.
- [ ] Every touch target is at least 44pt (iOS) or 48dp (Android). Try with the accessibility inspector or "show taps".
- [ ] Dark mode: no light patches, headers and tab bar match the screen background.
- [ ] Landscape and a tablet-width window: content stays in the centred column.
- [ ] Web: no hydration warnings on first load; the date label appears after hydration.
- [ ] Keyboard-only (web): tab order follows reading order; focus ring is visible on fields.

## Known limits (not bugs)
- The web preview has no native picker, haptics, sounds or push reminders.
- Swipe-to-undo gestures on Today rows were proposed but not built. Every action has a visible control.
- `animated-icon` (the Expo starter's splash animation) was not restyled.
