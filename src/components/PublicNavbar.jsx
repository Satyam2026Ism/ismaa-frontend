import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, Building2 } from 'lucide-react'
import { theme } from '../theme'
import { scrollToSectionId } from '../utils/scroll'

const NAV_ITEMS = [
  { label: 'Home', id: 'home', href: '/#home' },
  { label: 'About', id: 'about', href: '/#about' },
  { label: 'Committee', id: 'committee', href: '/#committee' },
  { label: 'Events', id: 'events', href: '/#events' },
  { label: 'Gallery', id: 'gallery', href: '/#gallery' },
  { label: 'Archives', id: 'archives', href: '/#archives' },
  { label: 'Members', to: '/members' },
  { label: 'Chapters', to: '/chapters' },
  { label: 'Guest House', id: 'hotel', href: '/#hotel', highlight: true },
]

export default function PublicNavbar() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeId, setActiveId] = useState('home')
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12)
      if (!isHome) return

      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24
      if (atBottom) {
        setActiveId('hotel')
        return
      }

      const sectionIds = ['hotel', 'chapters', 'archives', 'gallery', 'events', 'committee', 'about', 'home']
      for (const id of sectionIds) {
        const el = document.getElementById(id)
        if (el) {
          const rect = el.getBoundingClientRect()
          if (rect.top <= 140) {
            setActiveId(id)
            return
          }
        }
      }
      setActiveId('home')
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [isHome])

  const handleSectionClick = (e, id) => {
    setMobileOpen(false)
    if (!isHome) return
    e.preventDefault()
    window.history.replaceState(null, '', id === 'home' ? '/' : `/#${id}`)
    setActiveId(id)
    scrollToSectionId(id, { smooth: true })
  }

  const handleBrandClick = (e) => {
    setMobileOpen(false)
    if (!isHome) return
    e.preventDefault()
    window.history.replaceState(null, '', '/')
    setActiveId('home')
    scrollToSectionId('home', { smooth: true })
  }

  const handleRouteClick = (to) => {
    setMobileOpen(false)
    if (pathname === to) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 h-20 sm:h-[84px] border-b transition-all backdrop-blur-md ${
          scrolled ? 'shadow-xl border-[#efc147]/25' : 'shadow-md border-white/10'
        }`}
        style={{ backgroundColor: scrolled ? 'rgba(42, 0, 12, 0.96)' : theme.dark }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-3">
          <Link to="/" onClick={handleBrandClick} className="flex items-center gap-3.5 shrink-0 group">
            <div className="w-[54px] h-[54px] sm:w-[60px] sm:h-[60px] rounded-full p-0.5 bg-white/10 ring-1 ring-[#efc147]/50 group-hover:ring-[#efc147] transition-all group-hover:scale-[1.03] shadow-md shrink-0 flex items-center justify-center">
              <img
                src="/ismaa-logo.png"
                alt="ISMAA Mumbai Chapter Logo"
                className="w-full h-full object-contain drop-shadow-sm"
              />
            </div>
            <div className="leading-tight">
              <span className="block text-white font-extrabold text-xl sm:text-[22px] tracking-tight">
                ISMAA Mumbai
              </span>
              <span
                className="block text-[11.5px] sm:text-[13px] font-semibold tracking-wide mt-0.5"
                style={{ color: theme.accent }}
              >
                IIT (ISM) Dhanbad Alumni
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = item.to
                ? pathname === item.to
                : isHome && activeId === item.id

              if (item.highlight) {
                const guestCls = `inline-flex items-center gap-1.5 ml-1.5 px-3.5 py-2 rounded-xl text-[13.5px] xl:text-[14.5px] font-semibold border transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'shadow-md'
                    : 'bg-[#efc147]/15 text-[#fce7a2] border-[#efc147]/50 hover:bg-[#efc147] hover:text-[#2d000d] hover:border-[#efc147]'
                }`
                const activeStyle = isActive
                  ? { backgroundColor: theme.accent, color: theme.dark, borderColor: theme.accent }
                  : undefined

                return isHome ? (
                  <a
                    key={item.label}
                    href={`#${item.id}`}
                    onClick={(e) => handleSectionClick(e, item.id)}
                    className={guestCls}
                    style={activeStyle}
                  >
                    <Building2 size={15} />
                    {item.label}
                  </a>
                ) : (
                  <Link key={item.label} to={item.href} className={guestCls} style={activeStyle}>
                    <Building2 size={15} />
                    {item.label}
                  </Link>
                )
              }

              const cls = `relative px-2.5 xl:px-3 py-2 rounded-lg text-[13.5px] xl:text-[14.5px] font-medium transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'text-white font-semibold bg-white/10'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`

              if (item.to) {
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => handleRouteClick(item.to)}
                    className={cls}
                  >
                    {item.label}
                    {isActive && (
                      <span
                        className="absolute left-2.5 right-2.5 -bottom-0.5 h-[2.5px] rounded-full"
                        style={{ backgroundColor: theme.accent }}
                      />
                    )}
                  </Link>
                )
              }

              return isHome ? (
                <a
                  key={item.label}
                  href={`#${item.id}`}
                  onClick={(e) => handleSectionClick(e, item.id)}
                  className={cls}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute left-2.5 right-2.5 -bottom-0.5 h-[2.5px] rounded-full"
                      style={{ backgroundColor: theme.accent }}
                    />
                  )}
                </a>
              ) : (
                <Link key={item.label} to={item.href} className={cls}>
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <button
            type="button"
            className="lg:hidden p-2.5 rounded-xl text-white hover:bg-white/10 border border-white/15 transition-colors cursor-pointer"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {mobileOpen && (
          <div
            className="lg:hidden border-t flex flex-col shadow-2xl max-h-[calc(100vh-80px)] overflow-y-auto"
            style={{ backgroundColor: theme.dark, borderColor: 'rgba(255,255,255,0.12)' }}
          >
            {NAV_ITEMS.map((item) => {
              const isActive = item.to ? pathname === item.to : isHome && activeId === item.id
              const mobileCls = `px-6 py-3.5 text-sm font-medium border-b border-white/10 flex items-center justify-between transition-colors ${
                isActive ? 'bg-white/12 text-white font-semibold' : 'text-white/85 hover:bg-white/10'
              }`

              if (item.to) {
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    className={mobileCls}
                    onClick={() => handleRouteClick(item.to)}
                  >
                    <span>{item.label}</span>
                    {isActive && <span className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.accent }} />}
                  </Link>
                )
              }

              return isHome ? (
                <a
                  key={item.label}
                  href={`#${item.id}`}
                  className={mobileCls}
                  onClick={(e) => handleSectionClick(e, item.id)}
                >
                  <span className={item.highlight ? 'inline-flex items-center gap-2 font-semibold' : ''} style={item.highlight ? { color: theme.accent } : undefined}>
                    {item.highlight && <Building2 size={15} />}
                    {item.label}
                  </span>
                  {isActive && <span className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.accent }} />}
                </a>
              ) : (
                <Link
                  key={item.label}
                  to={item.href}
                  className={mobileCls}
                  onClick={() => setMobileOpen(false)}
                >
                  <span className={item.highlight ? 'inline-flex items-center gap-2 font-semibold' : ''} style={item.highlight ? { color: theme.accent } : undefined}>
                    {item.highlight && <Building2 size={15} />}
                    {item.label}
                  </span>
                </Link>
              )
            })}
          </div>
        )}
      </header>
      <div className="h-20 sm:h-[84px]" />
    </>
  )
}
