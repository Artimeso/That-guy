import { app, shell, BrowserWindow, ipcMain, screen, globalShortcut, Tray, Menu, nativeImage, dialog } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import pkg from 'electron-updater'
const { autoUpdater } = pkg
import { saveNote, loadNotes } from './store'

app.disableHardwareAcceleration()

const WINDOW_WIDTH = 380
const WINDOW_HEIGHT = 520
const MARGIN = 16

let mainWindow: BrowserWindow | null = null
let maskWindow: BrowserWindow | null = null
let flashWindow: BrowserWindow | null = null
let tray: Tray | null = null
let isQuitting = false

function getIconPath(): string {
  if (is.dev) {
    return join(__dirname, '../../resources/icon.png')
  }
  const { existsSync } = require('fs')
  const primary = join(process.resourcesPath, 'icon.png')
  if (existsSync(primary)) return primary
  return join(__dirname, '../../resources/icon.png')
}

// ── 主窗口 ──

function createWindow(): void {
  const primaryDisplay = screen.getPrimaryDisplay()
  const { width: workWidth, height: workHeight } = primaryDisplay.workAreaSize
  const x = workWidth - WINDOW_WIDTH - MARGIN
  const y = workHeight - WINDOW_HEIGHT - MARGIN

  const iconPath = getIconPath()

  mainWindow = new BrowserWindow({
    width: WINDOW_WIDTH,
    height: WINDOW_HEIGHT,
    x,
    y,
    icon: iconPath,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    hasShadow: false,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: join(__dirname, '../preload/index.mjs'),
      sandbox: false,
      backgroundThrottling: false
    }
  })

  mainWindow.setMenu(null)
  mainWindow.setAlwaysOnTop(true, 'floating')

  mainWindow.on('ready-to-show', () => {
    mainWindow!.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault()
      mainWindow?.hide()
    }
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// ── 系统托盘 ──

function createTray(): void {
  const iconPath = getIconPath()
  const trayImage = nativeImage.createFromPath(iconPath)
  const trayIcon = trayImage.isEmpty() ? trayImage : trayImage.resize({ width: 20, height: 20 })
  tray = new Tray(trayIcon.isEmpty() ? iconPath : trayIcon)
  tray.setToolTip('那个谁 — 你的赛博办公搭子')

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示 / 隐藏【那个谁】',
      click: () => {
        if (mainWindow?.isVisible()) {
          mainWindow.hide()
        } else {
          mainWindow?.show()
          mainWindow?.focus()
        }
      }
    },
    {
      label: '⚙️ 偏好设置',
      click: () => {
        mainWindow?.show()
        mainWindow?.focus()
        mainWindow?.webContents.send('open-settings')
      }
    },
    { type: 'separator' },
    {
      label: '关于',
      click: () => {
        dialog.showMessageBox({
          type: 'info',
          title: '那个谁',
          message: '那个谁 v1.0.0',
          detail: '你的赛博办公搭子\n嘴碎但护短的 AI 反拖延伴学宠物'
        })
      }
    },
    { type: 'separator' },
    {
      label: '彻底退出',
      click: () => {
        isQuitting = true
        app.quit()
      }
    }
  ])

  tray.setContextMenu(contextMenu)

  tray.on('click', () => {
    if (mainWindow?.isVisible()) {
      mainWindow.hide()
    } else {
      mainWindow?.show()
      mainWindow?.focus()
    }
  })
}

// ── 马步遮罩 ──

function createMaskWindow(task: string): void {
  if (maskWindow) return

  const primaryDisplay = screen.getPrimaryDisplay()
  const { width, height } = primaryDisplay.size

  maskWindow = new BrowserWindow({
    width,
    height,
    x: 0,
    y: 0,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    show: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.mjs'),
      sandbox: false
    }
  })

  maskWindow.setAlwaysOnTop(true, 'screen-saver')

  const encodedTask = encodeURIComponent(task)
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    maskWindow.loadURL(`${process.env['ELECTRON_RENDERER_URL']}?mode=mask&task=${encodedTask}`)
  } else {
    maskWindow.loadFile(join(__dirname, '../renderer/index.html'), {
      query: { mode: 'mask', task }
    })
  }

  maskWindow.on('ready-to-show', () => {
    mainWindow?.hide()
    maskWindow!.show()
  })

  maskWindow.on('closed', () => {
    maskWindow = null
    mainWindow?.show()
    mainWindow?.webContents.send('mask-closed')
  })
}

