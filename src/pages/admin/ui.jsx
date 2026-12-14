import { X, AlertCircle, CheckCircle2, Trash2 } from 'lucide-react'
import { useRef, useState, useEffect } from 'react'
import { theme } from '../../theme'
import api from '../../api/axios'

export function Modal({ title, onClose, children, wide = false }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`bg-white rounded-2xl shadow-xl w-full ${
          wide ? 'max-w-3xl' : 'max-w-lg'
        } max-h-[90vh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 sticky top-0 bg-white z-10">
          <h2 className="font-bold text-base" style={{ color: theme.dark }}>
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
          >
            <X size={18} />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  )
}

export function Field({ label, value, onChange, type = 'text', placeholder = '', readOnly = false }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1">{label}</label>
      <input
        type={type}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        readOnly={readOnly}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 read-only:bg-gray-50"
        style={{ '--tw-ring-color': theme.primary }}
      />
    </div>
  )
}

export function TextArea({ label, value, onChange, rows = 3, placeholder = '' }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1">{label}</label>
      <textarea
        rows={rows}
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 resize-y"
        style={{ '--tw-ring-color': theme.primary }}
      />
    </div>
  )
}

export function UploadField({ label, value, onChange }) {
  const ref = useRef()
  const [uploading, setUploading] = useState(false)
  const [uploadErr, setUploadErr] = useState('')

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setUploadErr('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      const { data } = await api.post('/admin/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      onChange(data.url)
    } catch (err) {
      setUploadErr(err.response?.data?.message || 'Upload failed. Check backend storage configuration.')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1">{label}</label>
      <div className="flex gap-2 items-center">
        {value && (
          <img
            src={value}
            alt="Preview"
            className="w-10 h-10 rounded-lg object-cover border border-gray-200 shrink-0"
          />
        )}
        <input
          type="text"
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://… or upload →"
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2"
          style={{ '--tw-ring-color': theme.primary }}
        />
        <button
          type="button"
          onClick={() => ref.current?.click()}
          disabled={uploading}
          className="px-3 py-2 text-xs font-semibold rounded-lg border border-gray-300 hover:bg-gray-50 whitespace-nowrap disabled:opacity-50 cursor-pointer"
        >
          {uploading ? 'Uploading…' : 'Upload'}
        </button>
        <input ref={ref} type="file" className="hidden" accept="image/*" onChange={handleFile} />
      </div>
      {uploadErr && <p className="text-xs text-red-600 mt-1">{uploadErr}</p>}
    </div>
  )
}

export function SaveBar({ onCancel, onSave, saving }) {
  return (
    <div className="flex justify-end gap-2 mt-5 pt-4 border-t border-gray-100">
      <button
        type="button"
        onClick={onCancel}
        className="px-4 py-2 text-sm rounded-lg border border-gray-300 hover:bg-gray-50 cursor-pointer"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={onSave}
        disabled={saving}
        className="px-4 py-2 text-sm rounded-lg text-white font-semibold disabled:opacity-60 cursor-pointer"
        style={{ backgroundColor: theme.primary }}
      >
        {saving ? 'Saving…' : 'Save'}
      </button>
    </div>
  )
}

export function PageHeader({ title, subtitle, onAdd, addLabel = 'Add', extraActions = null }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: theme.dark }}>
          {title}
        </h1>
        {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {extraActions}
        {onAdd && (
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white cursor-pointer hover:opacity-90"
            style={{ backgroundColor: theme.primary }}
          >
            + {addLabel}
          </button>
        )}
      </div>
    </div>
  )
}

export function ConfirmDialog({
  open,
  title = 'Confirm Deletion',
  message = 'Are you sure you want to delete this item? This action cannot be undone.',
  itemLabel = '',
  previewImage = '',
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  busy = false,
  onCancel,
  onConfirm,
}) {
  const cancelRef = useRef(null)

  useEffect(() => {
    if (!open) return
    cancelRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onCancel?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, busy, onCancel])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 backdrop-blur-[2px]"
      style={{ backgroundColor: 'rgba(24, 6, 12, 0.58)' }}
      onClick={() => !busy && onCancel?.()}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border border-gray-200 max-w-md w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full" style={{ backgroundColor: theme.primary }} />
        <div className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-full bg-red-50 border border-red-100 text-red-600 flex items-center justify-center shrink-0">
              <Trash2 size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h3 id="confirm-dialog-title" className="text-base font-bold leading-snug" style={{ color: theme.dark }}>
                  {title}
                </h3>
                <button
                  type="button"
                  onClick={() => !busy && onCancel?.()}
                  disabled={busy}
                  aria-label="Close confirmation dialog"
                  className="p-1 -mt-1 -mr-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
              <p id="confirm-dialog-desc" className="text-sm text-gray-600 mt-1.5 leading-relaxed">
                {message}
              </p>
            </div>
          </div>

          {(previewImage || itemLabel) && (
            <div className="mt-4 p-3 rounded-xl bg-gray-50 border border-gray-200 flex items-center gap-3">
              {previewImage && (
                <img
                  src={previewImage}
                  alt={itemLabel || 'Preview'}
                  className="w-16 h-12 rounded-lg object-cover border border-gray-200 shrink-0 bg-white"
                />
              )}
              {itemLabel && (
                <p className="text-xs font-semibold text-gray-800 line-clamp-2 break-words">{itemLabel}</p>
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-3.5 bg-gray-50 border-t border-gray-100 flex items-center justify-end gap-2.5">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 cursor-pointer transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-xs disabled:opacity-60 cursor-pointer transition-colors"
          >
            <Trash2 size={14} />
            {busy ? 'Deleting…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export function useConfirm() {
  const [state, setState] = useState(null)
  const [busy, setBusy] = useState(false)

  const close = () => {
    if (!busy) setState(null)
  }

  const askConfirm = (opts) => setState(opts)

  const handleConfirm = async () => {
    if (!state?.onConfirm || busy) return
    setBusy(true)
    try {
      await state.onConfirm()
      setState(null)
    } finally {
      setBusy(false)
    }
  }

  return {
    askConfirm,
    confirmDialogProps: {
      open: Boolean(state),
      title: state?.title,
      message: state?.message,
      itemLabel: state?.itemLabel,
      previewImage: state?.previewImage,
      confirmLabel: state?.confirmLabel,
      cancelLabel: state?.cancelLabel,
      busy,
      onCancel: close,
      onConfirm: handleConfirm,
    },
  }
}

export function AlertBanner({ type = 'error', message, onClose }) {
  if (!message) return null
  const isSuccess = type === 'success'
  return (
    <div
      className={`mb-4 flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm border ${
        isSuccess
          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
          : 'bg-red-50 border-red-200 text-red-700'
      }`}
    >
      <div className="flex items-center gap-2">
        {isSuccess ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
        <span>{message}</span>
      </div>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Dismiss message" className="opacity-60 hover:opacity-100">
          <X size={15} />
        </button>
      )}
    </div>
  )
}
