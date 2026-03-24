import { useState, useEffect, useRef, type KeyboardEvent } from 'react'
import './FlashBox.css'

const QUIPS = [
  '记下了。滚回去干活！',
  '吞了吞了！别分心！',
  '就这破事儿？记住了，快回去！',
  '行行行，先搁这儿，回头再说！',
  '收到，别磨叽了！'
]

function randomQuip(): string {
  return QUIPS[Math.floor(Math.random() * QUIPS.length)]
}

export default function FlashBox(): React.JSX.Element {
  const [value, setValue] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [quip, setQuip] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 100)
  }, [])

  useEffect(() => {
    if (!submitted) return
    const timer = setTimeout(() => {
      window.api?.closeFlashBox()
    }, 1500)
    return () => clearTimeout(timer)
  }, [submitted])

  useEffect(() => {
    const handleGlobalEsc = (e: globalThis.KeyboardEvent): void => {
      if (e.key === 'Escape') window.api?.closeFlashBox()
    }
    document.addEventListener('keydown', handleGlobalEsc)
    return () => document.removeEventListener('keydown', handleGlobalEsc)
  }, [])

  const handleKeyDown = async (e: KeyboardEvent<HTMLInputElement>): Promise<void> => {
    if (e.key === 'Enter' && value.trim()) {
      await window.api?.submitFlashNote(value.trim())
      setQuip(randomQuip())
      setSubmitted(true)
    }
  }

  return (
    <div className="flash-backdrop">
      <div className={`flash-card ${submitted ? 'flash-card-done' : ''}`}>
        {submitted ? (
          <div className="flash-quip">{quip}</div>
        ) : (
          <>
            <div className="flash-icon">💭</div>
            <input
              ref={inputRef}
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="脑子里蹦出啥了？写下来，回车吞掉"
              className="flash-input"
            />
          </>
        )}
      </div>
      <div className="flash-hint">Esc 关闭 · Enter 吞掉</div>
    </div>
  )
}
