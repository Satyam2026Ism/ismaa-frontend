import { useEffect } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import { theme } from '../theme'

export default function Lightbox({ items, index, onClose, onChangeIndex }) {
  useEffect(() => {
    if (index === null || index === undefined) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight' && items.length > 1) {
        onChangeIndex((index + 1) % items.length)
      }
      if (e.key === 'ArrowLeft' && items.length > 1) {
        onChangeIndex((index - 1 + items.length) % items.length)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [index, items.length, onClose, onChangeIndex])

  if (index === null || index === undefined || !items[index]) return null

  const item = items[index]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Image preview"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close image preview"
        className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
      >
        <X size={22} />
      </button>

      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onChangeIndex((index - 1 + items.length) % items.length)
            }}
            aria-label="Previous image"
            className="absolute left-3 sm:left-6 p-2.5 rounded-full bg-white/10 hover:bg-white/25 text-white transition-colors"
          >
            <ChevronLeft size={24} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onChangeIndex((index + 1) % items.length)
            }}
            aria-label="Next image"
            className="absolute right-3 sm:right-6 p-2.5 rounded-full bg-white/10 hover:bg-white/25 text-white transition-colors"
          >
            <ChevronRight size={24} />
          </button>
        </>
      )}

      <div
        className="max-w-4xl w-full flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={item.imageUrl}
          alt={item.caption || 'Preview'}
          className="max-h-[78vh] w-auto max-w-full rounded-xl shadow-2xl object-contain bg-black/40"
        />
        {(item.caption || item.year) && (
          <div className="mt-4 text-center px-4">
            {item.year && (
              <span
                className="inline-block text-xs font-bold px-2.5 py-0.5 rounded-full mb-1.5"
                style={{ backgroundColor: theme.accent, color: theme.dark }}
              >
                {item.year}
              </span>
            )}
            {item.caption && (
              <p className="text-white text-sm sm:text-base font-medium">
                {item.caption}
              </p>
            )}
            {items.length > 1 && (
              <p className="text-white/50 text-xs mt-1">
                {index + 1} / {items.length}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
