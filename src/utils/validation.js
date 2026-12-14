const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/
const NAME_REGEX = /^[A-Za-z][A-Za-z.\s'()-]{1,119}$/
const URL_REGEX = /^(https?:\/\/[^\s]+|\/uploads\/[^\s]+)$/i

export function isValidEmail(val) {
  if (!val || typeof val !== 'string') return false
  return EMAIL_REGEX.test(val.trim())
}

export function validateEmailList(val) {
  if (!val || !val.trim()) return null
  const parts = val.split(',').map((s) => s.trim()).filter(Boolean)
  for (const part of parts) {
    if (!EMAIL_REGEX.test(part)) {
      return `Invalid email address: "${part}"`
    }
  }
  return null
}

export function validateName(val, label = 'Name') {
  const trimmed = (val || '').trim()
  if (!trimmed) return `${label} is required.`
  if (trimmed.length < 2) return `${label} must be at least 2 characters.`
  if (!NAME_REGEX.test(trimmed)) {
    return `${label} should start with a letter and only contain letters, spaces, dots, hyphens, or apostrophes.`
  }
  return null
}

export function validatePhone(val, { required = false, label = 'Mobile number', indianStrict = false } = {}) {
  const trimmed = (val || '').trim()
  if (!trimmed) return required ? `${label} is required.` : null
  if (/[a-zA-Z]/.test(trimmed)) {
    return `${label} cannot contain letters.`
  }
  let digits = trimmed.replace(/[\s\-().+]/g, '')
  if (digits.startsWith('91') && digits.length === 12) {
    digits = digits.slice(2)
  } else if (digits.startsWith('0') && digits.length === 11) {
    digits = digits.slice(1)
  }
  if (indianStrict) {
    if (!/^[6-9]\d{9}$/.test(digits)) {
      return `${label} must be a valid 10-digit Indian mobile number (starting with 6-9).`
    }
    return null
  }
  if (!/^\d{10,15}$/.test(digits)) {
    return `${label} must contain 10 to 15 digits.`
  }
  return null
}

export function validateBatch(val, { required = false } = {}) {
  const trimmed = String(val ?? '').trim()
  if (!trimmed) return required ? 'Batch year is required.' : null
  if (!/^\d{4}$/.test(trimmed)) return 'Batch must be a 4-digit year (e.g. 1988).'
  const yr = Number(trimmed)
  const maxYear = new Date().getFullYear() + 5
  if (yr < 1926 || yr > maxYear) return `Batch must be between 1926 and ${maxYear}.`
  return null
}

export function validateUrlOrUpload(val, { required = false, label = 'URL', allowAnchor = false } = {}) {
  const trimmed = (val || '').trim()
  if (!trimmed) return required ? `${label} is required.` : null
  if (allowAnchor && trimmed.startsWith('#')) return null
  if (!URL_REGEX.test(trimmed)) {
    return `${label} must start with https://, http://, or /uploads/.`
  }
  return null
}

export function getTodayIsoDate() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
