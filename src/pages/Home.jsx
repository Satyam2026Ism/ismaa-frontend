import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Pagination, EffectFade, Navigation } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/pagination'
import 'swiper/css/effect-fade'
import 'swiper/css/navigation'
import {
  MapPin,
  Phone,
  Mail,
  Calendar,
  ChevronRight,
  Users,
  Building2,
  Award,
  ZoomIn,
} from 'lucide-react'
import api from '../api/axios'
import { theme } from '../theme'
import PublicNavbar from '../components/PublicNavbar'
import PublicFooter from '../components/PublicFooter'
import Lightbox from '../components/Lightbox'
import GuestHouseSection from '../components/GuestHouseSection'
import { CHAPTER_CONTACT } from '../data/guestHouseData'

const Skeleton = ({ className = '', style = {} }) => (
  <div className={`bg-gray-200 animate-pulse rounded ${className}`} style={style} />
)

const SectionHeading = ({ eyebrow, children, subtitle }) => (
  <div className="text-center mb-12">
    {eyebrow && (
      <span
        className="inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3"
        style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}
      >
        {eyebrow}
      </span>
    )}
    <h2 className="text-3xl md:text-4xl font-bold mb-3" style={{ color: theme.dark }}>
      {children}
    </h2>
    <div className="w-16 h-1 mx-auto rounded" style={{ backgroundColor: theme.accent }} />
    {subtitle && (
      <p className="mt-3 text-sm sm:text-base text-gray-600 max-w-2xl mx-auto">
        {subtitle}
      </p>
    )}
  </div>
)

const ABOUT_LABELS = {
  main: 'About the Chapter',
  history: 'Heritage & Legacy',
  vision: 'Vision & Mission',
}

