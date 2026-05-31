# iOS TestFlight Release

Clean Slate uses a local Xcode upload flow. Expo EAS is not required.

## Current Status

The first internal iOS TestFlight build has been uploaded and installed successfully. Use the steps below for later builds and new testers.

## One-Time Apple Setup

1. Sign in to the [Apple Developer portal](https://developer.apple.com/account/resources/identifiers/list) with the paid Apple Developer account.
2. Under **Certificates, Identifiers & Profiles**, open **Identifiers** and add a new **App ID**:
   - Type: **App**
   - Description: `Clean Slate Todo`
   - Bundle ID: **Explicit**
   - Value: `com.shilale45.clean-slate-todo`
3. Sign in to [App Store Connect](https://appstoreconnect.apple.com/apps), open **Apps**, and select **New App** from the add button:
   - Platform: **iOS**
   - Name: `Clean Slate - Todo` or the available App Store name you prefer
   - Primary language: your preferred language
   - Bundle ID: `com.shilale45.clean-slate-todo`
   - SKU: `clean-slate-todo-ios`
   - User access: **Full Access**
4. In Xcode, open **Xcode > Settings > Accounts** and confirm the Apple account for team `TVSD4K4S6K` is signed in.

Apple requires the App Store Connect app record before the first upload.

## Prepare a Build

From the project root:

```bash
npm run prepare-upload
```

This command:

1. Increments `expo.ios.buildNumber` in `app.json`.
2. Runs `npx expo prebuild --platform ios`.
3. Runs `pod install` inside `ios/`.
4. Opens the generated `.xcworkspace` in Xcode.

The generated `ios/` folder is intentionally ignored by Git. App configuration belongs in `app.json`.

## Upload From Xcode

1. In the workspace, select the app target.
2. Open **Signing & Capabilities**:
   - Confirm the preselected Apple developer team. The generated project uses the same `TVSD4K4S6K` team as TEPitch.
   - Keep **Automatically manage signing** enabled.
   - Confirm the bundle identifier is `com.shilale45.clean-slate-todo`.
3. Select **Any iOS Device (arm64)** or the generic iOS device destination.
4. Choose **Product > Archive**.
5. In Organizer, select the new archive and click **Distribute App**.
6. Choose **TestFlight & App Store**, then **Upload**.

Use **TestFlight & App Store** rather than **TestFlight Internal Only** if a build may later be shared with external testers or submitted to the App Store.

## Install Through TestFlight

1. Wait for Apple to finish processing the uploaded build.
2. In [App Store Connect](https://appstoreconnect.apple.com/apps), open the app and select **TestFlight**.
3. Create an **Internal Testing** group and enable automatic distribution if useful.
4. Add your App Store Connect user as a tester.
5. Install Apple TestFlight on the iPhone, accept the invite, and install Clean Slate.

Each uploaded build must have a new build number. Run `npm run prepare-upload` again before each upload.

## First Nightly Test

1. Add a normal task, a daily task, and an accumulating daily task.
2. Complete only some of them.
3. Leave the TestFlight app installed overnight.
4. Reopen it the next day and verify persistence, daily rollover, carryover, wording rotation, and streak changes.
