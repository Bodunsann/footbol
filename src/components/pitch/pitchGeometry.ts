/** Геометрія поля в координатах SVG-вʼюпорту: 50 × 30 м → 100 × 60 одиниць (1 м = 2 од.). */
export const PITCH_W = 100
export const PITCH_H = 60

/** Вʼюпорт SVG-поля (з полями під ворота). */
export const VIEW_MIN_X = -5
export const VIEW_MIN_Y = -4
export const VIEW_W = PITCH_W + 10
export const VIEW_H = PITCH_H + 8

/** Нормалізований y (0..100) → одиниці вʼюпорту. */
export function yToView(y: number): number {
  return (y / 100) * PITCH_H
}
