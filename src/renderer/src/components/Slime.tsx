import { useState } from 'react'
import './Slime.css'

export default function Slime(): React.JSX.Element {
  const [poked, setPoked] = useState(false)

  const handlePoke = (): void => {
    setPoked(true)
    setTimeout(() => setPoked(false), 700)
  }

  return (
    <div className="slime-stage">
      {/* 底部淡影（像坐在桌上） */}
      <div className="slime-shadow" />

      {/* 主体果冻 */}
      <div
        className={`slime-body ${poked ? 'slime-poked' : ''}`}
        onMouseDown={handlePoke}
      >
        {/* 体内折射光斑 */}
        <div className="slime-refract" />
        <div className="slime-refract-2" />

        {/* 顶部高光弧（果冻表面反光） */}
        <div className="slime-sheen" />

        {/* 眼睛 */}
        <div className="slime-face">
          <div className="slime-eye slime-eye-L">
            <div className="slime-iris">
              <div className="slime-glint" />
              <div className="slime-glint-sm" />
            </div>
          </div>
          <div className="slime-eye slime-eye-R">
            <div className="slime-iris">
              <div className="slime-glint" />
              <div className="slime-glint-sm" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
