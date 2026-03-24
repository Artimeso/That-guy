import { useState, useEffect, useRef } from 'react'
import blobPng from '../assets/blob.png'
import './BlobCharacter.css'

const MAX_TILT = 12
const LERP = 0.08

interface BlobCharacterProps {
  mini?: boolean
}

export default function BlobCharacter({ mini }: BlobCharacterProps): React.JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isSquished, setIsSquished] = useState(false)
  const tilt = useRef({ cx: 0, cy: 0, tx: 0, ty: 0 })
  const raf = useRef(0)

  useEffect(() => {
    if (mini) return

    const onMove = (e: MouseEvent): void => {
      const el = containerRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const dx = ((e.clientX - r.left - r.width / 2) / (r.width / 2)) * MAX_TILT
      const dy = ((e.clientY - r.top - r.height / 2) / (r.height / 2)) * MAX_TILT
      tilt.current.tx = Math.max(-MAX_TILT, Math.min(MAX_TILT, dx))
      tilt.current.ty = Math.max(-MAX_TILT, Math.min(MAX_TILT, dy))
    }

    const tick = (): void => {
      const t = tilt.current
      t.cx += (t.tx - t.cx) * LERP
      t.cy += (t.ty - t.cy) * LERP

      const el = containerRef.current
      if (el) {
        el.style.transform =
          `perspective(600px) rotateY(${t.cx.toFixed(1)}deg) rotateX(${(-t.cy).toFixed(1)}deg)`
      }
      raf.current = requestAnimationFrame(tick)
    }

    window.addEventListener('mousemove', onMove)
    raf.current = requestAnimationFrame(tick)
    return () => {
      window.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(raf.current)
    }
  }, [mini])

  return (
    <div
      ref={containerRef}
      className={`blob-wrap ${mini ? 'blob-wrap-mini' : ''}`}
      onMouseDown={() => !mini && setIsSquished(true)}
      onMouseUp={() => setIsSquished(false)}
      onMouseLeave={() => setIsSquished(false)}
    >
      <img
        src={blobPng}
        alt="那个谁"
        className={`blob-img ${mini ? 'blob-img-mini' : ''} ${isSquished ? 'blob-pressed' : ''}`}
        draggable={false}
      />
    </div>
  )
}
