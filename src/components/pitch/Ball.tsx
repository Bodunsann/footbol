import type { Spot } from '../../types'
import { yToView } from './pitchGeometry'

/** Мʼяч: біле коло з чорними плямами, рухається так само плавно, як гравці. */
export function Ball({ spot }: { spot: Spot }) {
  return (
    <g
      style={{
        transform: `translate(${spot.x}px, ${yToView(spot.y)}px)`,
        transition: 'transform 1s ease',
      }}
    >
      <circle r="1.5" fill="#fff" stroke="#1b2a49" strokeWidth="0.3" />
      <circle cx="0.45" cy="-0.35" r="0.35" fill="#1b2a49" />
      <circle cx="-0.4" cy="0.3" r="0.35" fill="#1b2a49" />
    </g>
  )
}
