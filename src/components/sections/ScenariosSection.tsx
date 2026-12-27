import { useEffect, useState } from 'react'
import { ui } from '../../content/uk'
import { formations } from '../../data/formations'
import { scenarios } from '../../data/scenarios'
import type { RoleId } from '../../types'
import { Ball } from '../pitch/Ball'
import { PassLine } from '../pitch/PassLine'
import { Pitch } from '../pitch/Pitch'
import type { PitchPlayer } from '../pitch/PlayerToken'

/** Роль кожного номера — з базової схеми 2-3-1. */
const rolesByNumber = new Map<number, RoleId>(
  formations[0].players.map((p) => [p.number, p.role]),
)

const AUTOPLAY_MS = 1600

/** Розділ «Сценарії»: покрокові анімовані історії з мʼячем, пасами і суперниками. */
export function ScenariosSection() {
  const [scenarioId, setScenarioId] = useState(scenarios[0].id)
  const [stepIndex, setStepIndex] = useState(0)
  const [playing, setPlaying] = useState(false)

  const scenario = scenarios.find((s) => s.id === scenarioId) ?? scenarios[0]
  const current = scenario.steps[stepIndex]
  const isLast = stepIndex >= scenario.steps.length - 1

  useEffect(() => {
    if (!playing) return
    if (isLast) {
      setPlaying(false)
      return
    }
    const timer = setTimeout(() => setStepIndex((i) => i + 1), AUTOPLAY_MS)
    return () => clearTimeout(timer)
  }, [playing, isLast, stepIndex])

  function select(id: string) {
    setScenarioId(id)
    setStepIndex(0)
    setPlaying(false)
  }

  const ourPlayers: PitchPlayer[] = Object.entries(current.positions).map(
    ([num, spot]) => ({
      number: Number(num),
      role: rolesByNumber.get(Number(num)) ?? 'midfielder',
      x: spot.x,
      y: spot.y,
    }),
  )

  const theirPlayers: PitchPlayer[] = Object.entries(
    current.opponents ?? {},
  ).map(([num, spot]) => ({
    number: Number(num),
    role: 'midfielder',
    x: spot.x,
    y: spot.y,
    team: 'them',
  }))

  return (
    <section className="section-card">
      <div className="chips" role="group" aria-label="Вибір сценарію">
        {scenarios.map((s) => (
          <button
            key={s.id}
            className={`chip ${s.id === scenarioId ? 'chip-active' : ''}`}
            onClick={() => select(s.id)}
          >
            {s.emoji} {s.name}
          </button>
        ))}
      </div>

      <Pitch players={[...ourPlayers, ...theirPlayers]}>
        {current.pass && <PassLine from={current.pass.from} to={current.pass.to} />}
        <Ball spot={current.ball} />
      </Pitch>

      <div className="scenario-caption">
        <p className="scenario-step">
          {ui.scenarioStep} {stepIndex + 1} {ui.scenarioOf} {scenario.steps.length}
        </p>
        <p className="scenario-text">{current.caption}</p>
      </div>

      <div className="scenario-controls">
        <button
          className="control"
          onClick={() => {
            setStepIndex(0)
            setPlaying(false)
          }}
        >
          {ui.controls.restart}
        </button>
        <button
          className="control"
          disabled={isLast}
          onClick={() => setStepIndex((i) => i + 1)}
        >
          {ui.controls.next}
        </button>
        <button
          className="control"
          onClick={() => {
            if (isLast) setStepIndex(0)
            setPlaying(true)
          }}
        >
          {ui.controls.auto}
        </button>
      </div>
    </section>
  )
}
