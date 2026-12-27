import type { Spot } from '../../types'
import { yToView } from './pitchGeometry'

/** Пунктирна лінія пасу зі стрілкою: одразу видно, ХТО дає пас і КУДИ він летить. */
export function PassLine({ from, to }: { from: Spot; to: Spot }) {
  const x1 = from.x
  const y1 = yToView(from.y)
  const x2 = to.x
  const y2 = yToView(to.y)

  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len

  const tipX = x2 - ux * 0.8
  const tipY = y2 - uy * 0.8
  const baseX = tipX - ux * 1.4
  const baseY = tipY - uy * 1.4
  const px = -uy
  const py = ux

  return (
    <g opacity="0.95">
      <line
        x1={x1}
        y1={y1}
        x2={baseX}
        y2={baseY}
        stroke="#ffe066"
        strokeWidth="0.55"
        strokeDasharray="1.5 1.1"
        strokeLinecap="round"
      />
      <polygon
        points={`${tipX},${tipY} ${baseX + px * 0.45},${baseY + py * 0.45} ${
          baseX - px * 0.45
        },${baseY - py * 0.45}`}
        fill="#ffe066"
      />
    </g>
  )
}
