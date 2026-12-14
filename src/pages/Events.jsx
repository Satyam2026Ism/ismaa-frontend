import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Calendar, Search, ZoomIn, X } from 'lucide-react'
import api from '../api/axios'
import { theme } from '../theme'
import { getTodayIsoDate } from '../utils/validation'
import PublicNavbar from '../components/PublicNavbar'
import PublicFooter from '../components/PublicFooter'
import Lightbox from '../components/Lightbox'

const Skeleton = ({ className = '' }) => (
  <div className={`bg-gray-200 animate-pulse rounded ${className}`} />
)

const EVENT_TABS = [
  { key: 'all', label: 'All Events' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'past', label: 'Past & Highlights' },
]

export default function Events() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('all')
  const [yearFilter, setYearFilter] = useState('')
  const [search, setSearch] = useState('')
  const [lightbox, setLightbox] = useState({ items: [], index: null })

  const todayIso = useMemo(() => getTodayIsoDate(), [])

  useEffect(() => {
    let active = true
    api
      .get('/events')
      .then((r) => {
        if (active) setEvents(Array.isArray(r.data) ? r.data : [])
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const years = useMemo(() => {
    const set = new Set()
    events.forEach((ev) => {
      if (ev.eventDate) set.add(String(ev.eventDate).slice(0, 4))
    })
    return [...set].sort((a, b) => Number(b) - Number(a))
  }, [events])

  const counts = useMemo(() => {
    let upcoming = 0
    let past = 0
    events.forEach((ev) => {
      if (ev.eventDate && ev.eventDate >= todayIso) upcoming += 1
      else past += 1
    })
    return { all: events.length, upcoming, past }
  }, [events, todayIso])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return events.filter((ev) => {
      const isUpcoming = Boolean(ev.eventDate && ev.eventDate >= todayIso)
      if (tab === 'upcoming' && !isUpcoming) return false
      if (tab === 'past' && isUpcoming) return false
      if (yearFilter && String(ev.eventDate || '').slice(0, 4) !== yearFilter) return false
      if (!q) return true
      return (
        (ev.title || '').toLowerCase().includes(q) ||
        (ev.description || '').toLowerCase().includes(q)
      )
    })
  }, [events, tab, yearFilter, search, todayIso])

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: theme.cream }}>
      <PublicNavbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-12">
        <div className="text-center mb-10">
          <span
            className="inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3"
            style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}
          >
            Gatherings &amp; Milestones
          </span>
          <h1 className="text-3xl md:text-4xl font-bold mb-3" style={{ color: theme.dark }}>
            Events &amp; Celebrations
          </h1>
          <div className="w-16 h-1 mx-auto rounded" style={{ backgroundColor: theme.accent }} />
          <p className="mt-4 text-sm text-gray-600 max-w-xl mx-auto">
            Annual meets, jubilee celebrations, technical talks, and ISMAA Mumbai alumni gatherings.
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-3 sm:p-4 mb-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {EVENT_TABS.map((t) => {
              const isActive = tab === t.key
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                    isActive
                      ? 'text-white shadow-xs'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                  style={isActive ? { backgroundColor: theme.primary } : undefined}
                >
                  <span>{t.label}</span>
                  {!loading && (
                    <span
                      className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                        isActive ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {counts[t.key]}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto">
            {years.length > 0 && (
              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                aria-label="Filter events by year"
                className="px-3 py-2 text-sm border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2"
                style={{ '--tw-ring-color': theme.primary }}
              >
                <option value="">All Years</option>
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            )}

            <div className="relative w-full sm:w-64">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events…"
                className="w-full pl-9 pr-8 py-2 text-sm border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2"
                style={{ '--tw-ring-color': theme.primary }}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear event search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Event Cards */}
        {loading ? (
          <div className="space-y-6">
            {[1, 2].map((i) => (
              <Skeleton key={i} className="h-56 rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 py-16 px-6 text-center">
            <p className="text-gray-500 text-sm mb-4">
              {tab === 'upcoming'
                ? 'No upcoming events scheduled right now — explore Past & Highlights below.'
                : 'No events matched your search criteria.'}
            </p>
            {(tab !== 'all' || yearFilter || search) && (
              <button
                type="button"
                onClick={() => {
                  setTab('all')
                  setYearFilter('')
                  setSearch('')
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: theme.primary }}
              >
                Show All Events
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {filtered.map((event) => {
              const isUpcoming = Boolean(event.eventDate && event.eventDate >= todayIso)
              return (
                <article
                  key={event.id}
                  className="bg-white rounded-2xl overflow-hidden shadow-xs border border-gray-200/90 hover:shadow-lg transition-shadow"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12">
                    {event.images?.length > 0 && (
                      <div className="md:col-span-5 bg-gray-100 relative group min-h-[220px]">
                        <button
                          type="button"
                          onClick={() => setLightbox({ items: event.images, index: 0 })}
                          className="block w-full h-full min-h-[220px] relative overflow-hidden cursor-pointer"
                          aria-label={`View photos for ${event.title}`}
                        >
                          <img
                            src={event.images[0].imageUrl}
                            alt={event.images[0].caption || event.title}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            loading="lazy"
                          />
                          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-black/65 text-white">
                            <ZoomIn size={12} />
                            {event.images.length} photo{event.images.length > 1 ? 's' : ''}
                          </span>
                        </button>
                      </div>
                    )}

                    <div
                      className={`${
                        event.images?.length > 0 ? 'md:col-span-7' : 'md:col-span-12'
                      } p-6 sm:p-8 flex flex-col justify-center`}
                    >
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        {event.eventDate && (
                          <span
                            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full"
                            style={{ backgroundColor: theme.accentLight, color: theme.dark }}
                          >
                            <Calendar size={12} />
                            {new Date(event.eventDate).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </span>
                        )}
                        <span
                          className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                            isUpcoming
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {isUpcoming ? 'Upcoming' : 'Event Highlight'}
                        </span>
                      </div>

                      <h2 className="text-xl sm:text-2xl font-bold mb-2.5" style={{ color: theme.dark }}>
                        {event.title}
                      </h2>

                      {event.description && (
                        <p className="text-gray-600 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                          {event.description}
                        </p>
                      )}

                      {event.images?.length > 1 && (
                        <div className="flex gap-2 overflow-x-auto mt-5 pt-3 border-t border-gray-100">
                          {event.images.slice(1).map((img, i) => (
                            <button
                              key={img.id}
                              type="button"
                              onClick={() => setLightbox({ items: event.images, index: i + 1 })}
                              className="shrink-0 rounded-lg overflow-hidden border border-gray-200 hover:opacity-90 cursor-pointer"
                              aria-label={img.caption || `Event photo ${i + 2}`}
                            >
                              <img
                                src={img.imageUrl}
                                alt={img.caption || event.title}
                                className="h-14 w-20 object-cover"
                                loading="lazy"
                              />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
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
