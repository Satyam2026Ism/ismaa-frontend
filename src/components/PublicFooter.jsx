import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Mail, Phone, MapPin, ShieldCheck, ArrowUp } from 'lucide-react'
import { theme } from '../theme'
import { CHAPTER_CONTACT } from '../data/guestHouseData'
import { scrollToSectionId } from '../utils/scroll'

const FOOTER_LINKS = [
  { label: 'Home', id: 'home', href: '/#home' },
  { label: 'About', id: 'about', href: '/#about' },
  { label: 'Committee', id: 'committee', href: '/#committee' },
  { label: 'Events', id: 'events', href: '/#events' },
  { label: 'Gallery', id: 'gallery', href: '/#gallery' },
  { label: 'Archives', id: 'archives', href: '/#archives' },
  { label: 'Members', to: '/members' },
  { label: 'Chapters', to: '/chapters' },
  { label: 'Guest House', id: 'hotel', href: '/#hotel' },
]

export default function PublicFooter() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 500)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <footer className="py-12 px-4 border-t border-white/10" style={{ backgroundColor: '#26000a' }}>
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <img src="/ismaa-logo.png" alt="ISMAA Logo" className="w-10 h-10 object-contain" />
                <p className="text-white font-bold text-lg tracking-tight">
                  {CHAPTER_CONTACT.shortName}
                </p>
              </div>
              <p className="text-sm leading-relaxed text-white/60">
                {CHAPTER_CONTACT.fullName}. Connecting generations of Indian School of Mines (IIT ISM) Dhanbad alumni across Mumbai and Western India.
              </p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-4 text-white/45">
                Quick Links
              </p>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
                {FOOTER_LINKS.map((link) =>
                  link.to ? (
                    <li key={link.label}>
                      <Link to={link.to} className="text-sm text-white/65 hover:text-white transition-colors">
                        {link.label}
                      </Link>
                    </li>
                  ) : isHome ? (
                    <li key={link.label}>
                      <a
                        href={`#${link.id}`}
                        onClick={(e) => {
                          e.preventDefault()
                          window.history.replaceState(null, '', link.id === 'home' ? '/' : `/#${link.id}`)
                          scrollToSectionId(link.id, { smooth: true })
                        }}
                        className="text-sm text-white/65 hover:text-white transition-colors"
                      >
                        {link.label}
                      </a>
                    </li>
                  ) : (
                    <li key={link.label}>
                      <Link to={link.href} className="text-sm text-white/65 hover:text-white transition-colors">
                        {link.label}
                      </Link>
                    </li>
                  )
                )}
                <li>
                  <Link
                    to="/admin/login"
                    className="inline-flex items-center gap-1 text-sm text-white/50 hover:text-white transition-colors"
                  >
                    <ShieldCheck size={13} />
                    Admin Portal
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-4 text-white/45">
                Registered Office
              </p>
              <div className="space-y-3 text-sm text-white/70">
                <div className="flex items-center gap-2.5">
                  <Mail size={14} className="shrink-0" style={{ color: theme.accent }} />
                  <a href={`mailto:${CHAPTER_CONTACT.email}`} className="hover:text-white">
                    {CHAPTER_CONTACT.email}
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone size={14} className="shrink-0" style={{ color: theme.accent }} />
                  <span>{CHAPTER_CONTACT.landline}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin size={14} className="mt-1 shrink-0" style={{ color: theme.accent }} />
                  <span className="leading-relaxed text-xs sm:text-sm">
                    {CHAPTER_CONTACT.address}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 pt-6 text-center text-xs text-white/40">
            © {new Date().getFullYear()} {CHAPTER_CONTACT.fullName}. All rights reserved.
          </div>
        </div>
      </footer>

      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll back to top"
          className="fixed bottom-6 right-6 z-40 p-3 rounded-full shadow-xl transition-transform hover:-translate-y-0.5 cursor-pointer border border-white/20"
          style={{ backgroundColor: theme.primary, color: '#fff' }}
        >
          <ArrowUp size={18} />
        </button>
      )}
    </>
  )
}
