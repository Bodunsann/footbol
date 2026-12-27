import { useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { ui } from '../../content/uk'
import { formations } from '../../data/formations'
import type { Formation, Spot } from '../../types'
import { Pitch } from '../pitch/Pitch'
import type { PitchPlayer } from '../pitch/PlayerToken'
import { PITCH_H, VIEW_MIN_X, VIEW_MIN_Y, VIEW_W, yToView } from '../pitch/pitchGeometry'

/** Допуск «попав у ціль» — у нормалізованих одиницях поля. */
const TOLERANCE = 8

function dist(a: Spot, b: Spot): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

/** Гравці починають з позицій ІНШОЇ схеми — заодно вчимося «переходити» між схемами. */
function scatterFor(targetId: string): Record<number, Spot> {
  const idx = formations.findIndex((f) => f.id === targetId)
  const prev = formations[(idx - 1 + formations.length) % formations.length]
  return Object.fromEntries(prev.players.map((p) => [p.number, p.attack])) as Record<
    number,
    Spot
  >
}

interface RoundState {
  placed: Record<number, Spot>
  locked: number[]
  wrong: number
}

function initRound(targetId: string): RoundState {
  const target: Formation = formations.find((f) => f.id === targetId) ?? formations[0]
  const placed = scatterFor(targetId)
  const locked = target.players
    .filter((p) => dist(placed[p.number], p.attack) <= TOLERANCE)
    .map((p) => p.number)
  return { placed, locked, wrong: locked.length }
}

/** Режим «Склади схему»: перетягни кожного гравця на його місце. */
export function ComposeGame() {
  const [targetId, setTargetId] = useState(formations[0].id)
  const [round, setRound] = useState<RoundState>(() => initRound(formations[0].id))
  const [dragging, setDragging] = useState<number | null>(null)
  const [hint, setHint] = useState(false)
  const svgRef = useRef<SVGSVGElement>(null)
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const target: Formation = formations.find((f) => f.id === targetId) ?? formations[0]
  const solved = round.locked.length === target.players.length
  const stars = round.wrong <= 2 ? 3 : round.wrong <= 5 ? 2 : 1

  function switchTarget() {
    const idx = formations.findIndex((f) => f.id === targetId)
    const nextId = formations[(idx + 1) % formations.length].id
    setTargetId(nextId)
    setRound(initRound(nextId))
    setDragging(null)
    setHint(false)
  }

  function showHint() {
    setHint(true)
    if (hintTimer.current) clearTimeout(hintTimer.current)
    hintTimer.current = setTimeout(() => setHint(false), 3000)
  }

  /** Клієнтські координати події → нормалізовані координати поля. */
  function toSpot(e: ReactPointerEvent<HTMLElement>): Spot | null {
    const svg = svgRef.current
    if (!svg) return null
    const rect = svg.getBoundingClientRect()
    const scale = rect.width / VIEW_W
    const vx = (e.clientX - rect.left) / scale + VIEW_MIN_X
    const vy = (e.clientY - rect.top) / scale + VIEW_MIN_Y
    return {
      x: Math.min(100, Math.max(0, vx)),
      y: Math.min(100, Math.max(0, (vy * 100) / PITCH_H)),
    }
  }

  function handleMove(e: ReactPointerEvent<HTMLElement>) {
    if (dragging === null) return
    const spot = toSpot(e)
    if (!spot) return
    setRound((r) => ({ ...r, placed: { ...r.placed, [dragging]: spot } }))
  }

  function handleUp(e: ReactPointerEvent<HTMLElement>) {
    if (dragging === null) return
    const num = dragging
    const spot = toSpot(e)
    setDragging(null)
    if (!spot) return

    const targetPlayer = target.players.find((p) => p.number === num)
    if (!targetPlayer) return

    if (dist(spot, targetPlayer.attack) <= TOLERANCE) {
      setRound((r) => ({
        ...r,
        placed: { ...r.placed, [num]: targetPlayer.attack },
        locked: [...r.locked, num],
      }))
    } else {
      setRound((r) => ({ ...r, placed: { ...r.placed, [num]: spot }, wrong: r.wrong + 1 }))
    }
  }

  const players: PitchPlayer[] = target.players.map((p) => {
    const isLocked = round.locked.includes(p.number)
    return {
      number: p.number,
      role: p.role,
      x: round.placed[p.number].x,
      y: round.placed[p.number].y,
      mark: isLocked ? 'locked' : undefined,
      noTransition: dragging === p.number,
      onPointerDown: isLocked ? undefined : () => setDragging(p.number),
    }
  })

  return (
    <div
      className="game-wrap"
      style={{ touchAction: dragging !== null ? 'none' : 'auto' }}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
    >
      <p className="intro">
        {ui.game.composeTitle} <b>{target.label}</b>! {ui.game.composeIntro}
      </p>

      <Pitch players={players} svgRef={svgRef}>
        {target.players.map((p) => (
          <g key={`cone-${p.number}`}>
            <circle
              cx={p.attack.x}
              cy={yToView(p.attack.y)}
              r="3.4"
              fill="none"
              stroke="#ffffff"
              strokeWidth="0.4"
              strokeDasharray="1 0.8"
              opacity="0.55"
            />
            {hint && (
              <text
                x={p.attack.x}
                y={yToView(p.attack.y)}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="2.4"
                fill="#fff"
              >
                {p.number}
              </text>
            )}
          </g>
        ))}
      </Pitch>

      <div className="game-status">
        {solved ? (
          <p className="game-win">
            🎉 {ui.game.composeDone} {'⭐'.repeat(stars)}
          </p>
        ) : (
          <p>
            {ui.game.composePlaced}: {round.locked.length} {ui.game.composeOf}{' '}
            {target.players.length} · {ui.game.composeMistakes}: {round.wrong}
          </p>
        )}
      </div>

      <div className="scenario-controls">
        <button className="control" onClick={showHint}>
          {ui.game.hintButton}
        </button>
        <button className="control" onClick={switchTarget}>
          {ui.game.nextFormation}
        </button>
      </div>
    </div>
  )
}
