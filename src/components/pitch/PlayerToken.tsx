import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react'
import type { RoleId } from '../../types'
import { yToView } from './pitchGeometry'

/**
 * Гравець на полі: номер, роль, нормалізовані координати (x: 0..100, y: 0..100),
 * позначка (виділення/заблокований/помилка) і опційна взаємодія (тап або перетягування).
 */
export interface PitchPlayer {
  number: number
  role: RoleId
  x: number
  y: number
  team?: 'us' | 'them'
  mark?: 'selected' | 'locked' | 'wrong'
  onSelect?: (e: ReactMouseEvent<SVGGElement>) => void
  onPointerDown?: (e: ReactPointerEvent<SVGGElement>) => void
  noTransition?: boolean
}

const teamColors: Record<RoleId, string> = {
  goalkeeper: '#ffd43b',
  defender: '#2563eb',
  midfielder: '#2563eb',
  striker: '#2563eb',
}

const rings: Record<NonNullable<PitchPlayer['mark']>, { color: string; className?: string }> = {
  selected: { color: '#ffd43b', className: 'token-ring' },
  locked: { color: '#22c55e' },
  wrong: { color: '#ef4444' },
}

/** Кружечок гравця: наші — сині (воротар жовтий), суперник — сірий без номера. */
export function PlayerToken({ player }: { player: PitchPlayer }) {
  const fill = player.team === 'them' ? '#9aa0a6' : teamColors[player.role]
  const ring = player.mark ? rings[player.mark] : null

  return (
    <g
      className={
        player.onPointerDown
          ? 'token-draggable'
          : player.onSelect
            ? 'token-clickable'
            : undefined
      }
      style={{
        transform: `translate(${player.x}px, ${yToView(player.y)}px)`,
        transition: player.noTransition ? 'none' : 'transform 1s ease',
      }}
      onClick={player.onSelect}
      onPointerDown={player.onPointerDown}
    >
      {ring && (
        <circle
          className={ring.className}
          r="4.4"
          fill="none"
          stroke={ring.color}
          strokeWidth="0.9"
        />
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
