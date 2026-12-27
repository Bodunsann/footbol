import { ui } from '../../content/uk'

/** Розділ «Гра»: заготовка — два майбутні режими гри. */
export function GameSection() {
  return (
    <section className="section-card">
      <p className="intro">{ui.soonGame}</p>
    </section>
  )
}
