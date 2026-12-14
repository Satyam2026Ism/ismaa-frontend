import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { scrollToSectionId } from './utils/scroll'
import Home           from './pages/Home'
import Members        from './pages/Members'
import Chapters       from './pages/Chapters'
import Events         from './pages/Events'
import Gallery        from './pages/Gallery'
import Login          from './pages/admin/Login'
import Dashboard      from './pages/admin/Dashboard'
import AdminMembers   from './pages/admin/AdminMembers'
import AdminBookings  from './pages/admin/AdminBookings'
import AdminChapters  from './pages/admin/AdminChapters'
import AdminGallery   from './pages/admin/AdminGallery'
import AdminContent   from './pages/admin/AdminContent'
import AdminLayout    from './pages/admin/layout/AdminLayout'

function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' })
      return
    }

    const targetId = hash.slice(1)
    let cancelled = false
    let userInterrupted = false
    let lastHeight = document.body.scrollHeight

    const stopOnUserInput = () => {
      userInterrupted = true
      detachInputListeners()
    }
    const detachInputListeners = () => {
      window.removeEventListener('wheel', stopOnUserInput)
      window.removeEventListener('touchstart', stopOnUserInput)
    }

    window.addEventListener('wheel', stopOnUserInput, { passive: true })
    window.addEventListener('touchstart', stopOnUserInput, { passive: true })

    // Align smoothly right after mount, then re-align cleanly as async sections expand
    const rafId = requestAnimationFrame(() => {
      if (!cancelled && !userInterrupted) scrollToSectionId(targetId, { smooth: true })
    })

    let ro = null
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        if (cancelled || userInterrupted) return
        const nextHeight = document.body.scrollHeight
        if (nextHeight !== lastHeight) {
          lastHeight = nextHeight
          scrollToSectionId(targetId, { smooth: false })
        }
      })
      ro.observe(document.body)
    }

    const settleTimer = setTimeout(() => {
      if (!cancelled && !userInterrupted) scrollToSectionId(targetId, { smooth: true })
    }, 350)

    const cleanupTimer = setTimeout(() => {
      cancelled = true
      detachInputListeners()
      if (ro) ro.disconnect()
    }, 1800)

    return () => {
      cancelled = true
      cancelAnimationFrame(rafId)
      clearTimeout(settleTimer)
      clearTimeout(cleanupTimer)
      detachInputListeners()
      if (ro) ro.disconnect()
    }
  }, [pathname, hash])

  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <Routes>
        {/* Public routes */}
        <Route path="/"         element={<Home />} />
        <Route path="/events"   element={<Events />} />
        <Route path="/gallery"  element={<Gallery />} />
        <Route path="/members"  element={<Members />} />
        <Route path="/chapters" element={<Chapters />} />

        {/* Admin auth */}
        <Route path="/admin/login" element={<Login />} />

        {/* Protected admin routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index                  element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard"       element={<Dashboard />} />
          <Route path="members"         element={<AdminMembers />} />
          <Route path="bookings"        element={<AdminBookings />} />
          <Route path="chapters"        element={<AdminChapters />} />
          <Route path="gallery"         element={<AdminGallery />} />
          <Route path="content"         element={<AdminContent />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
