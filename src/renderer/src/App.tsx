import { useState, useCallback, useEffect } from 'react'
import BlobCharacter from './components/BlobCharacter'
import ChatInput from './components/ChatInput'
import ChatBubble from './components/ChatBubble'
import FocusMask from './components/FocusMask'
import FlashBox from './components/FlashBox'
import SettingsModal from './components/SettingsModal'
import { sendMessage, resetConversation } from './lib/ai'

const params = new URLSearchParams(window.location.search)
const appMode = params.get('mode')
const maskTask = params.get('task') ? decodeURIComponent(params.get('task')!) : ''

function App(): React.JSX.Element {
  if (appMode === 'mask') {
    return <FocusMask task={maskTask} />
  }

  if (appMode === 'flash') {
    return <FlashBox />
  }

  return <MainWidget />
}

const GENTLE_KEYWORDS = ['休息', '不怪你', '电量耗尽', '深呼吸', '放过', '没关系', '不是你的错', '今天够了']

function detectGentle(text: string): boolean {
  return GENTLE_KEYWORDS.some((kw) => text.includes(kw))
}

function MainWidget(): React.JSX.Element {
  const [reply, setReply] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [showActions, setShowActions] = useState(false)
  const [replyMode, setReplyMode] = useState<'task' | 'gentle'>('task')
  const [updateReady, setUpdateReady] = useState(false)
  const [showSettings, setShowSettings] = useState(false)

  useEffect(() => {
    if (!window.api?.onMaskClosed) return
    const onClosed = (): void => {
      setReply('')
      setShowActions(false)
      setReplyMode('task')
    }
    window.api.onMaskClosed(onClosed)
    return () => window.api.offMaskClosed(onClosed)
  }, [])

  useEffect(() => {
    window.api?.onUpdateDownloaded(() => setUpdateReady(true))
  }, [])

  useEffect(() => {
    if (!window.api?.onOpenSettings) return
    const openSettings = (): void => setShowSettings(true)
    window.api.onOpenSettings(openSettings)
    return () => window.api.offOpenSettings(openSettings)
  }, [])

  const handleSend = useCallback(
    async (msg: string): Promise<void> => {
      if (isLoading) return

      setIsLoading(true)
      setIsStreaming(true)
      setShowActions(false)
      setReply('')

      await sendMessage(
        msg,
        (text) => setReply(text),
        () => {
          setIsStreaming(false)
          setIsLoading(false)
          setShowActions(true)
        }
      )
    },
    [isLoading]
  )

  // AI 回复完成后检测是否是温柔模式
  useEffect(() => {
    if (showActions && reply) {
      setReplyMode(detectGentle(reply) ? 'gentle' : 'task')
    }
  }, [showActions, reply])

  const handleAcceptTask = (): void => {
    window.api?.openFocusMask(reply)
  }

  const handleRejectTask = useCallback(async (): Promise<void> => {
    setShowActions(false)
    setIsLoading(true)
    setIsStreaming(true)
    setReply('')

    await sendMessage(
      '连这都不想干',
      (text) => setReply(text),
      () => {
        setIsStreaming(false)
        setIsLoading(false)
        setShowActions(true)
      }
    )
  }, [])

  const handleReset = useCallback(() => {
    resetConversation()
    setReply('')
    setShowActions(false)
    setReplyMode('task')
  }, [])

  const hasReply = reply.length > 0

  const handleHide = (): void => {
    window.api?.hideMainWindow()
  }

  return (
    <div className="widget-panel">
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}

      <button
        onClick={() => setShowSettings(true)}
        className="
          absolute top-2 left-2.5 z-10
          w-5 h-5 rounded-full
          flex items-center justify-center
          text-white/0 hover:text-white/50
          hover:bg-white/8
          active:scale-90
          transition-all duration-200
          text-[11px] leading-none
        "
      >⚙</button>

      <button
        onClick={handleHide}
        className="
          absolute top-2 right-2.5 z-10
          w-5 h-5 rounded-full
          flex items-center justify-center
          text-white/0 hover:text-white/50
          hover:bg-white/8
          active:scale-90
          transition-all duration-200
          text-[11px] leading-none
        "
      >×</button>

      {/* 果冻区 */}
      <div className={`flex items-center justify-center flex-shrink-0 ${hasReply ? 'pt-3 pb-1' : 'flex-1 pt-4'}`}>
        <BlobCharacter />
      </div>

      {/* AI 回复气泡 */}
      {hasReply && (
        <div className="flex-1 min-h-0 flex flex-col justify-center overflow-hidden px-[10px] pb-1.5">
          <ChatBubble text={reply} isStreaming={isStreaming} />
        </div>
      )}

      {/* 行动按钮：任务模式 */}
      {showActions && !isStreaming && replyMode === 'task' && (
        <div className="flex gap-2 px-4 pb-1.5 pt-1 justify-center flex-shrink-0 relative z-[3]">
          <button
            onClick={handleAcceptTask}
            className="
              px-4 py-1.5 rounded-full text-[12px] font-semibold
              bg-gradient-to-r from-[#82d2ff] via-[#b4a0ff] to-[#ffb4d2]
              text-[#0a0a1e]
              hover:shadow-[0_0_20px_rgba(130,180,255,0.35)]
              active:scale-95
              transition-all duration-200
            "
          >
            干了！
          </button>
          <button
            onClick={handleRejectTask}
            className="
              px-4 py-1.5 rounded-full text-[12px] font-medium
              bg-white/8 text-white/50 border border-white/10
              hover:bg-white/12 hover:text-white/70
              active:scale-95
              transition-all duration-200
            "
          >
            连这都不想干
          </button>
        </div>
      )}

      {/* 行动按钮：温柔模式 */}
      {showActions && !isStreaming && replyMode === 'gentle' && (
        <div className="flex gap-2 px-4 pb-1.5 pt-1 justify-center flex-shrink-0 relative z-[3]">
          <button
            onClick={handleReset}
            className="
              px-5 py-1.5 rounded-full text-[12px] font-semibold
              bg-gradient-to-r from-[#ffd090] to-[#ffb870]
              text-[#2a1a08]
              hover:shadow-[0_0_20px_rgba(255,190,120,0.3)]
              active:scale-95
              transition-all duration-200
            "
          >
            去休息
          </button>
          <button
            onClick={handleReset}
            className="
              px-5 py-1.5 rounded-full text-[12px] font-medium
              bg-white/8 text-white/50 border border-white/10
              hover:bg-white/12 hover:text-white/70
              active:scale-95
              transition-all duration-200
            "
          >
            重新开始
          </button>
        </div>
      )}

      {updateReady && (
        <button
          onClick={() => window.api?.installUpdate()}
          className="
            mx-4 mb-1.5 py-1.5 rounded-full
            text-[11px] font-medium text-center
            bg-gradient-to-r from-[#82d2ff]/15 via-[#b4a0ff]/15 to-[#ffb4d2]/15
            text-white/60 border border-white/8
            hover:text-white/80 hover:border-white/15
            active:scale-97
            transition-all duration-200
            flex-shrink-0
          "
        >
          有新本事了，点我进化 ✨
        </button>
      )}

      <div className="flex-shrink-0 relative z-[3]">
        <ChatInput onSend={handleSend} disabled={isLoading} />
      </div>
    </div>
  )
}

export default App
