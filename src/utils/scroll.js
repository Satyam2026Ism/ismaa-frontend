export const HEADER_OFFSET = 84

export function scrollToSectionId(id, { smooth = true } = {}) {
  if (!id || id === 'home') {
    window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' })
    return true
  }
  const el = document.getElementById(id)
  if (!el) return false
  const top = Math.max(0, window.scrollY + el.getBoundingClientRect().top - HEADER_OFFSET)
  window.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' })
  return true
}
