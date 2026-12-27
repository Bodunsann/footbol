import type { Spot } from '../../types'
import { yToView } from './pitchGeometry'

/** Пʼятикутник для візерунка мʼяча. */
function pentagon(cx: number, cy: number, r: number, startDeg: number): string {
  const pts: string[] = []
  for (let i = 0; i < 5; i++) {
    const a = ((startDeg + i * 72) * Math.PI) / 180
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`)
  }
  return pts.join(' ')
}

/** Класичний футбольний мʼяч: біле коло з чорними пʼятикутниками, рухається як гравці. */
export function Ball({ spot }: { spot: Spot }) {
  return (
    <g
      style={{
        transform: `translate(${spot.x}px, ${yToView(spot.y)}px)`,
        transition: 'transform 1s ease',
      }}
    >
      <defs>
        <clipPath id="ball-clip">
          <circle r="2.3" />
        </clipPath>
      </defs>

      <circle r="2.3" fill="#fdfdfd" stroke="#1b2a49" strokeWidth="0.28" />

      <g clipPath="url(#ball-clip)" fill="#1b2a49">
        {/* центральний пʼятикутник */}
        <polygon points={pentagon(0, 0, 0.8, -90)} />
        {/* пʼять пʼятикутників по краю, обрізаних колом */}
        {[0, 72, 144, 216, 288].map((deg) => {
          const a = ((deg - 90) * Math.PI) / 180
          const cx = 2.1 * Math.cos(a)
          const cy = 2.1 * Math.sin(a)
          return <polygon key={deg} points={pentagon(cx, cy, 0.95, deg)} />
        })}
      </g>
    </g>
  )
}
