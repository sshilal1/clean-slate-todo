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
- **Font selection**: 4 font options (System, Rounded, Serif, Cursive)
- **Todo persistence**: versioned task definitions, daily occurrences, and completion history saved to AsyncStorage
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

Four font options available in Settings:

| Font | Style | Source |
|------|-------|--------|
| **System** | Clean and modern | Platform default |
| **Rounded** | Soft and friendly | iOS rounded variant |
| **Serif** | Classic and calm | Georgia |
| **Cursive** | Flowing and gentle | Dancing Script (Google Fonts) |

Font applies to: titles, todos, input, empty state, theme options, section headers.
Font options in Settings show their own font for live preview.

## File Structure

```
app/
  _layout.tsx           - Root layout with providers (Theme, Font, Todo)
  (tabs)/
    _layout.tsx         - Stack layout for Today and Settings
    index.tsx           - Main todo screen
    settings.tsx        - Theme and font selection

components/
  todo-item.tsx         - Individual todo with fade animation
  todo-input.tsx        - Text input that opens task setup
  task-setup-sheet.tsx  - Add/edit/delete task sheet
  streak-summary.tsx    - Quiet streak line and detail modal
  empty-state.tsx       - Breathing clean-slate animation

contexts/
  theme-context.tsx     - Theme state + colors for light/dark mode
  font-context.tsx      - Font state + Google Fonts loading
  todo-context.tsx      - Todo state management + persistence

lib/
  task-model.ts         - Pure task, rollover, migration, and streak rules

tests/
  task-model.test.mjs   - Focused model regression checks

constants/
  theme.ts              - Animation timing constants
```

## Key Dependencies

- `react-native-reanimated` - Smooth fade animations
- `@react-native-async-storage/async-storage` - Persistence
- `@expo-google-fonts/dancing-script` - Cursive font
- `expo-font` - Font loading

## Future Ideas

- **Haptic feedback** on completion (gentle tap)
- **Sound** - optional soft chime on completion
- **Quotes** - show a calming quote on empty state (rotating)
- **Widgets** - iOS/Android home screen widget
- **Categories** - subtle, maybe just icons (work, home, self)
- **Archive** - optional tab to view completed todos history

## Next Steps

Start with a native quality pass before adding more product surface:

1. Run the app in iOS and Android simulators or on Expo Go devices. Verify keyboard avoidance, bottom-sheet scrolling, date entry, long press, the ellipsis edit button, dark mode, and the completion fade.
2. Replace free-form `YYYY-MM-DD` date entry with a calm native date-picker interaction while preserving web support.
3. Add gentle haptic feedback on completion and consider a haptic tap when a streak increments.
4. Add a small archive/history screen only if it remains visually quiet. The persisted completion history already exists in `lib/task-model.ts`.
5. Review the 22 transitive `npm audit` findings reported after dependency alignment. Avoid `npm audit fix --force` without checking Expo compatibility.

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
