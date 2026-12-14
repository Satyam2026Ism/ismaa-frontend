import { useState, useEffect, useMemo } from 'react'
import { Pencil, Trash2, Plus, ChevronDown, ChevronUp } from 'lucide-react'
import api from '../../api/axios'
import { theme } from '../../theme'
import { Modal, Field, TextArea, UploadField, SaveBar, AlertBanner, ConfirmDialog, useConfirm } from './ui'
import { isValidEmail, validateUrlOrUpload } from '../../utils/validation'

function Tab({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
      style={active ? { backgroundColor: theme.primary, color: '#fff' } : { color: theme.dark }}
    >
      {label}
    </button>
  )
}

const ABOUT_LABELS = {
  main: 'About the Chapter (Main)',
  history: 'Heritage & Legacy (History)',
  vision: 'Vision & Mission (Vision)',
}

// ── Carousel ──────────────────────────────────────────────────
function CarouselTab({ askConfirm }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ imageUrl: '', caption: '', displayOrder: '' })
  const [editId, setEditId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [formErr, setFormErr] = useState('')
  const [banner, setBanner] = useState({ type: 'error', message: '' })

  const load = () => {
    setLoading(true)
    api
      .get('/admin/carousel')
      .then((r) => setItems(r.data))
      .catch(() => setBanner({ type: 'error', message: 'Failed to load carousel slides.' }))
      .finally(() => setLoading(false))
  }
  useEffect(() => {
    load()
  }, [])

  const openAdd = () => {
    setForm({ imageUrl: '', caption: '', displayOrder: '' })
    setEditId(null)
    setFormErr('')
    setOpen(true)
  }
  const openEdit = (c) => {
    setForm({ ...c, displayOrder: c.displayOrder ?? '' })
    setEditId(c.id)
    setFormErr('')
    setOpen(true)
  }

  const save = async () => {
    const imgErr = validateUrlOrUpload(form.imageUrl, { required: true, label: 'Slide image' })
    if (imgErr) {
      setFormErr(imgErr)
      return
    }
    setSaving(true)
    setFormErr('')
    try {
      const body = { ...form, displayOrder: form.displayOrder === '' ? null : Number(form.displayOrder) }
      if (editId) await api.put(`/admin/carousel/${editId}`, body)
      else await api.post('/admin/carousel', body)
      setOpen(false)
      setBanner({ type: 'success', message: editId ? 'Slide updated.' : 'Slide added.' })
      load()
    } catch (err) {
      setFormErr(err.response?.data?.message || 'Failed to save slide.')
    } finally {
      setSaving(false)
    }
  }

  const del = (slide) => {
    askConfirm({
      title: 'Delete Hero Slide?',
      message: 'Are you sure you want to remove this carousel slide from the Home page?',
      previewImage: slide.imageUrl,
      itemLabel: slide.caption || `Slide #${slide.id}`,
      confirmLabel: 'Delete Slide',
      onConfirm: async () => {
        try {
          await api.delete(`/admin/carousel/${slide.id}`)
          setBanner({ type: 'success', message: 'Slide deleted.' })
          load()
        } catch {
          setBanner({ type: 'error', message: 'Failed to delete slide.' })
        }
      },
    })
  }
  const set = (k, v) => {
    setFormErr('')
    setForm((f) => ({ ...f, [k]: v }))
  }

  return (
    <div>
      <AlertBanner type={banner.type} message={banner.message} onClose={() => setBanner({ type: 'error', message: '' })} />
      <div className="flex justify-end mb-4">
        <button
          type="button"
          onClick={openAdd}
          className="px-4 py-2 rounded-lg text-sm font-semibold text-white cursor-pointer"
          style={{ backgroundColor: theme.primary }}
        >
          + Add Slide
        </button>
      </div>
      {loading ? (
        <p className="text-gray-400 text-sm">Loading…</p>
      ) : items.length === 0 ? (
        <p className="text-gray-400 text-sm">No slides yet.</p>
      ) : (
        <div className="space-y-3">
          {items.map((c) => (
            <div key={c.id} className="flex items-center gap-4 bg-white rounded-xl border border-gray-200 p-3">
              {c.imageUrl && (
                <img src={c.imageUrl} alt={c.caption || 'Slide'} className="w-28 h-16 object-cover rounded-lg flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate" style={{ color: theme.dark }}>
                  {c.caption || '(no caption)'}
                </p>
                <p className="text-xs text-gray-400">Display Order: {c.displayOrder ?? '—'}</p>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(c)}
                  aria-label={`Edit slide ${c.caption || c.id}`}
                  className="p-1.5 rounded hover:bg-gray-100 text-gray-500 cursor-pointer"
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => del(c)}
                  aria-label={`Delete slide ${c.caption || c.id}`}
                  className="p-1.5 rounded hover:bg-red-50 text-red-500 cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {open && (
        <Modal title={editId ? 'Edit Slide' : 'Add Slide'} onClose={() => setOpen(false)}>
          <AlertBanner type="error" message={formErr} onClose={() => setFormErr('')} />
          <div className="space-y-3">
            <UploadField label="Image *" value={form.imageUrl} onChange={(v) => set('imageUrl', v)} />
            <Field label="Caption" value={form.caption} onChange={(v) => set('caption', v)} />
            <Field label="Display Order" type="number" value={form.displayOrder} onChange={(v) => set('displayOrder', v)} />
          </div>
          <SaveBar onCancel={() => setOpen(false)} onSave={save} saving={saving} />
        </Modal>
      )}
    </div>
  )
}

// ── About ─────────────────────────────────────────────────────
function AboutTab({ askConfirm }) {
  const [sections, setSections] = useState([])
  const [loading, setLoading] = useState(true)
  const [editId, setEditId] = useState(null)
  const [content, setContent] = useState('')
  const [saving, setSaving] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  const [newForm, setNewForm] = useState({ sectionKey: '', content: '' })
  const [formErr, setFormErr] = useState('')
  const [banner, setBanner] = useState({ type: 'error', message: '' })

  const load = () => {
    setLoading(true)
    api
      .get('/admin/about')
      .then((r) => setSections(r.data))
      .catch(() => setBanner({ type: 'error', message: 'Failed to load About sections.' }))
      .finally(() => setLoading(false))
  }
  useEffect(() => {
    load()
  }, [])

  const startEdit = (s) => {
    setEditId(s.id)
    setContent(s.content ?? '')
  }

  const saveEdit = async () => {
    if (!content.trim()) {
      setBanner({ type: 'error', message: 'Section content cannot be empty.' })
      return
    }
    setSaving(true)
    setBanner({ type: 'error', message: '' })
    try {
      await api.put(`/admin/about/${editId}`, { content: content.trim() })
      setEditId(null)
      setBanner({ type: 'success', message: 'Section updated.' })
      load()
    } catch (err) {
      setBanner({ type: 'error', message: err.response?.data?.message || 'Failed to update section.' })
    } finally {
      setSaving(false)
    }
  }

  const createNew = async () => {
    const key = newForm.sectionKey.trim()
    if (!key) {
      setFormErr('Section key is required.')
      return
    }
    if (!/^[a-zA-Z0-9_-]{2,50}$/.test(key)) {
      setFormErr('Section key must be 2–50 characters using letters, numbers, hyphens, or underscores.')
      return
    }
    if (!newForm.content.trim()) {
      setFormErr('Section content is required.')
      return
    }
    setSaving(true)
    setFormErr('')
    try {
      await api.post('/admin/about', { sectionKey: key, content: newForm.content.trim() })
      setAddOpen(false)
      setNewForm({ sectionKey: '', content: '' })
      setBanner({ type: 'success', message: 'About section added.' })
      load()
    } catch (err) {
      setFormErr(err.response?.data?.message || 'Failed to add section.')
    } finally {
      setSaving(false)
    }
  }

  const del = (s) => {
    askConfirm({
      title: 'Delete About Section?',
      message: 'Are you sure you want to remove this section from the Home page?',
      itemLabel: ABOUT_LABELS[s.sectionKey?.toLowerCase()] || s.sectionKey,
      confirmLabel: 'Delete Section',
      onConfirm: async () => {
        try {
          await api.delete(`/admin/about/${s.id}`)
          setBanner({ type: 'success', message: 'Section deleted.' })
          load()
        } catch {
          setBanner({ type: 'error', message: 'Failed to delete section.' })
        }
      },
    })
  }

  return (
    <div className="space-y-4">
      <AlertBanner type={banner.type} message={banner.message} onClose={() => setBanner({ type: 'error', message: '' })} />
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            setFormErr('')
            setAddOpen(true)
          }}
          className="px-4 py-2 rounded-lg text-sm font-semibold text-white cursor-pointer"
          style={{ backgroundColor: theme.primary }}
        >
          + Add Section
        </button>
      </div>

      {loading ? (
        <p className="text-gray-400 text-sm">Loading…</p>
      ) : (
        sections.map((s) => (
          <div key={s.id} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <p className="text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: theme.primary }}>
                  {ABOUT_LABELS[s.sectionKey?.toLowerCase()] || s.sectionKey}
                </p>
                {editId === s.id ? (
                  <textarea
                    rows={5}
                    value={content}
                    onChange={(e) => {
                      setContent(e.target.value)
                      if (banner.message) setBanner({ type: 'error', message: '' })
                    }}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2"
                    style={{ '--tw-ring-color': theme.primary }}
                  />
                ) : (
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {s.content || '(empty)'}
                  </p>
                )}
              </div>
              <div className="flex gap-1 shrink-0">
                {editId === s.id ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setEditId(null)}
                      className="px-3 py-1.5 text-xs rounded-lg border border-gray-300 hover:bg-gray-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={saveEdit}
                      disabled={saving}
                      className="px-3 py-1.5 text-xs rounded-lg text-white font-medium disabled:opacity-60 cursor-pointer"
                      style={{ backgroundColor: theme.primary }}
                    >
                      {saving ? '…' : 'Save'}
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => startEdit(s)}
                      aria-label={`Edit ${s.sectionKey} section`}
                      className="p-1.5 rounded hover:bg-gray-100 text-gray-500 cursor-pointer"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => del(s)}
                      aria-label={`Delete ${s.sectionKey} section`}
                      className="p-1.5 rounded hover:bg-red-50 text-red-500 cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))
      )}

      {addOpen && (
        <Modal title="Add About Section" onClose={() => setAddOpen(false)}>
          <AlertBanner type="error" message={formErr} onClose={() => setFormErr('')} />
          <div className="space-y-3">
            <Field
              label="Section Key * (e.g. objectives, legacy)"
              value={newForm.sectionKey}
              onChange={(v) => {
                setFormErr('')
                setNewForm((p) => ({ ...p, sectionKey: v }))
              }}
            />
            <TextArea
              label="Content *"
              rows={5}
              value={newForm.content}
              onChange={(v) => {
                setFormErr('')
                setNewForm((p) => ({ ...p, content: v }))
              }}
            />
          </div>
          <SaveBar onCancel={() => setAddOpen(false)} onSave={createNew} saving={saving} />
        </Modal>
      )}
    </div>
  )
}

// ── Committee ─────────────────────────────────────────────────
function CommitteeTab({ askConfirm }) {
  const [members, setMembers] = useState([])
  const [allMembers, setAllMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ memberId: '', post: '', displayOrder: '' })
  const [memberFilter, setMemberFilter] = useState('')
  const [editId, setEditId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [formErr, setFormErr] = useState('')
  const [banner, setBanner] = useState({ type: 'error', message: '' })

  const load = () => {
    setLoading(true)
    Promise.all([api.get('/admin/committee'), api.get('/admin/members')])
      .then(([cm, m]) => {
        setMembers(cm.data)
        setAllMembers(m.data)
      })
      .catch(() => setBanner({ type: 'error', message: 'Failed to load committee members.' }))
      .finally(() => setLoading(false))
  }
  useEffect(() => {
    load()
  }, [])

  const filteredMemberOptions = useMemo(() => {
    const q = memberFilter.trim().toLowerCase()
    if (!q) return allMembers
    return allMembers.filter(
      (m) =>
        (m.name || '').toLowerCase().includes(q) ||
        (m.lmNo || '').toLowerCase().includes(q) ||
        String(m.batch || '').includes(q)
    )
  }, [allMembers, memberFilter])

  const openAdd = () => {
    setForm({ memberId: '', post: '', displayOrder: '' })
    setMemberFilter('')
    setEditId(null)
    setFormErr('')
    setOpen(true)
  }
  const openEdit = (m) => {
    setForm({ memberId: m.memberId ?? '', post: m.post ?? '', displayOrder: m.displayOrder ?? '' })
    setMemberFilter('')
    setEditId(m.id)
    setFormErr('')
    setOpen(true)
  }

  const save = async () => {
    if (!form.memberId) {
      setFormErr('Please select a member from the directory.')
      return
    }
    if (!form.post.trim() || form.post.trim().length < 2) {
      setFormErr('Please enter a valid post / designation (at least 2 characters).')
      return
    }
    setSaving(true)
    setFormErr('')
    try {
      const body = {
        memberId: Number(form.memberId),
        post: form.post.trim(),
        displayOrder: form.displayOrder === '' ? null : Number(form.displayOrder),
      }
      if (editId) await api.put(`/admin/committee/${editId}`, body)
      else await api.post('/admin/committee', body)
      setOpen(false)
      setBanner({ type: 'success', message: editId ? 'Committee member updated.' : 'Committee member added.' })
      load()
    } catch (err) {
      setFormErr(err.response?.data?.message || 'Failed to save committee member.')
    } finally {
      setSaving(false)
    }
  }

  const del = (m) => {
    askConfirm({
      title: 'Remove Committee Member?',
      message: 'This removes the alumni from the Management Committee showcase (their directory record stays intact).',
      previewImage: m.photoUrl,
      itemLabel: m.post ? `${m.name} — ${m.post}` : m.name,
      confirmLabel: 'Remove',
      onConfirm: async () => {
        try {
          await api.delete(`/admin/committee/${m.id}`)
          setBanner({ type: 'success', message: 'Committee member removed.' })
          load()
        } catch {
          setBanner({ type: 'error', message: 'Failed to remove committee member.' })
        }
      },
    })
  }
  const set = (k, v) => {
    setFormErr('')
    setForm((f) => ({ ...f, [k]: v }))
  }

  return (
    <div>
      <AlertBanner type={banner.type} message={banner.message} onClose={() => setBanner({ type: 'error', message: '' })} />
      <div className="flex justify-end mb-4">
        <button
          type="button"
          onClick={openAdd}
          className="px-4 py-2 rounded-lg text-sm font-semibold text-white cursor-pointer"
          style={{ backgroundColor: theme.primary }}
        >
          + Add Committee Member
        </button>
      </div>
      {loading ? (
        <p className="text-gray-400 text-sm">Loading…</p>
      ) : members.length === 0 ? (
        <p className="text-gray-400 text-sm">No committee members yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((m) => (
            <div key={m.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3">
              {m.photoUrl ? (
                <img src={m.photoUrl} alt={m.name} className="w-12 h-12 rounded-full object-cover object-top flex-shrink-0 border border-gray-200" />
              ) : (
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold flex-shrink-0"
                  style={{ backgroundColor: theme.primaryLight, color: theme.primary }}
                >
                  {m.name?.charAt(0) ?? '?'}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate" style={{ color: theme.dark }}>
                  {m.name}
                </p>
                <p className="text-xs font-medium" style={{ color: theme.primary }}>
                  {m.post}
                </p>
                <p className="text-xs text-gray-400">
                  Order: {m.displayOrder ?? '—'} {m.batch ? `• Batch ${m.batch}` : ''}
                </p>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(m)}
                  aria-label={`Edit committee member ${m.name}`}
                  className="p-1.5 rounded hover:bg-gray-100 text-gray-500 cursor-pointer"
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => del(m)}
                  aria-label={`Remove committee member ${m.name}`}
                  className="p-1.5 rounded hover:bg-red-50 text-red-500 cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {open && (
        <Modal title={editId ? 'Edit Committee Member' : 'Add Committee Member'} onClose={() => setOpen(false)}>
          <AlertBanner type="error" message={formErr} onClose={() => setFormErr('')} />
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Search Member</label>
              <input
                type="text"
                value={memberFilter}
                onChange={(e) => setMemberFilter(e.target.value)}
                placeholder="Type name, LM no, or batch…"
                className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm mb-2"
              />
              <select
                value={form.memberId}
                onChange={(e) => set('memberId', e.target.value)}
                aria-label="Select member"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                <option value="">— Select Member ({filteredMemberOptions.length}) —</option>
                {filteredMemberOptions.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} {m.batch ? `[${m.batch}]` : ''} {m.lmNo ? `(${m.lmNo})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <Field label="Post / Designation *" value={form.post} onChange={(v) => set('post', v)} />
            <Field label="Display Order" type="number" value={form.displayOrder} onChange={(v) => set('displayOrder', v)} />
          </div>
          <SaveBar onCancel={() => setOpen(false)} onSave={save} saving={saving} />
        </Modal>
      )}
    </div>
  )
}

// ── Events ────────────────────────────────────────────────────
function EventsTab({ askConfirm }) {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', eventDate: '', displayOrder: '' })
  const [editId, setEditId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [expanded, setExpanded] = useState(null)
  const [imgForm, setImgForm] = useState({ imageUrl: '', caption: '' })
  const [imgSaving, setImgSaving] = useState(false)
  const [formErr, setFormErr] = useState('')
  const [banner, setBanner] = useState({ type: 'error', message: '' })

  const load = () => {
    setLoading(true)
    api
      .get('/admin/events')
      .then((r) => setEvents(r.data))
      .catch(() => setBanner({ type: 'error', message: 'Failed to load events.' }))
      .finally(() => setLoading(false))
  }
  useEffect(() => {
    load()
  }, [])

  const openAdd = () => {
    setForm({ title: '', description: '', eventDate: '', displayOrder: '' })
    setEditId(null)
    setFormErr('')
    setOpen(true)
  }
  const openEdit = (e) => {
    setForm({ title: e.title ?? '', description: e.description ?? '', eventDate: e.eventDate ?? '', displayOrder: e.displayOrder ?? '' })
    setEditId(e.id)
    setFormErr('')
    setOpen(true)
  }

  const save = async () => {
    if (!form.title.trim() || form.title.trim().length < 2) {
      setFormErr('Event title is required (at least 2 characters).')
      return
    }
    setSaving(true)
    setFormErr('')
    try {
      const body = { ...form, title: form.title.trim(), displayOrder: form.displayOrder === '' ? null : Number(form.displayOrder), eventDate: form.eventDate || null }
      if (editId) await api.put(`/admin/events/${editId}`, body)
      else await api.post('/admin/events', body)
      setOpen(false)
      setBanner({ type: 'success', message: editId ? 'Event updated.' : 'Event created.' })
      load()
    } catch (err) {
      setFormErr(err.response?.data?.message || 'Failed to save event.')
    } finally {
      setSaving(false)
    }
  }

  const del = (ev) => {
    askConfirm({
      title: 'Delete Event?',
      message: 'This will remove the event and all photos attached to it. This action cannot be undone.',
      itemLabel: ev.title,
      confirmLabel: 'Delete Event',
      onConfirm: async () => {
        try {
          await api.delete(`/admin/events/${ev.id}`)
          setBanner({ type: 'success', message: 'Event deleted.' })
          load()
        } catch {
          setBanner({ type: 'error', message: 'Failed to delete event.' })
        }
      },
    })
  }

  const addImage = async (eventId) => {
    const imgErr = validateUrlOrUpload(imgForm.imageUrl, { required: true, label: 'Event photo' })
    if (imgErr) {
      setBanner({ type: 'error', message: imgErr })
      return
    }
    setImgSaving(true)
    setBanner({ type: 'error', message: '' })
    try {
      await api.post(`/admin/events/${eventId}/images`, imgForm)
      setImgForm({ imageUrl: '', caption: '' })
      setBanner({ type: 'success', message: 'Event photo added.' })
      load()
    } catch (err) {
      setBanner({ type: 'error', message: err.response?.data?.message || 'Failed to add event photo.' })
    } finally {
      setImgSaving(false)
    }
  }

  const delImage = (img, eventTitle) => {
    askConfirm({
      title: 'Delete Event Photo?',
      message: 'Are you sure you want to delete this photo from the event?',
      previewImage: img.imageUrl,
      itemLabel: img.caption || eventTitle || 'Event photo',
      confirmLabel: 'Delete Photo',
      onConfirm: async () => {
        try {
          await api.delete(`/admin/events/images/${img.id}`)
          setBanner({ type: 'success', message: 'Event photo deleted.' })
          load()
        } catch {
          setBanner({ type: 'error', message: 'Failed to delete event photo.' })
        }
      },
    })
  }
  const set = (k, v) => {
    setFormErr('')
    setForm((f) => ({ ...f, [k]: v }))
  }

  return (
    <div>
      <AlertBanner type={banner.type} message={banner.message} onClose={() => setBanner({ type: 'error', message: '' })} />
      <div className="flex justify-end mb-4">
        <button
          type="button"
          onClick={openAdd}
          className="px-4 py-2 rounded-lg text-sm font-semibold text-white cursor-pointer"
          style={{ backgroundColor: theme.primary }}
        >
          + Add Event
        </button>
      </div>
      {loading ? (
        <p className="text-gray-400 text-sm">Loading…</p>
      ) : events.length === 0 ? (
        <p className="text-gray-400 text-sm">No events yet.</p>
      ) : (
        <div className="space-y-3">
          {events.map((ev) => (
            <div key={ev.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3">
                <button
                  type="button"
                  onClick={() => setExpanded(expanded === ev.id ? null : ev.id)}
                  className="flex-1 flex items-center gap-2 text-left min-w-0 cursor-pointer"
                >
                  <span className="font-semibold text-sm truncate" style={{ color: theme.dark }}>
                    {ev.title}
                  </span>
                  {ev.eventDate && <span className="text-xs text-gray-400 shrink-0">{ev.eventDate}</span>}
                  {expanded === ev.id ? (
                    <ChevronUp size={14} className="text-gray-400 shrink-0" />
                  ) : (
                    <ChevronDown size={14} className="text-gray-400 shrink-0" />
                  )}
                </button>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(ev)}
                    aria-label={`Edit event ${ev.title}`}
                    className="p-1.5 rounded hover:bg-gray-100 text-gray-500 cursor-pointer"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => del(ev)}
                    aria-label={`Delete event ${ev.title}`}
                    className="p-1.5 rounded hover:bg-red-50 text-red-500 cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {expanded === ev.id && (
                <div className="px-4 pb-4 border-t border-gray-100 pt-3">
                  {ev.description && <p className="text-sm text-gray-600 mb-3">{ev.description}</p>}

                  <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: theme.primary }}>
                    Images
                  </p>
                  <div className="flex flex-wrap gap-3 mb-4">
                    {ev.images?.map((img) => (
                      <div key={img.id} className="relative group border border-gray-200 rounded-lg overflow-hidden">
                        <img src={img.imageUrl} alt={img.caption || ev.title} className="w-28 h-20 object-cover" />
                        <button
                          type="button"
                          onClick={() => delImage(img, ev.title)}
                          aria-label="Delete event image"
                          className="absolute top-1 right-1 p-1 rounded bg-red-600 text-white cursor-pointer"
                        >
                          <Trash2 size={10} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2 items-end">
                    <div className="flex-1 min-w-[220px]">
                      <UploadField
                        label="Add Image"
                        value={imgForm.imageUrl}
                        onChange={(v) => {
                          if (banner.message) setBanner({ type: 'error', message: '' })
                          setImgForm((f) => ({ ...f, imageUrl: v }))
                        }}
                      />
                    </div>
                    <div className="w-44">
                      <Field label="Caption" value={imgForm.caption} onChange={(v) => setImgForm((f) => ({ ...f, caption: v }))} />
                    </div>
                    <button
                      type="button"
                      onClick={() => addImage(ev.id)}
                      disabled={imgSaving}
                      aria-label="Add image to event"
                      className="px-3 py-2 rounded-lg text-sm text-white font-medium disabled:opacity-60 cursor-pointer"
                      style={{ backgroundColor: theme.primary }}
                    >
                      {imgSaving ? '…' : <Plus size={16} />}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {open && (
        <Modal title={editId ? 'Edit Event' : 'Add Event'} onClose={() => setOpen(false)}>
          <AlertBanner type="error" message={formErr} onClose={() => setFormErr('')} />
          <div className="space-y-3">
            <Field label="Title *" value={form.title} onChange={(v) => set('title', v)} />
            <TextArea label="Description" value={form.description} onChange={(v) => set('description', v)} />
            <Field label="Event Date" type="date" value={form.eventDate} onChange={(v) => set('eventDate', v)} />
            <Field label="Display Order" type="number" value={form.displayOrder} onChange={(v) => set('displayOrder', v)} />
          </div>
          <SaveBar onCancel={() => setOpen(false)} onSave={save} saving={saving} />
        </Modal>
      )}
    </div>
  )
}

// ── Archives ──────────────────────────────────────────────────
function ArchivesTab({ askConfirm }) {
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({ imageUrl: '', caption: '', year: new Date().getFullYear() })
  const [saving, setSaving] = useState(false)
  const [formErr, setFormErr] = useState('')
  const [banner, setBanner] = useState({ type: 'error', message: '' })

  const load = () => {
    setLoading(true)
    api
      .get('/admin/archives')
      .then((r) => setImages(r.data))
      .catch(() => setBanner({ type: 'error', message: 'Failed to load archives.' }))
      .finally(() => setLoading(false))
  }
  useEffect(() => {
    load()
  }, [])

  const openAdd = () => {
    setForm({ imageUrl: '', caption: '', year: new Date().getFullYear() })
    setEditId(null)
    setFormErr('')
    setOpen(true)
  }

  const openEdit = (img) => {
    setForm({ imageUrl: img.imageUrl ?? '', caption: img.caption ?? '', year: img.year ?? new Date().getFullYear() })
    setEditId(img.id)
    setFormErr('')
    setOpen(true)
  }

  const save = async () => {
    const imgErr = validateUrlOrUpload(form.imageUrl, { required: true, label: 'Archive image' })
    if (imgErr) {
      setFormErr(imgErr)
      return
    }
    const yrStr = String(form.year ?? '').trim()
    const yr = Number(yrStr)
    const maxYear = new Date().getFullYear() + 1
    if (!/^\d{4}$/.test(yrStr) || yr < 1926 || yr > maxYear) {
      setFormErr(`Year must be a 4-digit year between 1926 and ${maxYear}.`)
      return
    }
    setSaving(true)
    setFormErr('')
    try {
      const payload = { ...form, year: yr }
      if (editId) await api.put(`/admin/archives/${editId}`, payload)
      else await api.post('/admin/archives', payload)
      setOpen(false)
      setBanner({ type: 'success', message: editId ? 'Archive updated.' : 'Archive image added.' })
      load()
    } catch (err) {
      setFormErr(err.response?.data?.message || 'Failed to save archive image.')
    } finally {
      setSaving(false)
    }
  }

  const del = (img) => {
    askConfirm({
      title: 'Delete Archive Image?',
      message: 'Are you sure you want to permanently remove this archival photo?',
      previewImage: img.imageUrl,
      itemLabel: img.caption || `Archive (${img.year ?? 'Photo'})`,
      confirmLabel: 'Delete Photo',
      onConfirm: async () => {
        try {
          await api.delete(`/admin/archives/${img.id}`)
          setBanner({ type: 'success', message: 'Archive photo deleted.' })
          load()
        } catch {
          setBanner({ type: 'error', message: 'Failed to delete archive image.' })
        }
      },
    })
  }
  const set = (k, v) => {
    setFormErr('')
    setForm((f) => ({ ...f, [k]: v }))
  }

  const byYear = images.reduce((acc, img) => {
    const y = img.year ?? 'Unknown'
    ;(acc[y] ??= []).push(img)
    return acc
  }, {})
  const years = Object.keys(byYear).sort((a, b) => Number(b) - Number(a))

  return (
    <div>
      <AlertBanner type={banner.type} message={banner.message} onClose={() => setBanner({ type: 'error', message: '' })} />
      <div className="flex justify-end mb-4">
        <button
          type="button"
          onClick={openAdd}
          className="px-4 py-2 rounded-lg text-sm font-semibold text-white cursor-pointer"
          style={{ backgroundColor: theme.primary }}
        >
          + Add Archive Image
        </button>
      </div>
      {loading ? (
        <p className="text-gray-400 text-sm">Loading…</p>
      ) : images.length === 0 ? (
        <p className="text-gray-400 text-sm">No archive images yet.</p>
      ) : (
        <div className="space-y-8">
          {years.map((year) => (
            <div key={year}>
              <h3 className="text-lg font-bold mb-3" style={{ color: theme.dark }}>
                {year}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {byYear[year].map((img) => (
                  <div key={img.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs flex flex-col">
                    <div className="aspect-[4/3] bg-gray-100 overflow-hidden">
                      <img src={img.imageUrl} alt={img.caption || ''} className="w-full h-full object-cover" loading="lazy" />
                    </div>
                    <div className="p-3 flex items-center justify-between gap-2">
                      <p className="text-xs font-medium text-gray-800 line-clamp-2">
                        {img.caption || `Archive (${year})`}
                      </p>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEdit(img)}
                          aria-label={`Edit archive ${img.caption || img.id}`}
                          className="p-1.5 rounded hover:bg-gray-100 text-gray-500 cursor-pointer"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => del(img)}
                          aria-label={`Delete archive ${img.caption || img.id}`}
                          className="p-1.5 rounded hover:bg-red-50 text-red-500 cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      {open && (
        <Modal title={editId ? 'Edit Archive Image' : 'Add Archive Image'} onClose={() => setOpen(false)}>
          <AlertBanner type="error" message={formErr} onClose={() => setFormErr('')} />
          <div className="space-y-3">
            <UploadField label="Image *" value={form.imageUrl} onChange={(v) => set('imageUrl', v)} />
            <Field label="Caption (optional)" value={form.caption} onChange={(v) => set('caption', v)} />
            <Field label="Year *" type="number" value={form.year} onChange={(v) => set('year', v)} />
          </div>
          <SaveBar onCancel={() => setOpen(false)} onSave={save} saving={saving} />
        </Modal>
      )}
    </div>
  )
}

// ── Guest House / Hotel ───────────────────────────────────────
function HotelTab() {
  const [hotel, setHotel] = useState(null)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name: '', description: '', address: '', contact: '', email: '', bookingLink: '', amenities: '' })
  const [saving, setSaving] = useState(false)
  const [banner, setBanner] = useState({ type: 'error', message: '' })

  useEffect(() => {
    api
      .get('/admin/hotel')
      .then((r) => {
        if (r.data) {
          setHotel(r.data)
          setForm({ ...r.data })
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const save = async () => {
    if (!form.name || form.name.trim().length < 2) {
      setBanner({ type: 'error', message: 'Guest House / Property Name is required.' })
      return
    }
    if (form.email && form.email.trim() && !isValidEmail(form.email)) {
      setBanner({ type: 'error', message: 'Please enter a valid contact email address.' })
      return
    }
    const link = (form.bookingLink || '').trim()
    if (link && !/^(#[^\s]*|https?:\/\/[^\s]+)$/i.test(link)) {
      setBanner({ type: 'error', message: 'Booking link must be an anchor (#...) or start with http:// or https://.' })
      return
    }
    setSaving(true)
    setBanner({ type: 'error', message: '' })
    try {
      const payload = { ...form, name: form.name.trim(), email: (form.email || '').trim(), bookingLink: link }
      const res = hotel?.id
        ? await api.put(`/admin/hotel/${hotel.id}`, payload)
        : await api.post('/admin/hotel', payload)
      setHotel(res.data)
      setBanner({ type: 'success', message: 'Guest House information saved!' })
    } catch (err) {
      setBanner({ type: 'error', message: err.response?.data?.message || 'Failed to save Guest House information.' })
    } finally {
      setSaving(false)
    }
  }

  const set = (k, v) => {
    if (banner.message) setBanner({ type: 'error', message: '' })
    setForm((f) => ({ ...f, [k]: v }))
  }

  if (loading) return <p className="text-gray-400 text-sm">Loading…</p>

  return (
    <div className="max-w-2xl bg-white rounded-2xl border border-gray-200 p-6 shadow-xs">
      <AlertBanner type={banner.type} message={banner.message} onClose={() => setBanner({ type: 'error', message: '' })} />
      <div className="space-y-3">
        <Field label="Guest House / Property Name *" value={form.name} onChange={(v) => set('name', v)} />
        <TextArea label="Description" value={form.description} onChange={(v) => set('description', v)} rows={4} />
        <TextArea label="Address" value={form.address} onChange={(v) => set('address', v)} rows={2} />
        <Field label="Contact Numbers" value={form.contact} onChange={(v) => set('contact', v)} />
        <Field label="Email" value={form.email} onChange={(v) => set('email', v)} />
        <Field label="Booking Link / Anchor" value={form.bookingLink} onChange={(v) => set('bookingLink', v)} />
        <TextArea label="Amenities (comma-separated)" value={form.amenities} onChange={(v) => set('amenities', v)} rows={3} />
      </div>
      <div className="mt-5">
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="px-6 py-2.5 rounded-lg text-sm font-semibold text-white disabled:opacity-60 cursor-pointer"
          style={{ backgroundColor: theme.primary }}
        >
          {saving ? 'Saving…' : 'Save Guest House Info'}
        </button>
      </div>
    </div>
  )
}

const TABS = ['Carousel', 'About', 'Committee', 'Events', 'Archives', 'Guest House']

export default function AdminContent() {
  const [active, setActive] = useState('Carousel')
  const { askConfirm, confirmDialogProps } = useConfirm()

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6" style={{ color: theme.dark }}>
        Content Management
      </h1>

      <div className="flex flex-wrap gap-2 mb-6 p-1.5 bg-white border border-gray-200 rounded-xl w-fit shadow-xs">
        {TABS.map((t) => (
          <Tab key={t} label={t} active={active === t} onClick={() => setActive(t)} />
        ))}
      </div>

      {active === 'Carousel' && <CarouselTab askConfirm={askConfirm} />}
      {active === 'About' && <AboutTab askConfirm={askConfirm} />}
      {active === 'Committee' && <CommitteeTab askConfirm={askConfirm} />}
      {active === 'Events' && <EventsTab askConfirm={askConfirm} />}
      {active === 'Archives' && <ArchivesTab askConfirm={askConfirm} />}
      {active === 'Guest House' && <HotelTab />}

      <ConfirmDialog {...confirmDialogProps} />
    </div>
  )
}
