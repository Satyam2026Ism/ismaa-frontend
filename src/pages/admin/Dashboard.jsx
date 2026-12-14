import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Users,
  Award,
  Image,
  MapPin,
  Camera,
  CalendarCheck,
  Sliders,
  ArrowRight,
  ExternalLink,
} from 'lucide-react'
import api from '../../api/axios'
import { theme } from '../../theme'
import { AlertBanner } from './ui'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/admin/stats')
      .then((r) => setStats(r.data))
      .catch(() => setError('Could not load dashboard metrics.'))
      .finally(() => setLoading(false))
  }, [])

  const cards = [
    {
      label: 'Total Members',
      value: stats?.totalMembers ?? 0,
      sub: `${stats?.activeMembers ?? 0} active • ${stats?.passedAwayMembers ?? 0} in memoriam`,
      icon: Users,
      to: '/admin/members',
      accent: theme.primary,
    },
    {
      label: 'Member Photos Linked',
      value: stats?.membersWithPhotos ?? 0,
      sub: `${stats?.lifeMembers ?? 0} Life • ${stats?.annualMembers ?? 0} Annual`,
      icon: Camera,
      to: '/admin/members',
      accent: '#0f766e',
    },
    {
      label: 'Management Committee',
      value: stats?.committeeCount ?? 0,
      sub: 'Office bearers & MC members',
      icon: Award,
      to: '/admin/content',
      accent: '#b45309',
    },
    {
      label: 'Guest House Bookings',
      value: stats?.bookingsCount ?? 0,
      sub: `${stats?.pendingBookingsCount ?? 0} pending review`,
      icon: CalendarCheck,
      to: '/admin/bookings',
      accent: '#0f766e',
    },
    {
      label: 'Chapters',
      value: stats?.chaptersCount ?? 0,
      sub: 'Alumni chapters directory',
      icon: MapPin,
      to: '/admin/chapters',
      accent: '#1d4ed8',
    },
    {
      label: 'Events, Gallery & Archives',
      value: (stats?.eventsCount ?? 0) + (stats?.galleryCount ?? 0) + (stats?.archivesCount ?? 0),
      sub: `${stats?.eventsCount ?? 0} events • ${stats?.galleryCount ?? 0} gallery • ${stats?.archivesCount ?? 0} archives`,
      icon: Image,
      to: '/admin/gallery',
      accent: '#7c3aed',
    },
  ]

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: theme.dark }}>
            Admin Dashboard
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Overview of the ISMAA Mumbai Chapter website and directory.
          </p>
        </div>

        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border border-gray-300 bg-white hover:bg-gray-50"
          style={{ color: theme.dark }}
        >
          <ExternalLink size={15} />
          Open Public Website
        </Link>
      </div>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />

      {/* Metric Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map(({ label, value, sub, icon: Icon, to, accent }) => (
          <Link
            key={label}
            to={to}
            className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs hover:shadow-md transition-all group"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  {label}
                </p>
                <p className="text-3xl font-bold mt-2" style={{ color: theme.dark }}>
                  {loading ? '—' : value}
                </p>
              </div>
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${accent}15`, color: accent }}
              >
                <Icon size={20} />
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
              <span>{sub}</span>
              <ArrowRight size={14} className="opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs">
        <h2 className="text-base font-bold mb-4 flex items-center gap-2" style={{ color: theme.dark }}>
          <Sliders size={17} style={{ color: theme.primary }} />
          Quick Management Shortcuts
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
          <Link
            to="/admin/members"
            className="p-4 rounded-xl border border-gray-200 hover:border-primary/40 hover:bg-rose-50/40 transition-colors"
          >
            <p className="font-semibold" style={{ color: theme.dark }}>Manage Members</p>
            <p className="text-xs text-gray-500 mt-1">Search, edit, add, or import CSV directory updates.</p>
          </Link>
          <Link
            to="/admin/content"
            className="p-4 rounded-xl border border-gray-200 hover:border-primary/40 hover:bg-rose-50/40 transition-colors"
          >
            <p className="font-semibold" style={{ color: theme.dark }}>Committee &amp; Events</p>
            <p className="text-xs text-gray-500 mt-1">Update hero slides, committee posts, and events.</p>
          </Link>
          <Link
            to="/admin/gallery"
            className="p-4 rounded-xl border border-gray-200 hover:border-primary/40 hover:bg-rose-50/40 transition-colors"
          >
            <p className="font-semibold" style={{ color: theme.dark }}>Photo Gallery</p>
            <p className="text-xs text-gray-500 mt-1">Upload and curate gallery photos and captions.</p>
          </Link>
          <Link
            to="/admin/bookings"
            className="p-4 rounded-xl border border-gray-200 hover:border-primary/40 hover:bg-rose-50/40 transition-colors"
          >
            <p className="font-semibold" style={{ color: theme.dark }}>Guest House Bookings</p>
            <p className="text-xs text-gray-500 mt-1">Review requisition slips, allot rooms, and confirm stays.</p>
          </Link>
        </div>
      </div>
    </div>
  )
}
