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
- **Accumulating daily** tasks carry missed repetitions forward and clear one repetition per check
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
  task-setup-sheet.tsx  - Add/edit/delete task sheet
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

The first internal TestFlight build is deployed. Continue with a focused native QA and polish pass:

1. Let the installed TestFlight build cross local midnight, then verify persistence, daily rollover, accumulating carryover, wording rotation, and streak changes.
2. Make off-schedule daily tasks editable. The quietest path is to add an ellipsis beside each tracked task in the rhythm detail modal and open the existing edit/delete sheet from there.
3. Add a calm keyboard-dismiss treatment when the task list is crowded. Consider a small trailing close button while the keyboard is visible, plus background-tap dismissal where it does not interfere with task actions.
4. Decide whether local-only storage is acceptable for v1 or whether backup/sync is needed. Current AsyncStorage persistence survives app restarts and updates but not deleting the app or changing phones.
5. Add gentle completion haptics and consider a distinct, restrained haptic tap when a streak increments.
6. Review the 22 transitive `npm audit` findings reported after dependency alignment. Avoid `npm audit fix --force` without checking Expo compatibility.
7. Add a small archive/history screen only if it remains visually quiet. The persisted completion history already exists in `lib/task-model.ts`.

Later release-polish ideas:

- Run an accessibility pass for VoiceOver labels, text scaling, contrast, and large-font layouts.
- Add a subtle in-app version/build label in Settings so TestFlight feedback is easier to match to a build.
- Consider an optional export or backup action if full sync feels too heavy for v1.

Useful follow-up test cases:

- App launch after several missed days, including accumulating and non-accumulating daily tasks
- Editing a daily schedule or end date while backlog exists
- Deleting a tracked daily task without rewriting past streak history
- Completing a future Later task early
- Timezone change or app resume across local midnight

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
