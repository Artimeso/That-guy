import { useState, useEffect, useCallback } from 'react'
import BlobCharacter from './BlobCharacter'
import './FocusMask.css'

const TIME_OPTIONS = [
  { label: '3 分钟', seconds: 180 },
  { label: '5 分钟', seconds: 300 },
  { label: '15 分钟', seconds: 900 }
]
const EXTEND_SECONDS = 120

const PENALTY_ROASTS = [
  '（翻白眼）这么久了还没写完？！别装了，肯定又跑去摸鱼了。赶紧给我把这半步干完！',
  '连这点事都拖这么久？！你是不是又跑去刷短视频了？！立刻给我点"做完了"！',
  '哦~又超时了？咱就说，这半步比登月还难是吧？滚回去！给！我！干！完！',
  '你是在用意念写字吗？？？给你这么多时间够一只树懒爬完一棵树了！赶紧的！',
  '（气到变形）说好的几分钟呢？！你的时间是按地质年代算的吗？！快去！'
]

function randomRoast(): string {
  return PENALTY_ROASTS[Math.floor(Math.random() * PENALTY_ROASTS.length)]
}

function formatTime(s: number): string {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}

type FocusMode = 'pick' | 'pill' | 'gentle' | 'penalty'

interface FocusMaskProps {
  task: string
}

export default function FocusMask({ task }: FocusMaskProps): React.JSX.Element {
  const [mode, setMode] = useState<FocusMode>('pick')
  const [timeLeft, setTimeLeft] = useState(300)
  const [chosenTime, setChosenTime] = useState(300)
  const [roast, setRoast] = useState('')

  // 定时器：只在 pill 模式运行，其他状态全部停止
  useEffect(() => {
    if (mode !== 'pill') return
    if (timeLeft <= 0) {
      setRoast(randomRoast())
      setMode('penalty')
      return
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000)
    return () => clearTimeout(timer)
  }, [mode, timeLeft])

  const handlePickTime = useCallback((seconds: number) => {
    setChosenTime(seconds)
    setTimeLeft(seconds)
    setMode('pill')
  }, [])

  const handleDone = useCallback(() => {
    window.api?.closeFocusMask()
  }, [])

  const handleExtend = useCallback(() => {
    setTimeLeft((t) => t + EXTEND_SECONDS)
  }, [])

  const handleGentle = useCallback(() => {
    setMode('gentle')
  }, [])

  const handleRetry = useCallback(() => {
    setTimeLeft(chosenTime)
    setMode('pill')
  }, [chosenTime])

  const handleQuit = useCallback(() => {
    window.api?.closeFocusMask()
  }, [])

  const urgency = timeLeft <= 10 ? 'critical' : timeLeft <= 60 ? 'warn' : 'normal'

  // ── 开局选时间 ──
  if (mode === 'pick') {
    return (
      <div className="pick-overlay">
        <div className="pick-card">
          <BlobCharacter mini />
          <div className="pick-task-label">当前半步任务</div>
          <div className="pick-task">{task}</div>
          <div className="pick-divider" />
          <div className="pick-label">给自己多少时间？</div>
          <div className="pick-options">
            {TIME_OPTIONS.map((opt) => (
              <button
                key={opt.seconds}
                className="pick-btn"
                onClick={() => handlePickTime(opt.seconds)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // ── 温柔模式（拖延急救包） ──
  if (mode === 'gentle') {
    return (
      <div className="gentle-overlay">
        <div className="gentle-card">
          <div className="gentle-glow" />
          <div className="gentle-emoji">🫧</div>
          <div className="gentle-text">
            深呼吸。今天电量耗尽了，不怪你。<br />
            这 10 分钟什么都不用干，随便写三个字就算赢。
          </div>
          <div className="gentle-actions">
            <button className="gentle-btn-rest" onClick={handleQuit}>
              去休息吧
            </button>
            <button className="gentle-btn-retry" onClick={handleRetry}>
              重新开始
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── 惩罚房 ──
  if (mode === 'penalty') {
    return (
      <div className="penalty-overlay">
        <div className="penalty-corner penalty-corner-tl" />
        <div className="penalty-corner penalty-corner-br" />

        <div className="penalty-card">
          <div className="angry-slime">
            <div className="angry-slime-body">
              <div className="angry-eyes">
                <div className="angry-eye angry-eye-L" />
                <div className="angry-eye angry-eye-R" />
              </div>
            </div>
          </div>

          <div className="penalty-roast">{roast}</div>
          <div className="penalty-task">未完成：{task}</div>

          <div className="penalty-actions">
            <button className="penalty-btn-retry" onClick={handleRetry}>
              我错了，这就去
            </button>
            <button className="penalty-btn-done" onClick={handleDone}>
              我真的做完了
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── 胶囊态 ──
  return (
    <div className="pill-container">
      <div className="pill-capsule">
        <BlobCharacter mini />

        <div className="pill-task">{task}</div>

        <div className={`pill-timer pill-timer-${urgency}`}>{formatTime(timeLeft)}</div>

        <button className="pill-extend-btn" onClick={handleExtend} title="续命 +2 分钟">
          +2min
        </button>

        <button className="pill-gentle-btn" onClick={handleGentle} title="我废了">
          💤
        </button>

        <button className="pill-done-btn" onClick={handleDone}>
          做完了
        </button>
      </div>
    </div>
  )
}
