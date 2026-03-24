import { ElectronAPI } from '@electron-toolkit/preload'

interface FlashNote {
  id: string
  text: string
  timestamp: number
}

interface ThatGuyAPI {
  openFocusMask: (task: string) => Promise<void>
  closeFocusMask: () => Promise<void>
  onMaskClosed: (callback: () => void) => void
  offMaskClosed: (callback: () => void) => void

  submitFlashNote: (text: string) => Promise<FlashNote>
  closeFlashBox: () => Promise<void>
  getFlashNotes: () => Promise<FlashNote[]>

  hideMainWindow: () => Promise<void>

  onUpdateDownloaded: (callback: (version: string) => void) => void
  installUpdate: () => Promise<void>

  onOpenSettings: (callback: () => void) => void
  offOpenSettings: (callback: () => void) => void
  toggleAutoStart: (enabled: boolean) => Promise<void>
  getAutoStart: () => Promise<boolean>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: ThatGuyAPI
  }
}