function formatSectionTitle(key) {
  if (!key) return 'Overview'
  const lower = key.toLowerCase()
  if (ABOUT_LABELS[lower]) return ABOUT_LABELS[lower]
  return key.replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

function isOfficeBearer(post = '') {
  const p = post.toLowerCase()
  return (
    p.includes('patron') ||
    p.includes('president') ||
    p.includes('secretary') ||
    p.includes('treasurer') ||
    p.includes('in-charge') ||
    p.includes('incharge')
  )
}

function CommitteeCard({ member, featured = false }) {
  return (
    <div
      className={`bg-white rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col ${
        featured ? 'border-2' : 'border border-gray-200'
      }`}
      style={featured ? { borderColor: `${theme.accent}` } : undefined}
    >
      <div
        className="h-64 p-4 overflow-hidden relative flex items-center justify-center border-b border-gray-100"
        style={{ backgroundColor: theme.surface }}
      >
        {member.photoUrl ? (
          <img
            src={member.photoUrl}
            alt={member.name}
            className="max-h-full max-w-full w-auto h-auto object-contain rounded-xl shadow-sm ring-1 ring-black/10 bg-white"
            loading="lazy"
          />
        ) : (
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center text-3xl font-bold shadow-sm border-2"
            style={{
              backgroundColor: theme.primaryLight,
              color: theme.primary,
              borderColor: theme.accent,
            }}
          >
            {member.name?.charAt(0) ?? '?'}
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {member.post && (
            <span
              className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full mb-2.5"
              style={
                featured
                  ? { backgroundColor: theme.dark, color: theme.accent }
                  : { backgroundColor: theme.primaryLight, color: theme.primary }
              }
            >
              {member.post}
            </span>
          )}
          <h3 className="font-bold text-lg leading-snug" style={{ color: theme.dark }}>
            {member.name}
          </h3>
          {member.discipline && (
            <p className="text-xs text-gray-500 mt-1">{member.discipline}</p>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-gray-100 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {member.batch && (
              <span
                className="text-xs font-bold px-2.5 py-0.5 rounded-full"
                style={{ backgroundColor: theme.accentLight, color: theme.dark }}
              >
                Batch {member.batch}
              </span>
            )}
            {member.lmNo && (
              <span className="text-xs text-gray-400 truncate max-w-[150px]">
                {member.lmNo}
              </span>
            )}
          </div>
          {member.emailIds && (
            <a
              href={`mailto:${member.emailIds.split(',')[0].trim()}`}
              className="block text-xs font-medium hover:underline truncate"
              style={{ color: theme.primary }}
            >
              {member.emailIds.split(',')[0].trim()}
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const [carousel, setCarousel] = useState([])
  const [about, setAbout] = useState([])
  const [committee, setCommittee] = useState([])
  const [events, setEvents] = useState([])
  const [gallery, setGallery] = useState([])
  const [archives, setArchives] = useState([])
  const [chapters, setChapters] = useState([])
  const [hotel, setHotel] = useState(null)
  const [stats, setStats] = useState(null)

  const [ldg, setLdg] = useState({
    carousel: true,
    about: true,
    committee: true,
    events: true,
    gallery: true,
    archives: true,
    chapters: true,
    hotel: true,
  })
  const done = (key) => setLdg((prev) => ({ ...prev, [key]: false }))

  const [archiveYear, setArchiveYear] = useState('ALL')
  const [lightbox, setLightbox] = useState({ items: [], index: null })

  useEffect(() => {
    api.get('/carousel').then((r) => setCarousel(r.data)).catch(() => {}).finally(() => done('carousel'))
    api.get('/about').then((r) => setAbout(r.data)).catch(() => {}).finally(() => done('about'))
    api.get('/committee').then((r) => setCommittee(r.data)).catch(() => {}).finally(() => done('committee'))
    api.get('/events').then((r) => setEvents(r.data)).catch(() => {}).finally(() => done('events'))
    api.get('/gallery').then((r) => setGallery(r.data)).catch(() => {}).finally(() => done('gallery'))
    api.get('/archives').then((r) => setArchives(r.data)).catch(() => {}).finally(() => done('archives'))
    api.get('/chapters').then((r) => setChapters(r.data)).catch(() => {}).finally(() => done('chapters'))
    api.get('/hotel').then((r) => setHotel(r.data)).catch(() => {}).finally(() => done('hotel'))
    api.get('/stats').then((r) => setStats(r.data)).catch(() => {})
  }, [])

  const archiveYears = useMemo(() => {
    const yrs = [...new Set(archives.map((a) => a.year).filter(Boolean))]
    return yrs.sort((a, b) => Number(b) - Number(a))
  }, [archives])

  const filteredArchives = useMemo(() => {
    if (archiveYear === 'ALL') return archives
    return archives.filter((a) => String(a.year) === String(archiveYear))
  }, [archives, archiveYear])

  const mainAbout = useMemo(
    () => about.find((a) => a.sectionKey?.toLowerCase() === 'main') || about[0],
    [about]
  )
  const secondaryAbout = useMemo(
    () => about.filter((a) => a.id !== mainAbout?.id),
    [about, mainAbout]
  )

  const officeBearers = useMemo(() => committee.filter((m) => isOfficeBearer(m.post)), [committee])
  const mcMembers = useMemo(() => committee.filter((m) => !isOfficeBearer(m.post)), [committee])

  const openLightbox = (items, index) => setLightbox({ items, index })

  return (
    <div className="font-sans antialiased bg-white text-gray-800">
      <PublicNavbar />

      {/* 2. HERO CAROUSEL */}
      <section id="home" className="relative">
        {ldg.carousel ? (
          <Skeleton className="w-full rounded-none h-[500px] sm:h-[560px]" />
        ) : carousel.length === 0 ? (
          <div
            className="relative w-full h-[500px] sm:h-[560px] flex items-center"
            style={{
              background: `linear-gradient(120deg, ${theme.dark} 0%, ${theme.primary} 100%)`,
            }}
          >
            <div className="max-w-7xl mx-auto px-12 sm:px-16 w-full text-white">
              <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: theme.accent }}>
                IIT (ISM) Dhanbad • Est. 1926
              </p>
              <h1 className="text-3xl sm:text-5xl font-bold max-w-3xl leading-tight">
                {CHAPTER_CONTACT.fullName}
              </h1>
            </div>
          </div>
        ) : (() => {
          const renderHeroSlide = (slide, idx) => (
            <div className="relative w-full h-full flex items-center overflow-hidden">
              <img
                src={slide.imageUrl}
                alt={slide.caption || 'ISMAA Mumbai'}
                className="absolute inset-0 w-full h-full object-cover object-[center_34%] sm:object-[center_26%]"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, transparent 74%, rgba(20,0,6,0.20) 100%), linear-gradient(92deg, rgba(24,0,6,0.56) 0%, rgba(28,0,8,0.34) 38%, rgba(28,0,8,0.10) 64%, rgba(28,0,8,0) 100%)',
                }}
              />
              <div className="absolute inset-0 sm:hidden bg-[#1e0008]/30" />

              <div
                className={`relative z-10 max-w-7xl mx-auto w-full py-12 ${
                  carousel.length > 1 ? 'px-14 sm:px-20' : 'px-6 sm:px-12 lg:px-16'
                }`}
              >
                <div className="max-w-xl">
                  <div
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-5 bg-[#26000b]/65 backdrop-blur-xs border border-white/25 shadow-sm"
                    style={{ color: theme.accent }}
                  >
                    <Award size={14} />
                    IIT (ISM) Dhanbad Alumni • Est. 1970s
                  </div>

                  {idx === 0 ? (
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight [text-shadow:0_2px_14px_rgba(0,0,0,0.75),0_1px_4px_rgba(0,0,0,0.85)]">
                      {slide.caption || CHAPTER_CONTACT.fullName}
                    </h1>
                  ) : (
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight [text-shadow:0_2px_14px_rgba(0,0,0,0.75),0_1px_4px_rgba(0,0,0,0.85)]">
                      {slide.caption}
                    </h2>
                  )}

                  <p className="mt-4 text-sm sm:text-base text-white/95 leading-relaxed max-w-lg [text-shadow:0_1px_10px_rgba(0,0,0,0.85),0_1px_3px_rgba(0,0,0,0.9)]">
                    Connecting graduates of Indian School of Mines (IIT ISM) Dhanbad across Mumbai and Western India through fellowship, alumni welfare, and ISM House hospitality.
                  </p>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <Link
                      to="/members"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm shadow-lg transition-transform hover:-translate-y-0.5"
                      style={{ backgroundColor: theme.accent, color: theme.dark }}
                    >
                      <Users size={16} />
                      Member Directory
                    </Link>
                    <a
                      href="#hotel"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm text-white border border-white/40 bg-[#26000b]/45 backdrop-blur-xs hover:bg-[#26000b]/65 transition-colors shadow-md"
                    >
                      <Building2 size={16} />
                      ISMAA Guest House
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )

          if (carousel.length === 1) {
            return <div className="relative w-full h-[440px] sm:h-[500px] lg:h-[560px]">{renderHeroSlide(carousel[0], 0)}</div>
          }

          return (
            <div
              className="relative"
              style={{
                '--swiper-navigation-color': theme.accent,
                '--swiper-pagination-color': theme.accent,
                '--swiper-navigation-size': '20px',
              }}
            >
              <Swiper
                modules={[Autoplay, Pagination, EffectFade, Navigation]}
                effect="fade"
                loop
                autoplay={{ delay: 5000, disableOnInteraction: false }}
                pagination={{ clickable: true }}
                navigation
                className="h-[440px] sm:h-[500px] lg:h-[560px]"
              >
                {carousel.map((slide, idx) => (
                  <SwiperSlide key={slide.id}>{renderHeroSlide(slide, idx)}</SwiperSlide>
                ))}
              </Swiper>
            </div>
          )
        })()}
      </section>

      {/* 3. ABOUT */}
      <section id="about" className="py-20 px-4" style={{ backgroundColor: theme.cream }}>
        <div className="max-w-6xl mx-auto">
          <SectionHeading
            eyebrow="Our Chapter"
            subtitle="Serving IIT (ISM) Dhanbad alumni settled in Mumbai and Western India for over five decades."
          >
            About ISMAA Mumbai Chapter
          </SectionHeading>

          {/* Live Highlight Metrics Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            {[
              { value: '1926', label: 'Alma Mater Founded (ISM)' },
              {
                value: stats?.totalMembers ? `${stats.totalMembers}` : '360+',
                label: 'Registered Life Members',
              },
              {
                value: stats?.chaptersCount ? `${stats.chaptersCount}` : '4',
                label: 'Partner Alumni Chapters',
              },
              { value: '4 AC Rooms', label: 'ISM House Guest House' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-white rounded-xl p-5 border border-gray-200/80 shadow-xs text-center"
              >
                <p className="text-2xl sm:text-3xl font-bold" style={{ color: theme.primary }}>
                  {stat.value}
                </p>
                <p className="text-xs sm:text-sm text-gray-600 mt-1 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>

          {ldg.about ? (
            <div className="space-y-4">
              <Skeleton className="h-32 w-full rounded-2xl" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Skeleton className="h-40 rounded-2xl" />
                <Skeleton className="h-40 rounded-2xl" />
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {mainAbout && (
                <div
                  className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border-l-4"
                  style={{ borderLeftColor: theme.primary }}
                >
                  <h3 className="text-sm font-bold uppercase tracking-widest mb-2" style={{ color: theme.primary }}>
                    {formatSectionTitle(mainAbout.sectionKey)}
                  </h3>
                  <p className="text-gray-700 text-base sm:text-lg leading-relaxed">
                    {mainAbout.content}
                  </p>
                </div>
              )}

              {secondaryAbout.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {secondaryAbout.map((sec) => (
                    <div
                      key={sec.id}
                      className="bg-white rounded-2xl p-6 sm:p-7 shadow-sm border border-gray-200/80 hover:shadow-md transition-shadow"
                    >
                      <div className="w-10 h-1 rounded mb-4" style={{ backgroundColor: theme.accent }} />
                      <h3 className="text-lg font-bold mb-2.5" style={{ color: theme.dark }}>
                        {formatSectionTitle(sec.sectionKey)}
                      </h3>
                      <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                        {sec.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 4. MANAGEMENT COMMITTEE */}
      <section id="committee" className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <SectionHeading
            eyebrow="Leadership"
            subtitle="Elected office bearers and management committee guiding ISMAA Mumbai Chapter."
          >
            Management Committee
          </SectionHeading>

          {ldg.committee ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="rounded-2xl overflow-hidden border border-gray-200 p-4 space-y-3">
                  <Skeleton className="h-56 w-full rounded-xl" />
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : committee.length === 0 ? (
            <p className="text-center text-gray-400">Committee details coming soon.</p>
          ) : (
            <div className="space-y-12">
              {officeBearers.length > 0 && (
                <div>
                  <p
                    className="text-xs font-bold uppercase tracking-widest mb-4 text-center"
                    style={{ color: theme.primary }}
                  >
                    Executive Office Bearers
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {officeBearers.map((member) => (
                      <CommitteeCard key={member.id} member={member} featured />
                    ))}
                  </div>
                </div>
              )}

              {mcMembers.length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest mb-4 text-center text-gray-500">
                    Management Committee Members
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {mcMembers.map((member) => (
                      <CommitteeCard key={member.id} member={member} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 5. EVENTS & CELEBRATIONS */}
      <section id="events" className="py-20 px-4" style={{ backgroundColor: theme.surface }}>
        <div className="max-w-5xl mx-auto">
          <SectionHeading
            eyebrow="Gatherings"
            subtitle="Annual meets, jubilee celebrations, technical talks, and alumni fellowship events."
          >
            Events &amp; Celebrations
          </SectionHeading>

          {ldg.events ? (
            <div className="space-y-6">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-52 rounded-2xl" />
              ))}
            </div>
          ) : events.length === 0 ? (
            <p className="text-center text-gray-400">No events yet.</p>
          ) : (
            <>
              <div className="space-y-8">
                {events.slice(0, 3).map((event) => (
                <div
                  key={event.id}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200/80 hover:shadow-md transition-shadow"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12">
                    {event.images?.length > 0 && (
                      <div className="md:col-span-5 bg-gray-100 relative group">
                        <button
                          type="button"
                          onClick={() => openLightbox(event.images, 0)}
                          className="block w-full h-56 md:h-full relative overflow-hidden cursor-pointer"
                          aria-label={`View photos for ${event.title}`}
                        >
                          <img
                            src={event.images[0].imageUrl}
                            alt={event.images[0].caption || event.title}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            loading="lazy"
                          />
                          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-black/65 text-white">
                            <ZoomIn size={12} />
                            {event.images.length} photo{event.images.length > 1 ? 's' : ''}
                          </span>
                        </button>
                      </div>
                    )}

                    <div
                      className={`${
                        event.images?.length > 0 ? 'md:col-span-7' : 'md:col-span-12'
                      } p-6 sm:p-8 flex flex-col justify-center`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        {event.eventDate && (
                          <span
                            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full"
                            style={{ backgroundColor: theme.accentLight, color: theme.dark }}
                          >
                            <Calendar size={12} />
                            {new Date(event.eventDate).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </span>
                        )}
                      </div>

                      <h3 className="text-xl sm:text-2xl font-bold mb-2" style={{ color: theme.dark }}>
                        {event.title}
                      </h3>

                      {event.description && (
                        <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                          {event.description}
                        </p>
                      )}

                      {event.images?.length > 1 && (
                        <div className="flex gap-2 overflow-x-auto mt-4 pt-2">
                          {event.images.slice(1).map((img, i) => (
                            <button
                              key={img.id}
                              type="button"
                              onClick={() => openLightbox(event.images, i + 1)}
                              className="shrink-0 rounded-lg overflow-hidden border border-gray-200 hover:opacity-90 cursor-pointer"
                              aria-label={img.caption || `Event photo ${i + 2}`}
                            >
                              <img
                                src={img.imageUrl}
                                alt={img.caption || event.title}
                                className="h-14 w-20 object-cover"
                                loading="lazy"
                              />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              </div>
              <div className="text-center mt-10">
                <Link
                  to="/events"
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-xl font-semibold text-white transition-opacity hover:opacity-90 shadow-sm"
                  style={{ backgroundColor: theme.primary }}
                >
                  View All Events <ChevronRight size={17} />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* 6. GALLERY */}
      <section id="gallery" className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <SectionHeading
            eyebrow="Moments"
            subtitle="Snapshots from chapter meets, campus memories, and alumni gatherings."
          >
            Gallery
          </SectionHeading>

          {ldg.gallery ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-56 rounded-xl" />
              ))}
            </div>
          ) : gallery.length === 0 ? (
            <p className="text-center text-gray-400">No gallery images yet.</p>
          ) : (
            <>
              <div
                className={`grid gap-5 ${
                  gallery.length <= 2
                    ? 'grid-cols-1 sm:grid-cols-2 max-w-4xl mx-auto'
                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                }`}
              >
                {gallery.slice(0, 6).map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => openLightbox(gallery, idx)}
                    className="group relative overflow-hidden rounded-2xl border border-gray-200 shadow-xs hover:shadow-lg transition-all text-left cursor-pointer aspect-[4/3]"
                  >
                    <img
                      src={img.imageUrl}
                      alt={img.caption || 'Gallery image'}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent flex flex-col justify-end p-4">
                      <div className="flex items-end justify-between gap-2">
                        <p className="text-white text-sm font-medium line-clamp-2">
                          {img.caption || 'ISMAA Mumbai Gallery'}
                        </p>
                        <ZoomIn size={16} className="text-white/80 shrink-0" />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              <div className="text-center mt-10">
                <Link
                  to="/gallery"
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-xl font-semibold text-white transition-opacity hover:opacity-90 shadow-sm"
                  style={{ backgroundColor: theme.primary }}
                >
                  View Full Gallery <ChevronRight size={17} />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* 7. ARCHIVES */}
      <section id="archives" className="py-20 px-4" style={{ backgroundColor: theme.cream }}>
        <div className="max-w-6xl mx-auto">
          <SectionHeading
            eyebrow="Down Memory Lane"
            subtitle="Historic batch reunions, golden & silver jubilees, and chapter milestones."
          >
            Archives
          </SectionHeading>

          {ldg.archives ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-56 rounded-xl" />
              ))}
            </div>
          ) : archives.length === 0 ? (
            <p className="text-center text-gray-400">No archive photos yet.</p>
          ) : (
            <>
              {archiveYears.length > 1 && (
                <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
                  <button
                    type="button"
                    onClick={() => setArchiveYear('ALL')}
                    className="px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer"
                    style={
                      archiveYear === 'ALL'
                        ? { backgroundColor: theme.primary, color: '#fff' }
                        : { backgroundColor: '#fff', color: theme.dark, border: '1px solid #e5e7eb' }
                    }
                  >
                    All Years ({archives.length})
                  </button>
                  {archiveYears.map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setArchiveYear(String(yr))}
                      className="px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer"
                      style={
                        String(archiveYear) === String(yr)
                          ? { backgroundColor: theme.primary, color: '#fff' }
                          : { backgroundColor: '#fff', color: theme.dark, border: '1px solid #e5e7eb' }
                      }
                    >
                      {yr}
                    </button>
                  ))}
                </div>
              )}

              <div
                className={`grid gap-5 ${
                  filteredArchives.length <= 2
                    ? 'grid-cols-1 sm:grid-cols-2 max-w-4xl mx-auto'
                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                }`}
              >
                {filteredArchives.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => openLightbox(filteredArchives, idx)}
                    className="group bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-xs hover:shadow-lg transition-all text-left cursor-pointer"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                      <img
                        src={img.imageUrl}
                        alt={img.caption || `Archive ${img.year || ''}`}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                      {img.year && (
                        <span
                          className="absolute top-3 left-3 text-xs font-bold px-3 py-1 rounded-full shadow-sm"
                          style={{ backgroundColor: theme.accent, color: theme.dark }}
                        >
                          {img.year}
                        </span>
                      )}
                    </div>
                    <div className="p-4 flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold" style={{ color: theme.dark }}>
                        {img.caption || `Archive Photo (${img.year || 'Historic'})`}
                      </p>
                      <ZoomIn size={15} className="text-gray-400 shrink-0" />
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* 8. ISM ALUMNI CHAPTERS */}
      <section id="chapters" className="py-20 px-4" style={{ backgroundColor: theme.surface }}>
        <div className="max-w-6xl mx-auto">
          <SectionHeading
            eyebrow="Pan-India Network"
            subtitle="Sister IIT (ISM) alumni chapters connecting ISMites across major cities."
          >
            ISM Alumni Chapters
          </SectionHeading>

          {ldg.chapters ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-56 rounded-2xl" />
              ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {chapters.slice(0, 4).map((ch) => (
                  <div
                    key={ch.id}
                    className="bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-xs hover:shadow-md transition-shadow flex flex-col"
                  >
                    {ch.photoUrl ? (
                      <img
                        src={ch.photoUrl}
                        alt={ch.name}
                        className="w-full h-36 object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div
                        className="w-full h-32 flex items-center justify-center"
                        style={{ backgroundColor: `${theme.primary}10` }}
                      >
                        <div
                          className="w-12 h-12 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: theme.primaryLight }}
                        >
                          <MapPin size={22} style={{ color: theme.primary }} />
                        </div>
                      </div>
                    )}

                    <div className="p-4 flex-1">
                      <h3 className="font-bold text-base" style={{ color: theme.dark }}>
                        {ch.name}
                      </h3>
                      {ch.address && (
                        <p className="text-xs text-gray-500 mt-2 flex items-start gap-1.5 leading-relaxed">
                          <MapPin size={12} className="mt-0.5 shrink-0" style={{ color: theme.primary }} />
                          <span className="line-clamp-3">{ch.address}</span>
                        </p>
                      )}
                      {ch.contactNo && (
                        <p className="text-xs text-gray-600 mt-2 flex items-center gap-1.5">
                          <Phone size={12} style={{ color: theme.primary }} />
                          {ch.contactNo}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-center mt-10">
                <Link
                  to="/chapters"
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-xl font-semibold text-white transition-opacity hover:opacity-90 shadow-sm"
                  style={{ backgroundColor: theme.primary }}
                >
                  View All Chapters <ChevronRight size={17} />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* 9. GUEST HOUSE */}
      <GuestHouseSection hotel={hotel} loading={ldg.hotel} />

      <PublicFooter />

      <Lightbox
        items={lightbox.items}
        index={lightbox.index}
        onClose={() => setLightbox({ items: [], index: null })}
        onChangeIndex={(index) => setLightbox((prev) => ({ ...prev, index }))}
      />
    </div>
  )
}