function closeMaskWindow(): void {
  if (maskWindow) {
    maskWindow.close()
    maskWindow = null
  }
}

// ── 大脑闪存盒 ──

function createFlashWindow(): void {
  if (flashWindow) {
    flashWindow.focus()
    return
  }

  const primaryDisplay = screen.getPrimaryDisplay()
  const { width, height } = primaryDisplay.size

  flashWindow = new BrowserWindow({
    width,
    height,
    x: 0,
    y: 0,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    movable: false,
    hasShadow: false,
    skipTaskbar: true,
    show: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: join(__dirname, '../preload/index.mjs'),
      sandbox: false
    }
  })

  flashWindow.setAlwaysOnTop(true, 'pop-up-menu')

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    flashWindow.loadURL(`${process.env['ELECTRON_RENDERER_URL']}?mode=flash`)
  } else {
    flashWindow.loadFile(join(__dirname, '../renderer/index.html'), {
      query: { mode: 'flash' }
    })
  }

  flashWindow.on('ready-to-show', () => {
    flashWindow!.show()
    flashWindow!.focus()
  })

  flashWindow.on('closed', () => {
    flashWindow = null
  })
}

function closeFlashWindow(): void {
  if (flashWindow && !flashWindow.isDestroyed()) {
    flashWindow.close()
    flashWindow = null
  }
}

// ── 启动 ──

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.that-guy.app')
  Menu.setApplicationMenu(null)

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // IPC: 马步遮罩
  ipcMain.handle('open-focus-mask', (_event, task: string) => {
    createMaskWindow(task)
  })
  ipcMain.handle('close-focus-mask', () => {
    closeMaskWindow()
  })

  // IPC: 闪存盒
  ipcMain.handle('submit-flash-note', (_event, text: string) => {
    return saveNote(text)
  })
  ipcMain.handle('close-flash-box', () => {
    closeFlashWindow()
  })
  ipcMain.handle('get-flash-notes', () => {
    return loadNotes()
  })

  // IPC: 窗口控制
  ipcMain.handle('hide-main-window', () => {
    mainWindow?.hide()
  })

  // IPC: 开机自启
  ipcMain.handle('toggle-auto-start', (_event, enabled: boolean) => {
    app.setLoginItemSettings({ openAtLogin: enabled })
  })
  ipcMain.handle('get-auto-start', () => {
    return app.getLoginItemSettings().openAtLogin
  })

  // 全局快捷键
  const shortcut = process.platform === 'darwin' ? 'Cmd+Space' : 'Ctrl+Space'
  globalShortcut.register(shortcut, () => {
    if (maskWindow && !maskWindow.isDestroyed()) {
      createFlashWindow()
    }
  })

  // IPC: 自动更新
  ipcMain.handle('install-update', () => {
    autoUpdater.quitAndInstall()
  })

  createWindow()
  createTray()
  initAutoUpdater()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    } else {
      mainWindow?.show()
    }
  })
})

app.on('before-quit', () => {
  isQuitting = true
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    // do nothing — keep app alive in tray
  }
})

// ── 自动更新 ──

function initAutoUpdater(): void {
  if (is.dev) return

  autoUpdater.autoDownload = true
  autoUpdater.autoInstallOnAppQuit = true

  autoUpdater.on('checking-for-update', () => {
    console.log('[updater] checking for update...')
  })

  autoUpdater.on('update-available', (info) => {
    console.log('[updater] update available:', info.version)
    mainWindow?.webContents.send('update-available', info.version)
  })

  autoUpdater.on('download-progress', (progress) => {
    console.log(`[updater] downloading: ${progress.percent.toFixed(1)}%`)
    mainWindow?.webContents.send('update-progress', progress.percent)
  })

  autoUpdater.on('update-downloaded', (info) => {
    console.log('[updater] update downloaded:', info.version)
    mainWindow?.webContents.send('update-downloaded', info.version)
  })

  autoUpdater.on('update-not-available', () => {
    console.log('[updater] already up to date')
  })

  autoUpdater.on('error', (err) => {
    console.error('[updater] error:', err.message)
  })

  autoUpdater.checkForUpdatesAndNotify()
}
