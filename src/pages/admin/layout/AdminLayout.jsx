import { useEffect, useState } from 'react'
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  MapPin,
  Image,
  FileText,
  CalendarCheck,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react'
import api from '../../../api/axios'
import { theme } from '../../../theme'

const navItems = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/members', label: 'Members', icon: Users },
  { to: '/admin/bookings', label: 'GH Bookings', icon: CalendarCheck },
  { to: '/admin/chapters', label: 'Chapters', icon: MapPin },
  { to: '/admin/gallery', label: 'Gallery', icon: Image },
  { to: '/admin/content', label: 'Content', icon: FileText },
]

export default function AdminLayout() {
  const navigate = useNavigate()
  const [checked, setChecked] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('ism_admin_token')
    if (!token) {
      navigate('/admin/login', { replace: true })
      return
    }
    api
      .get('/auth/me')
      .then(() => setChecked(true))
      .catch(() => {
        localStorage.removeItem('ism_admin_token')
        localStorage.removeItem('ism_admin_auth')
        navigate('/admin/login', { replace: true })
      })
  }, [navigate])

  const handleLogout = () => {
    localStorage.removeItem('ism_admin_token')
    localStorage.removeItem('ism_admin_auth')
    navigate('/admin/login', { replace: true })
  }

  if (!checked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-sm text-gray-500">
        Verifying session…
      </div>
    )
  }

  const sidebarContent = (
    <>
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <img src="/ismaa-logo.png" alt="ISMAA Logo" className="w-9 h-9 object-contain shrink-0" />
          <div>
            <span className="text-white font-bold text-base tracking-tight block leading-tight">
              ISMAA Mumbai
            </span>
            <p className="text-[11px] font-medium" style={{ color: theme.accent }}>
              Admin CMS
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close sidebar"
          className="md:hidden p-1 text-white/70 hover:text-white"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'text-white shadow-xs'
                  : 'text-white/65 hover:text-white hover:bg-white/10'
              }`
            }
            style={({ isActive }) => (isActive ? { backgroundColor: theme.primary } : {})}
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 pb-4 space-y-1 border-t border-white/10 pt-3">
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium text-white/65 hover:text-white hover:bg-white/10 transition-colors"
        >
          <ExternalLink size={16} />
          View Public Site
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium text-white/65 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </>
  )

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: '#f5f7fa' }}>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-60 flex-col shrink-0 shadow-md" style={{ backgroundColor: theme.dark }}>
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex"
          onClick={() => setMobileOpen(false)}
        >
          <div className="fixed inset-0 bg-black/50" />
          <aside
            className="relative z-10 w-64 flex flex-col shadow-xl"
            style={{ backgroundColor: theme.dark }}
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Bar */}
        <div
          className="md:hidden h-14 px-4 flex items-center justify-between border-b border-white/10"
          style={{ backgroundColor: theme.dark }}
        >
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="p-2 text-white"
          >
            <Menu size={20} />
          </button>
          <span className="text-white font-bold text-sm">ISMAA Admin CMS</span>
          <div className="w-8" />
        </div>

        <main className="flex-1 p-5 sm:p-6 lg:p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
