import { useLayoutEffect, useState } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation, useParams } from 'react-router-dom'
import Layout from './components/Layout'
import AgeGate from './components/AgeGate'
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
import GameTimers from './pages/GameTimers'
import PageTitle from './components/PageTitle'
import { gameIds, type GameId } from './data/games'

const ageAcceptedStorageKey = 'h-wiki-age-18-accepted'

function ValidGameRoute() {
  const { gameId } = useParams()
  return gameIds.includes(gameId as GameId) ? <Outlet /> : <Navigate to="/" replace />
}

export default function App() {
  const location = useLocation()
  const [ageAccepted, setAgeAccepted] = useState(
    () => localStorage.getItem(ageAcceptedStorageKey) === 'true',
  )

  useLayoutEffect(() => {
    document.documentElement.classList.remove('age-accepted')
  }, [])

  const acceptAgeWarning = () => {
    localStorage.setItem(ageAcceptedStorageKey, 'true')
    setAgeAccepted(true)
  }

  if (!ageAccepted) {
    return (
      <>
        <PageTitle ageAccepted={false} />
        <AgeGate
          pathname={location.pathname}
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
          <Route path="/:gameId" element={<ValidGameRoute />}>
            <Route index element={<ZoneNova />} />
            <Route path="guides/beginner" element={<BeginnerGuide />} />
            <Route path="tier-list" element={<TierList />} />
            <Route path="characters" element={<Characters />} />
            <Route path="characters/:id" element={<CharacterDetail />} />
            <Route path="remembrances" element={<Remembrances />} />
            <Route path="remembrances/:id" element={<RemembranceDetail />} />
            <Route path="tools/team-building" element={<TeamBuilding />} />
            <Route path="tools/tier-list-maker" element={<TierListMaker />} />
            <Route path="tools/timers" element={<GameTimers />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  )
}
