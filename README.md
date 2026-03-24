# 那个谁 (That Guy)

一款以"汽水珠"为视觉载体，具备"嘴碎+护短"动态 AI 人格的桌面端反拖延伴学/办公辅助工具。

## 核心功能

### 桌面悬浮宠物
- 半透明毛玻璃面板，悬浮于屏幕右下角（可拖拽）
- 3D 拟物汽水珠角色：呼吸动效、鼠标视线追踪、戳弄 Q 弹反馈
- 系统托盘常驻，关闭窗口自动隐藏到后台

### AI 任务拆解（大象切片机）
- 接入 OpenAI 格式 API（默认 DeepSeek），流式打字机回复
- 嘴碎吐槽人格：暴力拆解任务为"只需1分钟的半步"
- 情绪识别：检测到崩溃时自动切换温柔心理师模式

### 专注模式（马步遮罩）
- 点击「干了！」进入悬浮胶囊监工态，不遮挡桌面操作
- 60秒倒计时 + 三级紧迫度视觉反馈（冰蓝→琥珀→鲜红）
- 超时未完成强制弹出全屏惩罚房：愤怒红色角色 + AI 暴躁嘲讽

### 大脑闪存盒
- 专注模式下 `Ctrl+Space` 全局快捷键呼出
- 快速记录杂念，本地持久化，吐槽语录反馈后自动关闭

## 技术栈

- **框架**：Electron 39 + electron-vite 5
- **前端**：React 19 + TypeScript + TailwindCSS 3
- **AI**：OpenAI 格式 API（SSE 流式），支持 DeepSeek / OpenAI / Moonshot 等
- **特性**：无边框透明窗口、系统托盘、全局快捷键、多窗口架构

## 开发

```bash
# 安装依赖
npm install --ignore-scripts
npx electron-builder install-app-deps
node node_modules/electron/install.js

# 启动开发模式
npm run dev
```

如果 Electron 下载慢，设置镜像：

```bash
# PowerShell
$env:ELECTRON_MIRROR = "https://npmmirror.com/mirrors/electron/"
```

## 打包

```bash
# 清理缓存
Remove-Item -Recurse -Force out, dist -ErrorAction SilentlyContinue

# 编译
npx electron-vite build

# 打包 Windows 安装程序
npx electron-builder --win
```

产物位于 `dist/that-guy-1.0.0-setup.exe`。

## 配置 AI

编辑 `src/renderer/src/lib/ai.ts` 顶部三个常量：

```typescript
const API_BASE_URL = 'https://api.deepseek.com'
const API_KEY = 'sk-your-key-here'
const MODEL = 'deepseek-chat'
```

兼容所有 OpenAI 格式的 API 服务。

## 项目结构

```
src/
├── main/              # Electron 主进程
│   ├── index.ts       # 窗口管理、托盘、IPC、全局快捷键
│   └── store.ts       # 闪存盒本地持久化
├── preload/           # 预加载脚本（IPC 桥接）
└── renderer/          # React 渲染进程
    └── src/
        ├── App.tsx              # 路由分发（主界面/遮罩/闪存盒）
        ├── lib/ai.ts            # AI API 调用 + System Prompt
        └── components/
            ├── BlobCharacter.*   # 汽水珠角色（3D tilt + 呼吸 + 压扁）
            ├── ChatBubble.*      # 毛玻璃聊天气泡（流式打字机）
            ├── ChatInput.tsx     # 输入框
            ├── FocusMask.*       # 专注模式（胶囊态 + 惩罚态）
            └── FlashBox.*        # 大脑闪存盒
```
