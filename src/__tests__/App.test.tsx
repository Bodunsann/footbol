import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'
import App from '../App'
import { formationTexts, ui } from '../content/uk'

/**
 * Димові тести: фіксують поведінку, яка вже існує.
 * Тексти беремо з uk.ts — одне джерело правди.
 */

const PITCH_LABEL = 'Футбольне поле'

describe('App (дим)', () => {
  test('рендериться: заголовок «Футбол 6+1» і 5 вкладок', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { level: 1, name: /Футбол 6\+1/ }),
    ).toBeInTheDocument()

    for (const label of Object.values(ui.tabs)) {
      // назви кнопок-вкладок мають префікс-емодзі, тому шукаємо за підрядком
      expect(
        screen.getByRole('button', { name: new RegExp(label) }),
      ).toBeInTheDocument()
    }
  })
})

describe('Вкладка «Схеми»', () => {
  async function openFormations() {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: new RegExp(ui.tabs.formations) }))
    return user
  }

  test('поле з aria-label «Футбольне поле» і чипи 2-3-1, 3-2-1, 3-3', async () => {
    await openFormations()

    expect(screen.getByRole('img', { name: PITCH_LABEL })).toBeInTheDocument()

    const chips = within(screen.getByRole('group', { name: 'Вибір схеми' })).getAllByRole(
      'button',
    )
    expect(chips.map((chip) => chip.textContent)).toEqual(['2-3-1', '3-2-1', '3-3'])

    // підказка базової схеми (2-3-1 обрана за замовчуванням)
    expect(screen.getByText(formationTexts['2-3-1'].hint)).toBeInTheDocument()
  })

  test('на полі 7 гравців з номерами 1–7', async () => {
    await openFormations()

    const pitch = screen.getByRole('img', { name: PITCH_LABEL })
    for (const number of ['1', '2', '3', '4', '5', '6', '7']) {
      expect(within(pitch).getByText(number)).toBeInTheDocument()
    }
  })

  test('перемикання «Мʼяч наш / Мʼяч у них»: у обороні суперників видно', async () => {
    const user = await openFormations()

    // старт: атака, суперників не видно — кнопка пропонує їх показати
    expect(screen.getByRole('button', { name: ui.opponentsShow })).toBeInTheDocument()

    const defense = screen.getByRole('button', { name: new RegExp(ui.modes.defense) })
    await user.click(defense)

    // правило розділу: в обороні суперники показані автоматично
    expect(defense).toHaveClass('mode-active')
    expect(screen.getByRole('button', { name: ui.opponentsHide })).toBeInTheDocument()

    // назад в атаку — суперників знову сховано
    const attack = screen.getByRole('button', { name: new RegExp(ui.modes.attack) })
    await user.click(attack)
    expect(attack).toHaveClass('mode-active')
    expect(screen.getByRole('button', { name: ui.opponentsShow })).toBeInTheDocument()
  })
})

describe('Вкладка «Сценарії»', () => {
  test('рендериться: поле, 4 сценарії, лічильник кроків і кнопка «⏩ Автопрогін»', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: new RegExp(ui.tabs.scenarios) }))

    expect(screen.getByRole('img', { name: PITCH_LABEL })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: ui.controls.auto })).toBeInTheDocument()

    const scenarioChips = within(
      screen.getByRole('group', { name: 'Вибір сценарію' }),
    ).getAllByRole('button')
    expect(scenarioChips).toHaveLength(4)

    // перший сценарій «Розіграш від воротаря» — 5 кроків
    expect(
      screen.getByText(`${ui.scenarioStep} 1 ${ui.scenarioOf} 5`),
    ).toBeInTheDocument()
  })
})
