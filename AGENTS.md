# Clean Slate Todo

A zen, minimal todo app focused on calm and peace. The core idea: when you complete a todo, it peacefully fades away, leaving you with a clean slate.

## Current State

- Single focused Today screen; Settings opens from the gear icon
- Todos fade out with a gentle 800ms animation on completion
- Breathing empty state animation when the list is clear for today
- Future due-date tasks remain visible in a quiet **Later** section without blocking today's clean slate
- One-time tasks stay visible until completed
- Daily tasks support every-day, weekday, or weekend schedules
- Daily tasks can optionally end on a chosen date
- **Accumulating daily** tasks carry missed repetitions forward and clear one repetition per check; a stacked card with a count badge shows the remaining repetitions
- **Goals** set a flexible quota (e.g. `Gym 3x a week`, `Deep clean 2x a month`) and rest in a quiet **This week**/**This month** zone; tap to log each rep with a brief undo, capped at the target. Goals never block today's clean slate or affect streaks, and progress resets on the week (Monday) or month boundary
- Todos can be edited or deleted from the visible ellipsis button or by long press
- **Streak tracking**: clean slate, daily rhythm, and optional tracked-task streaks
- Days without scheduled work pause streaks instead of breaking or inflating them
- Light/dark mode support (follows system, each theme has both variants)
- **Theme selection**: 3 color themes (Parchment, Mist, Blossom)
- **Font selection**: 5 font options (System, Rounded, Serif, Cursive Light, Cursive)
- **Text size**: app-wide text scaling from 70% to 140%
- **Words**: configurable Today heading and new-task prompt, with presets, custom text, and daily rotation enabled by default
- **Dates**: compact native date picker on iOS and Android with a typed `YYYY-MM-DD` fallback on web
- **Todo persistence**: versioned task definitions, daily occurrences, and completion history saved to AsyncStorage
- **iOS release flow**: local Xcode/TestFlight preparation with `npm run prepare-upload`; Expo EAS is not required
- **TestFlight**: first internal iOS build uploaded and installed successfully
- **App icon**: selected dark handwritten `CS` + `todo` artwork is wired into `assets/images/icon.png`
- Existing saved todos migrate into one-time tasks
- All preferences persist via AsyncStorage

## Themes

Three zen color palettes, each with light and dark mode:

| Theme | Vibe | Accent Color |
|-------|------|--------------|
| **Parchment** | Warm and earthy | Sage green `#9CB4A3` |
| **Mist** | Cool and calm | Soft blue `#7B9EBF` |
| **Blossom** | Soft and gentle | Rose `#C4A4A4` |

## Fonts

Five font options available in Settings:

| Font | Style | Source |
|------|-------|--------|
| **System** | Clean and modern | Platform default |
| **Rounded** | Soft and friendly | iOS rounded variant |
| **Serif** | Classic and calm | Georgia |
| **Cursive Light** | Relaxed and readable | Caveat (Google Fonts) |
| **Cursive** | Flowing and gentle | Dancing Script (Google Fonts) |

Font applies to: titles, todos, input, empty state, theme options, section headers.
Font options in Settings show their own font for live preview.

## File Structure

```
app/
  _layout.tsx           - Root layout with providers (Theme, Font, Display, Todo)
  (tabs)/
    _layout.tsx         - Stack layout for Today and Settings
    index.tsx           - Main todo screen
    settings.tsx        - Appearance, text-size, and wording selection

components/
  todo-item.tsx         - Individual todo with fade animation
  todo-input.tsx        - Text input that opens task setup
  task-setup-sheet.tsx  - Add/edit/delete task sheet (one-time, daily, goal)
  goal-item.tsx         - Quiet weekly/monthly goal row with tap-to-log and undo
  streak-summary.tsx    - Quiet streak line and detail modal
  empty-state.tsx       - Breathing clean-slate animation

contexts/
  theme-context.tsx     - Theme state + colors for light/dark mode
  font-context.tsx      - Font state + Google Fonts loading
  display-preferences-context.tsx - Font scale and Today wording preferences
  todo-context.tsx      - Todo state management + persistence

lib/
  display-preferences.ts - Pure scaling, validation, and daily wording rules
  task-model.ts         - Pure task, rollover, migration, and streak rules

tests/
  display-preferences.test.mjs - Display preference regression checks
  task-model.test.mjs   - Focused model regression checks

constants/
  theme.ts              - Animation timing constants

scripts/
  increment-ios-build.js - Increment the App Store build number
  prepare-ios-upload.js  - Prebuild iOS, install pods, and open Xcode

IOS_TESTFLIGHT.md        - One-time Apple setup and repeatable upload guide
MONETIZATION.md          - One-time "Clean Slate Plus" IAP plan (next major initiative)
```

## Key Dependencies

- `react-native-reanimated` - Smooth fade animations
- `@react-native-async-storage/async-storage` - Persistence
- `@expo-google-fonts/dancing-script` - Cursive font
- `@expo-google-fonts/caveat` - Readable light cursive font
- `@react-native-community/datetimepicker` - Native due-date and daily-end-date selection
- `expo-font` - Font loading

## Future Ideas

- **Haptic feedback** on completion (gentle tap)
- **Sound** - optional soft chime on completion
- **Quotes** - show a calming quote on empty state (rotating)
- **Widgets** - iOS/Android home screen widget
- **Categories** - subtle, maybe just icons (work, home, self)
- **Archive** - optional tab to view completed todos history

## Next Steps

> **Next major initiative: monetization.** A one-time **"Clean Slate Plus"** in-app
> purchase (~$3.99) that unlocks premium features (extra themes/fonts, Goals, History,
> Backup). No ads, no subscription. Full phased plan, naming, and resume checklist live
> in **[`MONETIZATION.md`](MONETIZATION.md)**. Dashboard setup (App Store Connect +
> RevenueCat) is manual and comes first; the SDK/paywall/gating code can be scaffolded
> after. Price and exact gating set still need a final confirm — see that doc.

The first internal TestFlight build is deployed. Suggested priority order:

1. ~~Fix accumulated daily task stacks.~~ **Done.** The `x2` text is replaced by a tiny count badge in the card's top-right corner with a subtle stacked-card visual behind it. Completing a stacked item plays a gentle dim-and-settle, clears one repetition, and leaves the remaining stack visible in place. Still worth confirming the animation on device.
2. ~~Make off-schedule daily tasks editable.~~ **Done.** Each tracked task in the rhythm detail modal now has an ellipsis that closes the modal and opens the existing edit/delete sheet.
3. ~~Add a calm keyboard-dismiss treatment when the task list is crowded.~~ **Done.** The list dismisses the keyboard on drag (`keyboardDismissMode="on-drag"`), and the input shows a small chevron-down dismiss button while focused and empty. Background taps already dismissed via `keyboardShouldPersistTaps="handled"`.
4. ~~Add a dedicated **History** screen reachable from Settings so the Today screen remains quiet.~~ **Done.** History now opens from a tiny clock icon beside Settings, keeping completed work one tap away without making Settings feel like navigation. The screen has a subtle month activity grid, selected-date completed-task list, and compact accomplishment/streak summaries. It remains read-only so it does not become a second task-management screen.
5. ~~Finalize the v1 storage plan alongside History.~~ **Done.** The app remains local-first with versioned AsyncStorage, and Settings now includes a compact JSON backup section. Export includes tasks, completion history, theme, font, and wording/text-size preferences; import validates the backup and restores those saved values. Account-based sync is still deferred until there is a clear need.
6. ~~Add **weekly goals** for flexible habits such as `Gym 2x this week`.~~ **Done.** A third task kind, **Goal**, holds a target count over a `week` or `month` period (covers "gym 3x a week", "twice a month"). Goals live in a quiet **This week** / **This month** zone below today's tasks and **never** count toward the clean-slate empty state or streaks — `getDaySummary` filters out goal logs by task kind. Each tap logs one repetition with a gentle dim-and-settle and a brief inline **Undo**; logging caps at the target and a faint "Done · this week" state rests until the period turns over. Progress is derived from completed logs within the current period window, so resets need no midnight job; logged reps flow into History automatically. Local-first, no storage version bump.
7. ~~Add gentle completion haptics and consider a distinct, restrained haptic tap when a streak increments.~~ **Done.** Completing a task now plays a subtle selection haptic immediately, and a delayed light impact plays only when the resulting state increments the clean-slate, rhythm, or tracked-task streak. Still worth confirming the feel on device.
8. Improve native backup export ergonomics. The current JSON export works, but on device it should offer a one-tap way to copy the full backup payload instead of requiring manual select-all through a long text box. Consider a small **Copy backup** action after export, and keep the existing visible JSON as a fallback.
9. Review the 22 transitive `npm audit` findings reported after dependency alignment. Avoid `npm audit fix --force` without checking Expo compatibility.
10. Let the installed TestFlight build cross local midnight, then verify persistence, daily rollover, accumulating carryover, wording rotation, and streak changes.

Later release-polish ideas:

- Run an accessibility pass for VoiceOver labels, text scaling, contrast, and large-font layouts.
- Add a subtle in-app version/build label in Settings so TestFlight feedback is easier to match to a build.
- Revisit account-based backup or sync only if manual export/import is not sufficient.

Useful follow-up test cases:

- App launch after several missed days, including accumulating and non-accumulating daily tasks
- Editing a daily schedule or end date while backlog exists
- Deleting a tracked daily task without rewriting past streak history
- Completing a future Later task early
- Timezone change or app resume across local midnight

Device validation still owed for the recent UI work (verified only via tests, tsc, and lint so far):

- Stacked daily task: tapping clears one repetition with a gentle dim-and-settle, the count badge decrements, and the remaining stack stays visible in place (last repetition should fade away normally)
- Rhythm detail modal: the per-task ellipsis closes the modal and opens the edit/delete sheet cleanly, including for a daily task that is off-schedule today
- Keyboard dismiss: drag-to-dismiss while the list is crowded, and the chevron-down button appears only when the input is focused and empty (its `onPress` should fire even though `onBlur` hides it)
- Weekly/monthly goals: tapping a goal row logs one rep with a dim-and-settle, the dots/count advance, and a brief **Undo** appears (and actually reverts); the goal never blocks the clean-slate empty state; hitting the target settles into a faint "Done" state; progress reads zero after crossing the week (Monday) or month boundary on device

## Verification

```bash
npm run test:model
npx tsc --noEmit
npm run lint
npx expo install --check
```

## Running

```bash
npm start
```
