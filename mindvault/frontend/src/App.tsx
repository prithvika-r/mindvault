import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import Roadmap from './pages/Roadmap'
import Portfolio from './pages/Portfolio'
import Certificates from './pages/Certificates'
import Settings from './pages/Settings'
import Login from './pages/Login'
import Signup from './pages/Signup'
import MentorDashboard from './pages/MentorDashboard'
import StudentDashboard from './pages/StudentDashboard'
import { RequireAuth, RequireRole } from './components/auth/Guards'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route element={<RequireAuth />}> 
          <Route element={<Layout />}>
            {/* Role-based dashboard routing */}
            <Route path="/" element={<StudentDashboard />} />
            <Route element={<RequireRole role="mentor" />}> 
              <Route path="/mentor" element={<MentorDashboard />} />
            </Route>
            
            {/* Student-only routes */}
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="/portfolio" element={<Portfolio />} />
            
            {/* Shared routes */}
            <Route path="/certificates" element={<Certificates />} />
            <Route path="/settings" element={<Settings />} />
            
            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
