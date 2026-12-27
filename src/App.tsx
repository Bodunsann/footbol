import { useState } from 'react'
import { Tabs } from './components/Tabs'
import { CoachSection } from './components/sections/CoachSection'
import { FormationsSection } from './components/sections/FormationsSection'
import { GameSection } from './components/sections/GameSection'
import { RolesSection } from './components/sections/RolesSection'
import { ScenariosSection } from './components/sections/ScenariosSection'
import { ui } from './content/uk'
import type { TabId } from './types'

export default function App() {
  const [tab, setTab] = useState<TabId>('roles')

  return (
    <div className="app">
      <header className="app-header">
        <h1>⚽ {ui.siteTitle}</h1>
        <p>{ui.siteSubtitle}</p>
      </header>

      <Tabs active={tab} onChange={setTab} />

      <main>
        {tab === 'roles' && <RolesSection />}
        {tab === 'formations' && <FormationsSection />}
        {tab === 'scenarios' && <ScenariosSection />}
        {tab === 'game' && <GameSection />}
        {tab === 'coach' && <CoachSection />}
      </main>

      <footer className="app-footer">
        <p>Мʼяч наш — розходимося широко. Мʼяч загубили — збиваємось купкою.</p>
      </footer>
    </div>
  )
}
