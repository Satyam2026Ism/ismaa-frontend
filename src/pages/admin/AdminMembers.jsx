import { useState, useEffect, useMemo, useRef } from 'react'
import {
  Pencil,
  Trash2,
  Search,
  Upload,
  Download,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react'
import api from '../../api/axios'
import { theme } from '../../theme'
import { Modal, Field, UploadField, SaveBar, PageHeader, AlertBanner, ConfirmDialog, useConfirm } from './ui'
import { validateName, validateEmailList, validateBatch, validatePhone, validateUrlOrUpload } from '../../utils/validation'

const PAGE_SIZE = 25

const EMPTY = {
  slNo: '',
  name: '',
  lmNo: '',
  batch: '',
  discipline: '',
  degree: '',
  residentialAddress: '',
  contactNos: '',
  emailIds: '',
  spouseName: '',
  employmentStatus: '',
  memberCategory: 'life',
  passedAway: false,
  photoUrl: '',
}

const CAT_BADGES = {
  life: { label: 'Life Member', bg: theme.primary, text: '#fff' },
  annual: { label: 'Annual Member', bg: theme.accent, text: theme.dark },
  non: { label: 'Non Member', bg: '#e5e7eb', text: '#4b5563' },
}

export default function AdminMembers() {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [editId, setEditId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [formErr, setFormErr] = useState('')
  const [importing, setImporting] = useState(false)
  const [banner, setBanner] = useState({ type: 'error', message: '' })

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)

  const csvInputRef = useRef()
  const { askConfirm, confirmDialogProps } = useConfirm()

  const load = () => {
    setLoading(true)
    api
      .get('/admin/members')
      .then((r) => setMembers(r.data))
      .catch(() => setBanner({ type: 'error', message: 'Failed to load members.' }))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return members.filter((m) => {
      if (categoryFilter && (m.memberCategory || '').toLowerCase() !== categoryFilter) {
        return false
      }
      if (statusFilter === 'active' && m.passedAway) return false
      if (statusFilter === 'deceased' && !m.passedAway) return false
      if (!q) return true
      return (
        (m.name || '').toLowerCase().includes(q) ||
        (m.lmNo || '').toLowerCase().includes(q) ||
        (m.emailIds || '').toLowerCase().includes(q) ||
        (m.discipline || '').toLowerCase().includes(q) ||
        String(m.batch || '').includes(q)
      )
    })
  }, [members, search, categoryFilter, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paged = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE
    return filtered.slice(start, start + PAGE_SIZE)
  }, [filtered, safePage])

  const openAdd = () => {
    setForm(EMPTY)
    setFormErr('')
    setEditId(null)
    setOpen(true)
  }

  const openEdit = (m) => {
    setForm({
      ...EMPTY,
      ...m,
      slNo: m.slNo ?? '',
      batch: m.batch ?? '',
      passedAway: m.passedAway ?? false,
    })
    setFormErr('')
    setEditId(m.id)
    setOpen(true)
  }

  const save = async () => {
    const errMsg =
      validateName(form.name, 'Member Name') ||
      validateBatch(form.batch) ||
      validateEmailList(form.emailIds) ||
      (form.contactNos?.trim() && !/\d{6,}/.test(form.contactNos) ? 'Contact numbers must contain valid digits.' : null) ||
      validateUrlOrUpload(form.photoUrl, { label: 'Photo URL' })
    if (errMsg) {
      setFormErr(errMsg)
      return
    }
    setFormErr('')
    setSaving(true)
    try {
      const body = {
        ...form,
        slNo: form.slNo === '' ? null : Number(form.slNo),
        batch: form.batch === '' ? null : Number(form.batch),
      }
      if (editId) await api.put(`/admin/members/${editId}`, body)
      else await api.post('/admin/members', body)
      setOpen(false)
      setBanner({ type: 'success', message: editId ? 'Member updated.' : 'Member added.' })
      load()
    } catch (err) {
      setFormErr(err.response?.data?.message || 'Failed to save member.')
    } finally {
      setSaving(false)
    }
  }

  const del = (m) => {
    askConfirm({
      title: 'Delete Alumni Member?',
      message: 'This will remove the member from the alumni directory. This action cannot be undone.',
      previewImage: m.photoUrl,
      itemLabel: [m.name, m.lmNo, m.batch ? `Batch ${m.batch}` : ''].filter(Boolean).join(' • '),
      confirmLabel: 'Delete Member',
      onConfirm: async () => {
        try {
          await api.delete(`/admin/members/${m.id}`)
          setBanner({ type: 'success', message: 'Member deleted.' })
          load()
        } catch {
          setBanner({ type: 'error', message: 'Failed to delete member.' })
        }
      },
    })
  }

  const handleCsvUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImporting(true)
    setBanner({ type: 'error', message: '' })
    try {
      const fd = new FormData()
      fd.append('file', file)
      const { data } = await api.post('/admin/members/import', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setBanner({
        type: 'success',
        message: `CSV import complete: ${data.imported} added, ${data.updated} updated, ${data.skipped} skipped.`,
      })
      load()
    } catch (err) {
      setBanner({
        type: 'error',
        message: err.response?.data?.message || 'CSV import failed.',
      })
    } finally {
      setImporting(false)
      e.target.value = ''
    }
  }

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const exportCsv = () => {
    const cols = [
      'sl_no', 'name', 'lm_no', 'batch', 'discipline', 'degree',
      'residential_address', 'contact_nos', 'email_ids', 'spouse_name',
      'employment_status', 'member_category', 'passed_away', 'photo_url',
    ]
    const esc = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`
    const lines = [cols.join(',')]
    for (const m of filtered) {
      lines.push(
        [
          m.slNo, m.name, m.lmNo, m.batch, m.discipline, m.degree,
          m.residentialAddress, m.contactNos, m.emailIds, m.spouseName,
          m.employmentStatus, m.memberCategory, m.passedAway ? 'true' : 'false', m.photoUrl,
        ]
          .map(esc)
          .join(',')
      )
    }
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'ismaa-members-export.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <PageHeader
        title="Members"
        subtitle={`${members.length} total • ${filtered.length} matching`}
        onAdd={openAdd}
        addLabel="Add Member"
        extraActions={
          <>
            <button
              type="button"
              onClick={exportCsv}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
              style={{ color: theme.dark }}
            >
              <Download size={15} />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => csvInputRef.current?.click()}
              disabled={importing}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
              style={{ color: theme.dark }}
            >
              <Upload size={15} />
              {importing ? 'Importing…' : 'Import CSV'}
            </button>
            <input
              ref={csvInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={handleCsvUpload}
            />
          </>
        }
      />

      <AlertBanner
        type={banner.type}
        message={banner.message}
        onClose={() => setBanner({ type: 'error', message: '' })}
      />

      {/* Search & Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative sm:col-span-2">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          />
          <input
            type="text"
            placeholder="Search name, LM no, batch, discipline…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            className="w-full border border-gray-300 rounded-lg pl-9 pr-8 py-2 text-sm focus:outline-none focus:ring-2"
            style={{ '--tw-ring-color': theme.primary }}
          />
          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setSearch('')
                setPage(1)
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value)
            setPage(1)
          }}
          aria-label="Filter by category"
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white whitespace-nowrap"
        >
          <option value="">All Categories</option>
          <option value="life">Life Member</option>
          <option value="annual">Annual Member</option>
          <option value="non">Non Member</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value)
            setPage(1)
          }}
          aria-label="Filter by status"
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white whitespace-nowrap"
        >
          <option value="">All Statuses</option>
          <option value="active">Active Only</option>
          <option value="deceased">In Memoriam</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr style={{ backgroundColor: theme.dark }}>
                <th className="px-3 py-3 text-xs font-bold text-white text-center w-12">Sl</th>
                <th className="px-3 py-3 text-xs font-bold text-white text-left">Member</th>
                <th className="hidden md:table-cell px-3 py-3 text-xs font-bold text-white text-left">Batch &amp; Branch</th>
                <th className="hidden lg:table-cell px-3 py-3 text-xs font-bold text-white text-left">Category</th>
                <th className="px-3 py-3 text-xs font-bold text-white text-right w-20">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-gray-400">
                    Loading members…
                  </td>
                </tr>
              ) : paged.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-gray-400">
                    No members match the current search.
                  </td>
                </tr>
              ) : (
                paged.map((m, i) => {
                  const cat = CAT_BADGES[(m.memberCategory || '').toLowerCase()]
                  return (
                    <tr
                      key={m.id}
                      style={{ backgroundColor: i % 2 === 1 ? '#fdf7f8' : '#fff' }}
                      className="hover:bg-rose-50/40"
                    >
                      <td className="px-3 py-2.5 text-center text-gray-500 text-xs">
                        {m.slNo ?? '—'}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2.5">
                          {m.photoUrl ? (
                            <img
                              src={m.photoUrl}
                              alt={m.name}
                              className="w-9 h-9 rounded-full object-cover object-top shrink-0 border border-gray-200"
                            />
                          ) : (
                            <div
                              className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                              style={{ backgroundColor: theme.primaryLight, color: theme.primary }}
                            >
                              {m.name?.charAt(0) ?? '?'}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold text-sm truncate max-w-[190px] xl:max-w-[260px]" style={{ color: theme.dark }}>
                              {m.name ?? '—'}
                            </p>
                            <p className="text-xs text-gray-400 truncate max-w-[190px] xl:max-w-[260px]">
                              {m.lmNo ?? 'No LM No'}
                              {m.emailIds ? ` • ${m.emailIds}` : ''}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="hidden md:table-cell px-3 py-2.5 text-xs">
                        <p className="font-medium text-gray-800 whitespace-nowrap">
                          {m.batch ?? '—'}
                          {m.degree ? ` • ${m.degree}` : ''}
                        </p>
                        <p className="text-gray-500 truncate max-w-[170px]">{m.discipline ?? '—'}</p>
                      </td>
                      <td className="hidden lg:table-cell px-3 py-2.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {cat ? (
                            <span
                              className="text-xs font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap"
                              style={{ backgroundColor: cat.bg, color: cat.text }}
                            >
                              {cat.label}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-500">{m.memberCategory ?? '—'}</span>
                          )}
                          {m.passedAway && (
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-200 text-gray-700 whitespace-nowrap">
                              In Memoriam
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(m)}
                            aria-label={`Edit ${m.name}`}
                            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-600 cursor-pointer"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => del(m)}
                            aria-label={`Delete ${m.name}`}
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

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-xs text-gray-600">
          <span>
            Page {safePage} of {totalPages} ({filtered.length} results)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-gray-200 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft size={13} />
              Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-gray-200 disabled:opacity-40 cursor-pointer"
            >
              Next
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      )}

      {/* Modal */}
      {open && (
        <Modal title={editId ? 'Edit Member' : 'Add Member'} onClose={() => setOpen(false)} wide>
          <AlertBanner type="error" message={formErr} onClose={() => setFormErr('')} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Sl No" type="number" value={form.slNo} onChange={(v) => set('slNo', v)} />
            <Field label="Name *" value={form.name} onChange={(v) => set('name', v)} />
            <Field label="LM No" value={form.lmNo} onChange={(v) => set('lmNo', v)} />
            <Field label="Batch" type="number" value={form.batch} onChange={(v) => set('batch', v)} />
            <Field label="Discipline" value={form.discipline} onChange={(v) => set('discipline', v)} />
            <Field label="Degree" value={form.degree} onChange={(v) => set('degree', v)} />
            <Field label="Contact Nos" value={form.contactNos} onChange={(v) => set('contactNos', v)} />
            <Field label="Email IDs" value={form.emailIds} onChange={(v) => set('emailIds', v)} />
            <Field label="Spouse Name" value={form.spouseName} onChange={(v) => set('spouseName', v)} />
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Member Category</label>
              <select
                value={form.memberCategory ?? ''}
                onChange={(e) => set('memberCategory', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                <option value="life">Life Member</option>
                <option value="annual">Annual Member</option>
                <option value="non">Non Member</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <Field
                label="Residential Address"
                value={form.residentialAddress}
                onChange={(v) => set('residentialAddress', v)}
              />
            </div>
            <div className="sm:col-span-2">
              <Field
                label="Employment Status"
                value={form.employmentStatus}
                onChange={(v) => set('employmentStatus', v)}
              />
            </div>
            <div className="sm:col-span-2">
              <UploadField label="Member Photo" value={form.photoUrl} onChange={(v) => set('photoUrl', v)} />
            </div>
            <div className="sm:col-span-2 flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="passedAway"
                checked={!!form.passedAway}
                onChange={(e) => set('passedAway', e.target.checked)}
                className="w-4 h-4 accent-primary"
              />
              <label htmlFor="passedAway" className="text-sm text-gray-700">
                Passed Away (hidden from public directory)
              </label>
            </div>
          </div>
          <SaveBar onCancel={() => setOpen(false)} onSave={save} saving={saving} />
        </Modal>
      )}
      <ConfirmDialog {...confirmDialogProps} />
    </div>
  )
}
