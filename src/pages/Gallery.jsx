import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Search, ZoomIn, Images, X } from 'lucide-react'
import api from '../api/axios'
import { theme } from '../theme'
import PublicNavbar from '../components/PublicNavbar'
import PublicFooter from '../components/PublicFooter'
import Lightbox from '../components/Lightbox'

const Skeleton = ({ className = '' }) => (
  <div className={`bg-gray-200 animate-pulse rounded ${className}`} />
)

const FILTERS = [
  { key: 'all', label: 'All Photos' },
  { key: 'gallery', label: 'Chapter Gallery' },
  { key: 'events', label: 'Event Moments' },
  { key: 'archives', label: 'Archives & Reunions' },
]

export default function Gallery() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')
  const [search, setSearch] = useState('')
  const [lightbox, setLightbox] = useState({ items: [], index: null })

  useEffect(() => {
    let active = true
    Promise.allSettled([api.get('/gallery'), api.get('/events'), api.get('/archives')])
      .then(([galRes, evRes, archRes]) => {
        if (!active) return
        const combined = []

        if (galRes.status === 'fulfilled' && Array.isArray(galRes.value.data)) {
          galRes.value.data.forEach((g) => {
            if (!g.imageUrl) return
            combined.push({
              id: `g-${g.id}`,
              category: 'gallery',
              badge: 'Chapter Gallery',
              imageUrl: g.imageUrl,
              caption: g.caption || 'ISMAA Mumbai Gallery',
            })
          })
        }

        if (evRes.status === 'fulfilled' && Array.isArray(evRes.value.data)) {
          evRes.value.data.forEach((ev) => {
            const yr = ev.eventDate ? new Date(ev.eventDate).getFullYear() : undefined
            ;(ev.images || []).forEach((img) => {
              if (!img.imageUrl) return
              combined.push({
                id: `e-${ev.id}-${img.id}`,
                category: 'events',
                badge: ev.title || 'Chapter Event',
                year: yr,
                imageUrl: img.imageUrl,
                caption: img.caption || ev.title || 'Event Photo',
              })
            })
          })
        }

        if (archRes.status === 'fulfilled' && Array.isArray(archRes.value.data)) {
          archRes.value.data.forEach((a) => {
            if (!a.imageUrl) return
            combined.push({
              id: `a-${a.id}`,
              category: 'archives',
              badge: a.year ? `Archive • ${a.year}` : 'Archive',
              year: a.year || undefined,
              imageUrl: a.imageUrl,
              caption: a.caption || (a.year ? `Archive (${a.year})` : 'ISMAA Archive'),
            })
          })
        }

        setItems(combined)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const counts = useMemo(
    () => ({
      all: items.length,
      gallery: items.filter((i) => i.category === 'gallery').length,
      events: items.filter((i) => i.category === 'events').length,
      archives: items.filter((i) => i.category === 'archives').length,
    }),
    [items]
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter((item) => {
      if (activeTab !== 'all' && item.category !== activeTab) return false
      if (!q) return true
      return (
        (item.caption || '').toLowerCase().includes(q) ||
        (item.badge || '').toLowerCase().includes(q) ||
        String(item.year || '').includes(q)
      )
    })
  }, [items, activeTab, search])

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: theme.cream }}>
      <PublicNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-12">
        <div className="text-center mb-10">
          <span
            className="inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3"
            style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}
          >
            Moments &amp; Heritage
          </span>
          <h1 className="text-3xl md:text-4xl font-bold mb-3" style={{ color: theme.dark }}>
            ISMAA Photo Gallery
          </h1>
          <div className="w-16 h-1 mx-auto rounded" style={{ backgroundColor: theme.accent }} />
          <p className="mt-4 text-sm text-gray-600 max-w-xl mx-auto">
            Visual moments across Mumbai Chapter meets, IIT (ISM) campus heritage, reunions, and alumni fellowships.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-3 sm:p-4 mb-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span
              className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-2 rounded-lg shrink-0"
              style={{ backgroundColor: theme.dark, color: theme.accent }}
            >
              <Images size={13} />
              Gallery Filter
            </span>

            <div className="flex flex-wrap items-center gap-1.5">
              {FILTERS.map((f) => {
                const isActive = activeTab === f.key
                return (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setActiveTab(f.key)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                      isActive
                        ? 'text-white shadow-xs'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                    style={isActive ? { backgroundColor: theme.primary } : undefined}
                  >
                    <span>{f.label}</span>
                    {!loading && (
                      <span
                        className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                          isActive ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {counts[f.key]}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="relative w-full lg:w-72">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search captions, year, event…"
              className="w-full pl-9 pr-8 py-2 text-sm border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2"
              style={{ '--tw-ring-color': theme.primary }}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear gallery search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }, (_, i) => (
              <Skeleton key={i} className="aspect-[4/3] rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 py-16 px-6 text-center">
            <p className="text-gray-500 text-sm mb-4">No photos matched your current filter.</p>
            {(activeTab !== 'all' || search) && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('all')
                  setSearch('')
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: theme.primary }}
              >
                Show All Photos
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setLightbox({ items: filtered, index: idx })}
                className="group relative overflow-hidden rounded-2xl bg-white border border-gray-200 shadow-xs hover:shadow-xl transition-all text-left cursor-pointer aspect-[4/3]"
              >
                <img
                  src={img.imageUrl}
                  alt={img.caption}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />

                <span
                  className="absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md shadow-xs backdrop-blur-xs bg-black/55 text-white border border-white/15 max-w-[75%] truncate"
                >
                  {img.badge}
                </span>

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent flex flex-col justify-end p-4">
                  <div className="flex items-end justify-between gap-2">
                    <p className="text-white text-sm font-semibold leading-snug line-clamp-2">
                      {img.caption}
                    </p>
                    <ZoomIn size={16} className="text-white/85 shrink-0" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        <div className="text-center mt-14">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium transition-colors hover:opacity-80"
            style={{ color: theme.dark }}
          >
            <ArrowLeft size={15} />
            Back to Home
          </Link>
        </div>
      </main>

      <PublicFooter />

      <Lightbox
        items={lightbox.items}
        index={lightbox.index}
        onClose={() => setLightbox({ items: [], index: null })}
        onChangeIndex={(next) => setLightbox((prev) => ({ ...prev, index: next }))}
      />
    </div>
  )
}
