import { useState, useEffect, useMemo } from 'react'
import { Eye, Trash2, Calendar, Phone, Mail } from 'lucide-react'
import api from '../../api/axios'
import { theme } from '../../theme'
import { Modal, TextArea, SaveBar, PageHeader, AlertBanner, ConfirmDialog, useConfirm } from './ui'

const STATUS_META = {
  PENDING: { label: 'Pending', bg: '#fef3c7', text: '#92400e' },
  PROVISIONALLY_ALLOTTED: { label: 'Provisionally Allotted', bg: '#dbeafe', text: '#1e40af' },
  CONFIRMED: { label: 'Confirmed', bg: '#d1fae5', text: '#065f46' },
  CANCELLED: { label: 'Cancelled', bg: '#f3f4f6', text: '#4b5563' },
  REJECTED: { label: 'Rejected', bg: '#fee2e2', text: '#991b1b' },
}

export default function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [selected, setSelected] = useState(null)
  const [nextStatus, setNextStatus] = useState('PENDING')
  const [adminNotes, setAdminNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [banner, setBanner] = useState({ type: 'error', message: '' })

  const load = () => {
    setLoading(true)
    api
      .get('/admin/bookings')
      .then((r) => setBookings(r.data))
      .catch(() => setBanner({ type: 'error', message: 'Failed to load Guest House bookings.' }))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = useMemo(() => {
    if (!statusFilter) return bookings
    return bookings.filter((b) => b.status === statusFilter)
  }, [bookings, statusFilter])

  const openManage = (b) => {
    setSelected(b)
    setNextStatus(b.status)
    setAdminNotes(b.adminNotes ?? '')
  }

  const saveStatus = async () => {
    if (!selected) return
    setSaving(true)
    try {
      await api.put(`/admin/bookings/${selected.id}`, {
        status: nextStatus,
        adminNotes,
      })
      setSelected(null)
      setBanner({ type: 'success', message: `Booking ${selected.referenceCode} updated.` })
      load()
    } catch {
      setBanner({ type: 'error', message: 'Failed to update booking.' })
    } finally {
      setSaving(false)
    }
  }

  const { askConfirm, confirmDialogProps } = useConfirm()

  const del = (id, ref, memberName) => {
    askConfirm({
      title: 'Delete Guest House Booking?',
      message: 'This will permanently remove the booking requisition record. This action cannot be undone.',
      itemLabel: memberName ? `${memberName} • ${ref}` : ref,
      confirmLabel: 'Delete Booking',
      onConfirm: async () => {
        try {
          await api.delete(`/admin/bookings/${id}`)
          setBanner({ type: 'success', message: `Booking ${ref} deleted.` })
          load()
        } catch {
          setBanner({ type: 'error', message: 'Failed to delete booking.' })
        }
      },
    })
  }

  return (
    <div>
      <PageHeader
        title="Guest House Bookings"
        subtitle={`${bookings.length} total requisition${bookings.length !== 1 ? 's' : ''}`}
      />

      <AlertBanner
        type={banner.type}
        message={banner.message}
        onClose={() => setBanner({ type: 'error', message: '' })}
      />

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2 mb-4">
        {['', ...Object.keys(STATUS_META)].map((st) => {
          const active = statusFilter === st
          return (
            <button
              key={st || 'ALL'}
              type="button"
              onClick={() => setStatusFilter(st)}
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer"
              style={
                active
                  ? { backgroundColor: theme.primary, color: '#fff' }
                  : { backgroundColor: '#fff', color: theme.dark, border: '1px solid #e5e7eb' }
              }
            >
              {st ? STATUS_META[st].label : `All (${bookings.length})`}
            </button>
          )
        })}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr style={{ backgroundColor: theme.dark }}>
                <th className="px-4 py-3 text-xs font-bold text-white text-left">Ref &amp; Member</th>
                <th className="px-4 py-3 text-xs font-bold text-white text-left">Stay Dates</th>
                <th className="px-4 py-3 text-xs font-bold text-white text-left">Requirement &amp; Tariff</th>
                <th className="px-4 py-3 text-xs font-bold text-white text-left">Status</th>
                <th className="px-4 py-3 text-xs font-bold text-white text-right w-24">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-gray-400">
                    Loading bookings…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-gray-400">
                    No Guest House booking requests yet.
                  </td>
                </tr>
              ) : (
                filtered.map((b) => {
                  const st = STATUS_META[b.status] || STATUS_META.PENDING
                  return (
                    <tr key={b.id} className="hover:bg-rose-50/30">
                      <td className="px-4 py-3">
                        <p className="font-mono text-xs font-bold" style={{ color: theme.primary }}>
                          {b.referenceCode}
                        </p>
                        <p className="font-semibold text-sm" style={{ color: theme.dark }}>
                          {b.memberName} {b.batch ? `(${b.batch})` : ''}
                        </p>
                        <p className="text-xs text-gray-500">
                          {b.mobile} • {b.email}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-700">
                        <p className="flex items-center gap-1.5 font-medium">
                          <Calendar size={12} style={{ color: theme.primary }} />
                          {b.arrivalDate || '—'} → {b.departureDate || '—'}
                        </p>
                        <p className="text-gray-500 mt-0.5">
                          {b.totalDays || 1} day{(b.totalDays || 1) > 1 ? 's' : ''} • {b.personsCount || 1} person(s)
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-700">
                        <p className="font-medium">
                          {b.bookingType === 'full' ? 'Full Guest House' : `${b.roomsCount || 1} Room(s)`}
                          {b.isSponsored ? ' (Sponsored)' : ''}
                        </p>
                        <p className="text-gray-500 mt-0.5">
                          Est. Tariff:{' '}
                          {b.estimatedAmount !== null && b.estimatedAmount !== undefined
                            ? `₹${Number(b.estimatedAmount).toLocaleString('en-IN')}`
                            : 'N/A'}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap"
                          style={{ backgroundColor: st.bg, color: st.text }}
                        >
                          {st.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openManage(b)}
                            aria-label={`Inspect booking ${b.referenceCode}`}
                            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-600 cursor-pointer"
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => del(b.id, b.referenceCode, b.memberName)}
                            aria-label={`Delete booking ${b.referenceCode}`}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <Modal title={`Manage Booking — ${selected.referenceCode}`} onClose={() => setSelected(null)}>
          <div className="space-y-4 text-sm">
            <div className="rounded-xl bg-gray-50 border border-gray-200 p-4 space-y-1.5 text-xs">
              <p className="font-bold text-sm" style={{ color: theme.dark }}>
                {selected.memberName} {selected.lmNo ? `(${selected.lmNo})` : ''}
              </p>
              <p className="text-gray-600">
                Batch: {selected.batch || '—'} • Discipline: {selected.discipline || '—'} • Category: {selected.category}
              </p>
              <p className="flex items-center gap-2 text-gray-700 pt-1">
                <Phone size={12} /> {selected.mobile} • <Mail size={12} /> {selected.email}
              </p>
              {selected.isSponsored && (
                <p className="text-amber-800 bg-amber-50 px-2.5 py-1 rounded mt-1">
                  Sponsored Guest: {selected.guestName || '—'} ({selected.guestMobile || '—'}) • Total Guests:{' '}
                  {selected.totalGuests || '—'}
                </p>
              )}
              <p className="text-gray-700 pt-1">
                Stay: <strong>{selected.arrivalDate}</strong> to <strong>{selected.departureDate}</strong> (
                {selected.totalDays} days) •{' '}
                {selected.bookingType === 'full' ? 'Full Guest House' : `${selected.roomsCount} Room(s)`} • Est. ₹
                {selected.estimatedAmount?.toLocaleString('en-IN') ?? '0'}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Booking Status</label>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                {Object.entries(STATUS_META).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <TextArea
              label="Secretary / GH In-Charge Notes (e.g. Room allotted, payment receipt verified)"
              value={adminNotes}
              onChange={setAdminNotes}
              rows={3}
            />
          </div>
          <SaveBar onCancel={() => setSelected(null)} onSave={saveStatus} saving={saving} />
        </Modal>
      )}
      <ConfirmDialog {...confirmDialogProps} />
    </div>
  )
}
