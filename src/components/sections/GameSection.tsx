import { useState } from 'react'
import { ui } from '../../content/uk'
import { ComposeGame } from '../game/ComposeGame'
import { PassGame } from '../game/PassGame'

/** Розділ «Гра»: два режими — склади схему і знайди вільного. */
export function GameSection() {
  const [mode, setMode] = useState<'compose' | 'pass'>('compose')

  return (
    <section className="section-card">
      <div className="chips" role="group" aria-label="Вибір режиму гри">
        <button
          className={`chip ${mode === 'compose' ? 'chip-active' : ''}`}
          onClick={() => setMode('compose')}
        >
          {ui.game.modeCompose}
        </button>
        <button
          className={`chip ${mode === 'pass' ? 'chip-active' : ''}`}
          onClick={() => setMode('pass')}
        >
          {ui.game.modePass}
        </button>
      </div>

      {mode === 'compose' ? <ComposeGame /> : <PassGame />}
    </section>
  )
}
