---
layout: ../../../../layouts/DocsLayout.astro
description: "AgentTeams provides a compiled, unsigned iOS app in IPA format. AltStore Classic signs the app with a personal Apple Account and installs it on an iPhone without Xcode or a source build."
---

AgentTeams provides a [compiled, unsigned iOS app](/docs/en/deploy/clients/#apps) in IPA format. AltStore Classic signs the app with a personal Apple Account and installs it on an iPhone without Xcode or a source build.

You need an iPhone running iOS 17 or later, a Mac or Windows PC, a USB cable and your own Apple Account. If you only have a phone, open your team’s [Web Dashboard](/docs/en/deploy/clients/#web) in Safari.

## Set up the computer once

[AltServer](https://faq.altstore.io/altstore-classic/altserver) runs on your computer to help install and refresh apps. AltStore Classic runs on your phone and lets you import an IPA and check when it expires.

1. On a **Mac**, follow the [macOS guide](https://faq.altstore.io/altstore-classic/how-to-install-altstore-macos) to move AltServer to Applications and launch it. On **Windows**, follow the [Windows guide](https://faq.altstore.io/altstore-classic/how-to-install-altstore-windows) to install iTunes from the Microsoft Store, then install AltServer and run it as administrator.
2. Connect the iPhone over USB and unlock it. Check that this is your computer before tapping Trust.
3. For wireless refresh, select your iPhone in Finder on a Mac and enable “Show this iPhone when on Wi-Fi.” On Windows, sign in to iTunes and enable Wi-Fi sync for the phone. Apply the changes.
4. Click AltServer in the Mac menu bar or Windows system tray. Choose **Install AltStore → your iPhone**. Authenticate with your Apple Account and wait for AltStore to appear on the phone.

## Enable AltStore on iPhone

1. Open **Settings → General → VPN & Device Management**. Verify that the developer account matches your own before trusting it.
2. Open **Settings → Privacy & Security → Developer Mode**. Read the system prompt, enable the mode, restart when prompted, unlock the phone and confirm. See [Apple’s Developer Mode guide](https://developer.apple.com/documentation/xcode/enabling-developer-mode-on-a-device).
3. Open Settings in AltStore Classic and sign in with the same Apple Account. Keep your Apple password out of the AgentTeams website and workspace sign-in forms.

## Install AgentTeams

1. Keep AltServer running. Connect over USB or use the same Wi-Fi network with Wi-Fi sync enabled.
2. Open [client downloads](/docs/en/deploy/clients/#apps) in Safari on the iPhone. Tap **Download unsigned IPA** in the iOS row and save the file to Files. Keep the `.ipa` extension and leave the archive intact.
3. Open **AltStore Classic → My Apps → ＋** and select `AgentTeams-v0.0.2-ios-unsigned.ipa`. Wait for signing and installation to finish. Check that AgentTeams appears in My Apps.
4. Open AgentTeams from your Home Screen and [sign in to your workspace](/docs/en/deploy/clients/#login) with the address and credentials supplied by your team.

## Refresh and update

With a free Apple Account, signing lasts **7 days**. AltStore attempts to refresh apps in the background. Before expiry, make sure your iPhone can reach AltServer, then tap **My Apps → Refresh All**. Check the time remaining for both AltStore and AgentTeams. See [AltStore’s refresh guide](https://faq.altstore.io/altstore-classic/your-altstore).

Refreshing extends the validity of the installed version. To upgrade, back up important local files and import the newer IPA using the same account. Leave the existing app installed.

## Frequently asked questions

### Why can’t my phone find AltServer?

Wake the computer and check that AltServer is running. Reconnect over USB, unlock the phone and confirm trust. If USB works, check Wi-Fi sync and whether the network isolates devices.

### How do I recover an expired app?

If AltStore opens, refresh the app in My Apps. If AltStore has expired too, choose Install AltStore in AltServer on the computer. Reinstall AltStore with the original account and then refresh AgentTeams.

### Can I skip third-party signing tools?

You can [build from source with Xcode](/docs/en/deploy/build-clients/#ios) on a Mac or use Dashboard in a browser.
