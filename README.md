# 达达桌宠 / DadaPet

基于 [KeyCat](https://github.com/ElloboDK/KeyCat) 的独立修改版。灰色小身体、五瓣红色嘴，陪你敲键盘。所有角色与声音在本地生成，无账号或遥测。

![达达桌宠预览](artifacts/dada-preview.png)

## 运行
macOS 13+：打开 `build/DadaPet.app`。角色平时独立显示，打字时身前浮现白色键盘并跟随敲击。花蕊随呼吸收缩，头部自然随机轻摆，并左右转动、上下俯仰追踪鼠标；闲置睡眠保持站姿，不再躺倒。

- 鼠标划过花瓣卷曲，划过手臂抬手，划过腿部缩脚，划过躯干轻微收身。
- 整体角色缩至上一版的 80%；小躯干配有向外张开的三指小手和三趾小脚，动作中随手脚一起运动。
- 单击跳跃；双击原地跑步/停止；连续三击下蹲低头后自然起身；右键角色可选择退出、固定位置或隐藏。隐藏后可从菜单栏／系统托盘重新显示。
- 按住角色任意部位拖拽移动，拖动超过 4 像素后不会触发点击动作。
- 菜单栏 ✿ / Windows 托盘打开设置。默认一分钟无操作后睡觉。

全局键鼠活动用于唤醒，macOS 输入监控权限可在系统设置 → 隐私与安全性中授予。

本地构建采用 ad-hoc 签名，未做 Apple 公证，重新构建可能需要重新授予输入监控。没有修改系统钥匙串。

```sh
sh mac/build.sh
sh mac/package.sh
```

Windows 10+：在 Windows 安装 Rust、MSVC C++ 构建工具和 Node 22+ 后执行：

```sh
cd win
npm ci
npm run dist
```

生成 `win/target/release/bundle/nsis/` 下安装程序。配置使用 WebView2 offlineInstaller，构建时下载运行时并随安装包分发，用户安装时无需联网。Windows 版本尚未在本机编译或实机验证。仓库根目录的 GitHub Actions 可手动构建双平台；把本目录作为独立仓库根目录使用。

## 预览与测试
```sh
npm ci
npm test
python3 tools/serve.py
```
打开 `http://127.0.0.1:8765/index.html?dev`，网页预览只响应页面内的键鼠；桌面版使用系统监听。
`tests/render.cjs` 使用本机 Chrome 检查场景并生成截图。

## 网络与更新
此版本更新入口明确显示“更新源未配置”，不会连接上游仓库。页面 CSP 仅允许本地 Tauri IPC 通信，禁止外部网络连接，所有脚本本地打包。不存储具体按键内容。
自动更新尚待签名密钥与发布配置。启用前须配置双端专属地址、限制下载重定向域名并验证签名/哈希；目前不能自动更新。禁止直接改回上游更新地址。

## 许可与修改
继承 GNU GPL-3.0，保留上游 ElloboDK 版权和 `web/THREE_LICENSE`。发布本修改版时须提供对应源码。新角色绘制与状态控制位于 `web/cat.js`、`web/dada-state.js`、`web/behavior.js`；原生窗口与输入来自 KeyCat。原项目名与图标已替换。
用户提供的视频与图片仅用作外观参考，未打包进应用。此项目不是原项目或影视作品的官方产品。
