import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'
import App from '../App'
import { ui } from '../content/uk'

/**
 * Тести розділу «Побудь тренером».
 * jsdom не рахує SVG-геометрію, тому тапи по гравцях (SVG-токенах)
 * диспетчимо fireEvent-кліком по тексту номера — обробники bubbler'ом
 * доходять до <g> токена, це змістовний еквівалент справжнього тапу.
 */

const PITCH_LABEL = 'Футбольне поле'

async function openCoach() {
  const user = userEvent.setup()
  const utils = render(<App />)
  await user.click(screen.getByRole('button', { name: new RegExp(ui.tabs.coach) }))
  return { user, ...utils }
}

/** Тап по нашому гравцеві з номером n на полі. */
function tapPlayer(pitch: HTMLElement, n: number) {
  fireEvent.click(within(pitch).getByText(String(n)))
}

describe('Вкладка «Побудь тренером»', () => {
  test('(а) перемикається: інструкція, три підказки, поле і панель кнопок', async () => {
    await openCoach()

    expect(screen.getByRole('img', { name: PITCH_LABEL })).toBeInTheDocument()
    expect(screen.getByText(ui.coach.intro)).toBeInTheDocument()
    expect(screen.getByText(ui.coach.hintMove)).toBeInTheDocument()
    expect(screen.getByText(ui.coach.hintOpponent)).toBeInTheDocument()
    expect(screen.getByText(ui.coach.hintPass)).toBeInTheDocument()

    expect(screen.getByRole('button', { name: ui.coach.addOpponent })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: ui.coach.play })).toBeInTheDocument()

    // 7 наших гравців на початковій розстановці 2-3-1
    const pitch = screen.getByRole('img', { name: PITCH_LABEL })
    for (const n of ['1', '2', '3', '4', '5', '6', '7']) {
      expect(within(pitch).getByText(n)).toBeInTheDocument()
    }
  })

  test('(б) «▶️ Відтворити» без пасів: disabled + підказка noPasses', async () => {
    await openCoach()

    expect(screen.getByRole('button', { name: ui.coach.play })).toBeDisabled()
    expect(screen.getByText(ui.coach.noPasses)).toBeInTheDocument()
  })

  test('(в) тап-тап: вибір відправника з підказкою, пас зʼявляється на полі', async () => {
    const { container } = await openCoach()
    const pitch = screen.getByRole('img', { name: PITCH_LABEL })

    expect(container.querySelectorAll('.pass-hitzone')).toHaveLength(0)

    // тап по №5 — вибір відправника (кільце + підказка з номером)
    tapPlayer(pitch, 5)
    expect(screen.getByText(ui.coach.hintSelected(5))).toBeInTheDocument()
    expect(container.querySelectorAll('.token-ring')).toHaveLength(1)

    // тап по №6 — пас створено: лінія з хітзоною у DOM
    tapPlayer(pitch, 6)
    expect(container.querySelectorAll('line.pass-hitzone')).toHaveLength(1)
    expect(container.querySelector('line.pass-hitzone')?.getAttribute('data-from')).toBe('5')
    expect(container.querySelector('line.pass-hitzone')?.getAttribute('data-to')).toBe('6')

    // вибір знято, «Відтворити» доступна
    expect(screen.queryByText(ui.coach.hintSelected(5))).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: ui.coach.play })).toBeEnabled()
  })

  test('(г) «↩️ Прибрати пас» видаляє останній намальований пас', async () => {
    const { user, container } = await openCoach()
    const pitch = screen.getByRole('img', { name: PITCH_LABEL })

    // два паси: 4→2, потім 2→7
    tapPlayer(pitch, 4)
    tapPlayer(pitch, 2)
    tapPlayer(pitch, 2)
    tapPlayer(pitch, 7)
    expect(container.querySelectorAll('line.pass-hitzone')).toHaveLength(2)

    // прибирає САМЕ останній (2→7), лишається 4→2
    await user.click(screen.getByRole('button', { name: ui.coach.removePass }))
    const remaining = container.querySelectorAll('line.pass-hitzone')
    expect(remaining).toHaveLength(1)
    expect(remaining[0]?.getAttribute('data-from')).toBe('4')
    expect(remaining[0]?.getAttribute('data-to')).toBe('2')

    await user.click(screen.getByRole('button', { name: ui.coach.removePass }))
    expect(container.querySelectorAll('line.pass-hitzone')).toHaveLength(0)
    expect(screen.getByText(ui.coach.noPasses)).toBeInTheDocument()
  })

  test('тап по лінії прибирає цей пас (хітзона лінії)', async () => {
    const { container } = await openCoach()
    const pitch = screen.getByRole('img', { name: PITCH_LABEL })

    // два паси: 5→6, потім 6→7
    tapPlayer(pitch, 5)
    tapPlayer(pitch, 6)
    tapPlayer(pitch, 6)
    tapPlayer(pitch, 7)
    expect(container.querySelectorAll('line.pass-hitzone')).toHaveLength(2)

    // тап по лінії ПЕРШОГО пасу — прибрано саме його
    fireEvent.click(container.querySelector('line.pass-hitzone[data-from="5"]')!)
    const remaining = container.querySelectorAll('line.pass-hitzone')
    expect(remaining).toHaveLength(1)
    expect(remaining[0]?.getAttribute('data-from')).toBe('6')
    expect(remaining[0]?.getAttribute('data-to')).toBe('7')
  })

  test('суперники: «➖» disabled на нулі, ліміт 7 → «👤 +» disabled', async () => {
    const { user } = await openCoach()

    const add = screen.getByRole('button', { name: ui.coach.addOpponent })
    const remove = screen.getByRole('button', { name: ui.coach.removeOpponent })
    expect(remove).toBeDisabled()

    for (let i = 0; i < 7; i++) {
      await user.click(add)
    }
    expect(add).toBeDisabled()

    await user.click(remove)
    expect(add).toBeEnabled()
  })

  test('«🧹 Очистити поле» — двотап: перший міняє текст, другий скидає поле', async () => {
    const { user, container } = await openCoach()
    const pitch = screen.getByRole('img', { name: PITCH_LABEL })

    // намалювати пас, щоб було що очищати
    tapPlayer(pitch, 5)
    tapPlayer(pitch, 6)
    expect(container.querySelectorAll('.pass-hitzone')).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: ui.coach.clear }))
    expect(screen.getByRole('button', { name: ui.coach.clearConfirm })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: ui.coach.clearConfirm }))
    expect(container.querySelectorAll('.pass-hitzone')).toHaveLength(0)
    expect(screen.getByText(ui.coach.noPasses)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: ui.coach.clear })).toBeInTheDocument()
  })

  test('«▶️ Відтворити»: дитячий заголовок, мʼяч на полі, панель редагування схована', async () => {
    const { user, container } = await openCoach()
    const pitch = screen.getByRole('img', { name: PITCH_LABEL })

    tapPlayer(pitch, 5)
    tapPlayer(pitch, 6)

    await user.click(screen.getByRole('button', { name: ui.coach.play }))

    expect(screen.getByText(ui.coach.playbackTitle)).toBeInTheDocument()
    expect(container.querySelector('#ball-clip')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: ui.coach.addOpponent })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: ui.coach.removePass })).not.toBeInTheDocument()
  })
})
