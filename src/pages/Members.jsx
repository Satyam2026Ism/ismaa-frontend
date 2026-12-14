import { useState, useEffect, useRef, useMemo } from 'react'
import {
  Search,
  X,
  SlidersHorizontal,
  LayoutGrid,
  Table as TableIcon,
  ChevronLeft,
  ChevronRight,
  Phone,
  Mail,
  Briefcase,
  MapPin,
  Heart,
  Users,
} from 'lucide-react'
import api from '../api/axios'
import { theme } from '../theme'
import PublicNavbar from '../components/PublicNavbar'
import PublicFooter from '../components/PublicFooter'

const PAGE_SIZE = 25

const Skeleton = ({ className = '', style = {} }) => (
  <div className={`bg-gray-200 animate-pulse rounded ${className}`} style={style} />
)

const CATEGORY = {
  life: { label: 'Life Member', bg: theme.primary, text: '#fff' },
  annual: { label: 'Annual Member', bg: theme.accent, text: theme.dark },
  non: { label: 'Non Member', bg: '#e5e7eb', text: '#4b5563' },
}

const SEL_CLS =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2'

const INP_CLS =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2'

export default function Members() {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [opts, setOpts] = useState({ batches: [], disciplines: [], degrees: [] })
  const [stats, setStats] = useState(null)
  const [barOpen, setBarOpen] = useState(false)
  const [viewMode, setViewMode] = useState('table')
  const [memorialTab, setMemorialTab] = useState(false)
  const [selected, setSelected] = useState(null)
  const [page, setPage] = useState(1)

  const [f, setF] = useState({
    search: '',
    batch: '',
    discipline: '',
    degree: '',
    category: '',
    employmentStatus: '',
  })

  const debounceRef = useRef(null)
  const fetchSeqRef = useRef(0)
  const abortRef = useRef(null)

  useEffect(() => {
    api.get('/stats').then((r) => setStats(r.data)).catch(() => {})
  }, [])

  useEffect(() => {
    clearTimeout(debounceRef.current)
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    const seq = ++fetchSeqRef.current

    setLoading(true)
    api
      .get('/members', { params: { passed_away: memorialTab }, signal: controller.signal })
      .then((r) => {
        if (seq !== fetchSeqRef.current) return
        const data = r.data
        setMembers(data)
        setOpts({
          batches: [...new Set(data.map((m) => m.batch).filter(Boolean))].sort((a, b) => a - b),
          disciplines: [...new Set(data.map((m) => m.discipline?.trim()).filter(Boolean))].sort(),
          degrees: [...new Set(data.map((m) => m.degree?.trim()).filter(Boolean))].sort(),
        })
      })
      .catch((err) => {
        if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED') return
      })
      .finally(() => {
        if (seq === fetchSeqRef.current) setLoading(false)
      })
  }, [memorialTab])

  const doFetch = (filters, isMemorial = memorialTab) => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    const seq = ++fetchSeqRef.current

    setLoading(true)
    setPage(1)
    const params = { passed_away: isMemorial }
    if (filters.search) params.search = filters.search
    if (filters.batch) params.batch = filters.batch
    if (filters.discipline) params.discipline = filters.discipline
    if (filters.degree) params.degree = filters.degree
    if (filters.category) params.category = filters.category
    if (filters.employmentStatus) params.employment_status = filters.employmentStatus

    api
      .get('/members', { params, signal: controller.signal })
      .then((r) => {
        if (seq === fetchSeqRef.current) setMembers(r.data)
      })
      .catch((err) => {
        if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED') return
      })
      .finally(() => {
        if (seq === fetchSeqRef.current) setLoading(false)
      })
  }

  const handleChange = (key, value) => {
    const next = { ...f, [key]: value }
    setF(next)
    if (key === 'search' || key === 'employmentStatus') {
      clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => doFetch(next), 320)
    } else {
      doFetch(next)
    }
  }

  const clearAll = () => {
    const blank = {
      search: '',
      batch: '',
      discipline: '',
      degree: '',
      category: '',
      employmentStatus: '',
    }
    setF(blank)
    doFetch(blank)
  }

  const switchTab = (isMemorial) => {
    clearTimeout(debounceRef.current)
    abortRef.current?.abort()
    setMemorialTab(isMemorial)
    setPage(1)
    setF({ search: '', batch: '', discipline: '', degree: '', category: '', employmentStatus: '' })
  }

  const hasFilters = Object.values(f).some((v) => v !== '')

  const totalPages = Math.max(1, Math.ceil(members.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paginatedMembers = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE
    return members.slice(start, start + PAGE_SIZE)
  }, [members, safePage])

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)
    const pages = new Set([1, totalPages, safePage - 1, safePage, safePage + 1])
    return [...pages].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b)
  }, [safePage, totalPages])

  const goToPage = (nextPage) => {
    setPage(nextPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: theme.cream }}>
      <PublicNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {/* Title & Tabs */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span
              className="inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-2"
              style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}
            >
              Alumni Network
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold" style={{ color: theme.dark }}>
              {memorialTab ? 'In Memoriam — Honoured Alumni' : 'Members Directory'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Active / In Memoriam tabs */}
            <div className="inline-flex rounded-xl border border-gray-200 bg-white p-1 shadow-xs">
              <button
                type="button"
                onClick={() => switchTab(false)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  !memorialTab ? 'text-white' : 'text-gray-600 hover:text-gray-900'
                }`}
                style={!memorialTab ? { backgroundColor: theme.primary } : {}}
              >
                <Users size={13} />
                Active {stats?.activeMembers ? `(${stats.activeMembers})` : ''}
              </button>
              <button
                type="button"
                onClick={() => switchTab(true)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  memorialTab ? 'text-white' : 'text-gray-600 hover:text-gray-900'
                }`}
                style={memorialTab ? { backgroundColor: theme.dark } : {}}
              >
                <Heart size={13} />
                In Memoriam {stats?.passedAwayMembers ? `(${stats.passedAwayMembers})` : ''}
              </button>
            </div>

            {/* Table / Cards view toggle */}
            <div className="inline-flex rounded-xl border border-gray-200 bg-white p-1 shadow-xs">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'table' ? 'text-white' : 'text-gray-600 hover:text-gray-900'
                }`}
                style={viewMode === 'table' ? { backgroundColor: theme.primary } : {}}
              >
                <TableIcon size={14} />
                Table
              </button>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'cards' ? 'text-white' : 'text-gray-600 hover:text-gray-900'
                }`}
                style={viewMode === 'cards' ? { backgroundColor: theme.primary } : {}}
              >
                <LayoutGrid size={14} />
                Cards
              </button>
            </div>
          </div>
        </div>

        {/* Symmetric Filter Card */}
        <div className="bg-white rounded-2xl shadow-xs border border-gray-200 mb-6 overflow-hidden">
          <div
            className="flex items-center justify-between px-5 py-3.5 cursor-pointer md:cursor-default select-none"
            onClick={() => setBarOpen((o) => !o)}
          >
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={15} style={{ color: theme.primary }} />
              <span className="text-sm font-semibold" style={{ color: theme.dark }}>
                Search &amp; Filters
              </span>
              {hasFilters && (
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: theme.primary, color: '#fff' }}
                >
                  Active
                </span>
              )}
            </div>
            <span className="md:hidden text-gray-400">
              {barOpen ? <X size={16} /> : <SlidersHorizontal size={16} />}
            </span>
          </div>

          <div className={`border-t border-gray-100 px-5 py-4 ${barOpen ? 'block' : 'hidden'} md:block`}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="relative">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                />
                <input
                  type="text"
                  placeholder="Search name, LM no, email, address…"
                  value={f.search}
                  onChange={(e) => handleChange('search', e.target.value)}
                  className={`${INP_CLS} pl-9 pr-8`}
                  style={{ '--tw-ring-color': theme.primary }}
                />
                {f.search && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    onClick={() => handleChange('search', '')}
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <select
                value={f.batch}
                onChange={(e) => handleChange('batch', e.target.value)}
                className={SEL_CLS}
                style={{ '--tw-ring-color': theme.primary }}
                aria-label="Filter by batch"
              >
                <option value="">All Batches</option>
                {opts.batches.map((b) => (
                  <option key={b} value={b}>
                    Batch {b}
                  </option>
                ))}
              </select>

              <select
                value={f.discipline}
                onChange={(e) => handleChange('discipline', e.target.value)}
                className={SEL_CLS}
                style={{ '--tw-ring-color': theme.primary }}
                aria-label="Filter by discipline"
              >
                <option value="">All Disciplines</option>
                {opts.disciplines.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <select
                value={f.degree}
                onChange={(e) => handleChange('degree', e.target.value)}
                className={SEL_CLS}
                style={{ '--tw-ring-color': theme.primary }}
                aria-label="Filter by degree"
              >
                <option value="">All Degrees</option>
                {opts.degrees.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <select
                value={f.category}
                onChange={(e) => handleChange('category', e.target.value)}
                className={SEL_CLS}
                style={{ '--tw-ring-color': theme.primary }}
                aria-label="Filter by member category"
              >
                <option value="">All Categories</option>
                <option value="life">Life Member</option>
                <option value="annual">Annual Member</option>
                <option value="non">Non Member</option>
              </select>

              <input
                type="text"
                placeholder="Organization / Employment…"
                value={f.employmentStatus}
                onChange={(e) => handleChange('employmentStatus', e.target.value)}
                className={INP_CLS}
                style={{ '--tw-ring-color': theme.primary }}
              />
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={clearAll}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold hover:opacity-80 cursor-pointer"
                style={{ color: theme.primary }}
              >
                <X size={13} />
                Clear all filters
              </button>
            )}
          </div>
        </div>

        {/* Result count */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-sm text-gray-600">
          <p>
            Showing{' '}
            <span className="font-bold" style={{ color: theme.dark }}>
              {loading ? '…' : members.length}
            </span>{' '}
            member{members.length !== 1 ? 's' : ''}
            {!loading && members.length > PAGE_SIZE && (
              <span className="text-gray-400">
                {' '}
                (Page {safePage} of {totalPages})
              </span>
            )}
          </p>
          <p className="text-xs text-gray-400">Click any member to view full profile &amp; address</p>
        </div>

        {/* Table View */}
        {viewMode === 'table' ? (
          <div className="bg-white rounded-2xl shadow-xs border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr style={{ backgroundColor: theme.dark }}>
                    <th className="px-3 py-3 text-xs font-bold uppercase tracking-wide text-white text-center w-12">
                      #
                    </th>
                    <th className="px-3 py-3 text-xs font-bold uppercase tracking-wide text-white text-left">
                      Member
                    </th>
                    <th className="px-3 py-3 text-xs font-bold uppercase tracking-wide text-white text-left">
                      Batch &amp; Branch
                    </th>
                    <th className="hidden lg:table-cell px-3 py-3 text-xs font-bold uppercase tracking-wide text-white text-center">
                      Category
                    </th>
                    <th className="hidden md:table-cell px-3 py-3 text-xs font-bold uppercase tracking-wide text-white text-left">
                      Address &amp; Employment
                    </th>
                    <th className="px-3 py-3 text-xs font-bold uppercase tracking-wide text-white text-left">
                      Contact
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    Array.from({ length: 6 }, (_, i) => (
                      <tr key={i} style={{ backgroundColor: i % 2 === 1 ? theme.surface : '#fff' }}>
                        {[1, 2, 3, 4, 5, 6].map((j) => (
                          <td key={j} className="px-4 py-3.5">
                            <Skeleton className="h-4 w-4/5" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : paginatedMembers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-16 text-center text-gray-400">
                        No members found for the current filters.
                      </td>
                    </tr>
                  ) : (
                    paginatedMembers.map((m, idx) => {
                      const rowBg = idx % 2 === 1 ? theme.surface : '#ffffff'
                      const cat = CATEGORY[m.memberCategory]
                      return (
                        <tr
                          key={m.id}
                          onClick={() => setSelected(m)}
                          style={{ backgroundColor: rowBg }}
                          className="hover:bg-rose-50/50 cursor-pointer transition-colors"
                        >
                          <td className="px-3 py-3 text-center text-gray-500 text-xs font-medium">
                            {m.slNo ?? '—'}
                          </td>

                          <td className="px-3 py-3">
                            <div className="flex items-center gap-2.5">
                              {m.photoUrl ? (
                                <img
                                  src={m.photoUrl}
                                  alt={m.name}
                                  className="w-9 h-9 rounded-full object-cover object-top shrink-0 border border-gray-200"
                                />
                              ) : (
                                <div
                                  className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
                                  style={{ backgroundColor: theme.primaryLight, color: theme.primary }}
                                >
                                  {m.name?.charAt(0) ?? '?'}
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="font-semibold text-sm truncate max-w-[190px] xl:max-w-[240px]" style={{ color: theme.dark }}>
                                  {m.name?.trim() || '—'}
                                </p>
                                <div className="flex flex-wrap items-center gap-x-2 text-xs text-gray-500">
                                  {m.lmNo && <span className="truncate max-w-[170px]">{m.lmNo.trim()}</span>}
                                  {m.spouseName && <span className="hidden xl:inline">• Spouse: {m.spouseName.trim()}</span>}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="px-3 py-3 text-xs">
                            <p className="font-semibold text-gray-800 whitespace-nowrap">
                              {m.batch ? `Batch ${m.batch}` : '—'}
                              {m.degree ? ` • ${m.degree.trim()}` : ''}
                            </p>
                            <p className="text-gray-500 truncate max-w-[170px]">{m.discipline?.trim() || '—'}</p>
                          </td>

                          <td className="hidden lg:table-cell px-3 py-3 text-center">
                            {cat ? (
                              <span
                                className="inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap"
                                style={{ backgroundColor: cat.bg, color: cat.text }}
                              >
                                {cat.label}
                              </span>
                            ) : (
                              <span className="text-gray-400 text-xs">{m.memberCategory ?? '—'}</span>
                            )}
                          </td>

                          <td className="hidden md:table-cell px-3 py-3 text-xs text-gray-600 max-w-[200px]">
                            {m.residentialAddress && (
                              <p className="line-clamp-1 text-gray-700" title={m.residentialAddress}>
                                {m.residentialAddress}
                              </p>
                            )}
                            {m.employmentStatus && (
                              <p className="line-clamp-1 text-gray-500 mt-0.5" title={m.employmentStatus}>
                                {m.employmentStatus}
                              </p>
                            )}
                            {!m.residentialAddress && !m.employmentStatus && '—'}
                          </td>

                          <td className="px-3 py-3 text-xs space-y-0.5 max-w-[175px]" onClick={(e) => e.stopPropagation()}>
                            {m.contactNos && (
                              <p className="text-gray-700 truncate" title={m.contactNos}>
                                {m.contactNos}
                              </p>
                            )}
                            {m.emailIds ? (
                              <a
                                href={`mailto:${m.emailIds.split(',')[0].trim()}`}
                                className="block truncate hover:underline"
                                style={{ color: theme.primary }}
                                title={m.emailIds}
                              >
                                {m.emailIds}
                              </a>
                            ) : (
                              !m.contactNos && <span className="text-gray-400">—</span>
                            )}
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* Card View */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {loading ? (
              Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-44 rounded-2xl" />)
            ) : paginatedMembers.length === 0 ? (
              <p className="col-span-full py-16 text-center text-gray-400">
                No members found for the current filters.
              </p>
            ) : (
              paginatedMembers.map((m) => {
                const cat = CATEGORY[m.memberCategory]
                return (
                  <div
                    key={m.id}
                    onClick={() => setSelected(m)}
                    className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-start gap-3.5">
                      {m.photoUrl ? (
                        <img
                          src={m.photoUrl}
                          alt={m.name}
                          className="w-14 h-14 rounded-full object-cover object-top shrink-0 border border-gray-200"
                        />
                      ) : (
                        <div
                          className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold shrink-0"
                          style={{ backgroundColor: theme.primaryLight, color: theme.primary }}
                        >
                          {m.name?.charAt(0) ?? '?'}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="font-bold text-base leading-snug" style={{ color: theme.dark }}>
                            {m.name?.trim() || '—'}
                          </h2>
                          {cat && (
                            <span
                              className="text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0"
                              style={{ backgroundColor: cat.bg, color: cat.text }}
                            >
                              {cat.label}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {m.batch ? `Batch ${m.batch}` : ''}
                          {m.discipline ? ` • ${m.discipline.trim()}` : ''}
                          {m.degree ? ` (${m.degree.trim()})` : ''}
                        </p>
                        {m.lmNo && <p className="text-[11px] text-gray-400 mt-0.5">{m.lmNo.trim()}</p>}
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-gray-600 pt-3 border-t border-gray-100">
                      {m.residentialAddress && (
                        <p className="flex items-start gap-2">
                          <MapPin size={13} className="shrink-0 mt-0.5 text-gray-400" />
                          <span className="line-clamp-2">{m.residentialAddress}</span>
                        </p>
                      )}
                      {m.employmentStatus && (
                        <p className="flex items-start gap-2">
                          <Briefcase size={13} className="shrink-0 mt-0.5 text-gray-400" />
                          <span className="line-clamp-1">{m.employmentStatus}</span>
                        </p>
                      )}
                      {m.contactNos && (
                        <p className="flex items-center gap-2">
                          <Phone size={13} className="shrink-0 text-gray-400" />
                          <span className="truncate">{m.contactNos}</span>
                        </p>
                      )}
                      {m.emailIds && (
                        <p className="flex items-center gap-2 min-w-0" onClick={(e) => e.stopPropagation()}>
                          <Mail size={13} className="shrink-0 text-gray-400" />
                          <a
                            href={`mailto:${m.emailIds.split(',')[0].trim()}`}
                            className="truncate hover:underline"
                            style={{ color: theme.primary }}
                          >
                            {m.emailIds}
                          </a>
                        </p>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        )}

        {/* Numbered Pagination */}
        {!loading && totalPages > 1 && (
          <div className="mt-7 flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => goToPage(Math.max(1, safePage - 1))}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-gray-200 disabled:opacity-40 hover:bg-gray-50 cursor-pointer"
            >
              <ChevronLeft size={14} />
              Prev
            </button>

            {pageNumbers.map((num, idx) => {
              const prevNum = pageNumbers[idx - 1]
              const showEllipsis = prevNum && num - prevNum > 1
              return (
                <span key={num} className="inline-flex items-center gap-1.5">
                  {showEllipsis && <span className="px-1.5 text-gray-400 text-xs">…</span>}
                  <button
                    type="button"
                    onClick={() => goToPage(num)}
                    className={`min-w-[34px] h-[34px] px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      num === safePage
                        ? 'text-white shadow-xs'
                        : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                    }`}
                    style={num === safePage ? { backgroundColor: theme.primary } : undefined}
                  >
                    {num}
                  </button>
                </span>
              )
            })}

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => goToPage(Math.min(totalPages, safePage + 1))}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-gray-200 disabled:opacity-40 hover:bg-gray-50 cursor-pointer"
            >
              Next
              <ChevronRight size={14} />
            </button>
          </div>
        )}
      </main>

      <PublicFooter />

      {/* Member Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selected.name}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="px-6 py-5 flex items-center gap-4 relative"
              style={{ backgroundColor: theme.dark }}
            >
              {selected.photoUrl ? (
                <img
                  src={selected.photoUrl}
                  alt={selected.name}
                  className="w-24 h-24 rounded-2xl object-contain bg-white/95 p-0.5 border-2 shrink-0"
                  style={{ borderColor: theme.accent }}
                />
              ) : (
                <div
                  className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-bold shrink-0 border-2"
                  style={{ backgroundColor: theme.primaryLight, color: theme.primary, borderColor: theme.accent }}
                >
                  {selected.name?.charAt(0) ?? '?'}
                </div>
              )}
              <div className="min-w-0 text-white flex-1">
                <h2 className="font-bold text-lg leading-snug">{selected.name}</h2>
                <p className="text-xs text-white/75 mt-1">
                  {selected.batch ? `Batch ${selected.batch}` : ''}
                  {selected.discipline ? ` • ${selected.discipline}` : ''}
                  {selected.degree ? ` (${selected.degree})` : ''}
                </p>
                {selected.lmNo && (
                  <p className="text-xs font-semibold mt-1" style={{ color: theme.accent }}>
                    {selected.lmNo}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close member profile"
                className="absolute top-3 right-3 p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-3.5 text-sm text-gray-700">
              {selected.spouseName && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Spouse</p>
                  <p className="font-medium mt-0.5">{selected.spouseName}</p>
                </div>
              )}
              {selected.employmentStatus && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Affiliation / Employment
                  </p>
                  <p className="mt-0.5">{selected.employmentStatus}</p>
                </div>
              )}
              {selected.residentialAddress && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Residential Address
                  </p>
                  <p className="mt-0.5 leading-relaxed">{selected.residentialAddress}</p>
                </div>
              )}
              {selected.contactNos && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Contact Numbers</p>
                  <p className="mt-0.5 font-medium">{selected.contactNos}</p>
                </div>
              )}
              {selected.emailIds && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Email</p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {selected.emailIds.split(',').map((em) => {
                      const clean = em.trim()
                      return (
                        <a
                          key={clean}
                          href={`mailto:${clean}`}
                          className="text-xs font-medium px-2.5 py-1 rounded-full bg-rose-50 hover:underline"
                          style={{ color: theme.primary }}
                        >
                          {clean}
                        </a>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
