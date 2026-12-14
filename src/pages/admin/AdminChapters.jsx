import { useState, useEffect } from 'react'
import { Pencil, Trash2, MapPin } from 'lucide-react'
import api from '../../api/axios'
import { theme } from '../../theme'
import { Modal, Field, UploadField, SaveBar, PageHeader, AlertBanner, ConfirmDialog, useConfirm } from './ui'
import { isValidEmail, validateUrlOrUpload } from '../../utils/validation'

const EMPTY = { name: '', address: '', website: '', email: '', contactNo: '', photoUrl: '', displayOrder: '' }

export default function AdminChapters() {
  const [chapters, setChapters] = useState([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [editId, setEditId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [formErr, setFormErr] = useState('')
  const [banner, setBanner] = useState({ type: 'error', message: '' })
  const { askConfirm, confirmDialogProps } = useConfirm()

  const load = () => {
    setLoading(true)
    api
      .get('/admin/chapters')
      .then((r) => setChapters(r.data))
      .catch(() => setBanner({ type: 'error', message: 'Failed to load chapters.' }))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const openAdd = () => {
    setForm(EMPTY)
    setFormErr('')
    setEditId(null)
    setOpen(true)
  }
  const openEdit = (c) => {
    setForm({ ...EMPTY, ...c, displayOrder: c.displayOrder ?? '' })
    setFormErr('')
    setEditId(c.id)
    setOpen(true)
  }

  const save = async () => {
    if (!form.name?.trim()) {
      setFormErr('Chapter name is required.')
      return
    }
    if (form.email?.trim() && !isValidEmail(form.email)) {
      setFormErr('Please enter a valid chapter email address.')
      return
    }
    const webErr = validateUrlOrUpload(form.website, { label: 'Website' })
    if (webErr && form.website?.trim() && !/^https?:\/\//i.test(form.website.trim())) {
      setFormErr('Website URL must start with https:// or http://.')
      return
    }
    const photoErr = validateUrlOrUpload(form.photoUrl, { label: 'Photo' })
    if (photoErr) {
      setFormErr(photoErr)
      return
    }
    setFormErr('')
    setSaving(true)
    try {
      const body = { ...form, displayOrder: form.displayOrder === '' ? null : Number(form.displayOrder) }
      if (editId) await api.put(`/admin/chapters/${editId}`, body)
      else await api.post('/admin/chapters', body)
      setOpen(false)
      setBanner({ type: 'success', message: editId ? 'Chapter updated.' : 'Chapter added.' })
      load()
    } catch (err) {
      setFormErr(err.response?.data?.message || 'Failed to save chapter.')
    } finally {
      setSaving(false)
    }
  }

  const del = (chapter) => {
    askConfirm({
      title: 'Delete Chapter?',
      message: 'Are you sure you want to permanently remove this chapter listing? This action cannot be undone.',
      previewImage: chapter.photoUrl,
      itemLabel: chapter.name || `Chapter #${chapter.id}`,
      confirmLabel: 'Delete Chapter',
      onConfirm: async () => {
        try {
          await api.delete(`/admin/chapters/${chapter.id}`)
          setBanner({ type: 'success', message: 'Chapter deleted.' })
          load()
        } catch {
          setBanner({ type: 'error', message: 'Failed to delete chapter.' })
        }
      },
    })
  }

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  return (
    <div>
      <PageHeader
        title="Chapters"
        subtitle={`${chapters.length} chapter${chapters.length !== 1 ? 's' : ''}`}
        onAdd={openAdd}
        addLabel="Add Chapter"
      />

      <AlertBanner
        type={banner.type}
        message={banner.message}
        onClose={() => setBanner({ type: 'error', message: '' })}
      />

      {loading ? (
        <p className="text-gray-400">Loading…</p>
      ) : chapters.length === 0 ? (
        <p className="text-gray-400">No chapters yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {chapters.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs flex flex-col"
            >
              {c.photoUrl ? (
                <img src={c.photoUrl} alt={c.name} className="w-full h-36 object-cover" />
              ) : (
                <div className="w-full h-32 flex items-center justify-center" style={{ backgroundColor: `${theme.primary}12` }}>
                  <MapPin size={32} style={{ color: theme.primary, opacity: 0.6 }} />
                </div>
              )}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-sm mb-1" style={{ color: theme.dark }}>
                    {c.name}
                  </h3>
                  {c.address && <p className="text-xs text-gray-500 line-clamp-2">{c.address}</p>}
                  {c.email && <p className="text-xs text-gray-500 truncate mt-1">{c.email}</p>}
                  {c.website && <p className="text-xs text-gray-500 truncate">{c.website}</p>}
                </div>
                <div className="flex gap-2 mt-4">
                  <button
                    type="button"
                    onClick={() => openEdit(c)}
                    aria-label={`Edit ${c.name}`}
                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-lg border border-gray-300 hover:bg-gray-50 cursor-pointer"
                  >
                    <Pencil size={12} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => del(c)}
                    aria-label={`Delete ${c.name}`}
                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 size={12} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {open && (
        <Modal title={editId ? 'Edit Chapter' : 'Add Chapter'} onClose={() => setOpen(false)}>
          <AlertBanner type="error" message={formErr} onClose={() => setFormErr('')} />
          <div className="space-y-3">
            <Field label="Name *" value={form.name} onChange={(v) => set('name', v)} />
            <Field label="Address" value={form.address} onChange={(v) => set('address', v)} />
            <Field label="Website" value={form.website} onChange={(v) => set('website', v)} />
            <Field label="Email" value={form.email} onChange={(v) => set('email', v)} />
            <Field label="Contact No" value={form.contactNo} onChange={(v) => set('contactNo', v)} />
            <Field label="Display Order" type="number" value={form.displayOrder} onChange={(v) => set('displayOrder', v)} />
            <UploadField label="Photo" value={form.photoUrl} onChange={(v) => set('photoUrl', v)} />
          </div>
          <SaveBar onCancel={() => setOpen(false)} onSave={save} saving={saving} />
        </Modal>
      )}
      <ConfirmDialog {...confirmDialogProps} />
    </div>
  )
}
