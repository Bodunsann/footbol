import type { Spot } from '../../types'
import { yToView } from './pitchGeometry'

/** Пунктирна лінія пасу між двома точками. */
export function PassLine({ from, to }: { from: Spot; to: Spot }) {
  return (
    <line
      x1={from.x}
      y1={yToView(from.y)}
      x2={to.x}
      y2={yToView(to.y)}
      stroke="#ffe066"
      strokeWidth="0.5"
      strokeDasharray="1.5 1.2"
      strokeLinecap="round"
      opacity="0.95"
    />
  )
}
