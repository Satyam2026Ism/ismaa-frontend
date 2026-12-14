import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import api from '../../api/axios'
import { theme } from '../../theme'

export default function Login() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', form)
      if (data.success && data.token) {
        localStorage.setItem('ism_admin_token', data.token)
        localStorage.setItem('ism_admin_auth', 'true')
        navigate('/admin/dashboard', { replace: true })
      } else {
        setError('Authentication token missing from server response.')
      }
    } catch (err) {
      setError(err.response?.data?.message ?? 'Invalid username or password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: `linear-gradient(135deg, ${theme.dark} 0%, ${theme.primary} 100%)`,
      }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8">
        <div className="mb-7 text-center">
          <img
            src="/ismaa-logo.png"
            alt="ISMAA Mumbai Logo"
            className="w-16 h-16 mx-auto mb-3 object-contain"
          />
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: theme.dark }}>
            ISMAA Mumbai
          </h1>
          <p className="text-xs font-semibold uppercase tracking-widest mt-1" style={{ color: theme.primary }}>
            Admin CMS Portal
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-username" className="block text-sm font-medium text-gray-700 mb-1">
              Username
            </label>
            <input
              id="admin-username"
              name="username"
              type="text"
              autoComplete="username"
              required
              value={form.username}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2"
              style={{ '--tw-ring-color': theme.primary }}
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={form.password}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2"
              style={{ '--tw-ring-color': theme.primary }}
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold text-white transition-opacity disabled:opacity-60 cursor-pointer"
            style={{ backgroundColor: theme.primary }}
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-gray-100 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-gray-800"
          >
            <ArrowLeft size={13} />
            Back to Public Website
          </Link>
        </div>
      </div>
    </div>
  )
}
