# Clean Slate Todo

A zen, minimal todo app focused on calm and peace. The core idea: when you complete a todo, it peacefully fades away, leaving you with a clean slate.

## Current State

- Two-tab layout: Today (todos) and Settings
- Todos fade out with a gentle 800ms animation on completion
- Breathing empty state animation when list is clear
- Light/dark mode support (follows system, each theme has both variants)
- **Theme selection**: 3 color themes (Parchment, Mist, Blossom)
- **Font selection**: 4 font options (System, Rounded, Serif, Cursive)
- **Todo persistence**: Todos saved to AsyncStorage, survive app restarts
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
    _layout.tsx         - Tab navigation (Today, Settings)
    index.tsx           - Main todo screen
    settings.tsx        - Theme and font selection

components/
  todo-item.tsx         - Individual todo with fade animation
  todo-input.tsx        - Text input for adding todos
  empty-state.tsx       - "A clean slate" breathing animation

contexts/
  theme-context.tsx     - Theme state + colors for light/dark mode
  font-context.tsx      - Font state + Google Fonts loading
  todo-context.tsx      - Todo state management + persistence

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
- **Daily reset** - option to auto-clear completed todos at midnight
- **Quotes** - show a calming quote on empty state (rotating)
- **Widgets** - iOS/Android home screen widget
- **Categories** - subtle, maybe just icons (work, home, self)
- **Due dates** - minimal, no red/urgent styling, just gentle reminders
- **Archive** - optional tab to view completed todos history

## Running

```bash
npm start
```
