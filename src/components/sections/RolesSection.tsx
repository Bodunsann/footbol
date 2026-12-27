import { roleTexts, ui } from '../../content/uk'
import type { RoleId } from '../../types'

const roleOrder: RoleId[] = ['goalkeeper', 'defender', 'midfielder', 'striker']

/** Розділ «Хто є хто»: картки чотирьох канонічних ролей. */
export function RolesSection() {
  return (
    <section className="section-card">
      <p className="intro">{ui.rolesIntro}</p>
      <div className="role-grid">
        {roleOrder.map((role) => {
          const r = roleTexts[role]
          return (
            <article key={role} className="role-card">
              <div className="role-emoji">{r.emoji}</div>
              <h3>{r.name}</h3>
              <p className="role-metaphor">«{r.metaphor}»</p>
              <p className="role-job">{r.job}</p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
