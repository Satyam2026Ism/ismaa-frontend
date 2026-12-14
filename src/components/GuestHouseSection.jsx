import { useState, useMemo } from 'react'
import {
  MapPin,
  Phone,
  Mail,
  CheckCircle2,
  FileText,
  Clock,
  CreditCard,
  X,
  Copy,
  Check,
  Send,
  Users,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react'
import api from '../api/axios'
import { theme } from '../theme'
import {
  CHAPTER_CONTACT,
  GUEST_HOUSE_TARIFF,
  GUEST_HOUSE_RULES,
  GUEST_HOUSE_BANK,
} from '../data/guestHouseData'
import {
  isValidEmail,
  validateName,
  validatePhone,
  validateBatch,
  getTodayIsoDate,
} from '../utils/validation'

const RATE_MATRIX = {
  life_sr: { label: 'Life Member (Senior Citizen)', room: 0, full: 1000 },
  life: { label: 'Life Member (Not Sr. Citizen)', room: 1500, full: 6000 },
  non_life: { label: 'Non-Life ISMAA Alumni', room: 2000, full: 8000 },
  faculty: { label: 'ISM Visiting Teaching Faculty', room: 2000, full: null },
  student: { label: 'IIT (ISM) Trainee / Student', room: 500, full: null },
  sponsored: { label: 'Sponsored Guest', room: 2500, full: 10000 },
}

const INITIAL_REQ = {
  memberName: '',
  lmNo: '',
  batch: '',
  discipline: '',
  personsCount: '1',
  email: '',
  mobile: '',
  category: 'life',
  isSponsored: false,
  guestName: '',
  guestMobile: '',
  totalGuests: '1',
  bookingType: 'rooms',
  roomsCount: '1',
  arrivalDate: '',
  departureDate: '',
  acceptedRules: false,
}

export default function GuestHouseSection({ hotel, loading }) {
  const [activeTab, setActiveTab] = useState('tariff')
  const [modalOpen, setModalOpen] = useState(false)
  const [req, setReq] = useState(INITIAL_REQ)
  const [fieldErrors, setFieldErrors] = useState({})
  const [copied, setCopied] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitErr, setSubmitErr] = useState('')
  const [submittedRef, setSubmittedRef] = useState(null)

  const todayStr = getTodayIsoDate()

  const daysCount = useMemo(() => {
    if (!req.arrivalDate || !req.departureDate) return 0
    const start = new Date(req.arrivalDate)
    const end = new Date(req.departureDate)
    const diff = Math.round((end - start) / (1000 * 60 * 60 * 24))
    return diff > 0 ? diff : 0
  }, [req.arrivalDate, req.departureDate])

  const estimate = useMemo(() => {
    const key = req.isSponsored ? 'sponsored' : req.category
    const tier = RATE_MATRIX[key] || RATE_MATRIX.life
    if (req.bookingType === 'full') {
      if (tier.full === null) return { unitRate: null, total: null, note: 'Full GH not applicable for this category' }
      return {
        unitRate: tier.full,
        total: daysCount > 0 ? tier.full * daysCount : tier.full,
        note: `₹${tier.full.toLocaleString('en-IN')}/day (Full Guest House)`,
      }
    }
    const rooms = Math.max(1, Number(req.roomsCount) || 1)
    const perDay = tier.room * rooms
    return {
      unitRate: perDay,
      total: daysCount > 0 ? perDay * daysCount : perDay,
      note:
        tier.room === 0
          ? 'No Charge for 1 room (Sr. Citizen Life Member, max 5 days)'
          : `₹${tier.room.toLocaleString('en-IN')}/room/day × ${rooms} room${rooms > 1 ? 's' : ''}`,
    }
  }, [req.category, req.isSponsored, req.bookingType, req.roomsCount, daysCount])

  const formattedSlip = useMemo(() => {
    const lines = [
      'ISMAA MUMBAI GUEST HOUSE - REQUISITION SLIP',
      ...(submittedRef ? [`Reference No: ${submittedRef.referenceCode}`] : []),
      '-------------------------------------------',
      `Name of Alumni Member: ${req.memberName || '—'}`,
      `LM No: ${req.lmNo || '—'} | Batch: ${req.batch || '—'} | Discipline: ${req.discipline || '—'}`,
      `No. of Persons: ${req.personsCount || '1'}`,
      `Email ID: ${req.email || '—'} | Mobile: +91 ${req.mobile || '—'}`,
      `Category: ${RATE_MATRIX[req.category]?.label || req.category}`,
      ...(req.isSponsored
        ? [
            `Sponsored Guest Name: ${req.guestName || '—'}`,
            `Sponsored Guest Mobile: +91 ${req.guestMobile || '—'}`,
            `Total No. of Guests: ${req.totalGuests || '1'}`,
          ]
        : []),
      `Requirement: ${req.bookingType === 'full' ? 'Full Guest House' : `${req.roomsCount} Room(s)`}`,
      `Scheduled Arrival: ${req.arrivalDate || '—'} (12:00 Hrs. / Noon)`,
      `Scheduled Departure: ${req.departureDate || '—'} (10:00 Hrs.)`,
      `Total Days of Stay: ${daysCount || '—'}`,
      `Applicable Rate: ${estimate.note}`,
      `Estimated Amount Payable: ${
        estimate.total !== null ? `₹${estimate.total.toLocaleString('en-IN')}/-` : 'N/A'
      }`,
      `Rules & Guidelines Accepted: ${req.acceptedRules ? 'Confirmed' : 'Pending'}`,
    ]
    return lines.join('\n')
  }, [req, daysCount, estimate, submittedRef])

  const updateField = (key, value) => {
    setReq((prev) => ({ ...prev, [key]: value }))
    setFieldErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
    if (submitErr) setSubmitErr('')
  }

  const validateForm = () => {
    const errs = {}

    const nameErr = validateName(req.memberName, 'Alumni Member Name')
    if (nameErr) errs.memberName = nameErr

    const batchErr = validateBatch(req.batch)
    if (batchErr) errs.batch = batchErr

    if (!req.email.trim()) {
      errs.email = 'Email ID is required.'
    } else if (!isValidEmail(req.email)) {
      errs.email = 'Enter a valid email address (e.g. name@example.com).'
    }

    const mobErr = validatePhone(req.mobile, { required: true, label: 'Mobile number' })
    if (mobErr) errs.mobile = mobErr

    const persons = Number(req.personsCount)
    if (!Number.isInteger(persons) || persons < 1 || persons > 10) {
      errs.personsCount = 'Must be between 1 and 10.'
    }

    if (!req.arrivalDate) {
      errs.arrivalDate = 'Arrival date is required.'
    } else if (req.arrivalDate < todayStr) {
      errs.arrivalDate = 'Arrival date cannot be in the past.'
    }

    if (!req.departureDate) {
      errs.departureDate = 'Departure date is required.'
    } else if (req.arrivalDate && req.departureDate <= req.arrivalDate) {
      errs.departureDate = 'Departure must be after arrival date.'
    }

    if (req.bookingType === 'full' && (req.category === 'faculty' || req.category === 'student')) {
      errs.bookingType = 'Full Guest House is not applicable for Faculty/Student category.'
    }

    if (req.isSponsored) {
      const gNameErr = validateName(req.guestName, 'Sponsored Guest Name')
      if (gNameErr) errs.guestName = gNameErr
      const gMobErr = validatePhone(req.guestMobile, { required: true, label: 'Guest mobile' })
      if (gMobErr) errs.guestMobile = gMobErr
      const tg = Number(req.totalGuests)
      if (!Number.isInteger(tg) || tg < 1 || tg > 10) {
        errs.totalGuests = '1 to 10 guests max.'
      }
    }

    if (!req.acceptedRules) {
      errs.acceptedRules = 'Please confirm that you have read the Guest House Rules & Guidelines.'
    }

    setFieldErrors(errs)
    return Object.keys(errs).length === 0
  }

  const copySlip = async () => {
    if (!submittedRef && !validateForm()) {
      setSubmitErr('Please fix the highlighted fields before copying the requisition slip.')
      return
    }
    try {
      await navigator.clipboard.writeText(formattedSlip)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      /* fallback ignored */
    }
  }

  const submitRequest = async (e) => {
    e.preventDefault()
    setSubmitErr('')
    if (!validateForm()) {
      setSubmitErr('Please fix the highlighted fields below.')
      return
    }
    setSubmitting(true)
    try {
      const payload = {
        memberName: req.memberName.trim(),
        lmNo: req.lmNo.trim() || null,
        batch: req.batch.trim() || null,
        discipline: req.discipline.trim() || null,
        email: req.email.trim(),
        mobile: req.mobile.trim(),
        personsCount: Number(req.personsCount) || 1,
        category: req.category,
        isSponsored: req.isSponsored,
        guestName: req.isSponsored ? req.guestName.trim() : null,
        guestMobile: req.isSponsored ? req.guestMobile.trim() : null,
        totalGuests: req.isSponsored ? Number(req.totalGuests) || 1 : null,
        bookingType: req.bookingType,
        roomsCount: req.bookingType === 'rooms' ? Number(req.roomsCount) || 1 : 4,
        arrivalDate: req.arrivalDate,
        departureDate: req.departureDate,
        totalDays: daysCount,
        estimatedAmount: estimate.total,
      }
      const { data } = await api.post('/guest-house/bookings', payload)
      setSubmittedRef(data)
    } catch (err) {
      setSubmitErr(err.response?.data?.message || 'Unable to submit booking request. Please verify all inputs.')
    } finally {
      setSubmitting(false)
    }
  }

  const openModal = () => {
    setSubmitErr('')
    setFieldErrors({})
    setSubmittedRef(null)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    if (submittedRef) {
      setReq(INITIAL_REQ)
      setFieldErrors({})
      setSubmittedRef(null)
    }
  }

  const mailtoHref = `mailto:${hotel?.email || CHAPTER_CONTACT.email}?subject=${encodeURIComponent(
    `Guest House Booking Request - ${req.memberName || 'IIT(ISM) Alumni'}${
      submittedRef ? ` (${submittedRef.referenceCode})` : ''
    }`
  )}&body=${encodeURIComponent(formattedSlip)}`

  const amenitiesList = (hotel?.amenities || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  const inputCls = (errKey) =>
    `w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 ${
      fieldErrors[errKey]
        ? 'border-red-500 focus:ring-red-200 bg-red-50/30'
        : 'border-gray-300 focus:ring-primary/40'
    }`

  const srLimitWarning =
    req.category === 'life_sr' &&
    ((!req.isSponsored && daysCount > 5) || (req.isSponsored && daysCount > 7))

  return (
    <section
      id="hotel"
      className="py-20 px-4 text-white"
      style={{ backgroundColor: theme.dark }}
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <span
            className="inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3"
            style={{ backgroundColor: `${theme.accent}22`, color: theme.accent }}
          >
            Alumni Hospitality
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
            {hotel?.name || 'ISMAA Mumbai Guest House (ISM House)'}
          </h2>
          <div className="w-16 h-1 mx-auto rounded" style={{ backgroundColor: theme.accent }} />
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="h-64 rounded-2xl bg-white/10 animate-pulse" />
            <div className="h-64 rounded-2xl bg-white/10 animate-pulse" />
          </div>
        ) : (
          <div className="space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 space-y-5">
                <p className="text-white/85 leading-relaxed text-base">
                  {hotel?.description ||
                    'ISMAA Mumbai Chapter operates a 4-room AC Guest House with an AC drawing room at ISM House, Kandivali East for IIT (ISM) Dhanbad alumni and sponsored guests.'}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl p-4 bg-white/5 border border-white/10 flex items-start gap-3">
                    <Clock size={18} className="shrink-0 mt-0.5" style={{ color: theme.accent }} />
                    <div>
                      <p className="font-semibold text-white">Check-In &amp; Check-Out</p>
                      <p className="text-white/70 text-xs mt-0.5">
                        Check-in: 12:00 Noon • Check-out: 10:00 AM
                      </p>
                    </div>
                  </div>
                  <div className="rounded-xl p-4 bg-white/5 border border-white/10 flex items-start gap-3">
                    <Users size={18} className="shrink-0 mt-0.5" style={{ color: theme.accent }} />
                    <div>
                      <p className="font-semibold text-white">Room Capacity</p>
                      <p className="text-white/70 text-xs mt-0.5">
                        4 AC Double Rooms + Drawing Room (Max 10 adults full GH)
                      </p>
                    </div>
                  </div>
                </div>

                {amenitiesList.length > 0 && (
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-white/50 mb-2.5">
                      Facilities &amp; Amenities
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {amenitiesList.map((a) => (
                        <span
                          key={a}
                          className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-medium"
                          style={{ backgroundColor: `${theme.accent}20`, color: theme.accent }}
                        >
                          <CheckCircle2 size={12} />
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 rounded-2xl p-6 bg-white/5 border border-white/15 space-y-4">
                <h3 className="text-lg font-bold" style={{ color: theme.accent }}>
                  Reservation &amp; Contact
                </h3>

                <div className="space-y-3 text-sm text-white/80">
                  <div className="flex items-start gap-3">
                    <MapPin size={17} className="shrink-0 mt-0.5" style={{ color: theme.accent }} />
                    <span>{hotel?.address || CHAPTER_CONTACT.address}</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone size={17} className="shrink-0 mt-0.5" style={{ color: theme.accent }} />
                    <div className="space-y-1">
                      <p>{hotel?.contact || CHAPTER_CONTACT.landline}</p>
                      <p className="text-xs text-white/60">
                        {CHAPTER_CONTACT.manager.name} ({CHAPTER_CONTACT.manager.role}):{' '}
                        {CHAPTER_CONTACT.manager.phones.join(' / ')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail size={17} className="shrink-0" style={{ color: theme.accent }} />
                    <a
                      href={`mailto:${hotel?.email || CHAPTER_CONTACT.email}`}
                      className="hover:underline text-white"
                    >
                      {hotel?.email || CHAPTER_CONTACT.email}
                    </a>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={openModal}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-transform hover:-translate-y-0.5 cursor-pointer"
                    style={{ backgroundColor: theme.accent, color: theme.dark }}
                  >
                    <FileText size={16} />
                    Fill Requisition Slip
                  </button>
                  <a
                    href={`mailto:${hotel?.email || CHAPTER_CONTACT.email}?subject=Guest%20House%20Booking%20Enquiry`}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm border border-white/25 text-white hover:bg-white/10 transition-colors"
                  >
                    <Mail size={16} />
                    Email Secretary
                  </a>
                </div>
              </div>
            </div>

            {/* Detailed Tabs */}
            <div className="rounded-2xl bg-white text-gray-800 overflow-hidden shadow-xl">
              <div className="flex flex-wrap border-b border-gray-200 bg-gray-50 px-4 pt-3 gap-2">
                {[
                  { id: 'tariff', label: 'Tariff Chart' },
                  { id: 'rules', label: 'Guidelines & Procedure' },
                  { id: 'payment', label: 'Payment, UPI QR & Contacts' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`px-4 py-2.5 text-sm font-semibold rounded-t-lg border-b-2 transition-colors cursor-pointer ${
                      activeTab === t.id
                        ? 'bg-white border-primary text-primary'
                        : 'border-transparent text-gray-500 hover:text-gray-800'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="p-5 sm:p-6">
                {activeTab === 'tariff' && (
                  <div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left border-collapse">
                        <thead>
                          <tr className="border-b-2 border-gray-200 text-xs uppercase tracking-wider text-gray-500">
                            <th className="py-3 pr-4">Category of Occupant</th>
                            <th className="py-3 px-4">Alumni Room / Day</th>
                            <th className="py-3 px-4">Alumni Full GH / Day</th>
                            <th className="py-3 px-4">Sponsored Room / Day</th>
                            <th className="py-3 pl-4">Sponsored Full GH / Day</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {GUEST_HOUSE_TARIFF.map((row) => (
                            <tr key={row.category} className="hover:bg-rose-50/40">
                              <td className="py-3 pr-4">
                                <p className="font-semibold" style={{ color: theme.dark }}>
                                  {row.category}
                                </p>
                                {row.limitNote && (
                                  <p className="text-xs text-gray-500 mt-0.5">{row.limitNote}</p>
                                )}
                              </td>
                              <td className="py-3 px-4 font-medium text-gray-800">{row.memberRoom}</td>
                              <td className="py-3 px-4 text-gray-700">{row.memberFull}</td>
                              <td className="py-3 px-4 text-gray-700">{row.sponsoredRoom}</td>
                              <td className="py-3 pl-4 text-gray-700">{row.sponsoredFull}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <p className="text-xs text-gray-500 mt-4">
                      Note: 100% of applicable tariff is payable in advance to confirm allotment. 50% refund applies on cancellation.
                    </p>
                  </div>
                )}

                {activeTab === 'rules' && (
                  <ul className="space-y-2.5 text-sm text-gray-700">
                    {GUEST_HOUSE_RULES.map((rule, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span
                          className="w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
                          style={{ backgroundColor: theme.primaryLight, color: theme.primary }}
                        >
                          {i + 1}
                        </span>
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {activeTab === 'payment' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-sm items-start">
                    <div className="lg:col-span-5 rounded-xl border border-gray-200 p-4 bg-gray-50 space-y-2">
                      <div className="flex items-center gap-2 font-bold" style={{ color: theme.dark }}>
                        <CreditCard size={16} style={{ color: theme.primary }} />
                        Bank &amp; NEFT / RTGS Details
                      </div>
                      <p><span className="text-gray-500">Bank:</span> {GUEST_HOUSE_BANK.bankName}</p>
                      <p><span className="text-gray-500">Account Name:</span> {GUEST_HOUSE_BANK.accountName}</p>
                      <p><span className="text-gray-500">Account No:</span> <strong className="font-mono">{GUEST_HOUSE_BANK.accountNo}</strong></p>
                      <p><span className="text-gray-500">IFSC Code:</span> <strong className="font-mono">{GUEST_HOUSE_BANK.ifsc}</strong></p>
                      <p><span className="text-gray-500">UPI ID:</span> <strong className="font-mono">{GUEST_HOUSE_BANK.upiId}</strong></p>
                      <p className="text-xs text-gray-500 pt-1">{GUEST_HOUSE_BANK.branchAddress}</p>
                    </div>

                    <div className="lg:col-span-3 rounded-xl border border-gray-200 p-4 bg-white flex flex-col items-center text-center">
                      <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: theme.primary }}>
                        Scan &amp; Pay via UPI
                      </p>
                      <p className="text-[11px] font-semibold text-gray-800">
                        ISMAA MUMBAI CHAPTER
                      </p>
                      <p className="text-[11px] text-gray-500 mb-2 font-mono">
                        {GUEST_HOUSE_BANK.upiId}
                      </p>
                      <img
                        src="/ismaa-upi-qr.svg"
                        alt="ISMAA Mumbai Chapter UPI QR Code"
                        className="w-40 h-40 p-1.5 rounded-xl border border-gray-200 bg-white"
                      />
                    </div>

                    <div className="lg:col-span-4 rounded-xl border border-gray-200 p-4 bg-gray-50 space-y-2">
                      <p className="font-bold" style={{ color: theme.dark }}>
                        Chapter Office Bearers &amp; GH In-Charge
                      </p>
                      <div className="divide-y divide-gray-200">
                        {CHAPTER_CONTACT.officeBearers.map((ob) => (
                          <div key={ob.name} className="py-1.5 flex items-center justify-between gap-2">
                            <div>
                              <span className="font-medium text-gray-800">{ob.name}</span>{' '}
                              <span className="text-xs text-gray-500">({ob.role})</span>
                            </div>
                            <a href={`tel:${ob.phone}`} className="text-xs font-semibold text-primary hover:underline shrink-0">
                              {ob.phone}
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Requisition Slip Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
          onClick={closeModal}
          role="dialog"
          aria-modal="true"
          aria-label="Guest House Requisition Slip"
        >
          <div
            className="bg-white text-gray-800 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 sticky top-0 bg-white z-10">
              <div>
                <h3 className="font-bold text-lg" style={{ color: theme.dark }}>
                  Guest House Requisition Slip
                </h3>
                <p className="text-xs text-gray-500">
                  Saves your booking request in the ISMAA Admin system; use Email Draft / Copy to email payment proof to {hotel?.email || CHAPTER_CONTACT.email}.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close requisition modal"
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            {submittedRef ? (
              <div className="p-8 text-center space-y-5">
                <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center bg-emerald-100 text-emerald-700">
                  <CheckCircle size={32} />
                </div>
                <div>
                  <h4 className="text-xl font-bold" style={{ color: theme.dark }}>
                    Requisition Request Submitted!
                  </h4>
                  <p className="text-sm text-gray-600 mt-1">
                    Reference Code:{' '}
                    <span className="font-mono font-bold px-2 py-0.5 rounded bg-gray-100" style={{ color: theme.primary }}>
                      {submittedRef.referenceCode}
                    </span>
                  </p>
                  <p className="text-xs text-gray-500 mt-2 max-w-md mx-auto">
                    Your provisional request is recorded for the Secretary / GH In-charge. Please email payment proof via <strong>Email Copy to Secretary</strong> or send it directly to <strong>{hotel?.email || CHAPTER_CONTACT.email}</strong>.
                  </p>
                </div>

                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={copySlip}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold border border-gray-300 hover:bg-gray-50 cursor-pointer"
                  >
                    {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
                    {copied ? 'Copied!' : 'Copy Requisition Slip'}
                  </button>
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold border border-gray-300 hover:bg-gray-50"
                  >
                    <Mail size={16} />
                    Email Copy to Secretary
                  </a>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white cursor-pointer"
                    style={{ backgroundColor: theme.primary }}
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form noValidate onSubmit={submitRequest} className="p-6 space-y-5">
                {submitErr && (
                  <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
                    {submitErr}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Alumni Member Name *</label>
                    <input
                      type="text"
                      value={req.memberName}
                      onChange={(e) => updateField('memberName', e.target.value)}
                      placeholder="Sri / Smt. Full Name"
                      className={inputCls('memberName')}
                    />
                    {fieldErrors.memberName && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors.memberName}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">LM No</label>
                      <input
                        type="text"
                        value={req.lmNo}
                        onChange={(e) => updateField('lmNo', e.target.value)}
                        placeholder="LM/..."
                        className={inputCls('lmNo')}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Batch</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        value={req.batch}
                        onChange={(e) => updateField('batch', e.target.value)}
                        placeholder="1988"
                        className={inputCls('batch')}
                      />
                      {fieldErrors.batch && (
                        <p className="text-[11px] text-red-600 mt-1">{fieldErrors.batch}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Discipline</label>
                      <input
                        type="text"
                        value={req.discipline}
                        onChange={(e) => updateField('discipline', e.target.value)}
                        placeholder="Mining"
                        className={inputCls('discipline')}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Email ID *</label>
                    <input
                      type="email"
                      value={req.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="name@example.com"
                      className={inputCls('email')}
                    />
                    {fieldErrors.email && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors.email}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Mobile (+91) *</label>
                      <input
                        type="tel"
                        inputMode="tel"
                        value={req.mobile}
                        onChange={(e) => updateField('mobile', e.target.value)}
                        placeholder="98XXXXXXXX"
                        className={inputCls('mobile')}
                      />
                      {fieldErrors.mobile && (
                        <p className="text-xs text-red-600 mt-1">{fieldErrors.mobile}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">No. of Persons</label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={req.personsCount}
                        onChange={(e) => updateField('personsCount', e.target.value)}
                        className={inputCls('personsCount')}
                      />
                      {fieldErrors.personsCount && (
                        <p className="text-xs text-red-600 mt-1">{fieldErrors.personsCount}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Occupant Category</label>
                    <select
                      value={req.category}
                      onChange={(e) => updateField('category', e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-primary/40"
                    >
                      <option value="life_sr">Life Member (Senior Citizen)</option>
                      <option value="life">Life Member (Not Sr. Citizen)</option>
                      <option value="non_life">Non-Life ISMAA Alumni</option>
                      <option value="faculty">ISM Visiting Teaching Faculty</option>
                      <option value="student">IIT (ISM) Trainee / Student</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Booking Type</label>
                      <select
                        value={req.bookingType}
                        onChange={(e) => updateField('bookingType', e.target.value)}
                        className={`${inputCls('bookingType')} bg-white`}
                      >
                        <option value="rooms">Rooms</option>
                        <option value="full">Full Guest House</option>
                      </select>
                      {fieldErrors.bookingType && (
                        <p className="text-xs text-red-600 mt-1">{fieldErrors.bookingType}</p>
                      )}
                    </div>
                    {req.bookingType === 'rooms' && (
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Rooms Required</label>
                        <select
                          value={req.roomsCount}
                          onChange={(e) => updateField('roomsCount', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-primary/40"
                        >
                          <option value="1">1 Room</option>
                          <option value="2">2 Rooms</option>
                          <option value="3">3 Rooms</option>
                          <option value="4">4 Rooms</option>
                        </select>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Arrival Date (12:00 Noon) *</label>
                    <input
                      type="date"
                      min={todayStr}
                      value={req.arrivalDate}
                      onChange={(e) => updateField('arrivalDate', e.target.value)}
                      className={inputCls('arrivalDate')}
                    />
                    {fieldErrors.arrivalDate && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors.arrivalDate}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Departure Date (10:00 AM) *</label>
                    <input
                      type="date"
                      min={req.arrivalDate || todayStr}
                      value={req.departureDate}
                      onChange={(e) => updateField('departureDate', e.target.value)}
                      className={inputCls('departureDate')}
                    />
                    {fieldErrors.departureDate && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors.departureDate}</p>
                    )}
                  </div>
                </div>

                <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={req.isSponsored}
                    onChange={(e) => updateField('isSponsored', e.target.checked)}
                    className="w-4 h-4 accent-primary"
                  />
                  <span>Booking is for a Sponsored Guest (relatives / friends)</span>
                </label>

                {req.isSponsored && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-gray-50 border border-gray-200 text-sm">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Sponsored Guest Name *</label>
                      <input
                        type="text"
                        value={req.guestName}
                        onChange={(e) => updateField('guestName', e.target.value)}
                        className={inputCls('guestName')}
                      />
                      {fieldErrors.guestName && (
                        <p className="text-xs text-red-600 mt-1">{fieldErrors.guestName}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Guest Mobile (+91) *</label>
                      <input
                        type="tel"
                        inputMode="tel"
                        value={req.guestMobile}
                        onChange={(e) => updateField('guestMobile', e.target.value)}
                        className={inputCls('guestMobile')}
                      />
                      {fieldErrors.guestMobile && (
                        <p className="text-xs text-red-600 mt-1">{fieldErrors.guestMobile}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Total Guests</label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={req.totalGuests}
                        onChange={(e) => updateField('totalGuests', e.target.value)}
                        className={inputCls('totalGuests')}
                      />
                      {fieldErrors.totalGuests && (
                        <p className="text-xs text-red-600 mt-1">{fieldErrors.totalGuests}</p>
                      )}
                    </div>
                  </div>
                )}

                {srLimitWarning && (
                  <div className="flex items-start gap-2.5 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                    <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                    <span>
                      Note: Senior Citizen Life Member concessional stays are limited to 5 days (7 days for sponsored guests). Office bearers will confirm applicable rates on allotment.
                    </span>
                  </div>
                )}

                <div
                  className="rounded-xl p-4 flex flex-wrap items-center justify-between gap-3"
                  style={{ backgroundColor: theme.accentLight, border: `1px solid ${theme.accent}` }}
                >
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.dark }}>
                      Estimated Tariff ({daysCount || 1} day{daysCount > 1 ? 's' : ''})
                    </p>
                    <p className="text-xs text-gray-700 mt-0.5">{estimate.note}</p>
                  </div>
                  <p className="text-xl font-bold" style={{ color: theme.dark }}>
                    {estimate.total !== null ? `₹${estimate.total.toLocaleString('en-IN')}` : 'N/A'}
                  </p>
                </div>

                <div>
                  <label className="flex items-start gap-2 text-xs text-gray-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={req.acceptedRules}
                      onChange={(e) => updateField('acceptedRules', e.target.checked)}
                      className="w-4 h-4 mt-0.5 accent-primary"
                    />
                    <span>
                      I confirm that I have read the Guest House Rules &amp; Guidelines (100% advance payment &amp; 50% cancellation policy). *
                    </span>
                  </label>
                  {fieldErrors.acceptedRules && (
                    <p className="text-xs text-red-600 mt-1">{fieldErrors.acceptedRules}</p>
                  )}
                </div>

                <div className="flex flex-wrap justify-end gap-3 pt-2 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={copySlip}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold border border-gray-300 hover:bg-gray-50 cursor-pointer"
                  >
                    {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
                    {copied ? 'Copied!' : 'Copy Slip'}
                  </button>
                  <a
                    href={mailtoHref}
                    onClick={(e) => {
                      if (!validateForm()) {
                        e.preventDefault()
                        setSubmitErr('Please complete all required fields accurately before opening Email Draft.')
                      }
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold border border-gray-300 hover:bg-gray-50"
                  >
                    <Mail size={16} />
                    Email Draft
                  </a>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
                    style={{ backgroundColor: theme.primary }}
                  >
                    <Send size={16} />
                    {submitting ? 'Submitting…' : 'Submit Booking Request'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
