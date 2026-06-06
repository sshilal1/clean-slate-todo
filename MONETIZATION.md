# Monetization — One-Time "Clean Slate Plus" Unlock

The plan for monetizing the app via a **single one-time in-app purchase** that unlocks
all premium features. No ads (they would destroy the calm brand), no subscription
(unjustified for a local, no-server app — revisit only if cross-device sync is built).
A small donation/tip jar may be added later as a supplement.

Status: **planned, not started.** Picked up after the weekly/monthly goals feature.

## Naming conventions (used throughout)

| Thing | Value |
|-------|-------|
| Entitlement | `plus` |
| Product ID (App Store Connect, non-consumable) | `com.shilale45.clean_slate_todo.plus` |
| Offering | `default` |
| Package | `lifetime` |
| Bundle ID (existing) | `com.shilale45.clean-slate-todo` |
| Apple Team ID (existing) | `TVSD4K4S6K` |

## Decisions to confirm before coding

1. **Price** — proposed **$3.99** one-time.
2. **Gating set** — proposed split below. Everything downstream just reads a
   `usePlus()` flag, so this is trivial to change later.

### Proposed free vs. Plus split

- **Free forever (the soul of the app):**
  - Core todo capture + fade-away animation + breathing clean-slate empty state
  - Daily tasks, one-time tasks
  - Light/dark mode
  - **Text size / scaling** — accessibility, never gate
  - One theme (Parchment), one font (System)
  - Completion haptics
- **Plus unlock:**
  - The other 2 themes (Mist, Blossom)
  - The 3 premium fonts (Serif, Cursive Light, Cursive)
  - **Goals** (weekly/monthly)
  - **History** screen
  - **Backup** export/import

## Answers to key questions

**Does the paid state survive delete + reinstall?** Yes, with no backend of our own.
- A non-consumable purchase is tied to the buyer's **Apple ID**, not the install.
- RevenueCat stores the entitlement server-side and re-links to the Apple
  transaction. On reinstall, `getCustomerInfo()` usually surfaces it automatically
  (StoreKit 2, iOS 15+); a **Restore Purchases** button guarantees it. Apple
  requires that button for non-consumables anyway.

**How do I get full access without paying myself?**
- **Xcode `.storekit` config file** — full purchase flow locally in the simulator, free.
- **Sandbox tester** (App Store Connect → Users and Access → Sandbox) — free purchases on device.
- **TestFlight** — IAPs run in the free sandbox automatically.
- **RevenueCat promotional entitlement** — grant `plus` to my own account, free/lifetime, from the dashboard. Best for daily use of the real production install.
- **`__DEV__` dev override** in code — force `isPlus = true` in dev builds (baked into the plan).

**Dashboards?**
- **RevenueCat** (app.revenuecat.com) — entitlements, offerings, customers, grant free access, revenue charts. Free tier is plenty.
- **App Store Connect** (appstoreconnect.apple.com) — create the product, pricing, sandbox testers, promo codes, payouts. Source of truth for money.

Money notes: enroll in the **Apple Small Business Program** (15% cut vs 30%, under $1M/yr). RevenueCat is effectively $0 at this scale.

---

## Phases

### Phase 0 — Lock decisions
- Confirm price and gating set (above).

### Phase 1 — App Store Connect (manual)
1. Sign the **Paid Applications Agreement** + add banking/tax info. *(IAP silently fails without this — #1 gotcha.)*
2. Create the **non-consumable** IAP `com.shilale45.clean_slate_todo.plus`: price, localized name/description, review screenshot.
3. Create a **Sandbox tester** account.
4. Enroll in the **Small Business Program**.

### Phase 2 — RevenueCat (manual)
1. Create project → add iOS app with the bundle ID + an **App Store Connect API key**.
2. Create entitlement **`plus`** → attach the product → create offering **`default`** with a **`lifetime`** package.
3. Copy the **public SDK key** (`appl_...`) for the app config.

### Phase 3 — SDK integration (code)
- `npx expo install react-native-purchases` (v8+, supports New Architecture / RN 0.81).
  - Native module → requires **prebuild + pod install + fresh Xcode build** (fits the existing `prepare-upload` flow; cannot run in Expo Go).
- **`lib/purchases.ts`** — thin wrapper mirroring `lib/haptics.ts` style: `configure()`,
  `getOffering()`, `purchasePlus()`, `restore()`, `getIsPlus()`. All no-op / `false` on web.
  API key read from `app.json` → `extra` via `expo-constants`.
- **`contexts/purchase-context.tsx`** — `PurchaseProvider` mirroring the theme/font/todo
  context pattern. Holds `isPlus`, `ready`, `priceString`, `purchase()`, `restore()`.
  On mount: configure RevenueCat, register a `customerInfoUpdateListener` (unlock flips
  live on purchase), fetch initial state. Includes the `__DEV__` override.
- **`app/_layout.tsx`** — add `PurchaseProvider` as the **outermost** provider so every
  screen can call `usePlus()`.
  - Target provider order: `PurchaseProvider > ThemeProvider > FontProvider > DisplayPreferencesProvider > TodoProvider`.

### Phase 4 — Gating (code)
A single `usePlus()` hook. At each gated entry point, if not plus, open the paywall
instead of acting:
- **Settings themes/fonts** — small lock on premium options; tapping a locked one opens
  the paywall rather than `setTheme` / `setFont`.
- **Goals** — the "Goal" kind chip in `task-setup-sheet.tsx` shows a lock → paywall.
- **History** — the clock icon in `app/(tabs)/index.tsx` → paywall if locked.
- **Backup** — the Backup section in `settings.tsx` → paywall if locked.

### Phase 5 — Paywall + Settings UI (code)
- **`components/paywall-sheet.tsx`** — calm modal in the existing sheet style:
  "Clean Slate Plus", quiet list of what's included, single **"Unlock everything — $X.XX"**
  button (price pulled live from the offering), **"Restore purchases"** link, and the
  small-print **Terms (EULA)** + **Privacy Policy** links Apple requires on a paywall.
  Loading + gentle error states.
- **Settings** — top "Clean Slate Plus" card: "✦ Unlocked — thank you" when owned, else an
  unlock card + restore link.

### Phase 6 — Testing
Local `.storekit` file → sandbox on device → TestFlight, including the
**delete-and-reinstall → Restore** path to prove persistence. Then grant a dashboard
promo entitlement for daily personal use.

### Phase 7 — Submission notes
- Restore button present.
- Terms (EULA) + Privacy Policy URLs on the paywall and the App Store listing.
- The new IAP is submitted **with** the build the first time.
- Add a review note explaining the unlock.

## Division of labor

- **Phases 1–2 are manual (dashboards, ~1–2 hrs)** — nothing the agent can do.
- **Phases 3–5 are code** — can be scaffolded with the API key / product ID as
  placeholders so everything is ready the moment the dashboards are set up.

## Resume checklist (when picking this back up)

1. Confirm price + gating set (Phase 0).
2. Do Phases 1–2 in the dashboards; capture the RevenueCat public SDK key.
3. Have the agent scaffold Phases 3–5 (provider, wrapper, paywall, gates).
4. Prebuild + Xcode build; test via `.storekit`, then sandbox, then TestFlight restore.
5. Submit the IAP with the next build.
