import { useEffect, useRef, useState } from 'react'
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react'
import { ui } from '../../content/uk'
import { formations } from '../../data/formations'
import type { PassRef, Spot } from '../../types'
import { Ball } from '../pitch/Ball'
import { PassLine } from '../pitch/PassLine'
import { Pitch } from '../pitch/Pitch'
import type { PitchPlayer } from '../pitch/PlayerToken'
import { PITCH_H, VIEW_MIN_X, VIEW_MIN_Y, VIEW_W, yToView } from '../pitch/pitchGeometry'

/** Початкова розстановка = позиції атаки схеми 2-3-1. */
const BASE_FORMATION = formations.find((f) => f.id === '2-3-1') ?? formations[0]

/** Суперники: максимум, центр поля і радіус зсуву «по колу» для наступних. */
const MAX_OPPONENTS = 7
const OPPONENT_CENTER = { x: 50, y: 50 }
const OPPONENT_RING = 9

/** Двотап-очищення: скільки секунд тримаємо текст-підтвердження. */
const CLEAR_CONFIRM_MS = 3000

/** Відтворення: пауза перед пасом і політ мʼяча (transition самого Ball). */
const PASS_PAUSE_MS = 400
const PASS_FLIGHT_MS = 1000
const STEP_MS = PASS_PAUSE_MS + PASS_FLIGHT_MS

/** Хітзона лінії пасу: товщина і відступ від центрів токенів (щоб не перекривати тапи по гравцях). */
const HIT_WIDTH = 6
const HIT_TRIM = 4.5

/** Суперник на полі: стабільний id (не номер 1–7, щоб не конфліктувати в React-ключах з нашими). */
interface OpponentToken {
  id: number
  x: number
  y: number
}

/** Кого зараз перетягують: наш гравець за номером або суперник за id. */
interface DragTarget {
  team: 'us' | 'them'
  key: number
}

/** Стан відтворення: крок = індекс пасу, flying = мʼяч летить до отримувача. */
interface PlaybackState {
  step: number
  flying: boolean
  done: boolean
}

/** Наші гравці на початковій розстановці 2-3-1 (атака). */
function initialPlayers(): Record<number, Spot> {
  return Object.fromEntries(
    BASE_FORMATION.players.map((p) => [p.number, { x: p.attack.x, y: p.attack.y }]),
  ) as Record<number, Spot>
}

/** Перший суперник — у центр, кожен наступний — зі зсувом по колу (не стакаються). */
function opponentSpot(index: number): Spot {
  if (index === 0) return { ...OPPONENT_CENTER }
  const angle = ((index - 1) * Math.PI) / 3
  return {
    x: OPPONENT_CENTER.x + OPPONENT_RING * Math.cos(angle),
    y: OPPONENT_CENTER.y + OPPONENT_RING * Math.sin(angle),
  }
}

/** Кінці хітзони: лінія пасу, вкорочена з обох кінців, щоб не красти тапи по гравцях. */
function hitCoordinates(from: Spot, to: Spot) {
  const y1 = yToView(from.y)
  const y2 = yToView(to.y)
  const dx = to.x - from.x
  const dy = y2 - y1
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  return {
    x1: from.x + ux * HIT_TRIM,
    y1: y1 + uy * HIT_TRIM,
    x2: to.x - ux * HIT_TRIM,
    y2: y2 - uy * HIT_TRIM,
  }
}

/**
 * Розділ «Побудь тренером»: тато сам ставить гравців і суперників,
 * малює паси «тап-тап» і відтворює їх як маленьку анімацію мʼяча.
 */
