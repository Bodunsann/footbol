/** Канонічні ролі формату 6+1 (див. GLOSSARY.md). */
export type RoleId = 'goalkeeper' | 'defender' | 'midfielder' | 'striker'

/** Вкладка сайту. */
export type TabId = 'roles' | 'formations' | 'scenarios' | 'game' | 'coach'

/** Момент володіння мʼячем. */
export type GameMode = 'attack' | 'defense'

/** Нормалізовані координати на полі: x — 0..100 (свої ворота → чужі), y — 0..100 (верхня бокова → нижня). */
export interface Spot {
  x: number
  y: number
}

/** Один гравець у схемі: номер, роль і позиції для обох моментів гри. */
export interface FormationPlayer {
  number: number
  role: RoleId
  attack: Spot
  defense: Spot
}

/** Схема — стартова композиція шести польових гравців за лініями (без воротаря в назві). */
export interface Formation {
  id: string
  label: string
  players: FormationPlayer[]
}

/** Один крок сценарію: знімок позицій усіх гравців, мʼяч і лінія пасу. */
export interface ScenarioStep {
  caption: string
  ball: Spot
  positions: Record<number, Spot>
  opponents?: Record<number, Spot>
  pass?: { from: Spot; to: Spot }
}

/** Сценарій — анімована покрокова історія переміщень гравців. */
export interface Scenario {
  id: string
  emoji: string
  name: string
  steps: ScenarioStep[]
}

/** Пас у режимі «Побудь тренером»: від кого до кого (номери наших гравців), не координати —
 *  лінія «їдеться» за гравцем при перетягуванні. */
export interface PassRef {
  from: number
  to: number
}

/** Задача «Знайди вільного»: у кого мʼяч, кого тиснуть і хто — правильна відповідь. */
export interface PassPuzzle {
  caption: string
  success: string
  ballAt: number
  correct: number
  positions: Record<number, Spot>
  opponents: Record<number, Spot>
}
