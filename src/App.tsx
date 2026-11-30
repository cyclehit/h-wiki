import { useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import AgeWarning from './pages/AgeWarning'
import Home from './pages/Home'
import Contribute from './pages/Contribute'
import ZoneNova from './pages/ZoneNova'
import BeginnerGuide from './pages/BeginnerGuide'
import TierList from './pages/TierList'
import Characters from './pages/Characters'
import CharacterDetail from './pages/CharacterDetail'
import Remembrances from './pages/Remembrances'
import RemembranceDetail from './pages/RemembranceDetail'
import TeamBuilding from './pages/TeamBuilding'
import TierListMaker from './pages/TierListMaker'
import PageTitle from './components/PageTitle'

const ageAcceptedStorageKey = 'h-wiki-age-18-accepted'

export default function App() {
  const [ageAccepted, setAgeAccepted] = useState(
    () => localStorage.getItem(ageAcceptedStorageKey) === 'true',
  )

  const acceptAgeWarning = () => {
    localStorage.setItem(ageAcceptedStorageKey, 'true')
    setAgeAccepted(true)
  }

  if (!ageAccepted) {
    return (
      <>
        <PageTitle ageAccepted={false} />
        <AgeWarning
          onAccept={acceptAgeWarning}
          onDecline={() => window.location.assign('about:blank')}
        />
      </>
    )
  }

  return (
    <>
      <PageTitle ageAccepted />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/contribute" element={<Contribute />} />
          <Route path="/zone-nova" element={<ZoneNova />} />
          <Route path="/zone-nova/guides/beginner" element={<BeginnerGuide />} />
          <Route path="/zone-nova/tier-list" element={<TierList />} />
          <Route path="/zone-nova/characters" element={<Characters />} />
          <Route path="/zone-nova/characters/:id" element={<CharacterDetail />} />
          <Route path="/zone-nova/remembrances" element={<Remembrances />} />
          <Route path="/zone-nova/remembrances/:id" element={<RemembranceDetail />} />
          <Route path="/zone-nova/tools/team-building" element={<TeamBuilding />} />
          <Route path="/zone-nova/tools/tier-list-maker" element={<TierListMaker />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  )
}
