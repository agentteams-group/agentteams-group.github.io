---
layout: ../../../layouts/DocsLayout.astro
description: "AgentTeams 提供已编译、未签名的 iOS 安装包（IPA）。AltStore Classic 可使用个人 Apple 账号为应用签名并安装到 iPhone，无需安装 Xcode 或编译源码。"
---

AgentTeams 提供[已编译、未签名的 iOS 安装包](/docs/deploy/clients/#apps)（IPA）。AltStore Classic 可使用个人 Apple 账号为应用签名并安装到 iPhone，无需安装 Xcode 或编译源码。

准备一部运行 iOS 17 或更新版本的 iPhone、一台 Mac 或 Windows 电脑、USB 数据线和自己的 Apple 账号。只有手机时，可以先用 Safari 打开团队的 [Web Dashboard](/docs/deploy/clients/#web)。

## 第一次配置电脑

[AltServer](https://faq.altstore.io/altstore-classic/altserver) 运行在电脑上，负责协助安装和续签。AltStore Classic 运行在手机上，用来选择 IPA 和查看剩余有效期。

1. **Mac** 按 [macOS 指南](https://faq.altstore.io/altstore-classic/how-to-install-altstore-macos)将 AltServer 放进「应用程序」并启动。**Windows** 按 [Windows 指南](https://faq.altstore.io/altstore-classic/how-to-install-altstore-windows)先从 Microsoft Store 安装 iTunes，再安装并以管理员身份运行 AltServer。
2. 用 USB 连接并解锁 iPhone。确认连接的是自己的电脑，再在手机上点「信任」。
3. 如需无线续签，Mac 在 Finder 中选择 iPhone，勾选「在 Wi-Fi 上显示此 iPhone」。Windows 在 iTunes 登录并打开设备的 Wi-Fi 同步。应用更改。
4. 点击 Mac 菜单栏或 Windows 系统托盘的 AltServer 图标，选择 **Install AltStore → 你的 iPhone**。按提示用自己的 Apple 账号完成认证，等待手机上出现 AltStore。

## 在 iPhone 上启用 AltStore

1. 打开「设置 → 通用 → VPN 与设备管理」，确认「开发者 App」列出的是你刚才使用的账号，再按提示信任。
2. 在「设置 → 隐私与安全性 → 开发者模式」中阅读系统提示并启用。按提示重启，解锁后确认开启。参阅 [Apple 开发者模式说明](https://developer.apple.com/documentation/xcode/enabling-developer-mode-on-a-device)。
3. 打开 AltStore Classic，在 Settings 中使用同一个 Apple 账号登录。AgentTeams 官网和工作区登录页都不需要你的 Apple 账号密码。

## 安装 AgentTeams

1. 保持 AltServer 运行，用 USB 连接 iPhone，或让已开启 Wi-Fi 同步的两台设备接入同一网络。
2. 在 iPhone 的 Safari 中打开[客户端列表](/docs/deploy/clients/#apps)，点 iOS 一栏的「下载未签名 IPA」，将文件保存到「文件」App。保留 `.ipa` 扩展名，无需解压。
3. 打开 **AltStore Classic → My Apps → ＋**，选择下载的 `AgentTeams-v0.0.1-ios-unsigned.ipa`。等待签名和安装完成，确认 AgentTeams 出现在 My Apps 中。
4. 从主屏幕打开 AgentTeams，用团队提供的工作区地址和账号[登录工作区](/docs/deploy/clients/#login)。

## 续签与升级

使用免费 Apple 账号时，签名有效期为 **7 天**。AltStore 会尝试后台续签。临近到期时，确认手机能连接 AltServer，再打开 **My Apps → Refresh All**，检查 AltStore 和 AgentTeams 的剩余天数。参阅 [AltStore 续签说明](https://faq.altstore.io/altstore-classic/your-altstore)。

续签会延长当前应用的有效期。升级时，请先保留重要的本地文件，再用同一个账号导入新版 IPA。不要先删除旧应用。

## 常见问题

### 提示找不到 AltServer 怎么办？

检查电脑是否已唤醒、AltServer 是否在运行。先用 USB 重新连接，解锁并确认信任。如果 USB 可用，再检查 Wi-Fi 同步和局域网设备隔离设置。

### 过期后应用打不开怎么办？

如果 AltStore 还能打开，在 My Apps 中手动刷新。如果 AltStore 也已过期，用电脑上的 AltServer 选择 Install AltStore，使用原账号重新安装 AltStore，再刷新 AgentTeams。

### 不想使用第三方签名工具怎么办？

可以在 Mac 上用 [Xcode 从源码构建](/docs/deploy/build-clients/#ios)，或直接使用浏览器访问 Dashboard。
