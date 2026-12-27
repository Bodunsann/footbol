/** Геометрія поля в координатах SVG-вʼюпорту: 50 × 30 м → 100 × 60 одиниць (1 м = 2 од.). */
export const PITCH_W = 100
export const PITCH_H = 60

/** Нормалізований y (0..100) → одиниці вʼюпорту. */
export function yToView(y: number): number {
  return (y / 100) * PITCH_H
}
