import { useState, useEffect } from 'react'
import './SettingsModal.css'

const TIME_PRESETS = [
  { label: '3 分钟', value: 180 },
  { label: '5 分钟', value: 300 },
  { label: '10 分钟', value: 600 }
]

interface SettingsModalProps {
  onClose: () => void
}

export default function SettingsModal({ onClose }: SettingsModalProps): React.JSX.Element {
  const [apiKey, setApiKey] = useState('')
  const [focusTime, setFocusTime] = useState(300)
  const [autoStart, setAutoStart] = useState(false)

  useEffect(() => {
    setApiKey(localStorage.getItem('tg-api-key') || '')
    setFocusTime(Number(localStorage.getItem('tg-focus-time')) || 300)
    window.api?.getAutoStart().then((v) => setAutoStart(v))
  }, [])

  const handleAutoStartToggle = (val: boolean): void => {
    setAutoStart(val)
    window.api?.toggleAutoStart(val)
  }

  const handleSave = (): void => {
    if (apiKey.trim()) {
      localStorage.setItem('tg-api-key', apiKey.trim())
    } else {
      localStorage.removeItem('tg-api-key')
    }
    localStorage.setItem('tg-focus-time', String(focusTime))
    onClose()
  }

  return (
    <div className="settings-backdrop" onClick={onClose}>
      <div className="settings-card" onClick={(e) => e.stopPropagation()}>
        <div className="settings-title">偏好设置</div>

        {/* API Key */}
        <div className="settings-section">
          <label className="settings-label">API Key 密钥</label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="填入你的 DeepSeek API Key"
            className="settings-input"
          />
          <div className="settings-hint">留空则使用内置密钥</div>
        </div>

        {/* 专注时间 */}
        <div className="settings-section">
          <label className="settings-label">默认专注时间</label>
          <div className="settings-radio-group">
            {TIME_PRESETS.map((opt) => (
              <button
                key={opt.value}
                className={`settings-radio ${focusTime === opt.value ? 'settings-radio-active' : ''}`}
                onClick={() => setFocusTime(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* 开机自启 */}
        <div className="settings-section settings-row">
          <label className="settings-label">开机自动唤醒</label>
          <button
            className={`settings-switch ${autoStart ? 'settings-switch-on' : ''}`}
            onClick={() => handleAutoStartToggle(!autoStart)}
          >
            <span className="settings-switch-thumb" />
          </button>
        </div>

        {/* 操作 */}
        <div className="settings-actions">
          <button className="settings-btn-cancel" onClick={onClose}>取消</button>
          <button className="settings-btn-save" onClick={handleSave}>保存并关闭</button>
        </div>
      </div>
    </div>
  )
}
