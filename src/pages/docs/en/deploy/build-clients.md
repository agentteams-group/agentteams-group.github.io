---
layout: ../../../../layouts/DocsLayout.astro
description: "This guide covers building the native AgentTeams clients from source. Testing sign-in and workspace features requires a running deployment and a valid account."
---

This guide covers building the native AgentTeams clients from source. Testing sign-in and workspace features requires a running deployment and a valid account.

## Get the source

Install Git. On Apple platforms, install and launch Xcode once. Select its command line tools in Settings → Locations. Run each platform’s instructions from the repository root.

```bash
git clone https://github.com/agentteams-group/agentteams-app-client.git
cd agentteams-app-client
```

## macOS

Use macOS 14 or later, Swift 5.9+ and the macOS SDK. The build script uses the Xcode toolchain and shared sources from the iOS directory. Keep both at the same revision. The first build fetches ZIPFoundation.

```bash
xcrun --sdk macosx --show-sdk-path
bash macos/build.sh
open output/macos/AgentTeams.app
```

The script builds for the local architecture and verifies an ad hoc signature on `output/macos/AgentTeams.app`. Drag the app into Applications for local use. A public DMG requires a separate signing and notarization process.

## iOS

Use Xcode 16+ and iOS 17+. Run `open ios/AgentTeamsMobile.xcodeproj`. Select the AgentTeamsMobile scheme and an iPhone simulator, then press ⌘R. For a physical device, select your Team under Signing & Capabilities, adjust the bundle identifier if needed and choose your connected iPhone.

To verify a simulator build from Terminal, run the following command.

```bash
xcodebuild -project ios/AgentTeamsMobile.xcodeproj \
  -scheme AgentTeamsMobile -configuration Debug \
  -destination 'generic/platform=iOS Simulator' \
  -derivedDataPath ios/build/DerivedData CODE_SIGNING_ALLOWED=NO build
```

## Android

Install JDK 17, Android SDK 35 and Build Tools 35.0.0. Open the android directory in Android Studio or run the first two commands below. The last command installs the debug APK on an authorized Android 8.0+ device.

```bash
cd android
./gradlew :app:assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

Use `gradlew.bat` on Windows. Follow the [client guide](/docs/en/deploy/clients/) to connect.
