import { useState } from 'react'
import { roleTexts, ui } from '../../content/uk'
import { formations } from '../../data/formations'
import { Pitch } from '../pitch/Pitch'
import type { PitchPlayer } from '../pitch/PlayerToken'

const formation = formations[0] // 2-3-1 — базова схема для знайомства

/** Розділ «Хто є хто»: тапни гравця на полі — він розкаже про свою роль. */
export function RolesSection() {
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null)

  const players: PitchPlayer[] = formation.players.map((p) => ({
    number: p.number,
    role: p.role,
    x: p.attack.x,
    y: p.attack.y,
    mark: p.number === selectedNumber ? 'selected' : undefined,
    onSelect: () =>
      setSelectedNumber((prev) => (prev === p.number ? null : p.number)),
  }))

  const selected = formation.players.find((p) => p.number === selectedNumber)
  const text = selected ? roleTexts[selected.role] : null

  return (
    <section className="section-card">
      <p className="intro">{ui.rolesIntro}</p>
      <Pitch players={players} />

      {text && selected ? (
        <article className="role-panel">
          <div className="role-emoji big">{text.emoji}</div>
          <div>
            <p className="role-player">
              {ui.rolesPlayer} №{selected.number}
            </p>
            <h3>{text.name}</h3>
            <p className="role-metaphor">«{text.metaphor}»</p>
            <p className="role-job">{text.job}</p>
          </div>
        </article>
      ) : (
        <p className="hint">{ui.rolesPrompt}</p>
      )}
    </section>
  )
}
