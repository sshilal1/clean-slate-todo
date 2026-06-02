# Clean Slate App Icon Options

These are 1024x1024 RGB PNG explorations for the iOS app icon:

Selected for the app: `11-dark-cursive-cs-todo.png`.

| File | Direction |
|------|-----------|
| `01-parchment-check.png` | Warm parchment with a simple sage completion mark |
| `02-mist-cs.png` | Cool mist monogram with `CS` lettering |
| `03-blossom-sparkle.png` | Blossom empty-checkbox moment with a quiet sparkle |
| `04-dark-todo.png` | Dark-mode handwritten `todo` wordmark |
| `05-sage-clearing-list.png` | Sage list lines peacefully clearing away |
| `06-dark-cs-todo.png` | Option 04 with a small centered `CS` above `todo` |
| `07-dark-todo-sparkle.png` | Dark handwritten `todo` with a small sparkle |
| `08-dark-clean-slate.png` | Dark handwritten two-line `clean slate` wordmark |
| `09-dark-cs.png` | Dark handwritten `CS` monogram |
| `10-dark-cs-today.png` | Dark `CS` label above a handwritten `today` wordmark |
| `11-dark-cursive-cs-todo.png` | Dark `todo` wordmark with a medium handwritten `CS` |

The strongest product fits are `03-blossom-sparkle.png` and
`05-sage-clearing-list.png`. The monogram is a useful fallback if a
letter-based identity feels more memorable on the phone home screen.

The second exploration set expands the dark handwritten direction from
`04-dark-todo.png`. `06-dark-cs-todo.png` is the closest variation, while the
other four test nearby combinations without changing the visual mood.

`11-dark-cursive-cs-todo.png` combines the layout of `06-dark-cs-todo.png`
with a more expressive `CS`, sized between the small label and the large
monogram from `09-dark-cs.png`.

## Use One In The App

Expo reads the iOS icon from `assets/images/icon.png`, as configured in
`app.json`.

1. Replace `assets/images/icon.png` with the selected 1024x1024 RGB PNG. The
   current file already uses `11-dark-cursive-cs-todo.png`.
2. Run `npm run prepare-upload`.
3. Archive and upload the new build from Xcode.

There is no separate Apple Developer portal icon upload for this Expo/Xcode
flow. The icon is packaged into the uploaded app build.

Keep the outer square full-bleed. iOS applies its own rounded icon mask.
