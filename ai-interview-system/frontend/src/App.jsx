import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Upload from './pages/Upload'
import Interview from './pages/Interview'
import Results from './pages/Results'
import History from './pages/History'
import Leaderboard from './pages/Leaderboard'
import Analytics from './pages/Analytics'

export default function App() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      <Navbar />
      <main style={{ paddingTop: '4rem' }}>
        <Routes>
          <Route path="/"                  element={<Home />} />
          <Route path="/upload"            element={<Upload />} />
          <Route path="/interview/:sessionId" element={<Interview />} />
          <Route path="/results/:sessionId"   element={<Results />} />
          <Route path="/history"           element={<History />} />
          <Route path="/leaderboard"       element={<Leaderboard />} />
          <Route path="/analytics"         element={<Analytics />} />
        </Routes>
      </main>
    </div>
  )
}
