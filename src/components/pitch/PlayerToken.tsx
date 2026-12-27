import type { RoleId } from '../../types'
import { yToView } from './pitchGeometry'

/** Гравець на полі: номер, роль, нормалізовані координати (x: 0..100, y: 0..100) і опційна взаємодія. */
export interface PitchPlayer {
  number: number
  role: RoleId
  x: number
  y: number
  team?: 'us' | 'them'
  selected?: boolean
  onSelect?: () => void
}

const teamColors: Record<RoleId, string> = {
  goalkeeper: '#ffd43b',
  defender: '#2563eb',
  midfielder: '#2563eb',
  striker: '#2563eb',
}

/** Кружечок гравця: наші — сині (воротар жовтий), суперник — сірий без номера. */
export function PlayerToken({ player }: { player: PitchPlayer }) {
  const fill = player.team === 'them' ? '#9aa0a6' : teamColors[player.role]

  return (
    <g
      className={player.onSelect ? 'token-clickable' : undefined}
      style={{
        transform: `translate(${player.x}px, ${yToView(player.y)}px)`,
        transition: `transform 1s ease`,
      }}
      onClick={player.onSelect}
    >
      {player.selected && (
        <circle className="token-ring" r="4.4" fill="none" stroke="#ffd43b" strokeWidth="0.9" />
      )}
      <circle r="3.3" fill={fill} stroke="#fff" strokeWidth="0.6" />
      {player.team !== 'them' && (
        <text
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="2.6"
          fontWeight="700"
          fill="#fff"
        >
          {player.number}
        </text>
      )}
    </g>
  )
}
