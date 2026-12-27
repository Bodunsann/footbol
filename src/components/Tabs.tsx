import { ui } from '../content/uk'
import type { TabId } from '../types'

interface TabsProps {
  active: TabId
  onChange: (tab: TabId) => void
}

const tabs: { id: TabId; label: string; emoji: string }[] = [
  { id: 'roles', label: ui.tabs.roles, emoji: '🙂' },
  { id: 'formations', label: ui.tabs.formations, emoji: '📋' },
  { id: 'scenarios', label: ui.tabs.scenarios, emoji: '🎬' },
  { id: 'game', label: ui.tabs.game, emoji: '🎮' },
  { id: 'coach', label: ui.tabs.coach, emoji: '🧑‍🏫' },
]

export function Tabs({ active, onChange }: TabsProps) {
  return (
    <nav className="tabs" aria-label="Розділи сайту">
      {tabs.map((t) => (
        <button
          key={t.id}
          className={`tab ${active === t.id ? 'tab-active' : ''}`}
          onClick={() => onChange(t.id)}
        >
          <span className="tab-emoji">{t.emoji}</span>
          {t.label}
        </button>
      ))}
    </nav>
  )
}
