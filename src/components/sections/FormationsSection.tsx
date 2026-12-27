import { useState } from 'react'
import { formationTexts, ui } from '../../content/uk'
import { formations } from '../../data/formations'
import type { GameMode } from '../../types'
import { Pitch } from '../pitch/Pitch'
import type { PitchPlayer } from '../pitch/PlayerToken'

/** Діагональний зсув суперника від дзеркальної точки: «пліч-о-пліч», не одне на одному. */
const OPPONENT_SHIFT = 6

/**
 * Розділ «Схеми»: вибір схеми + перемикач «Мʼяч наш / Мʼяч у них».
 * Суперники — дзеркало нашої схеми з невеликим діагональним зсувом:
 * вони стоять «пліч-о-пліч» з нашим гравцем, а не на його місці
 * (інакше у симетричній 3-3 сині перекривають сірих).
 */
export function FormationsSection() {
  const [formationId, setFormationId] = useState(formations[0].id)
  const [mode, setMode] = useState<GameMode>('attack')
  const [showOpponents, setShowOpponents] = useState(false)

  const formation = formations.find((f) => f.id === formationId) ?? formations[0]

  /** Правило за замовчуванням: в обороні суперників видно, в атаці — ні. */
  function changeMode(m: GameMode) {
    setMode(m)
    setShowOpponents(m === 'defense')
  }

  const players: PitchPlayer[] = formation.players.map((p) => ({
    number: p.number,
    role: p.role,
    x: p[mode].x,
    y: p[mode].y,
  }))

  const opponents: PitchPlayer[] = formation.players.map((p) => {
    // їхній воротар просто стоїть у своїх воротах
    if (p.role === 'goalkeeper') {
      return { number: p.number + 10, role: p.role, x: 95, y: 50, team: 'them' }
    }
    // дзеркало + діагональний зсув: сірий стоїть поруч із синім, а не під ним
    return {
      number: p.number + 10,
      role: p.role,
      x: Math.min(100 - p[mode].x + OPPONENT_SHIFT, 95),
      y: Math.min(100 - p[mode].y + OPPONENT_SHIFT, 95),
      team: 'them',
    }
  })

  const visible = showOpponents ? [...players, ...opponents] : players

  return (
    <section className="section-card">
      <div className="chips" role="group" aria-label="Вибір схеми">
        {formations.map((f) => (
          <button
            key={f.id}
            className={`chip ${f.id === formationId ? 'chip-active' : ''}`}
            onClick={() => setFormationId(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="mode-toggle" role="group" aria-label="Момент гри">
        <button
          className={`mode mode-attack ${mode === 'attack' ? 'mode-active' : ''}`}
          onClick={() => changeMode('attack')}
        >
          🟢 {ui.modes.attack}
        </button>
        <button
          className={`mode mode-defense ${mode === 'defense' ? 'mode-active' : ''}`}
          onClick={() => changeMode('defense')}
        >
          🔴 {ui.modes.defense}
        </button>
      </div>

      <div className="chips">
        <button
          className={`chip ${showOpponents ? 'chip-opponent-active' : ''}`}
          onClick={() => setShowOpponents((v) => !v)}
        >
          {showOpponents ? ui.opponentsHide : ui.opponentsShow}
        </button>
      </div>

      <Pitch players={visible} />

      <p className="hint">{formationTexts[formation.id].hint}</p>
    </section>
  )
}
