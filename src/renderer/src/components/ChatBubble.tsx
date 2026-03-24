import { useEffect, useRef } from 'react'
import './ChatBubble.css'

interface ChatBubbleProps {
  text: string
  isStreaming: boolean
}

export default function ChatBubble({ text, isStreaming }: ChatBubbleProps): React.JSX.Element {
  const bubbleRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (bubbleRef.current) {
      bubbleRef.current.scrollTop = bubbleRef.current.scrollHeight
    }
  }, [text])

  return (
    <div className="chat-bubble-wrapper">
      <div ref={bubbleRef} className="chat-bubble">
        <span className="chat-bubble-text">{text}</span>
        {isStreaming && <span className="chat-cursor" />}
      </div>
    </div>
  )
}
