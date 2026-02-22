import { BrowserRouter, Routes, Route } from 'react-router-dom'
import ParticleBackground from './components/ParticleBackground'
import HomePage from './pages/HomePage'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import ToolsPage from './pages/ToolsPage'

export default function App() {
  return (
    <BrowserRouter>
      {/* Shared particle canvas behind everything */}
      <ParticleBackground />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/tools" element={<ToolsPage />} />
      </Routes>
    </BrowserRouter>
  )
}
