# 达达桌宠 · DadaPet

DadaPet 是一款以《怪奇物语》中的花瓣头小怪物“达达”为灵感的离线桌面宠物，支持 macOS 13+ 和 Windows 10+。它以透明、置顶的小窗口陪在桌面上：你打字时，它会在身前唤出一把白色键盘，伸出小手跟着敲击；鼠标经过时，它会转头、卷起花瓣，或轻轻活动手脚。

项目基于 [ElloboDK / KeyCat](https://github.com/ElloboDK/KeyCat) 改造，使用本地三维模型和程序动画呈现三渲二、手绘描边的视觉效果。五瓣红色花头、灰色小躯干、向外张开的三指小手和三趾小脚构成了它的主要形态。它没有账号、云端对话或遥测，角色与声音均在本地生成。

[下载最新版](https://github.com/donquixoteee1/DadaPet/releases/latest) · [查看源码](https://github.com/donquixoteee1/DadaPet) · [v1.1.4 发布说明](https://github.com/donquixoteee1/DadaPet/releases/tag/v1.1.4)

![达达桌宠预览](artifacts/dada-preview.png)

## 角色与动作

- **呼吸与待机**：中央花蕊缓缓收缩、舒张，身体轻微起伏；头部不定时左右轻摆。
- **视线跟随**：头部随鼠标位置转动、俯仰，转头时可能随机带出花瓣卷曲。
- **花瓣互动**：鼠标划过花瓣，会触发明显的卷起与回弹；花瓣保留浅厚度和灰色侧缘。
- **身体互动**：鼠标划过手臂、腿部和躯干，会分别带出抬手、缩脚与收身动作。
- **打字陪伴**：打字时出现白色键盘，键帽下压，小手跟随敲击；停止打字后键盘自动收起。
- **点击动作**：支持跳跃、原地跑步和下蹲低头，动作之间平缓过渡。
- **闲置休息**：默认一分钟没有键鼠活动后进入睡眠姿态；再次活动可唤醒。
- **本地呼噜声**：可在设置中开启，抚摸花瓣时播放。

## 操作方式

| 操作 | 角色反应 |
| --- | --- |
| 单击 | 跳跃 |
| 连续双击 | 开始或停止原地跑步 |
| 连续三击 | 下蹲并稍微低头，短暂停留后自然起身 |
| 按住并拖动 | 移动桌宠位置 |
| 鼠标划过花瓣或身体 | 触发对应部位动作 |
| 在其他应用中打字 | 出现键盘并敲击，需系统监听权限 |
| 右键 | 选择退出、固定位置或隐藏 |
| 菜单栏 ✿ / Windows 系统托盘 | 打开设置，或重新显示隐藏的桌宠 |

多连击需要连续快速点击；程序会短暂等待，以区分单击、双击和三击。拖动超过阈值后不会再触发点击动作。开启“固定位置”后仍可点击互动。

设置支持角色大小、透明度、呼噜声、睡眠等待时间、鼠标穿透、位置重置与开机启动。开启鼠标穿透后，请通过菜单栏或系统托盘操作。

## 下载与安装

### macOS 13 及以上

1. 从 [Releases](https://github.com/donquixoteee1/DadaPet/releases/latest) 下载 `DadaPet-macOS.zip`。
2. 解压后将 `DadaPet.app` 放到固定位置，例如“应用程序”，再打开。
3. 在“系统设置 → 隐私与安全性 → 输入监控”中允许 DadaPet，并按系统提示重新打开应用。

macOS 包同时包含 Apple silicon 和 Intel 架构。目前使用 ad-hoc 签名，未做 Apple 公证；如系统拦截打开，请使用系统提供的应用打开确认流程。

### Windows 10 及以上

从同一发布页下载 `DadaPet_版本号_x64-setup.exe`，运行安装程序。当前提供 x64 安装包，包含 WebView2 离线运行时，因此文件约 300 MB，安装时无需另行联网下载运行时。

Windows 包已通过 GitHub Actions 构建，尚未完成 Windows 实机交互验收。

### 下载校验

发布页附有 `SHA256SUMS.txt`。可使用 macOS 的 `shasum -a 256 文件名`，或 PowerShell 的 `Get-FileHash 文件路径 -Algorithm SHA256`，将结果与校验文件比较。

## 打字没有反应时

macOS 上首先检查“输入监控”权限。没有该权限时，桌宠仍能显示和响应鼠标，但收不到其他应用的按键。

如果权限列表中已经开启 DadaPet，仍无反应，请退出桌宠、移除旧权限条目，重新添加当前使用的 `DadaPet.app`，再启动。更换应用位置、替换构建或重新签名后，可能需要重新授权。密码输入等系统保护场景也可能暂停全局按键监听。

macOS 诊断状态位于 `~/Library/Application Support/DadaPet/status.txt`，包含监听是否启用、权限状态、累计按键事件数和动画帧率，不包含输入文本。

## 离线、隐私与更新

日常运行不需要网络。脚本、角色模型、图标和声音逻辑随应用一起提供，不依赖远程素材，也不要求登录。按键事件只用于驱动动画，不保存或上传输入文本；诊断信息仅统计事件数量。

当前版本**尚未启用自动更新**，菜单显示“更新源未配置”。请从本项目 GitHub Releases 手动下载新版。未来的更新通道计划仅用于 GitHub 上的版本检查与安装包下载，目前不会连接 KeyCat 上游的更新服务。

## 开发与构建

主要目录：

| 目录 | 内容 |
| --- | --- |
| `web/` | Three.js 角色、动作、打字键盘与本地声音 |
| `mac/` | macOS 原生窗口、系统输入监听和打包脚本 |
| `win/` | Windows Tauri 应用与安装程序配置 |
| `assets/` | 基于角色模型生成启动图标的工具 |
| `tests/` | 状态、渲染、交互和花瓣穿模检查 |

macOS 需要 Xcode Command Line Tools：

```sh
sh mac/build.sh
sh mac/package.sh
```

产物为 `build/DadaPet.app` 与 `dist/DadaPet-macOS.zip`。

Windows 需要 Node.js 22+、Rust 和 MSVC C++ 构建工具：

```sh
cd win
npm ci
npm run dist
```

安装程序生成在 `win/target/release/bundle/nsis/`。构建阶段会下载依赖及 WebView2 离线运行时。

本地预览和测试：

```sh
npm ci
npm test
python3 tools/serve.py
```

浏览器打开 `http://127.0.0.1:8765/index.html?dev`。网页预览仅响应页面内输入，不具备桌面版的系统级监听。当前渲染测试按 macOS 本机 Chrome 路径配置。

`v1.1.4` 已通过本地自动化测试、macOS 原生渲染验证，以及 GitHub Actions 的 macOS、Windows 构建。构建成功不等同于所有系统上的实机验收。

## 来源与许可

本项目继承 KeyCat 的 GNU GPL-3.0 授权，保留 ElloboDK 的版权说明及 `web/THREE_LICENSE`。重新分发修改版时，请遵守许可证并提供相应源码。角色绘制与动作改造主要位于 `web/cat.js`、`web/behavior.js`、`web/dada-state.js` 和 `web/typing-board.js`。

用户提供的视频与图片仅作为造型参考，未打包进应用。本项目是非官方爱好者作品，与《怪奇物语》的权利方、KeyCat 原作者均无官方合作或背书关系；软件许可证不授予相关影视角色或商标的权利。
