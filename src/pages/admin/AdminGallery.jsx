import { useState, useEffect } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import api from '../../api/axios'
import { theme } from '../../theme'
import { Modal, Field, UploadField, SaveBar, PageHeader, AlertBanner, ConfirmDialog, useConfirm } from './ui'
import { validateUrlOrUpload } from '../../utils/validation'

const EMPTY = { imageUrl: '', caption: '' }

export default function AdminGallery() {
  const [images, setImages] = useState([])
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
      .get('/admin/gallery')
      .then((r) => setImages(r.data))
      .catch(() => setBanner({ type: 'error', message: 'Failed to load gallery images.' }))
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

  const openEdit = (img) => {
    setForm({ imageUrl: img.imageUrl ?? '', caption: img.caption ?? '' })
    setFormErr('')
    setEditId(img.id)
    setOpen(true)
  }

  const save = async () => {
    const imgErr = validateUrlOrUpload(form.imageUrl, { required: true, label: 'Image' })
    if (imgErr) {
      setFormErr(imgErr)
      return
    }
    setFormErr('')
    setSaving(true)
    try {
      if (editId) await api.put(`/admin/gallery/${editId}`, form)
      else await api.post('/admin/gallery', form)
      setOpen(false)
      setForm(EMPTY)
      setBanner({ type: 'success', message: editId ? 'Gallery photo updated.' : 'Gallery photo added.' })
      load()
    } catch {
      setFormErr('Failed to save gallery photo.')
    } finally {
      setSaving(false)
    }
  }

  const del = (img) => {
    askConfirm({
      title: 'Delete Gallery Image?',
      message: 'Are you sure you want to remove this photo from the gallery? This action cannot be undone.',
      previewImage: img.imageUrl,
      itemLabel: img.caption || 'Gallery photo',
      confirmLabel: 'Delete Image',
      onConfirm: async () => {
        try {
          await api.delete(`/admin/gallery/${img.id}`)
          setBanner({ type: 'success', message: 'Gallery photo deleted.' })
          load()
        } catch {
          setBanner({ type: 'error', message: 'Failed to delete gallery photo.' })
        }
      },
    })
  }

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  return (
    <div>
      <PageHeader
        title="Gallery"
        subtitle={`${images.length} image${images.length !== 1 ? 's' : ''}`}
        onAdd={openAdd}
        addLabel="Add Image"
      />

      <AlertBanner
        type={banner.type}
        message={banner.message}
        onClose={() => setBanner({ type: 'error', message: '' })}
      />

      {loading ? (
        <p className="text-gray-400">Loading…</p>
      ) : images.length === 0 ? (
        <p className="text-gray-400">No gallery images yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {images.map((img) => (
            <div key={img.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs flex flex-col">
              <div className="aspect-[4/3] bg-gray-100 overflow-hidden">
                <img
                  src={img.imageUrl}
                  alt={img.caption || 'Gallery'}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="p-3 flex items-center justify-between gap-2">
                <p className="text-xs font-medium truncate" style={{ color: theme.dark }}>
                  {img.caption || '(no caption)'}
                </p>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(img)}
                    aria-label={`Edit ${img.caption || 'gallery image'}`}
                    className="p-1.5 rounded hover:bg-gray-100 text-gray-500 cursor-pointer"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => del(img)}
                    aria-label={`Delete ${img.caption || 'gallery image'}`}
                    className="p-1.5 rounded hover:bg-red-50 text-red-500 cursor-pointer"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {open && (
        <Modal title={editId ? 'Edit Gallery Image' : 'Add Gallery Image'} onClose={() => setOpen(false)}>
          <AlertBanner type="error" message={formErr} onClose={() => setFormErr('')} />
          <div className="space-y-3">
            <UploadField label="Image" value={form.imageUrl} onChange={(v) => set('imageUrl', v)} />
            <Field label="Caption (optional)" value={form.caption} onChange={(v) => set('caption', v)} />
          </div>
          <SaveBar onCancel={() => setOpen(false)} onSave={save} saving={saving} />
        </Modal>
      )}
      <ConfirmDialog {...confirmDialogProps} />
    </div>
  )
}
