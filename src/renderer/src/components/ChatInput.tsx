import { useState, type KeyboardEvent } from 'react'

interface ChatInputProps {
  onSend: (message: string) => void
  disabled?: boolean
}

export default function ChatInput({ onSend, disabled }: ChatInputProps): React.JSX.Element {
  const [value, setValue] = useState('')

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'Enter' && value.trim() && !disabled) {
      onSend(value.trim())
      setValue('')
    }
  }

  return (
    <div className="relative w-full px-4 pb-3">
      <div className="relative group">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={disabled ? '那个谁正在输出中...' : '又搁这儿发呆呢？说吧，啥活儿？'}
          className={`
            w-full h-10 px-4 pr-10
            rounded-full
            bg-white/10
            border border-white/15
            text-[13px] text-white/90
            placeholder:text-white/30
            outline-none
            backdrop-blur-sm
            transition-all duration-300
            focus:bg-white/15
            focus:border-white/30
            focus:shadow-[0_0_20px_rgba(130,200,255,0.15)]
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        />
        <div className="
          absolute right-3 top-1/2 -translate-y-1/2
          w-5 h-5 rounded-full
          flex items-center justify-center
          text-white/20 text-xs
          transition-all duration-300
          group-focus-within:text-white/50
        ">
          ↵
        </div>
      </div>
    </div>
  )
}
