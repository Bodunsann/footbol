import { scenarioTitles, ui } from '../../content/uk'

/** Розділ «Сценарії»: заготовка — список трьох анімованих історій. */
export function ScenariosSection() {
  return (
    <section className="section-card">
      <div className="scenario-list">
        {scenarioTitles.map((s) => (
          <div key={s.name} className="scenario-item">
            <span className="scenario-emoji">{s.emoji}</span>
            <span>{s.name}</span>
          </div>
        ))}
      </div>
      <p className="hint">{ui.soonScenarios}</p>
    </section>
  )
}
