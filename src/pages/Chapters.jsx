import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, MapPin, Phone, Mail, Globe } from 'lucide-react'
import api from '../api/axios'
import { theme } from '../theme'
import PublicNavbar from '../components/PublicNavbar'
import PublicFooter from '../components/PublicFooter'

const Skeleton = ({ className = '' }) => (
  <div className={`bg-gray-200 animate-pulse rounded ${className}`} />
)

export default function Chapters() {
  const [chapters, setChapters] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/chapters')
      .then((r) => setChapters(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: theme.cream }}>
      <PublicNavbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-12">
        <div className="text-center mb-12">
          <span
            className="inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3"
            style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}
          >
            Alumni Network
          </span>
          <h1 className="text-3xl md:text-4xl font-bold mb-3" style={{ color: theme.dark }}>
            ISM Alumni Chapters
          </h1>
          <div className="w-16 h-1 mx-auto rounded" style={{ backgroundColor: theme.accent }} />
          {!loading && chapters.length > 0 && (
            <p className="mt-4 text-sm text-gray-600">
              {chapters.length} active chapter{chapters.length !== 1 ? 's' : ''} connecting IIT (ISM) alumni
            </p>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-200">
                <Skeleton className="w-full h-44 rounded-none" />
                <div className="p-5 space-y-3">
                  <Skeleton className="h-5 w-3/5" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : chapters.length === 0 ? (
          <p className="text-center text-gray-400 py-20 text-base">No chapters found.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {chapters.map((ch) => {
              const showWebsite = ch.website && !ch.website.includes('placeholder.com')
              return (
                <div
                  key={ch.id}
                  className="bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-xs hover:shadow-lg transition-shadow duration-300 flex flex-col"
                >
                  {ch.photoUrl ? (
                    <img
                      src={ch.photoUrl}
                      alt={ch.name}
                      className="w-full h-44 object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div
                      className="w-full h-40 flex flex-col items-center justify-center gap-2"
                      style={{ backgroundColor: theme.surface }}
                    >
                      <div
                        className="w-14 h-14 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: theme.primaryLight }}
                      >
                        <MapPin size={26} style={{ color: theme.primary }} />
                      </div>
                      <span
                        className="text-xs font-bold uppercase tracking-wider"
                        style={{ color: theme.primary }}
                      >
                        {ch.name}
                      </span>
                    </div>
                  )}

                  <div className="p-5 flex-1">
                    <h2 className="font-bold text-lg mb-4 leading-snug" style={{ color: theme.dark }}>
                      {ch.name}
                    </h2>

                    <ul className="space-y-2.5 text-sm">
                      {ch.address && (
                        <li className="flex items-start gap-2.5">
                          <MapPin size={14} className="mt-0.5 shrink-0" style={{ color: theme.primary }} />
                          <span className="text-gray-600 leading-snug">{ch.address}</span>
                        </li>
                      )}

                      {showWebsite && (
                        <li className="flex items-center gap-2.5 min-w-0">
                          <Globe size={14} className="shrink-0" style={{ color: theme.primary }} />
                          <a
                            href={ch.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="truncate hover:underline font-medium"
                            style={{ color: theme.primary }}
                            title={ch.website}
                          >
                            {ch.website.replace(/^https?:\/\/(www\.)?/, '')}
                          </a>
                        </li>
                      )}

                      {ch.email && (
                        <li className="flex items-center gap-2.5 min-w-0">
                          <Mail size={14} className="shrink-0" style={{ color: theme.primary }} />
                          <a
                            href={`mailto:${ch.email}`}
                            className="truncate hover:underline"
                            style={{ color: theme.primary }}
                            title={ch.email}
                          >
                            {ch.email}
                          </a>
                        </li>
                      )}

                      {ch.contactNo && (
                        <li className="flex items-center gap-2.5">
                          <Phone size={14} className="shrink-0" style={{ color: theme.primary }} />
                          <a
                            href={`tel:${ch.contactNo}`}
                            className="text-gray-600 hover:text-gray-900 transition-colors"
                          >
                            {ch.contactNo}
                          </a>
                        </li>
                      )}
                    </ul>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        <div className="text-center mt-14">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium transition-colors hover:opacity-80"
            style={{ color: theme.dark }}
          >
            <ArrowLeft size={15} />
            Back to Home
          </Link>
        </div>
      </main>

      <PublicFooter />
    </div>
  )
}
