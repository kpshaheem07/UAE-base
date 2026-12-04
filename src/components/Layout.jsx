import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { LayoutDashboard, Building2, Briefcase, CalendarClock, CalendarDays, ListTodo, Footprints, Flame, BookOpen, Map as MapIcon, Settings, PanelLeftClose, PanelLeftOpen, LogOut, Compass } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

// Only modules that are built appear here. Each phase adds its own entries.
const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/companies', label: 'Companies', icon: Building2 },
  { to: '/jobs', label: 'Jobs', icon: Briefcase },
  { to: '/interviews', label: 'Interviews', icon: CalendarClock },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/tasks', label: 'Tasks', icon: ListTodo },
  { to: '/activities', label: 'Activities', icon: Footprints },
  { to: '/habits', label: 'Habits', icon: Flame },
  { to: '/journal', label: 'Journal', icon: BookOpen },
  { to: '/map', label: 'Map', icon: MapIcon },
  { to: '/settings', label: 'Settings', icon: Settings }
]

const linkCls = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
    isActive ? 'bg-sand/15 text-sand' : 'text-muted hover:bg-line/40 hover:text-fg'
  }`

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false)
  const { user, signOut } = useAuth()

  return (
    <div className="flex h-full">
      <aside className={`hidden shrink-0 flex-col border-r border-line bg-panel transition-[width] md:flex ${collapsed ? 'w-16' : 'w-60'}`}>
        <div className="flex h-14 items-center gap-2 px-4">
          <Compass className="h-5 w-5 shrink-0 text-sand" />
          {!collapsed && <span className="font-semibold">UAE Journey OS</span>}
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-2">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={linkCls} title={label}>
              <Icon className="h-5 w-5 shrink-0" />
              {!collapsed && label}
            </NavLink>
          ))}
        </nav>
        <button onClick={() => setCollapsed(!collapsed)} className="m-2 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted hover:bg-line/40">
          {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <><PanelLeftClose className="h-5 w-5" />Collapse</>}
        </button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-line px-4 md:px-6">
          <div className="flex items-center gap-2 md:hidden"><Compass className="h-5 w-5 text-sand" /><span className="font-semibold">UAE Journey OS</span></div>
          <span className="hidden text-sm text-muted md:block">{user?.email}</span>
          <button onClick={signOut} className="btn-ghost" aria-label="Sign out"><LogOut className="h-4 w-4" /><span className="hidden sm:inline">Sign out</span></button>
        </header>
        <main className="flex-1 overflow-y-auto p-4 pb-24 md:p-6 md:pb-6"><Outlet /></main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-20 flex overflow-x-auto border-t border-line bg-panel md:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex min-w-[76px] flex-1 shrink-0 flex-col items-center gap-1 py-2.5 text-xs ${isActive ? 'text-sand' : 'text-muted'}`}>
            <Icon className="h-5 w-5" />{label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
