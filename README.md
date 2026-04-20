# Zenmux Status Widget

A glassmorphism Chrome extension widget for monitoring your [Zenmux](https://zenmux.ai) API usage in real-time on your new tab page.

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-blue) ![Manifest V3](https://img.shields.io/badge/Manifest-V3-green)

## Features

- Real-time monitoring of Zenmux flow rate, 5-hour and 7-day usage quotas
- Glassmorphism design with progress bars and warning colors (>80%)
- Draggable and resizable widget
- Customizable font and size
- Position and size persist across sessions
- API key stored securely in Chrome local storage (never hardcoded)
- Auto-refresh every 30 seconds

## Installation

1. Clone this repository
2. Open `chrome://extensions/` in Chrome
3. Enable **Developer mode** (top-right toggle)
4. Click **Load unpacked** and select the project folder
5. Open a new tab, click the **gear icon** on the widget, and enter your Zenmux Management API Key

## Getting Your API Key

1. Log in to [Zenmux](https://zenmux.ai)
2. Navigate to your account settings
3. Copy your Management API Key (starts with `sk-mg-v1-`)

## Configuration

All settings are accessible via the gear icon on the widget:

| Setting | Options |
|---------|---------|
| API Key | Your Zenmux Management Key |
| Font | System, Monospace, Courier New, Consolas, Microsoft YaHei, Georgia |
| Size | Small (0.75x), Medium (1x), Large (1.25x) |

Widget position and size are saved automatically when you drag or resize.

## Project Structure

```
ZenmuxWidget/
├── manifest.json      # Chrome extension manifest (MV3)
├── newtab.html        # New tab page with widget
├── widget.css         # Widget styles
├── widget.js          # Widget logic (drag, resize, font, data display)
├── background.js      # Service worker (message routing)
├── offscreen.html     # Offscreen document page
├── offscreen.js       # API requests (bypasses CORS via offscreen document)
└── README.md
```

## Technical Notes

- Uses Chrome's `offscreen` API with `XMLHttpRequest` to bypass CORS restrictions
- The Zenmux API server does not support CORS preflight (OPTIONS returns 302), so direct `fetch()` from extension pages fails
- API key is stored in `chrome.storage.local` and passed to the offscreen document at request time

## License

MIT

---

# Zenmux 状态小组件

一个玻璃拟态风格的 Chrome 扩展插件，在新标签页实时显示您的 [Zenmux](https://zenmux.ai) API 使用情况。

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-blue) ![Manifest V3](https://img.shields.io/badge/Manifest-V3-green)

## 功能特性

- 实时监控 Zenmux 流量速率、5小时及7天配额使用情况
- 玻璃拟态设计，带进度条和警告色（使用率超过 80% 时变色）
- 可拖拽、可调整大小的悬浮窗
- 可自定义字体和尺寸
- 位置和大小在会话间持久保存
- API 密钥安全存储于 Chrome 本地存储（不硬编码）
- 每 30 秒自动刷新

## 安装方法

1. 克隆本仓库
2. 在 Chrome 中打开 `chrome://extensions/`
3. 开启右上角的**开发者模式**
4. 点击**加载已解压的扩展程序**，选择项目文件夹
5. 打开新标签页，点击小组件上的**齿轮图标**，输入您的 Zenmux 管理 API 密钥

## 获取 API 密钥

1. 登录 [Zenmux](https://zenmux.ai)
2. 进入账户设置
3. 复制管理 API 密钥（以 `sk-mg-v1-` 开头）

## 配置说明

所有设置均可通过小组件上的齿轮图标访问：

| 设置项 | 可选值 |
|--------|--------|
| API 密钥 | 您的 Zenmux 管理密钥 |
| 字体 | System、Monospace、Courier New、Consolas、微软雅黑、Georgia |
| 尺寸 | 小（0.75x）、中（1x）、大（1.25x） |

拖拽或调整大小后，小组件位置和尺寸会自动保存。

## 项目结构

```
ZenmuxWidget/
├── manifest.json      # Chrome 扩展清单文件（MV3）
├── newtab.html        # 新标签页（含小组件）
├── widget.css         # 小组件样式
├── widget.js          # 小组件逻辑（拖拽、缩放、字体、数据展示）
├── background.js      # Service Worker（消息路由）
├── offscreen.html     # 离屏文档页面
├── offscreen.js       # API 请求（通过离屏文档绕过 CORS）
└── README.md
```

## 技术说明

- 使用 Chrome 的 `offscreen` API 配合 `XMLHttpRequest` 绕过 CORS 限制
- Zenmux API 服务器不支持 CORS 预检请求（OPTIONS 返回 302），因此直接在扩展页面使用 `fetch()` 会失败
- API 密钥存储于 `chrome.storage.local`，在请求时传入离屏文档

## 开源协议

MIT