export function CoachSection() {
  const [players, setPlayers] = useState<Record<number, Spot>>(initialPlayers)
  const [opponents, setOpponents] = useState<OpponentToken[]>([])
  const [passes, setPasses] = useState<PassRef[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [dragging, setDragging] = useState<DragTarget | null>(null)
  const [playback, setPlayback] = useState<PlaybackState | null>(null)
  const [confirmClear, setConfirmClear] = useState(false)

  const svgRef = useRef<SVGSVGElement>(null)
  const opponentSeq = useRef(0)
  const confirmTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const playbackTimers = useRef<ReturnType<typeof setTimeout>[]>([])

  const editing = playback === null

  /** Таймери відтворення й підтвердження не повинні пережити розділ. */
  useEffect(
    () => () => {
      playbackTimers.current.forEach(clearTimeout)
      if (confirmTimer.current) clearTimeout(confirmTimer.current)
    },
    [],
  )

  /** Будь-яка інша дія знімає підтвердження очищення («тап на інше»). */
  function dismissConfirm() {
    if (confirmTimer.current) clearTimeout(confirmTimer.current)
    confirmTimer.current = null
    setConfirmClear(false)
  }

  /** Клієнтські координати події → нормалізовані координати поля. */
  function toSpot(e: ReactPointerEvent<HTMLElement>): Spot | null {
    const svg = svgRef.current
    if (!svg) return null
    const rect = svg.getBoundingClientRect()
    if (rect.width === 0) return null
    const scale = rect.width / VIEW_W
    const vx = (e.clientX - rect.left) / scale + VIEW_MIN_X
    const vy = (e.clientY - rect.top) / scale + VIEW_MIN_Y
    return {
      x: Math.min(100, Math.max(0, vx)),
      y: Math.min(100, Math.max(0, (vy * 100) / PITCH_H)),
    }
  }

  function startDrag(team: 'us' | 'them', key: number, e: ReactPointerEvent<SVGGElement>) {
    e.stopPropagation()
    dismissConfirm()
    setDragging({ team, key })
  }

  function commitDrag(target: DragTarget, spot: Spot | null) {
    if (!spot) return
    if (target.team === 'us') {
      setPlayers((p) => ({ ...p, [target.key]: spot }))
    } else {
      setOpponents((o) =>
        o.map((op) => (op.id === target.key ? { ...op, x: spot.x, y: spot.y } : op)),
      )
    }
  }

  function handleMove(e: ReactPointerEvent<HTMLElement>) {
    if (!dragging) return
    commitDrag(dragging, toSpot(e))
  }

  function handleUp(e: ReactPointerEvent<HTMLElement>) {
    if (!dragging) return
    const target = dragging
    setDragging(null)
    commitDrag(target, toSpot(e))
  }

  /** Тап по полю (не по токену і не по лінії) — скасувати вибір відправника. */
  function handleFieldClick() {
    if (!editing) return
    dismissConfirm()
    setSelected(null)
  }

  /** Тап по нашому гравцеві: вибір відправника → тап по другому = пас; повторний тап = скасування. */
  function tapPlayer(number: number) {
    if (!editing) return
    dismissConfirm()
    if (selected === null) {
      setSelected(number)
      return
    }
    if (selected === number) {
      setSelected(null)
      return
    }
    setPasses((ps) => [...ps, { from: selected, to: number }])
    setSelected(null)
  }

  function addOpponent() {
    dismissConfirm()
    setOpponents((o) =>
      o.length >= MAX_OPPONENTS
        ? o
        : [...o, { id: 100 + ++opponentSeq.current, ...opponentSpot(o.length) }],
    )
  }

  function removeOpponent() {
    dismissConfirm()
    setOpponents((o) => o.slice(0, -1))
  }

  function removePassAt(index: number) {
    dismissConfirm()
    setPasses((ps) => ps.filter((_, i) => i !== index))
  }

  function removeLastPass() {
    dismissConfirm()
    setPasses((ps) => ps.slice(0, -1))
  }

  /** Двотап-очищення: перший тап озброює підтвердження, другий — скидає поле. */
  function requestClear() {
    if (!confirmClear) {
      setConfirmClear(true)
      if (confirmTimer.current) clearTimeout(confirmTimer.current)
      confirmTimer.current = setTimeout(() => setConfirmClear(false), CLEAR_CONFIRM_MS)
      return
    }
    if (confirmTimer.current) clearTimeout(confirmTimer.current)
    confirmTimer.current = null
    setConfirmClear(false)
    setPlayers(initialPlayers())
    setOpponents([])
    setPasses([])
    setSelected(null)
    setDragging(null)
  }

  function clearPlaybackTimers() {
    playbackTimers.current.forEach(clearTimeout)
    playbackTimers.current = []
  }

  /** Відтворення: мʼяч у відправника, пауза → політ → наступний пас; після останнього — фінал. */
  function startPlayback() {
    if (passes.length === 0) return
    dismissConfirm()
    clearPlaybackTimers()
    setSelected(null)
    setPlayback({ step: 0, flying: false, done: false })
    passes.forEach((_, i) => {
      playbackTimers.current.push(
        setTimeout(() => setPlayback({ step: i, flying: false, done: false }), i * STEP_MS),
      )
      playbackTimers.current.push(
        setTimeout(
          () => setPlayback({ step: i, flying: true, done: false }),
          i * STEP_MS + PASS_PAUSE_MS,
        ),
      )
    })
    playbackTimers.current.push(
      setTimeout(
        () => setPlayback({ step: passes.length - 1, flying: true, done: true }),
        passes.length * STEP_MS,
      ),
    )
  }

  /** «✏️ Змінити поле»: вихід у редагування без втрати розстановки. */
  function exitPlayback() {
    clearPlaybackTimers()
    setPlayback(null)
  }

  /** Хто підсвічений: обраний відправник у редагуванні або активний відправник у відтворенні. */
  const highlighted =
    playback !== null
      ? playback.done
        ? null
        : (passes[playback.step]?.from ?? null)
      : selected

  /** Де мʼяч: у відправника (пауза) або летить до отримувача. */
  const currentPass =
    playback !== null && playback.step < passes.length ? passes[playback.step] : null
  const ballSpot =
    currentPass !== null && playback !== null
      ? players[currentPass[playback.flying ? 'to' : 'from']]
      : null

  /** Рядок стану під полем: підказка поточної дії. */
  const statusText = !editing
    ? null
    : selected !== null
      ? ui.coach.hintSelected(selected)
      : passes.length === 0
        ? ui.coach.noPasses
        : ui.coach.hintLine

  const pitchPlayers: PitchPlayer[] = BASE_FORMATION.players.map((p) => ({
    number: p.number,
    role: p.role,
    x: players[p.number].x,
    y: players[p.number].y,
    mark: highlighted === p.number ? 'selected' : undefined,
    noTransition: dragging?.team === 'us' && dragging.key === p.number,
    onPointerDown: editing
      ? (e) => startDrag('us', p.number, e)
      : undefined,
    onSelect: editing
      ? (e: ReactMouseEvent<SVGGElement>) => {
          e.stopPropagation()
          tapPlayer(p.number)
        }
      : undefined,
  }))

  pitchPlayers.push(
    ...opponents.map<PitchPlayer>((o) => ({
      number: o.id,
      role: 'midfielder',
      x: o.x,
      y: o.y,
      team: 'them',
      noTransition: dragging?.team === 'them' && dragging.key === o.id,
      onPointerDown: editing
        ? (e) => startDrag('them', o.id, e)
        : undefined,
      // суперник не є ціллю пасу: тап по ньому просто не доходить до поля
      onSelect: editing ? (e: ReactMouseEvent<SVGGElement>) => e.stopPropagation() : undefined,
    })),
  )

  return (
    <section className="section-card">
      {editing ? (
        <>
          <p className="intro">
            <b>{ui.coach.title}.</b> {ui.coach.intro}
          </p>
          <p className="hint">
            <span>{ui.coach.hintMove}</span>
            <br />
            <span>{ui.coach.hintOpponent}</span>
            <br />
            <span>{ui.coach.hintPass}</span>
          </p>
        </>
      ) : (
        <p className="intro">
          <b>{playback?.done ? ui.coach.playbackDone : ui.coach.playbackTitle}</b>
        </p>
      )}

      <div
        className="game-wrap"
        style={{ touchAction: dragging !== null ? 'none' : 'auto' }}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        onClick={handleFieldClick}
      >
        <Pitch players={pitchPlayers} svgRef={svgRef}>
          {passes.map((pass, i) => {
            const from = players[pass.from]
            const to = players[pass.to]
            const hit = hitCoordinates(from, to)
            return (
              <g key={`pass-${i}`}>
                <PassLine from={from} to={to} />
                {editing && (
                  <line
                    className="pass-hitzone"
                    data-from={pass.from}
                    data-to={pass.to}
                    x1={hit.x1}
                    y1={hit.y1}
                    x2={hit.x2}
                    y2={hit.y2}
                    stroke="transparent"
                    strokeWidth={HIT_WIDTH}
                    strokeLinecap="round"
                    style={{ pointerEvents: 'stroke' }}
                    onClick={(e) => {
                      e.stopPropagation()
                      removePassAt(i)
                    }}
                  />
                )}
              </g>
            )
          })}
          {ballSpot !== null && <Ball spot={ballSpot} />}
        </Pitch>
      </div>

      {editing ? (
        <>
          <p className="hint">{statusText}</p>
          <div className="scenario-controls">
            <button
              className="control"
              onClick={addOpponent}
              disabled={opponents.length >= MAX_OPPONENTS}
            >
              {ui.coach.addOpponent}
            </button>
            <button className="control" onClick={removeOpponent} disabled={opponents.length === 0}>
              {ui.coach.removeOpponent}
            </button>
            <button className="control" onClick={removeLastPass} disabled={passes.length === 0}>
              {ui.coach.removePass}
            </button>
            <button className="control" onClick={requestClear}>
              {confirmClear ? ui.coach.clearConfirm : ui.coach.clear}
            </button>
            <button className="control" onClick={startPlayback} disabled={passes.length === 0}>
              {ui.coach.play}
            </button>
          </div>
        </>
      ) : (
        playback?.done && (
          <div className="scenario-controls">
            <button className="control" onClick={startPlayback}>
              {ui.controls.restart}
            </button>
            <button className="control" onClick={exitPlayback}>
              {ui.coach.backToEdit}
            </button>
          </div>
        )
      )}
    </section>
  )
}
