import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { isConfigured } from './lib/supabase'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Settings from './pages/Settings'
import Companies from './pages/Companies'
import Jobs from './pages/Jobs'
import Interviews from './pages/Interviews'
import Tasks from './pages/Tasks'
import Activities from './pages/Activities'
import Calendar from './pages/Calendar'
import Habits from './pages/Habits'
import Journal from './pages/Journal'
import MapPage from './pages/MapPage'

function Setup() {
  return (
    <div className="grid min-h-full place-items-center p-6">
      <div className="card max-w-md p-6">
        <h1 className="text-lg font-semibold">Supabase is not connected</h1>
        <p className="mt-2 text-sm text-muted">
          Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to your environment
          (a local <code>.env</code> file, or Vercel → Settings → Environment Variables), then restart or redeploy.
        </p>
      </div>
    </div>
  )
}

export default function App() {
  const { session, loading } = useAuth()
  if (!isConfigured) return <Setup />
  if (loading) return <div className="grid min-h-full place-items-center text-muted">Loading…</div>
  if (!session) return <Login />
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="companies" element={<Companies />} />
        <Route path="jobs" element={<Jobs />} />
        <Route path="interviews" element={<Interviews />} />
        <Route path="calendar" element={<Calendar />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="activities" element={<Activities />} />
        <Route path="habits" element={<Habits />} />
        <Route path="journal" element={<Journal />} />
        <Route path="map" element={<MapPage />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
