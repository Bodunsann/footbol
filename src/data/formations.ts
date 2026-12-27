import type { Formation } from '../types'

/**
 * Координати з RESEARCH.md (розділ 7): нормалізовані,
 * x: 0 = лінія своїх воріт, 100 = чужі ворота; y: 0 = верхня бокова, 100 = нижня.
 * Стартові позиції для обох моментів гри — «Мʼяч наш» (attack) і «Мʼяч у них» (defense).
 */
export const formations: Formation[] = [
  {
    id: '2-3-1',
    label: '2-3-1',
    players: [
      { number: 1, role: 'goalkeeper', attack: { x: 5, y: 50 }, defense: { x: 3, y: 50 } },
      { number: 2, role: 'defender', attack: { x: 30, y: 25 }, defense: { x: 22, y: 35 } },
      { number: 3, role: 'defender', attack: { x: 30, y: 75 }, defense: { x: 22, y: 65 } },
      { number: 4, role: 'midfielder', attack: { x: 55, y: 12 }, defense: { x: 40, y: 20 } },
      { number: 5, role: 'midfielder', attack: { x: 50, y: 50 }, defense: { x: 35, y: 50 } },
      { number: 6, role: 'midfielder', attack: { x: 55, y: 88 }, defense: { x: 40, y: 80 } },
      { number: 7, role: 'striker', attack: { x: 75, y: 50 }, defense: { x: 55, y: 50 } },
    ],
  },
  {
    id: '3-2-1',
    label: '3-2-1',
    players: [
      { number: 1, role: 'goalkeeper', attack: { x: 5, y: 50 }, defense: { x: 3, y: 50 } },
      { number: 2, role: 'defender', attack: { x: 40, y: 15 }, defense: { x: 20, y: 20 } },
      { number: 3, role: 'defender', attack: { x: 25, y: 50 }, defense: { x: 15, y: 50 } },
      { number: 4, role: 'defender', attack: { x: 40, y: 85 }, defense: { x: 20, y: 80 } },
      { number: 5, role: 'midfielder', attack: { x: 60, y: 35 }, defense: { x: 38, y: 35 } },
      { number: 6, role: 'midfielder', attack: { x: 60, y: 65 }, defense: { x: 38, y: 65 } },
      { number: 7, role: 'striker', attack: { x: 78, y: 50 }, defense: { x: 55, y: 50 } },
    ],
  },
  {
    id: '3-3',
    label: '3-3',
    players: [
      { number: 1, role: 'goalkeeper', attack: { x: 5, y: 50 }, defense: { x: 3, y: 50 } },
      { number: 2, role: 'defender', attack: { x: 28, y: 20 }, defense: { x: 20, y: 25 } },
      { number: 3, role: 'defender', attack: { x: 25, y: 50 }, defense: { x: 16, y: 50 } },
      { number: 4, role: 'defender', attack: { x: 28, y: 80 }, defense: { x: 20, y: 75 } },
      { number: 5, role: 'striker', attack: { x: 70, y: 20 }, defense: { x: 50, y: 25 } },
      { number: 6, role: 'striker', attack: { x: 75, y: 50 }, defense: { x: 55, y: 50 } },
      { number: 7, role: 'striker', attack: { x: 70, y: 80 }, defense: { x: 50, y: 75 } },
    ],
  },
]
