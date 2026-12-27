import { useState } from 'react'
import { formationTexts, ui } from '../../content/uk'
import { formations } from '../../data/formations'
import type { GameMode } from '../../types'
import { Pitch } from '../pitch/Pitch'
import type { PitchPlayer } from '../pitch/PlayerToken'

/** Розділ «Схеми»: вибір схеми + перемикач «Мʼяч наш / Мʼяч у них» з анімацією переміщень. */
export function FormationsSection() {
  const [formationId, setFormationId] = useState(formations[0].id)
  const [mode, setMode] = useState<GameMode>('attack')

  const formation = formations.find((f) => f.id === formationId) ?? formations[0]

  const players: PitchPlayer[] = formation.players.map((p) => ({
    number: p.number,
    role: p.role,
    x: p[mode].x,
    y: p[mode].y,
  }))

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
          onClick={() => setMode('attack')}
        >
          🟢 {ui.modes.attack}
        </button>
        <button
          className={`mode mode-defense ${mode === 'defense' ? 'mode-active' : ''}`}
          onClick={() => setMode('defense')}
        >
          🔴 {ui.modes.defense}
        </button>
      </div>

      <Pitch players={players} />

      <p className="hint">{formationTexts[formation.id].hint}</p>
    </section>
  )
}
