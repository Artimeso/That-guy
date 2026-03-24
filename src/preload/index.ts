import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const api = {
  // 马步遮罩
  openFocusMask: (task: string): Promise<void> => ipcRenderer.invoke('open-focus-mask', task),
  closeFocusMask: (): Promise<void> => ipcRenderer.invoke('close-focus-mask'),
  onMaskClosed: (callback: () => void): void => {
    ipcRenderer.on('mask-closed', callback)
  },
  offMaskClosed: (callback: () => void): void => {
    ipcRenderer.removeListener('mask-closed', callback)
  },

  // 大脑闪存盒
  submitFlashNote: (text: string): Promise<unknown> =>
    ipcRenderer.invoke('submit-flash-note', text),
  closeFlashBox: (): Promise<void> => ipcRenderer.invoke('close-flash-box'),
  getFlashNotes: (): Promise<unknown[]> => ipcRenderer.invoke('get-flash-notes'),

  // 窗口控制
  hideMainWindow: (): Promise<void> => ipcRenderer.invoke('hide-main-window'),

  // 自动更新
  onUpdateDownloaded: (callback: (version: string) => void): void => {
    ipcRenderer.on('update-downloaded', (_e, version) => callback(version))
  },
  installUpdate: (): Promise<void> => ipcRenderer.invoke('install-update'),

  // 设置
  onOpenSettings: (callback: () => void): void => {
    ipcRenderer.on('open-settings', callback)
  },
  offOpenSettings: (callback: () => void): void => {
    ipcRenderer.removeListener('open-settings', callback)
  },
  toggleAutoStart: (enabled: boolean): Promise<void> => ipcRenderer.invoke('toggle-auto-start', enabled),
  getAutoStart: (): Promise<boolean> => ipcRenderer.invoke('get-auto-start')
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
