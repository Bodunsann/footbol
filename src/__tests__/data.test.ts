import { describe, expect, test } from 'vitest'
import { formations } from '../data/formations'
import { passPuzzles } from '../data/passPuzzles'
import { scenarios } from '../data/scenarios'
import type { Spot } from '../types'

/**
 * Юніт-тести цілісності даних: захищають координати і структуру
 * від випадкових правок (усі числа — нормалізовані 0..100).
 */

const FIELD_NUMBERS = ['1', '2', '3', '4', '5', '6', '7']

function expectInField(spot: Spot) {
  expect(spot.x).toBeGreaterThanOrEqual(0)
  expect(spot.x).toBeLessThanOrEqual(100)
  expect(spot.y).toBeGreaterThanOrEqual(0)
  expect(spot.y).toBeLessThanOrEqual(100)
}

describe('formations', () => {
  test('3 схеми по 7 гравців (№1–7), рівні координати 0..100 для обох моментів', () => {
    expect(formations).toHaveLength(3)

    for (const formation of formations) {
      expect(formation.label).toBe(formation.id)
      expect(formation.players).toHaveLength(7)

      expect(formation.players.map((p) => p.number).sort()).toEqual([1, 2, 3, 4, 5, 6, 7])

      // рівно один воротар — формат 6+1
      expect(formation.players.filter((p) => p.role === 'goalkeeper')).toHaveLength(1)

      for (const player of formation.players) {
        expectInField(player.attack)
        expectInField(player.defense)
      }
    }
  })
})

describe('scenarios', () => {
  test('4 сценарії по 5–7 кроків; кожен крок — мʼяч і всі 7 гравців у полі', () => {
    expect(scenarios).toHaveLength(4)

    for (const scenario of scenarios) {
      expect(scenario.steps.length).toBeGreaterThanOrEqual(5)
      expect(scenario.steps.length).toBeLessThanOrEqual(7)

      for (const step of scenario.steps) {
        expectInField(step.ball)

        const numbers = Object.keys(step.positions).sort()
        expect(numbers).toEqual(FIELD_NUMBERS)
        for (const spot of Object.values(step.positions)) expectInField(spot)

        if (step.pass) {
          expectInField(step.pass.from)
          expectInField(step.pass.to)
        }
      }
    }
  })
})

describe('passPuzzles', () => {
  test('3 задачі: всі 7 гравців у полі, ballAt і correct — серед своїх, є суперники', () => {
    expect(passPuzzles).toHaveLength(3)

    for (const puzzle of passPuzzles) {
      expect(Object.keys(puzzle.positions).sort()).toEqual(FIELD_NUMBERS)
      for (const spot of Object.values(puzzle.positions)) expectInField(spot)
      for (const spot of Object.values(puzzle.opponents)) expectInField(spot)

      expect(Object.keys(puzzle.opponents).length).toBeGreaterThanOrEqual(1)

      expect(puzzle.ballAt).toBeLessThanOrEqual(7)
      expect(puzzle.correct).toBeLessThanOrEqual(7)
      expect(puzzle.positions[puzzle.ballAt]).toBeDefined()
      expect(puzzle.positions[puzzle.correct]).toBeDefined()
    }
  })
})
