import React, { useMemo, useState } from 'react'
import {
  CalendarCheck, CalendarRange, List, Plus, Search, LogIn, ArrowRight, ArrowLeft,
  CheckCircle2, Clock, ArrowRightLeft, Wifi, Coffee, CreditCard, LogOut, AlertTriangle,
  Building2, UserCheck, Printer,
} from 'lucide-react'
import { usePms } from '../shared/state/PmsContext'
import { canPerformAction, maskIdProof } from '../shared/lib/permissions'
import {
  ContentCard, EmptyState, Modal, PageContainer, PageHeader,
  StatusBadge, TableContainer,
} from '../shared/components/LayoutKit'
import { cx, inr } from '../shared/lib/format'
import type {
  BillingType, BookingSource, BookingStatus, BookingType, IdProofType, Invoice, PaymentMethod,
} from '../types/pms'
import { InvoicePrintModal } from './FinancePages'

export function ReservationsPage({ onNavigate }: { onNavigate: (k: string) => void }) {
  const { state, createBooking, updateBookingStatus, saveCustomer, notify } = usePms()
  const [view, setView] = useState<'list' | 'calendar'>('list')
  const [statusFilter, setStatusFilter] = useState('all')
  const [q, setQ] = useState('')
  const [createOpen, setCreateOpen] = useState(false)

  // New Booking Form
  const [bookingType, setBookingType] = useState<BookingType>('Advance')
  const [customerId, setCustomerId] = useState(state.customers[0]?.id ?? '')
  const [quickCustName, setQuickCustName] = useState('')
  const [quickCustMobile, setQuickCustMobile] = useState('')
  const [roomNumber, setRoomNumber] = useState('')
  const [arrivalDate, setArrivalDate] = useState(state.hotel.businessDate)
  const [departureDate, setDepartureDate] = useState('2026-12-04')
  const [adults, setAdults] = useState(2)
  const [children, setChildren] = useState(0)
  const [discountAmount, setDiscountAmount] = useState(0)
  const [advancePaid, setAdvancePaid] = useState(2000)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI')
  const [source, setSource] = useState<BookingSource>('Direct')
  const [companyId, setCompanyId] = useState('')
  const [groupCode, setGroupCode] = useState('')
  const [specialRequests, setSpecialRequests] = useState('')
  const [bookingStatus, setBookingStatus] = useState<BookingStatus>('Confirmed')
  const [formErr, setFormErr] = useState('')

  const operationalRooms = state.rooms.filter((r) => r.maintenanceStatus === 'Operational')

  const list = useMemo(
    () =>
      state.bookings.filter((b) => {
        if (statusFilter !== 'all' && b.status !== statusFilter) return false
        if (q && !`${b.bookingNumber} ${b.customerName} ${b.customerMobile} ${b.roomNumber}`.toLowerCase().includes(q.toLowerCase())) return false
        return true
      }),
    [state.bookings, statusFilter, q],
  )

  const handleOpenNew = () => {
    setFormErr('')
    const firstAvail = operationalRooms.find((r) => r.occupancyStatus === 'Available')?.number ?? operationalRooms[0]?.number ?? ''
    setRoomNumber(firstAvail)
    setCustomerId(state.customers[0]?.id ?? '')
    setCreateOpen(true)
  }

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    setFormErr('')
    let targetCustId = customerId
    if (!targetCustId && quickCustName.trim()) {
      const created = saveCustomer({
        name: quickCustName.trim(), mobile: quickCustMobile.trim() || '+91 98000 00000',
        email: '', address: '', city: '', state: '', nationality: 'Indian',
        idProofType: 'Aadhaar', idProofNumber: 'PENDING', idVerified: false, purposeOfVisit: 'Business',
      })
      targetCustId = created.id
    }
    const rm = state.rooms.find((r) => r.number === roomNumber)
    const rate = rm ? (rm.customRate ?? rm.defaultRate) : 2800
    const res = createBooking({
      bookingType, customerId: targetCustId, roomNumber, arrivalDate, arrivalTime: state.hotel.checkInTime,
      departureDate, departureTime: state.hotel.checkOutTime, adults, children, roomRate: rate,
      discountAmount, advancePaid, paymentMethod, source, companyId: companyId || undefined,
      groupCode: groupCode || undefined, specialRequests, status: bookingStatus,
    })
    if (!res.ok) {
      setFormErr(res.error ?? 'Failed to create booking.')
      return
    }
    setCreateOpen(false)
    setQuickCustName(''); setQuickCustMobile(''); setSpecialRequests('')
  }

  const days = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Front Office', 'Reservations']}
        title="Booking Management"
        description="Advance, Walk-in, Group & Company reservations with backend overlap prevention"
        primaryAction={
          <button onClick={handleOpenNew} className="flex h-10 items-center gap-2 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white hover:bg-brand-hover">
            <Plus className="size-4" /> New Booking
          </button>
        }
        secondaryActions={
          <div className="flex rounded-[8px] border border-line bg-surface p-0.5">
            {([['list', List, 'List'], ['calendar', CalendarRange, 'Calendar']] as const).map(([v, Icon, lbl]) => (
              <button key={v} onClick={() => setView(v)} className={cx('flex h-9 items-center gap-1.5 rounded-[6px] px-3 text-[13px] font-medium', view === v ? 'bg-brand-light text-brand' : 'text-ink-2 hover:text-ink')}>
                <Icon className="size-4" /> {lbl}
              </button>
            ))}
          </div>
        }
        filters={
          <>
            <label className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Booking #, customer, room…" className="h-10 w-full rounded-[8px] border border-line bg-canvas pl-9 pr-3 text-[13px]" />
            </label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-10 rounded-[8px] border border-line bg-surface px-3 text-[13px]">
              <option value="all">All Statuses</option>
              {(['Pending', 'Confirmed', 'Checked-in', 'Completed', 'Cancelled', 'No-show'] as const).map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </>
        }
      />

      {view === 'list' ? (
        <TableContainer>
          <table className="w-full min-w-[920px] text-left text-[13px]">
            <thead className="border-b border-line bg-canvas text-[12px] text-ink-3">
              <tr>
                <th className="px-4 py-3 font-medium">Booking #</th>
                <th className="px-3 py-3 font-medium">Customer &amp; Type</th>
                <th className="px-3 py-3 font-medium">Room</th>
                <th className="px-3 py-3 font-medium">Dates</th>
                <th className="px-3 py-3 text-right font-medium">Rate / Advance</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {list.map((b) => (
                <tr key={b.id} className="hover:bg-canvas/60">
                  <td className="num px-4 py-3 font-semibold text-ink">{b.bookingNumber}</td>
                  <td className="px-3 py-3">
                    <div className="font-medium text-ink">{b.customerName}</div>
                    <div className="text-[12px] text-ink-3">{b.bookingType} · {b.source} · <span className="num">{b.customerMobile}</span></div>
                  </td>
                  <td className="num px-3 py-3 font-semibold">{b.roomNumber}</td>
                  <td className="num px-3 py-3 text-[12px] text-ink-2">{b.arrivalDate} → {b.departureDate} ({b.nights}n)</td>
                  <td className="num px-3 py-3 text-right">
                    <div className="font-medium">{inr(b.roomRate)}/n</div>
                    <div className="text-[12px] text-ok">Adv {inr(b.advancePaid)}</div>
                  </td>
                  <td className="px-3 py-3">
                    <StatusBadge tone={b.status === 'Checked-in' ? 'info' : b.status === 'Confirmed' ? 'resv' : b.status === 'Pending' ? 'warn' : b.status === 'Completed' ? 'ok' : 'err'}>
                      {b.status}
                    </StatusBadge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      {b.status === 'Pending' && (
                        <button onClick={() => updateBookingStatus(b.id, 'Confirmed')} className="h-8 rounded-[8px] border border-brand/40 px-2.5 text-[12px] font-medium text-brand hover:bg-brand-light">Confirm</button>
                      )}
                      {(b.status === 'Confirmed' || b.status === 'Pending') && (
                        <>
                          <button onClick={() => onNavigate('checkin')} className="h-8 rounded-[8px] bg-brand px-3 text-[12px] font-medium text-white hover:bg-brand-hover">Check-in</button>
                          <button onClick={() => updateBookingStatus(b.id, 'No-show')} className="h-8 rounded-[8px] border border-line px-2.5 text-[12px] font-medium hover:bg-canvas">No-show</button>
                          <button onClick={() => updateBookingStatus(b.id, 'Cancelled')} className="h-8 rounded-[8px] border border-err/30 px-2.5 text-[12px] font-medium text-err hover:bg-err-bg">Cancel</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableContainer>
      ) : (
        <TableContainer>
          <table className="w-full min-w-[780px] border-collapse text-left text-[12px]">
            <thead>
              <tr className="border-b border-line bg-canvas">
                <th className="w-32 px-4 py-3 font-semibold">Room</th>
                {days.map((d) => (
                  <th key={d} className={cx('num border-l border-line px-3 py-3 font-semibold', d === state.hotel.businessDate ? 'bg-brand-light text-brand' : 'text-ink-2')}>
                    {d.slice(5)} {d === state.hotel.businessDate ? '· Today' : ''}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {state.rooms.slice(0, 16).map((rm) => (
                <tr key={rm.number}>
                  <td className="num px-4 py-2.5 font-semibold">Room {rm.number}</td>
                  {days.map((d) => {
                    const b = state.bookings.find((bk) => bk.roomNumber === rm.number && !['Cancelled', 'No-show', 'Completed'].includes(bk.status) && d >= bk.arrivalDate && d < bk.departureDate)
                    return (
                      <td key={d} className="border-l border-line-soft p-1.5">
                        {rm.maintenanceStatus !== 'Operational' ? (
                          <div className="rounded bg-err-bg px-2 py-1 text-center text-[11px] font-medium text-err">{rm.maintenanceStatus}</div>
                        ) : b ? (
                          <div className={cx('truncate rounded px-2 py-1 text-[11px] font-medium', b.status === 'Checked-in' ? 'bg-info text-white' : b.status === 'Confirmed' ? 'bg-resv-bg text-resv' : 'bg-warn-bg text-warn')}>
                            {b.customerName}
                          </div>
                        ) : <div className="text-center text-ink-3">—</div>}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </TableContainer>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Reservation" subtitle="Prevents overlapping dates and double bookings automatically.">
        <form onSubmit={handleCreate} className="space-y-4">
          {formErr && <div className="rounded-[8px] border border-err/30 bg-err-bg p-3 text-[13px] font-medium text-err">{formErr}</div>}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-[12px] font-medium text-ink-2">Booking Type</label>
              <select value={bookingType} onChange={(e) => setBookingType(e.target.value as BookingType)} className="mt-1 h-10 w-full rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]">
                <option value="Advance">Advance</option><option value="Walk-in">Walk-in</option><option value="Group">Group</option><option value="Company">Company</option>
              </select>
            </div>
            <div>
              <label className="text-[12px] font-medium text-ink-2">Status</label>
              <select value={bookingStatus} onChange={(e) => setBookingStatus(e.target.value as BookingStatus)} className="mt-1 h-10 w-full rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]">
                <option value="Confirmed">Confirmed</option><option value="Pending">Pending</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-[12px] font-medium text-ink-2">Select Registered Customer (or enter new below)</label>
              <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="mt-1 h-10 w-full rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]">
                <option value="">-- Quick Register New Customer --</option>
                {state.customers.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.mobile} ({c.regNumber})</option>)}
              </select>
            </div>
            {!customerId && (
              <>
                <input required placeholder="New Customer Name *" value={quickCustName} onChange={(e) => setQuickCustName(e.target.value)} className="h-10 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
                <input required placeholder="Mobile Number *" value={quickCustMobile} onChange={(e) => setQuickCustMobile(e.target.value)} className="num h-10 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
              </>
            )}
            <div><label className="text-[12px] font-medium text-ink-2">Arrival Date *</label><input type="date" value={arrivalDate} onChange={(e) => setArrivalDate(e.target.value)} className="num mt-1 h-10 w-full rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]" /></div>
            <div><label className="text-[12px] font-medium text-ink-2">Departure Date *</label><input type="date" value={departureDate} onChange={(e) => setDepartureDate(e.target.value)} className="num mt-1 h-10 w-full rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]" /></div>
            <div>
              <label className="text-[12px] font-medium text-ink-2">Room *</label>
              <select value={roomNumber} onChange={(e) => setRoomNumber(e.target.value)} className="mt-1 h-10 w-full rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]">
                {operationalRooms.map((r) => <option key={r.number} value={r.number}>Room {r.number} · {inr(r.customRate ?? r.defaultRate)}/n</option>)}
              </select>
            </div>
            <div>
              <label className="text-[12px] font-medium text-ink-2">Booking Source</label>
              <select value={source} onChange={(e) => setSource(e.target.value as BookingSource)} className="mt-1 h-10 w-full rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]">
                <option value="Direct">Direct</option><option value="Walk-in">Walk-in</option><option value="Phone">Phone</option><option value="Company">Company</option><option value="Reference">Reference</option>
              </select>
            </div>
            <div>
              <label className="text-[12px] font-medium text-ink-2">Company (Optional)</label>
              <select value={companyId} onChange={(e) => setCompanyId(e.target.value)} className="mt-1 h-10 w-full rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]">
                <option value="">Individual</option>
                {state.companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[12px] font-medium text-ink-2">Advance Payment (₹)</label>
              <div className="mt-1 flex gap-2">
                <input type="number" min={0} value={advancePaid} onChange={(e) => setAdvancePaid(Number(e.target.value))} className="num h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
                <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)} className="h-10 rounded-[8px] border border-line bg-canvas px-2 text-[12px]">
                  {state.hotel.enabledPaymentMethods.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
            </div>
          </div>
          <input placeholder="Special requests / Group code" value={specialRequests} onChange={(e) => setSpecialRequests(e.target.value)} className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="h-10 rounded-[8px] border border-line px-4 text-[13px]">Cancel</button>
            <button type="submit" className="h-10 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white">Save Booking</button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  )
}

/** Streamlined 3-Stage Guided Check-in (non-confusing, covers booking/walk-in, guest + optional GST, ID, room, rate, advance & Wi-Fi) */
export function GuidedCheckInPage({ onNavigate }: { onNavigate: (k: string) => void }) {
  const { state, saveCustomer, saveCompany, executeGuidedCheckIn, notify } = usePms()
  const [step, setStep] = useState(1)

  const [bookingId, setBookingId] = useState<string>('')
  const [customerId, setCustomerId] = useState<string>(state.customers[0]?.id ?? '')
  const [newMode, setNewMode] = useState(false)
  const [custName, setCustName] = useState('')
  const [custMobile, setCustMobile] = useState('')
  const [custCity, setCustCity] = useState('')
  const [idType, setIdType] = useState<IdProofType>('Aadhaar')
  const [idNumber, setIdNumber] = useState('')
  const [idVerified, setIdVerified] = useState(true)

  // Optional GST / Company fields during entry
  const [showGstOptional, setShowGstOptional] = useState(false)
  const [companyId, setCompanyId] = useState('')
  const [optCompanyName, setOptCompanyName] = useState('')
  const [optGstin, setOptGstin] = useState('')

  const readyRooms = state.rooms.filter((r) => r.occupancyStatus === 'Available' && r.maintenanceStatus === 'Operational' && (r.housekeepingStatus === 'Ready' || r.housekeepingStatus === 'Clean'))
  const [roomNumber, setRoomNumber] = useState(readyRooms[0]?.number ?? '')
  const [arrivalDate, setArrivalDate] = useState(state.hotel.businessDate)
  const [departureDate, setDepartureDate] = useState('2026-12-04')
  const [adults, setAdults] = useState(2)
  const [children, setChildren] = useState(0)
  const [additionalGuests, setAdditionalGuests] = useState('')
  const [roomRate, setRoomRate] = useState(readyRooms[0]?.defaultRate ?? 2800)
  const [rateOverrideReason, setRateOverrideReason] = useState('')
  const [advancePaid, setAdvancePaid] = useState(2000)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI')
  const [issueWifi, setIssueWifi] = useState(true)
  const [remarks, setRemarks] = useState('')

  const pendingBookings = state.bookings.filter((b) => b.status === 'Confirmed' || b.status === 'Pending')
  const selectedCustomer = state.customers.find((c) => c.id === customerId)
  const mobileMatches = useMemo(() => {
    const norm = custMobile.replace(/[^0-9]/g, '')
    if (norm.length < 6) return []
    return state.customers.filter((c) => c.mobile.replace(/[^0-9]/g, '').includes(norm))
  }, [custMobile, state.customers])

  const selectBooking = (id: string) => {
    setBookingId(id)
    const b = pendingBookings.find((x) => x.id === id)
    if (b) {
      setNewMode(false)
      setCustomerId(b.customerId)
      const c = state.customers.find((cu) => cu.id === b.customerId)
      if (c) {
        setIdType(c.idProofType); setIdNumber(c.idProofNumber); setIdVerified(c.idVerified)
        if (c.gstin || c.companyName) { setShowGstOptional(true); setOptCompanyName(c.companyName ?? ''); setOptGstin(c.gstin ?? '') }
      }
      setRoomNumber(b.roomNumber)
      setArrivalDate(b.arrivalDate)
      setDepartureDate(b.departureDate)
      setAdults(b.adults)
      setChildren(b.children)
      setRoomRate(b.roomRate)
      setCompanyId(b.companyId ?? '')
      setAdvancePaid(b.advancePaid)
      setPaymentMethod(b.paymentMethod)
    }
  }

  const handleConfirmCheckIn = () => {
    let finalCompId = companyId
    if (!finalCompId && optGstin.trim() && optCompanyName.trim()) {
      const createdComp = saveCompany({
        name: optCompanyName.trim(), address: custCity || 'India', gstin: optGstin.trim().toUpperCase(),
        contactPerson: newMode ? custName : (selectedCustomer?.name ?? 'Guest'),
        contactNumber: newMode ? custMobile : (selectedCustomer?.mobile ?? ''),
        email: '', paymentTerms: 'Immediate', negotiatedDiscountPct: 0, active: true,
      })
      finalCompId = createdComp.id
    }

    let finalCustId = customerId
    if (newMode) {
      if (!custName.trim() || !custMobile.trim()) {
        notify('err', 'Required fields', 'Enter guest name and mobile number.')
        setStep(1)
        return
      }
      const created = saveCustomer({
        name: custName.trim(), mobile: custMobile.trim(), email: '', address: '', city: custCity, state: '',
        nationality: 'Indian', idProofType: idType, idProofNumber: idNumber || 'VERIFIED', idVerified,
        purposeOfVisit: finalCompId || optGstin ? 'Business' : 'Leisure',
        companyId: finalCompId || undefined, companyName: optCompanyName.trim() || undefined, gstin: optGstin.trim().toUpperCase() || undefined,
      })
      finalCustId = created.id
    }

    const res = executeGuidedCheckIn({
      existingBookingId: bookingId || undefined,
      customerId: finalCustId,
      idVerified,
      roomNumber,
      arrivalDate,
      departureDate,
      adults,
      children,
      additionalGuests,
      roomRate,
      rateOverrideReason: rateOverrideReason || undefined,
      companyId: finalCompId || undefined,
      advancePaid,
      paymentMethod,
      issueWifi,
      remarks,
    })
    if (!res.ok && res.error) {
      notify('err', 'Check-in blocked', res.error)
      return
    }
    onNavigate('inhouse')
  }

  const STAGES = [
    { n: 1, title: '1. Guest, ID & Optional GST' },
    { n: 2, title: '2. Room Selection & Tariff' },
    { n: 3, title: '3. Advance, Wi-Fi & Confirm' },
  ]

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Front Office', 'Check-in']}
        title="Fast Check-in & Manual Entry"
        description="Simple 3-stage check-in with optional GST number, ID verification, room assignment & Wi-Fi voucher"
      />

      {/* Clean 3-Stage Stepper */}
      <div className="grid gap-3 sm:grid-cols-3">
        {STAGES.map((st) => (
          <button
            key={st.n}
            onClick={() => setStep(st.n)}
            className={cx(
              'flex h-12 items-center justify-between rounded-[12px] border px-4 text-left text-[13.5px] font-semibold transition-all',
              step === st.n
                ? 'border-brand bg-brand text-white shadow-[0_6px_16px_-4px_rgba(108,92,231,0.45)]'
                : step > st.n
                  ? 'border-ok/30 bg-ok-bg text-ok'
                  : 'border-line bg-surface text-ink-2 hover:bg-canvas',
            )}
          >
            <span>{st.title}</span>
            {step > st.n && <CheckCircle2 className="size-4 shrink-0" />}
          </button>
        ))}
      </div>

      <ContentCard title={STAGES[step - 1].title}>
        {step === 1 && (
          <div className="space-y-5">
            {pendingBookings.length > 0 && (
              <div>
                <div className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-ink-3">Quick Load Confirmed Booking (or Walk-in below)</div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <button onClick={() => { setBookingId(''); setNewMode(true) }} className={cx('rounded-[12px] border p-3.5 text-left transition-colors', !bookingId && newMode ? 'border-brand bg-brand-light' : 'border-line hover:bg-canvas')}>
                    <div className="font-semibold text-ink">Walk-in / Manual Customer Entry</div>
                    <div className="text-[12px] text-ink-3">Enter new guest directly</div>
                  </button>
                  {pendingBookings.map((b) => (
                    <button key={b.id} onClick={() => selectBooking(b.id)} className={cx('flex items-center justify-between rounded-[12px] border p-3.5 text-left', bookingId === b.id ? 'border-brand bg-brand-light' : 'border-line hover:bg-canvas')}>
                      <div><div className="font-semibold text-ink">{b.customerName} · Room {b.roomNumber}</div><div className="num text-[12px] text-ink-3">{b.bookingNumber} · Adv {inr(b.advancePaid)}</div></div>
                      <StatusBadge tone="brand">{b.status}</StatusBadge>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2 border-t border-line-soft pt-4">
              <button type="button" onClick={() => setNewMode(false)} className={cx('h-9 rounded-[10px] px-3.5 text-[13px] font-semibold', !newMode ? 'bg-brand text-white' : 'border border-line bg-canvas text-ink-2')}>Select Existing Customer</button>
              <button type="button" onClick={() => setNewMode(true)} className={cx('h-9 rounded-[10px] px-3.5 text-[13px] font-semibold', newMode ? 'bg-brand text-white' : 'border border-line bg-canvas text-ink-2')}>Manual New Customer Entry</button>
            </div>

            {!newMode ? (
              <select
                value={customerId}
                onChange={(e) => {
                  setCustomerId(e.target.value)
                  const c = state.customers.find((x) => x.id === e.target.value)
                  if (c) { setIdType(c.idProofType); setIdNumber(c.idProofNumber); setIdVerified(c.idVerified); setOptCompanyName(c.companyName ?? ''); setOptGstin(c.gstin ?? '') }
                }}
                className="h-11 w-full rounded-[10px] border border-line bg-canvas px-3 text-[14px]"
              >
                {state.customers.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.mobile} ({c.regNumber})</option>)}
              </select>
            ) : (
              <div className="grid gap-3 sm:grid-cols-3">
                <input required placeholder="Guest Full Name *" value={custName} onChange={(e) => setCustName(e.target.value)} className="h-10 rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
                <input required placeholder="Mobile Number *" value={custMobile} onChange={(e) => setCustMobile(e.target.value)} className="num h-10 rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
                <input placeholder="City" value={custCity} onChange={(e) => setCustCity(e.target.value)} className="h-10 rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
                {mobileMatches.length > 0 && (
                  <div className="sm:col-span-3 rounded-[10px] bg-warn-bg p-3 text-[12px] text-warn">
                    Shared mobile detected ({mobileMatches.map((m) => m.name).join(', ')}). Proceeding creates a distinct profile without merging.
                  </div>
                )}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <select value={idType} onChange={(e) => setIdType(e.target.value as IdProofType)} className="h-10 rounded-[10px] border border-line bg-canvas px-3 text-[13px]">
                <option value="Aadhaar">Aadhaar</option><option value="Passport">Passport</option><option value="Driving Licence">Driving Licence</option><option value="Voter ID">Voter ID</option>
              </select>
              <input value={idNumber} onChange={(e) => setIdNumber(e.target.value)} placeholder="ID Proof Number" className="num h-10 rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
            </div>

            <label className="flex items-center gap-2 text-[13px] font-medium text-ink">
              <input type="checkbox" checked={idVerified} onChange={(e) => setIdVerified(e.target.checked)} className="size-4 accent-brand" />
              Original government ID verified
            </label>

            {/* Optional GST Number & Company Billing during Entry */}
            <div className="rounded-[12px] border border-dashed border-line bg-canvas/70 p-4 space-y-3">
              <label className="flex cursor-pointer items-center justify-between text-[13px] font-semibold text-ink">
                <span>Add Company Name &amp; GST Number (Optional)</span>
                <input type="checkbox" checked={showGstOptional} onChange={(e) => setShowGstOptional(e.target.checked)} className="size-4 accent-brand" />
              </label>
              {showGstOptional && (
                <div className="grid gap-3 sm:grid-cols-3 pt-1">
                  <select value={companyId} onChange={(e) => {
                    setCompanyId(e.target.value)
                    const c = state.companies.find((x) => x.id === e.target.value)
                    if (c) { setOptCompanyName(c.name); setOptGstin(c.gstin) }
                  }} className="h-10 rounded-[10px] border border-line bg-surface px-2.5 text-[13px]">
                    <option value="">New / Custom Company</option>
                    {state.companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  <input value={optCompanyName} onChange={(e) => setOptCompanyName(e.target.value)} placeholder="Company Name (Optional)" className="h-10 rounded-[10px] border border-line bg-surface px-3 text-[13px]" />
                  <input value={optGstin} onChange={(e) => setOptGstin(e.target.value.toUpperCase())} placeholder="GSTIN e.g. 27AABCM... (Optional)" className="num h-10 rounded-[10px] border border-line bg-surface px-3 text-[13px]" />
                </div>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-3 md:grid-cols-5">
              {readyRooms.map((r) => {
                const cat = state.categories.find((c) => c.id === r.categoryId)
                const active = roomNumber === r.number
                return (
                  <button
                    key={r.number}
                    onClick={() => { setRoomNumber(r.number); setRoomRate(r.customRate ?? r.defaultRate) }}
                    className={cx('rounded-[12px] border p-3.5 text-left transition-all', active ? 'border-brand bg-brand-light ring-1 ring-brand/30' : 'border-line bg-surface hover:bg-canvas')}
                  >
                    <div className="num text-[18px] font-bold text-ink">{r.number}</div>
                    <div className="text-[12px] text-ink-2">{cat?.name}</div>
                    <div className="num mt-1 text-[13px] font-semibold text-brand">{inr(r.customRate ?? r.defaultRate)}/n</div>
                  </button>
                )
              })}
            </div>

            <div className="grid gap-4 border-t border-line-soft pt-4 sm:grid-cols-2 lg:grid-cols-4">
              <div><label className="text-[12px] font-medium text-ink-2">Check-in Date</label><input type="date" value={arrivalDate} onChange={(e) => setArrivalDate(e.target.value)} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
              <div><label className="text-[12px] font-medium text-ink-2">Expected Check-out</label><input type="date" value={departureDate} onChange={(e) => setDepartureDate(e.target.value)} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
              <div><label className="text-[12px] font-medium text-ink-2">Nightly Rate (₹)</label><input type="number" value={roomRate} onChange={(e) => setRoomRate(Number(e.target.value))} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
              <div><label className="text-[12px] font-medium text-ink-2">Adults / Children</label><div className="mt-1 flex gap-2"><input type="number" min={1} value={adults} onChange={(e) => setAdults(Number(e.target.value))} className="num h-10 w-full rounded-[10px] border border-line bg-canvas px-3" /><input type="number" min={0} value={children} onChange={(e) => setChildren(Number(e.target.value))} className="num h-10 w-full rounded-[10px] border border-line bg-canvas px-3" /></div></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <input value={additionalGuests} onChange={(e) => setAdditionalGuests(e.target.value)} placeholder="Co-occupant names (optional)" className="h-10 rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
              <input value={rateOverrideReason} onChange={(e) => setRateOverrideReason(e.target.value)} placeholder="Rate override reason (if rate modified)" className="h-10 rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="text-[12px] font-medium text-ink-2">Advance Payment (₹)</label><input type="number" min={0} value={advancePaid} onChange={(e) => setAdvancePaid(Number(e.target.value))} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[14px] font-semibold" /></div>
              <div><label className="text-[12px] font-medium text-ink-2">Payment Method</label><select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)} className="mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[14px]">{state.hotel.enabledPaymentMethods.map((m) => <option key={m} value={m}>{m}</option>)}</select></div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-line bg-canvas p-4">
              <label className="flex items-center gap-2.5 text-[13.5px] font-medium text-ink">
                <input type="checkbox" checked={issueWifi} onChange={(e) => setIssueWifi(e.target.checked)} className="size-4 accent-brand" />
                Auto-generate Wi-Fi voucher on <strong>{state.hotel.wifiSsid}</strong>
              </label>
              <input value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Check-in remarks" className="h-9 w-full sm:w-64 rounded-[8px] border border-line bg-surface px-3 text-[12.5px]" />
            </div>

            <div className="grid gap-3 rounded-[14px] border border-brand-line bg-brand-light p-4 text-[13px] sm:grid-cols-3">
              <div><span className="text-ink-2 block text-[11px]">Guest</span><strong>{newMode ? (custName || '—') : selectedCustomer?.name}</strong></div>
              <div><span className="text-ink-2 block text-[11px]">Room &amp; Rate</span><strong className="num">Room {roomNumber} · {inr(roomRate)}/n</strong></div>
              <div><span className="text-ink-2 block text-[11px]">GST / Billing</span><strong>{optGstin ? `${optCompanyName || 'GST'} (${optGstin})` : 'Individual'}</strong></div>
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-between border-t border-line-soft pt-4">
          <button disabled={step === 1} onClick={() => setStep((s) => s - 1)} className="flex h-10 items-center gap-1.5 rounded-[10px] border border-line px-4 text-[13px] font-medium disabled:opacity-40"><ArrowLeft className="size-4" /> Back</button>
          {step < 3 ? (
            <button onClick={() => setStep((s) => s + 1)} className="flex h-10 items-center gap-1.5 rounded-[10px] bg-brand px-5 text-[13px] font-semibold text-white hover:bg-brand-hover">Continue <ArrowRight className="size-4" /></button>
          ) : (
            <button onClick={handleConfirmCheckIn} className="flex h-10 items-center gap-2 rounded-[10px] bg-brand px-5 text-[13px] font-semibold text-white shadow-[0_6px_16px_-4px_rgba(108,92,231,0.45)] hover:bg-brand-hover"><CheckCircle2 className="size-4" /> Complete Check-in</button>
          )}
        </div>
      </ContentCard>
    </PageContainer>
  )
}

export function InHouseGuestsPage({ onNavigate }: { onNavigate: (k: string) => void }) {
  const { state, getBookingFinancials, extendStay, changeRoom, addFolioCharge, notify } = usePms()
  const [moveFor, setMoveFor] = useState<string | null>(null)
  const [targetRoom, setTargetRoom] = useState('')
  const [chargeFor, setChargeFor] = useState<string | null>(null)
  const [chargeType, setChargeType] = useState<'Extra Bed' | 'Extra Person' | 'Laundry' | 'Other' | 'Discount'>('Laundry')
  const [chargeDesc, setChargeDesc] = useState('')
  const [chargeAmt, setChargeAmt] = useState(500)

  const stays = state.bookings.filter((b) => b.status === 'Checked-in')
  const readyRooms = state.rooms.filter((r) => r.occupancyStatus === 'Available' && r.maintenanceStatus === 'Operational' && (r.housekeepingStatus === 'Ready' || r.housekeepingStatus === 'Clean'))

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Front Office', 'In-house Guests']}
        title="In-house Guest Management"
        description="Manage active stays, extensions, room transfers (preserving history), running charges, and Wi-Fi"
      />

      <TableContainer>
        <table className="w-full min-w-[1000px] text-left text-[13px]">
          <thead className="border-b border-line bg-canvas text-[12px] text-ink-3">
            <tr>
              <th className="px-4 py-3 font-medium">Room</th>
              <th className="px-3 py-3 font-medium">Guest</th>
              <th className="px-3 py-3 font-medium">Check-in / Expected Out</th>
              <th className="px-3 py-3 text-right font-medium">Room + Extras</th>
              <th className="px-3 py-3 text-right font-medium">Canteen</th>
              <th className="px-3 py-3 text-right font-medium">Advance / Paid</th>
              <th className="px-3 py-3 text-right font-medium">Outstanding</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {stays.map((b) => {
              const fin = getBookingFinancials(b.id)
              return (
                <tr key={b.id}>
                  <td className="num px-4 py-3 font-semibold text-info">Room {b.roomNumber}</td>
                  <td className="px-3 py-3"><div className="font-semibold text-ink">{b.customerName}</div><div className="num text-[12px] text-ink-3">{b.customerMobile}</div></td>
                  <td className="num px-3 py-3 text-[12px] text-ink-2"><div>{b.arrivalDate} {b.arrivalTime}</div><div>Out: {b.departureDate}</div></td>
                  <td className="num px-3 py-3 text-right">{inr(fin.roomRent + fin.extraCharges)}</td>
                  <td className="num px-3 py-3 text-right">{inr(fin.canteenTotal)}</td>
                  <td className="num px-3 py-3 text-right text-ok">{inr(fin.totalPaid)}</td>
                  <td className={cx('num px-3 py-3 text-right font-semibold', fin.balanceDue > 0 ? 'text-warn' : 'text-ok')}>{inr(fin.balanceDue)}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex flex-wrap justify-end gap-1.5">
                      <button onClick={() => { const r = extendStay(b.id, 1); if (!r.ok && r.error) notify('warn', 'Conflict', r.error) }} className="h-8 rounded-[8px] border border-line px-2.5 text-[12px] font-medium hover:bg-canvas">+1 Night</button>
                      <button onClick={() => { setMoveFor(b.id); setTargetRoom(readyRooms[0]?.number ?? '') }} className="h-8 rounded-[8px] border border-line px-2.5 text-[12px] font-medium hover:bg-canvas">Change Room</button>
                      <button onClick={() => { setChargeFor(b.id); setChargeDesc(''); setChargeAmt(500) }} className="h-8 rounded-[8px] border border-line px-2.5 text-[12px] font-medium hover:bg-canvas">+ Charge</button>
                      <button onClick={() => onNavigate('new_order')} className="h-8 rounded-[8px] border border-line px-2.5 text-[12px] font-medium hover:bg-canvas">Food</button>
                      <button onClick={() => onNavigate('checkout')} className="h-8 rounded-[8px] bg-brand px-3 text-[12px] font-medium text-white hover:bg-brand-hover">Check-out</button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </TableContainer>

      <Modal open={!!moveFor} onClose={() => setMoveFor(null)} title="Change Guest Room" subtitle="Original stay history & financial charges remain preserved.">
        <div className="space-y-4">
          <select value={targetRoom} onChange={(e) => setTargetRoom(e.target.value)} className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[14px]">
            {readyRooms.map((r) => <option key={r.number} value={r.number}>Room {r.number} (Floor {r.floor})</option>)}
          </select>
          <div className="flex justify-end gap-2">
            <button onClick={() => setMoveFor(null)} className="h-10 rounded-[8px] border border-line px-4 text-[13px]">Cancel</button>
            <button onClick={() => { if (moveFor && targetRoom && changeRoom(moveFor, targetRoom).ok) setMoveFor(null) }} className="h-10 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white">Confirm Move</button>
          </div>
        </div>
      </Modal>

      <Modal open={!!chargeFor} onClose={() => setChargeFor(null)} title="Add Charge / Discount to Folio">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (chargeFor) {
              const isDisc = chargeType === 'Discount'
              addFolioCharge(chargeFor, {
                type: chargeType,
                description: chargeDesc || chargeType,
                amount: isDisc ? -Math.abs(chargeAmt) : Math.abs(chargeAmt),
                taxPct: isDisc ? 0 : 12,
              })
              setChargeFor(null)
            }
          }}
          className="space-y-3"
        >
          <select value={chargeType} onChange={(e) => setChargeType(e.target.value as any)} className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]">
            <option value="Laundry">Laundry</option><option value="Extra Bed">Extra Bed</option><option value="Extra Person">Extra Person</option><option value="Other">Other Service</option><option value="Discount">Discount</option>
          </select>
          <input required placeholder="Description *" value={chargeDesc} onChange={(e) => setChargeDesc(e.target.value)} className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          <input type="number" min={1} value={chargeAmt} onChange={(e) => setChargeAmt(Number(e.target.value))} className="num h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setChargeFor(null)} className="h-10 rounded-[8px] border border-line px-4 text-[13px]">Cancel</button>
            <button type="submit" className="h-10 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white">Post to Folio</button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  )
}

/** Section 20: Dedicated Check-out Review Screen */
export function CheckOutPage({ onNavigate }: { onNavigate: (k: string) => void }) {
  const { state, currentRole, getBookingFinancials, executeCheckOut, notify } = usePms()
  const stays = state.bookings.filter((b) => b.status === 'Checked-in')
  const [selectedId, setSelectedId] = useState<string>(stays[0]?.id ?? '')
  const [billingType, setBillingType] = useState<BillingType>('Combined Bill')
  const [isGst, setIsGst] = useState(true)
  const [companyId, setCompanyId] = useState('')
  const [optCompanyName, setOptCompanyName] = useState('')
  const [optGstin, setOptGstin] = useState('')
  const [poRef, setPoRef] = useState('')
  const [empName, setEmpName] = useState('')
  const [method1, setMethod1] = useState<PaymentMethod>('UPI')
  const [amt1, setAmt1] = useState(0)
  const [method2, setMethod2] = useState<PaymentMethod>('Cash')
  const [amt2, setAmt2] = useState(0)
  const [printedInv, setPrintedInv] = useState<{ invoice: Invoice; isProforma: boolean } | null>(null)

  const active = stays.find((b) => b.id === selectedId) ?? stays[0] ?? null
  const activeCustomer = active ? state.customers.find((c) => c.id === active.customerId) : undefined
  const fin = active ? getBookingFinancials(active.id) : null
  const canApproveCredit = currentRole ? canPerformAction(currentRole, 'approve') : false

  const selectStay = (id: string) => {
    setSelectedId(id)
    const b = stays.find((x) => x.id === id)
    if (b) {
      const f = getBookingFinancials(b.id)
      const cust = state.customers.find((c) => c.id === b.customerId)
      setCompanyId(b.companyId ?? '')
      setOptCompanyName(cust?.companyName ?? '')
      setOptGstin(cust?.gstin ?? '')
      setBillingType(b.companyId ? 'Company Bill' : 'Individual Bill')
      setAmt1(f.balanceDue)
      setAmt2(0)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Front Office', 'Check-out']}
        title="Check-out Review & Final Settlement"
        description="Verifies pending KOTs, splits final payments, generates GST invoice, marks room Dirty & expires Wi-Fi"
      />

      {!active || !fin ? (
        <EmptyState icon={LogOut} title="No active in-house stays" description="Checked-in guests ready for check-out appear here." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          {/* Stay Selector */}
          <ContentCard title="In-house Rooms" compact>
            <div className="space-y-2">
              {stays.map((b) => {
                const f = getBookingFinancials(b.id)
                return (
                  <button
                    key={b.id}
                    onClick={() => selectStay(b.id)}
                    className={cx('flex w-full items-center justify-between rounded-[8px] border p-3 text-left transition-colors', active.id === b.id ? 'border-brand bg-brand-light' : 'border-line hover:bg-canvas')}
                  >
                    <div>
                      <div className="num font-semibold text-ink">Room {b.roomNumber} · {b.customerName}</div>
                      <div className="num text-[12px] text-ink-3">Out {b.departureDate}</div>
                    </div>
                    <span className={cx('num text-[12px] font-semibold', f.balanceDue > 0 ? 'text-warn' : 'text-ok')}>{inr(f.balanceDue)}</span>
                  </button>
                )
              })}
            </div>
          </ContentCard>

          {/* Checkout Breakdown & Settlement */}
          <ContentCard title={`Check-out Review · Room ${active.roomNumber} (${active.customerName})`} subtitle={`${active.bookingNumber} · ${active.arrivalDate} → ${active.departureDate} (${active.nights} nights)`}>
            {fin.pendingKotsCount > 0 && (
              <div className="mb-4 flex items-center justify-between gap-3 rounded-[8px] border border-warn/40 bg-warn-bg p-3 text-[13px] text-warn">
                <span className="flex items-center gap-2 font-medium"><AlertTriangle className="size-4 shrink-0" /> {fin.pendingKotsCount} pending canteen KOT(s) must be delivered or cancelled before check-out.</span>
                <button onClick={() => onNavigate('active_orders')} className="font-semibold underline">Open Orders</button>
              </div>
            )}

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2 rounded-[12px] border border-line bg-canvas p-4 text-[13px]">
                <div className="flex justify-between"><span>Room Rent ({active.nights} nights)</span><span className="num font-medium">{inr(fin.roomRent)}</span></div>
                <div className="flex justify-between"><span>Canteen Charges</span><span className="num font-medium">{inr(fin.canteenTotal)}</span></div>
                <div className="flex justify-between"><span>Additional Charges</span><span className="num font-medium">{inr(fin.extraCharges)}</span></div>
                <div className="flex justify-between text-ok"><span>Discounts</span><span className="num">– {inr(fin.discounts)}</span></div>
                <div className="flex justify-between border-t border-line pt-2"><span>Taxable Amount</span><span className="num font-medium">{inr(fin.taxableAmount)}</span></div>
                <div className="flex justify-between"><span>Applicable GST</span><span className="num font-medium">{isGst ? inr(fin.taxAmount) : '₹0 (Non-GST)'}</span></div>
                <div className="flex justify-between border-t border-line pt-2 text-[15px] font-semibold"><span>Total Invoice</span><span className="num">{inr(isGst ? fin.grossTotal : fin.taxableAmount)}</span></div>
                <div className="flex justify-between text-ok"><span>Advance &amp; Prior Payments</span><span className="num">– {inr(fin.totalPaid)}</span></div>
                <div className="flex justify-between border-t border-line pt-2 text-[16px] font-semibold text-warn"><span>Remaining Balance</span><span className="num">{inr(fin.balanceDue)}</span></div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[12px] font-medium text-ink-2">Billing Type</label>
                    <select value={billingType} onChange={(e) => setBillingType(e.target.value as BillingType)} className="mt-1 h-10 w-full rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]">
                      <option value="Individual Bill">Individual Bill</option><option value="Company Bill">Company Bill</option><option value="Combined Bill">Combined Bill</option><option value="Room Bill">Room Bill</option>
                    </select>
                  </div>
                  <div className="flex items-end">
                    <label className="flex h-10 items-center gap-2 text-[13px] font-medium">
                      <input type="checkbox" checked={isGst} onChange={(e) => setIsGst(e.target.checked)} className="accent-brand" /> GST Invoice
                    </label>
                  </div>
                </div>

                {billingType === 'Company Bill' ? (
                  <div className="space-y-2 rounded-[10px] border border-line bg-canvas/50 p-3">
                    <select value={companyId} onChange={(e) => {
                      setCompanyId(e.target.value)
                      const c = state.companies.find((x) => x.id === e.target.value)
                      if (c) { setOptCompanyName(c.name); setOptGstin(c.gstin) }
                    }} className="h-10 w-full rounded-[10px] border border-line bg-surface px-2.5 text-[13px]">
                      <option value="">Custom / Manual Company GSTIN…</option>
                      {state.companies.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.gstin})</option>)}
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                      <input value={optCompanyName} onChange={(e) => setOptCompanyName(e.target.value)} placeholder="Company Name (Optional)" className="h-9 rounded-[8px] border border-line bg-surface px-2.5 text-[12px]" />
                      <input value={optGstin} onChange={(e) => setOptGstin(e.target.value.toUpperCase())} placeholder="Party GSTIN (Optional)" className="num h-9 rounded-[8px] border border-line bg-surface px-2.5 text-[12px]" />
                      <input value={poRef} onChange={(e) => setPoRef(e.target.value)} placeholder="PO Reference" className="h-9 rounded-[8px] border border-line bg-surface px-2.5 text-[12px]" />
                      <input value={empName} onChange={(e) => setEmpName(e.target.value)} placeholder="Employee Name" className="h-9 rounded-[8px] border border-line bg-surface px-2.5 text-[12px]" />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2 rounded-[10px] border border-dashed border-line bg-canvas/50 p-3">
                    <input value={optCompanyName || activeCustomer?.companyName || ''} onChange={(e) => setOptCompanyName(e.target.value)} placeholder="Company / Firm Name (Optional)" className="h-9 rounded-[8px] border border-line bg-surface px-2.5 text-[12px]" />
                    <input value={optGstin || activeCustomer?.gstin || ''} onChange={(e) => setOptGstin(e.target.value.toUpperCase())} placeholder="Guest GSTIN (Optional)" className="num h-9 rounded-[8px] border border-line bg-surface px-2.5 text-[12px]" />
                  </div>
                )}

                {fin.balanceDue > 0 && (
                  <div className="space-y-2 rounded-[10px] border border-line p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-semibold text-ink-2">Final / Split Payment</span>
                      <button type="button" onClick={() => { setAmt1(fin.balanceDue); setAmt2(0) }} className="text-[11px] font-semibold text-brand hover:underline">
                        Auto-fill {inr(fin.balanceDue)}
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <select value={method1} onChange={(e) => setMethod1(e.target.value as PaymentMethod)} className="h-9 rounded-[8px] border border-line bg-canvas px-2 text-[12px]">
                        {state.hotel.enabledPaymentMethods.map((m) => <option key={m} value={m}>{m}</option>)}
                      </select>
                      <input type="number" min={0} value={amt1} onChange={(e) => setAmt1(Number(e.target.value))} className="num h-9 rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]" />
                      <select value={method2} onChange={(e) => setMethod2(e.target.value as PaymentMethod)} className="h-9 rounded-[8px] border border-line bg-canvas px-2 text-[12px]">
                        {state.hotel.enabledPaymentMethods.map((m) => <option key={m} value={m}>{m}</option>)}
                      </select>
                      <input type="number" min={0} value={amt2} onChange={(e) => setAmt2(Number(e.target.value))} className="num h-9 rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]" />
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      const comp = companyId ? state.companies.find((c) => c.id === companyId) : undefined
                      setPrintedInv({
                        isProforma: true,
                        invoice: {
                          id: `PRO-${active.id}`,
                          invoiceNumber: `PRO-${active.bookingNumber}`,
                          bookingId: active.id,
                          billingType,
                          isGstInvoice: isGst,
                          customerName: active.customerName,
                          customerMobile: active.customerMobile,
                          roomNumber: active.roomNumber,
                          companyId: comp?.id,
                          companyName: comp?.name || optCompanyName || activeCustomer?.companyName,
                          companyGstin: comp?.gstin || optGstin || activeCustomer?.gstin,
                          poReference: poRef || undefined,
                          employeeName: empName || undefined,
                          roomRentTotal: fin.roomRent,
                          nights: active.nights,
                          extraChargesTotal: fin.extraCharges,
                          canteenTotal: fin.canteenTotal,
                          discountTotal: fin.discounts,
                          taxableAmount: fin.taxableAmount,
                          taxAmount: isGst ? fin.taxAmount : 0,
                          totalAmount: isGst ? fin.grossTotal : fin.taxableAmount,
                          advanceApplied: fin.advancePaid,
                          paymentsApplied: fin.otherPayments,
                          balanceDue: fin.balanceDue,
                          status: 'Finalized',
                          creditNotes: [],
                          createdAt: `${state.hotel.businessDate} (Proforma)`,
                        },
                      })
                    }}
                    className="flex h-10 items-center justify-center gap-1.5 rounded-[10px] border border-line bg-surface px-3.5 text-[13px] font-semibold text-ink hover:bg-canvas"
                  >
                    <Printer className="size-4 text-brand" /> Preview Bill
                  </button>
                  <button
                    onClick={() => {
                      const out = executeCheckOut({
                        bookingId: active.id, billingType, isGstInvoice: isGst, companyId: companyId || undefined,
                        companyName: optCompanyName || activeCustomer?.companyName || undefined,
                        companyGstin: optGstin || activeCustomer?.gstin || undefined,
                        poReference: poRef || undefined, employeeName: empName || undefined,
                        splits: [{ method: method1, amount: amt1 }, { method: method2, amount: amt2 }],
                        creditApproved: false,
                      })
                      if (!out.ok && out.error) notify('err', 'Check-out blocked', out.error)
                      else if (out.invoice) setPrintedInv({ invoice: out.invoice, isProforma: false })
                    }}
                    className="flex h-10 flex-1 items-center justify-center gap-2 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white shadow-[0_6px_16px_-4px_rgba(108,92,231,0.45)] hover:bg-brand-hover"
                  >
                    <LogOut className="size-4" /> Complete Check-out &amp; Print Bill
                  </button>
                  {fin.balanceDue > amt1 + amt2 && canApproveCredit && (
                    <button
                      onClick={() => {
                        const out = executeCheckOut({
                          bookingId: active.id, billingType, isGstInvoice: isGst, companyId: companyId || undefined,
                          companyName: optCompanyName || activeCustomer?.companyName || undefined,
                          companyGstin: optGstin || activeCustomer?.gstin || undefined,
                          splits: [{ method: method1, amount: amt1 }, { method: method2, amount: amt2 }],
                          creditApproved: true,
                        })
                        if (!out.ok && out.error) notify('err', 'Error', out.error)
                        else if (out.invoice) setPrintedInv({ invoice: out.invoice, isProforma: false })
                      }}
                      className="h-10 rounded-[10px] border border-warn/40 bg-warn-bg px-3 text-[12px] font-semibold text-warn"
                    >
                      Approve Credit Checkout
                    </button>
                  )}
                </div>
              </div>
            </div>
          </ContentCard>
        </div>
      )}

      <InvoicePrintModal
        invoice={printedInv?.invoice ?? null}
        isProforma={printedInv?.isProforma ?? false}
        onClose={() => {
          const wasFinal = printedInv && !printedInv.isProforma
          setPrintedInv(null)
          if (wasFinal) onNavigate('billing_invoices')
        }}
      />
    </PageContainer>
  )
}
