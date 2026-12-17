---
layout: ../../../layouts/DocsLayout.astro
description: "本指南介绍如何从源码构建 AgentTeams 原生客户端。登录和功能验证需要已部署的工作区及有效账号。"
---

本指南介绍如何从源码构建 AgentTeams 原生客户端。登录和功能验证需要已部署的工作区及有效账号。

## 获取源码

安装 Git。构建 Apple 平台客户端时，先在 Mac 安装完整 Xcode，打开一次完成初始化，在 Settings → Locations 选择对应的 Command Line Tools。下列命令从仓库根目录执行。

```bash
git clone https://github.com/agentteams-group/agentteams-app-client.git
cd agentteams-app-client
```

## macOS

需要 macOS 14 或更高版本、Swift 5.9+ 和 macOS SDK。项目通过构建脚本调用 Xcode 工具链。保留同一提交下的 ios 和 macos 目录，首次构建会获取 ZIPFoundation。

```bash
xcrun --sdk macosx --show-sdk-path
bash macos/build.sh
open output/macos/AgentTeams.app
```

脚本按本机架构编译，创建 `output/macos/AgentTeams.app` 并完成临时签名和校验。可以把它拖到「应用程序」。这是本机自用的应用包，发布 DMG 还涉及正式签名和公证。

## iOS

使用 Xcode 16+，目标为 iOS 17+。执行 `open ios/AgentTeamsMobile.xcodeproj`，选择 AgentTeamsMobile 方案和 iPhone 模拟器，按 ⌘R。连接真机时，在 Signing & Capabilities 选择自己的 Team，按需要调整 Bundle Identifier，然后选择设备运行。

从终端验证模拟器构建可执行以下命令。

```bash
xcodebuild -project ios/AgentTeamsMobile.xcodeproj \
  -scheme AgentTeamsMobile -configuration Debug \
  -destination 'generic/platform=iOS Simulator' \
  -derivedDataPath ios/build/DerivedData CODE_SIGNING_ALLOWED=NO build
```

## Android

准备 JDK 17、Android SDK 35、Build Tools 35.0.0 和 Android 8.0+ 设备。用 Android Studio 打开 android 目录，或从仓库根目录执行前两行。最后一行需要已连接并授权的调试设备。

```bash
cd android
./gradlew :app:assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

Windows 终端使用 `gradlew.bat`。此处生成的是调试签名 APK。应用打开后按[客户端登录指南](/docs/deploy/clients/)连接服务。
