import type { ReactNode } from 'react'
import { PITCH_H, PITCH_W } from './pitchGeometry'
import { PlayerToken } from './PlayerToken'
import type { PitchPlayer } from './PlayerToken'

const STRIPE_W = PITCH_W / 8

/** Футбольне поле 6+1 (50 × 30 м): спрощена розмітка + гравці. */
export function Pitch({ players, children }: { players: PitchPlayer[]; children?: ReactNode }) {
  return (
    <svg
      viewBox={`-5 -4 ${PITCH_W + 10} ${PITCH_H + 8}`}
      className="pitch"
      role="img"
      aria-label="Футбольне поле"
    >
      {/* смуги газону */}
      {Array.from({ length: 8 }, (_, i) => (
        <rect
          key={i}
          x={i * STRIPE_W}
          y={0}
          width={STRIPE_W}
          height={PITCH_H}
          fill={i % 2 === 0 ? '#3f9d4e' : '#48a95a'}
        />
      ))}

      {/* розмітка */}
      <g stroke="#ffffff" strokeWidth="0.5" fill="none" opacity="0.9">
        <rect x="0" y="0" width={PITCH_W} height={PITCH_H} />
        <line x1={PITCH_W / 2} y1="0" x2={PITCH_W / 2} y2={PITCH_H} />
        <circle cx={PITCH_W / 2} cy={PITCH_H / 2} r="9" />
        {/* штрафні майданчики */}
        <rect x="0" y="12" width="16" height="36" />
        <rect x={PITCH_W - 16} y="12" width="16" height="36" />
        {/* ворота 5 × 2 м */}
        <rect x="-3" y="25" width="3" height="10" />
        <rect x={PITCH_W} y="25" width="3" height="10" />
      </g>

      {/* позначки пенальті (8 м) */}
      <circle cx="16" cy={PITCH_H / 2} r="0.6" fill="#fff" opacity="0.9" />
      <circle cx={PITCH_W - 16} cy={PITCH_H / 2} r="0.6" fill="#fff" opacity="0.9" />

      {children}

      {players.map((p) => (
        <PlayerToken key={`${p.team ?? 'us'}-${p.number}`} player={p} />
      ))}
    </svg>
  )
}
