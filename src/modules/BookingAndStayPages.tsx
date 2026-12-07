import React, { useMemo, useState } from 'react'
import {
  CalendarCheck, CalendarRange, List, Plus, Minus, Search, LogIn, ArrowRight, ArrowLeft,
  CheckCircle2, Clock, ArrowRightLeft, Wifi, Coffee, CreditCard, LogOut, AlertTriangle,
  Building2, UserCheck, Printer, Users, Trash2, BedDouble, LayoutGrid, ShieldCheck,
} from 'lucide-react'
import { usePms, validateGstin, validateIdDocument } from '../shared/state/PmsContext'
import { canPerformAction, maskIdProof } from '../shared/lib/permissions'
import {
  ContentCard, EmptyState, FormSection, Modal, PageContainer, PageHeader,
  StatusBadge, TableContainer,
} from '../shared/components/LayoutKit'
import { cx, inr } from '../shared/lib/format'
import type {
  AdditionalGuest, BillingType, BookingSource, BookingStatus, BookingType,
  CheckoutPolicyMode, IdProofType, Invoice, PaymentMethod,
} from '../types/pms'
import { InvoicePrintModal } from './FinancePages'

export function ReservationsPage({ onNavigate }: { onNavigate: (k: string) => void }) {
  const { state, createBooking, updateBookingStatus, saveCustomer, confirmAction, showResultPopup } = usePms()
  const [view, setView] = useState<'table' | 'cards' | 'calendar'>('table')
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

  const counts = useMemo(() => ({
    all: state.bookings.length,
    Confirmed: state.bookings.filter((b) => b.status === 'Confirmed').length,
    Pending: state.bookings.filter((b) => b.status === 'Pending').length,
    'Checked-in': state.bookings.filter((b) => b.status === 'Checked-in').length,
    Completed: state.bookings.filter((b) => b.status === 'Completed').length,
  }), [state.bookings])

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
        idProofType: 'Aadhaar Card', idProofNumber: 'PENDING', idVerified: false, purposeOfVisit: 'Business',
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
        title="Reservations"
        description="Manage room bookings, confirmations, room allocation calendar & walk-in arrivals"
        primaryAction={
          <button onClick={handleOpenNew} className="flex h-10 items-center gap-2 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white shadow-sm hover:bg-brand-hover">
            <Plus className="size-4" /> New Booking
          </button>
        }
        secondaryActions={
          <div className="flex rounded-[10px] border border-line bg-surface p-0.5">
            {([['table', List, 'Table'], ['cards', LayoutGrid, 'Cards'], ['calendar', CalendarRange, 'Timeline']] as const).map(([v, Icon, lbl]) => (
              <button key={v} onClick={() => setView(v)} className={cx('flex h-9 items-center gap-1.5 rounded-[8px] px-3 text-[13px] font-medium transition-colors', view === v ? 'bg-brand text-white font-semibold' : 'text-ink-2 hover:text-ink')}>
                <Icon className="size-4" /> {lbl}
              </button>
            ))}
          </div>
        }
      />

      {/* Unified Modern Status Filter Tabs + Search Strip */}
      <div className="flex flex-col gap-3 rounded-[14px] border border-line bg-surface p-3 shadow-card lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { key: 'all', label: 'All', count: counts.all },
              { key: 'Confirmed', label: 'Confirmed', count: counts.Confirmed },
              { key: 'Pending', label: 'Pending', count: counts.Pending },
              { key: 'Checked-in', label: 'Checked-in', count: counts['Checked-in'] },
              { key: 'Completed', label: 'Completed', count: counts.Completed },
            ] as const
          ).map((tab) => {
            const activeTab = statusFilter === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={cx(
                  'inline-flex h-9 items-center gap-2 rounded-[9px] border px-3 text-[12.5px] font-medium transition-colors',
                  activeTab ? 'border-brand bg-brand text-white font-semibold shadow-sm' : 'border-line bg-canvas/60 text-ink-2 hover:bg-canvas hover:text-ink',
                )}
              >
                <span>{tab.label}</span>
                <span className={cx('num rounded-md px-1.5 py-0.5 text-[11px] font-bold', activeTab ? 'bg-white/15 text-white' : 'bg-surface text-ink')}>
                  {tab.count}
                </span>
              </button>
            )
          })}
        </div>

        <label className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search booking #, guest, phone, room..." className="h-9 w-full rounded-[9px] border border-line bg-canvas pl-9 pr-3 text-[12.5px] placeholder:text-ink-3 focus:border-brand focus:outline-none" />
        </label>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={CalendarCheck} title="No reservations found" description="Try another status tab or create a new reservation." />
      ) : view === 'cards' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((b) => {
            const initials = b.customerName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'GS'
            const tone = b.status === 'Checked-in' ? 'info' : b.status === 'Confirmed' ? 'resv' : b.status === 'Pending' ? 'warn' : b.status === 'Completed' ? 'ok' : 'err'
            return (
              <div key={b.id} className="flex flex-col justify-between rounded-[14px] border border-line bg-surface p-4 shadow-card transition-all hover:border-brand/40 hover:shadow-md">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-brand-light text-[12px] font-bold text-brand">{initials}</span>
                      <div>
                        <div className="font-semibold text-ink">{b.customerName}</div>
                        <div className="num text-[11.5px] text-ink-3">{b.bookingNumber} · {b.customerMobile}</div>
                      </div>
                    </div>
                    <StatusBadge tone={tone}>{b.status}</StatusBadge>
                  </div>

                  <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-[10px] border border-line-soft bg-canvas/60 p-2.5 text-[12px]">
                    <div className="flex items-center gap-1.5 font-semibold text-ink">
                      <BedDouble className="size-3.5 text-brand" /> Room {b.roomNumber}
                    </div>
                    <div className="num text-right text-ink-2">{b.nights} Night(s) · {b.source}</div>
                    <div className="num col-span-2 border-t border-line-soft pt-1.5 text-[11.5px] text-ink-2">
                      {b.arrivalDate} → {b.departureDate}
                    </div>
                  </div>
                </div>

                <div className="mt-3.5 flex items-center justify-between border-t border-line-soft pt-3">
                  <div className="num text-[12px]">
                    <span className="font-semibold text-ink">{inr(b.roomRate)}/n</span>
                    <span className="ml-2 font-medium text-ok">Adv {inr(b.advancePaid)}</span>
                  </div>
                  <div className="flex gap-1.5">
                    {b.status === 'Pending' && (
                      <button onClick={() => confirmAction({ title: `Confirm Booking ${b.bookingNumber}?`, message: `Confirm reservation for ${b.customerName} in Room ${b.roomNumber}?`, confirmLabel: 'Confirm', onConfirm: () => { updateBookingStatus(b.id, 'Confirmed'); showResultPopup({ title: 'Booking Confirmed', message: `${b.bookingNumber} confirmed.` }) } })} className="h-8 rounded-[8px] border border-brand/40 px-2.5 text-[12px] font-semibold text-brand hover:bg-brand-light">
                        Confirm
                      </button>
                    )}
                    {(b.status === 'Confirmed' || b.status === 'Pending') && (
                      <button onClick={() => onNavigate('checkin')} className="h-8 rounded-[8px] bg-brand px-3 text-[12px] font-semibold text-white hover:bg-brand-hover">
                        Check-in
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : view === 'table' ? (
        <TableContainer>
          <table className="w-full min-w-[960px] text-left text-[13px]">
            <thead>
              <tr>
                <th className="px-4">Guest &amp; Booking #</th>
                <th className="px-3">Room</th>
                <th className="px-3">Stay Dates</th>
                <th className="px-3">Channel</th>
                <th className="px-3 text-right">Tariff &amp; Advance</th>
                <th className="px-3">Status</th>
                <th className="px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((b) => {
                const initials = b.customerName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'GS'
                return (
                  <tr key={b.id}>
                    <td className="px-4">
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-light text-[11px] font-bold text-brand">{initials}</span>
                        <div>
                          <div className="font-semibold text-ink">{b.customerName}</div>
                          <div className="num text-[11.5px] text-ink-3">{b.bookingNumber} · {b.customerMobile}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3">
                      <span className="num inline-flex items-center gap-1.5 rounded-[8px] border border-line bg-canvas px-2.5 py-1 text-[12px] font-semibold text-ink">
                        <BedDouble className="size-3.5 text-brand" /> {b.roomNumber}
                      </span>
                    </td>
                    <td className="num px-3">
                      <div className="font-medium text-ink">{b.arrivalDate.slice(5)} → {b.departureDate.slice(5)}</div>
                      <div className="text-[11.5px] text-ink-3">{b.nights} night(s)</div>
                    </td>
                    <td className="px-3">
                      <div className="text-ink-2">{b.bookingType}</div>
                      <div className="text-[11.5px] text-ink-3">{b.source}</div>
                    </td>
                    <td className="num px-3 text-right">
                      <div className="font-semibold text-ink">{inr(b.roomRate)}/n</div>
                      <div className="text-[11.5px] font-medium text-ok">Adv {inr(b.advancePaid)}</div>
                    </td>
                    <td className="px-3">
                      <StatusBadge tone={b.status === 'Checked-in' ? 'info' : b.status === 'Confirmed' ? 'resv' : b.status === 'Pending' ? 'warn' : b.status === 'Completed' ? 'ok' : 'err'}>
                        {b.status}
                      </StatusBadge>
                    </td>
                    <td className="px-4 text-right">
                      <div className="inline-flex gap-1.5">
                        {b.status === 'Pending' && (
                          <button onClick={() => confirmAction({ title: `Confirm Booking ${b.bookingNumber}?`, message: `Confirm reservation for ${b.customerName} in Room ${b.roomNumber}?`, confirmLabel: 'Confirm Booking', onConfirm: () => { updateBookingStatus(b.id, 'Confirmed'); showResultPopup({ title: 'Booking Confirmed', message: `${b.bookingNumber} for ${b.customerName} is Confirmed.` }) } })} className="h-8 rounded-[8px] border border-brand/40 px-2.5 text-[12px] font-semibold text-brand hover:bg-brand-light">Confirm</button>
                        )}
                        {(b.status === 'Confirmed' || b.status === 'Pending') && (
                          <>
                            <button onClick={() => onNavigate('checkin')} className="h-8 rounded-[8px] bg-brand px-3 text-[12px] font-semibold text-white hover:bg-brand-hover">Check-in</button>
                            <button onClick={() => confirmAction({ title: 'Mark Booking No-Show?', message: `Mark ${b.customerName} (${b.bookingNumber}) as No-show and release Room ${b.roomNumber}?`, confirmLabel: 'Mark No-show', tone: 'warn', onConfirm: () => updateBookingStatus(b.id, 'No-show') })} className="h-8 rounded-[8px] border border-line px-2.5 text-[12px] font-medium text-ink-2 hover:bg-canvas">No-show</button>
                            <button onClick={() => confirmAction({ title: 'Cancel Reservation?', message: `Cancel booking ${b.bookingNumber} for ${b.customerName} (Room ${b.roomNumber})?`, confirmLabel: 'Cancel Booking', tone: 'err', onConfirm: () => updateBookingStatus(b.id, 'Cancelled') })} className="h-8 rounded-[8px] border border-err/30 px-2.5 text-[12px] font-medium text-err hover:bg-err-bg">Cancel</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </TableContainer>
      ) : (
        <div className="overflow-x-auto rounded-[16px] border border-line bg-surface p-4 shadow-card">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[12.5px] font-semibold text-ink">6-Day Room Allocation Timeline</span>
            <div className="flex flex-wrap gap-3 text-[11.5px]">
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-brand" /> Checked-in</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-accent" /> Confirmed</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-warn" /> Pending</span>
            </div>
          </div>
          <div className="min-w-[800px] space-y-1.5">
            <div className="grid grid-cols-[130px_repeat(6,1fr)] gap-2 border-b border-line pb-2 text-[11px] font-bold uppercase tracking-wider text-ink-3">
              <div className="px-2">Room</div>
              {days.map((d) => (
                <div key={d} className={cx('num rounded-[8px] px-2.5 py-1 text-center', d === state.hotel.businessDate ? 'bg-brand text-white' : '')}>
                  {d.slice(5)} {d === state.hotel.businessDate ? '· Today' : ''}
                </div>
              ))}
            </div>
            {state.rooms.slice(0, 16).map((rm) => (
              <div key={rm.number} className="grid grid-cols-[130px_repeat(6,1fr)] items-center gap-2 rounded-[10px] py-1 hover:bg-canvas/50">
                <div className="num flex items-center gap-2 px-2 text-[12.5px] font-semibold text-ink">
                  <BedDouble className="size-3.5 text-ink-3" /> Room {rm.number}
                </div>
                {days.map((d) => {
                  const b = state.bookings.find((bk) => bk.roomNumber === rm.number && !['Cancelled', 'No-show', 'Completed'].includes(bk.status) && d >= bk.arrivalDate && d < bk.departureDate)
                  return (
                    <div key={d} className={cx('rounded-[8px] px-1', d === state.hotel.businessDate ? 'bg-brand-light/40' : '')}>
                      {rm.maintenanceStatus !== 'Operational' ? (
                        <div className="rounded-[7px] bg-err-bg px-2 py-1.5 text-center text-[11px] font-medium text-err">{rm.maintenanceStatus}</div>
                      ) : b ? (
                        <button
                          type="button"
                          onClick={() => (b.status === 'Confirmed' || b.status === 'Pending') && onNavigate('checkin')}
                          className={cx('w-full truncate rounded-[7px] px-2 py-1.5 text-left text-[11px] font-semibold transition-opacity hover:opacity-90', b.status === 'Checked-in' ? 'bg-brand text-white' : b.status === 'Confirmed' ? 'bg-resv-bg text-resv border border-resv/25' : 'bg-warn-bg text-warn')}
                          title={`${b.customerName} (${b.bookingNumber})`}
                        >
                          {b.customerName}
                        </button>
                      ) : (
                        <div className="py-1.5 text-center text-[11px] text-ink-3/50">·</div>
                      )}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Reservation" subtitle="Prevents overlapping dates and double bookings automatically.">
        <form onSubmit={handleCreate} className="space-y-4">
          {formErr && <div className="rounded-[8px] border border-err/30 bg-err-bg p-3 text-[13px] font-medium text-err">{formErr}</div>}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-[12px] font-medium text-ink-2">Booking Type</label>
              <select value={bookingType} onChange={(e) => setBookingType(e.target.value as BookingType)} className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]">
                <option value="Advance">Advance</option><option value="Walk-in">Walk-in</option><option value="Group">Group</option><option value="Company">Company</option>
              </select>
            </div>
            <div>
              <label className="text-[12px] font-medium text-ink-2">Status</label>
              <select value={bookingStatus} onChange={(e) => setBookingStatus(e.target.value as BookingStatus)} className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]">
                <option value="Confirmed">Confirmed</option><option value="Pending">Pending</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-[12px] font-medium text-ink-2">Customer Profile</label>
              <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]">
                <option value="">+ Quick Register New Customer</option>
                {state.customers.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.mobile} ({c.regNumber})</option>)}
              </select>
            </div>
            {!customerId && (
              <>
                <input required placeholder="New Customer Name *" value={quickCustName} onChange={(e) => setQuickCustName(e.target.value)} className="h-11 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
                <input required placeholder="Mobile Number *" value={quickCustMobile} onChange={(e) => setQuickCustMobile(e.target.value)} className="num h-11 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
              </>
            )}
            <div><label className="text-[12px] font-medium text-ink-2">Arrival Date *</label><input type="date" value={arrivalDate} onChange={(e) => setArrivalDate(e.target.value)} className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div><label className="text-[12px] font-medium text-ink-2">Departure Date *</label><input type="date" value={departureDate} onChange={(e) => setDepartureDate(e.target.value)} className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div>
              <label className="text-[12px] font-medium text-ink-2">Room *</label>
              <select value={roomNumber} onChange={(e) => setRoomNumber(e.target.value)} className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]">
                {operationalRooms.map((r) => <option key={r.number} value={r.number}>Room {r.number} · {inr(r.customRate ?? r.defaultRate)}/n</option>)}
              </select>
            </div>
            <div>
              <label className="text-[12px] font-medium text-ink-2">Booking Source</label>
              <select value={source} onChange={(e) => setSource(e.target.value as BookingSource)} className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]">
                <option value="Direct">Direct</option><option value="Walk-in">Walk-in</option><option value="Phone">Phone</option><option value="Company">Company</option><option value="Reference">Reference</option>
              </select>
            </div>
            <div>
              <label className="text-[12px] font-medium text-ink-2">Company (Optional)</label>
              <select value={companyId} onChange={(e) => setCompanyId(e.target.value)} className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]">
                <option value="">Individual</option>
                {state.companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[12px] font-medium text-ink-2">Advance Payment (₹)</label>
              <div className="mt-1 flex gap-2">
                <input type="number" min={0} value={advancePaid} onChange={(e) => setAdvancePaid(Number(e.target.value))} className="num h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
                <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)} className="h-11 rounded-[8px] border border-line bg-canvas px-2 text-[12px]">
                  {state.hotel.enabledPaymentMethods.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
            </div>
          </div>
          <input placeholder="Special requests / Group code" value={specialRequests} onChange={(e) => setSpecialRequests(e.target.value)} className="h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="h-10 rounded-[8px] border border-line px-4 text-[13px]">Cancel</button>
            <button type="submit" className="h-10 rounded-[8px] bg-brand px-4 text-[13px] font-semibold text-white hover:bg-brand-hover">Save Booking</button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  )
}

/** Streamlined Single-Screen 2-Column Check-in Form (Zero Confusion) */
export function GuidedCheckInPage({ onNavigate }: { onNavigate: (k: string) => void }) {
  const { state, saveCustomer, saveCompany, executeGuidedCheckIn, confirmAction, showResultPopup, notify } = usePms()

  const pendingBookings = state.bookings.filter((b) => b.status === 'Confirmed' || b.status === 'Pending')
  const [entryMode, setEntryMode] = useState<'walkin' | 'reserved'>('walkin')
  const [bookingId, setBookingId] = useState<string>('')
  const [customerId, setCustomerId] = useState<string>(state.customers[0]?.id ?? '')
  const [newMode, setNewMode] = useState(false)
  const [custName, setCustName] = useState('')
  const [custMobile, setCustMobile] = useState('')
  const [custPhone, setCustPhone] = useState('')
  const [custAddress, setCustAddress] = useState('')
  const [custCity, setCustCity] = useState('')
  const [custState, setCustState] = useState('')
  const [idType, setIdType] = useState<IdProofType>('Aadhaar Card')
  const [idNumber, setIdNumber] = useState(state.customers[0]?.idProofNumber ?? '')
  const [idAttachment, setIdAttachment] = useState('')
  const [idVerified, setIdVerified] = useState(true)

  // Optional GST / Company fields during entry
  const [showGstOptional, setShowGstOptional] = useState(false)
  const [companyId, setCompanyId] = useState('')
  const [optCompanyName, setOptCompanyName] = useState('')
  const [optGstin, setOptGstin] = useState('')

  const readyRooms = state.rooms.filter((r) => r.occupancyStatus === 'Available' && r.maintenanceStatus === 'Operational' && (r.housekeepingStatus === 'Ready' || r.housekeepingStatus === 'Clean'))
  const [roomNumber, setRoomNumber] = useState(readyRooms[0]?.number ?? '')
  const [checkoutPolicy, setCheckoutPolicy] = useState<CheckoutPolicyMode>(state.hotel.checkoutPolicyMode)
  const [shortStayHours, setShortStayHours] = useState(4)
  const [arrivalDate, setArrivalDate] = useState(state.hotel.businessDate)
  const [departureDate, setDepartureDate] = useState('2026-12-04')
  const [totalPersons, setTotalPersons] = useState(1)
  const [coGuests, setCoGuests] = useState<AdditionalGuest[]>([])
  const [roomRate, setRoomRate] = useState(readyRooms[0]?.defaultRate ?? 2800)
  const [rateOverrideReason, setRateOverrideReason] = useState('')
  const [advancePaid, setAdvancePaid] = useState(2000)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI')
  const [paymentRef, setPaymentRef] = useState('')
  const [issueWifi, setIssueWifi] = useState(true)
  const [remarks, setRemarks] = useState('')
  const [formErr, setFormErr] = useState('')

  const selectedCustomer = state.customers.find((c) => c.id === customerId)
  const selectedRoomObj = state.rooms.find((r) => r.number === roomNumber)
  const selectedCatObj = selectedRoomObj ? state.categories.find((c) => c.id === selectedRoomObj.categoryId) : undefined

  const syncCoGuestsCount = (nextTotal: number) => {
    const clamped = Math.max(1, Math.min(10, nextTotal))
    setTotalPersons(clamped)
    const extraSlots = clamped - 1
    setCoGuests((prev) => {
      if (prev.length === extraSlots) return prev
      if (prev.length > extraSlots) return prev.slice(0, extraSlots)
      const additions: AdditionalGuest[] = Array.from({ length: extraSlots - prev.length }, (_, idx) => ({
        id: `CG-${Date.now()}-${prev.length + idx + 1}`,
        name: '',
        guestType: 'Adult',
        idProofType: 'Aadhaar Card',
        idProofNumber: '',
      }))
      return [...prev, ...additions]
    })
  }

  const stayNights = checkoutPolicy === 'Hourly Short-Stay'
    ? 1
    : Math.max(1, Math.round((new Date(departureDate).getTime() - new Date(arrivalDate).getTime()) / 86400000))
  const includedCap = selectedCatObj?.includedCapacity ?? 2
  const maxPermittedCap = selectedCatObj?.maxPermittedCapacity ?? Math.max(2, selectedRoomObj?.capacity ?? 3)
  const extraPersonsCount = Math.max(0, totalPersons - includedCap)
  const extraPersonRate = selectedCatObj?.extraPersonCharge ?? 0
  const extraPersonTotal = extraPersonsCount * extraPersonRate * stayNights
  const roomRentTotal = roomRate * stayNights
  const capacityExceeded = totalPersons > maxPermittedCap
  const alternativeRooms = readyRooms.filter((r) => {
    const cat = state.categories.find((c) => c.id === r.categoryId)
    return r.number !== roomNumber && (cat?.maxPermittedCapacity ?? r.capacity) >= totalPersons
  })

  const mobileMatches = useMemo(() => {
    const norm = custMobile.replace(/[^0-9]/g, '')
    if (norm.length < 6) return []
    return state.customers.filter((c) => c.mobile.replace(/[^0-9]/g, '').includes(norm))
  }, [custMobile, state.customers])

  const selectBooking = (id: string) => {
    setFormErr('')
    setBookingId(id)
    const b = pendingBookings.find((x) => x.id === id)
    if (b) {
      setNewMode(false)
      setCustomerId(b.customerId)
      const c = state.customers.find((cu) => cu.id === b.customerId)
      if (c) {
        setIdType(c.idProofType === 'Aadhaar' ? 'Aadhaar Card' : c.idProofType)
        setIdNumber(c.idProofNumber); setIdVerified(c.idVerified)
        if (c.gstin || c.companyName) { setShowGstOptional(true); setOptCompanyName(c.companyName ?? ''); setOptGstin(c.gstin ?? '') }
      }
      setRoomNumber(b.roomNumber)
      setArrivalDate(b.arrivalDate)
      setDepartureDate(b.departureDate)
      syncCoGuestsCount(b.totalPersons ?? Math.max(1, b.adults + b.children))
      setRoomRate(b.roomRate)
      setCompanyId(b.companyId ?? '')
      setAdvancePaid(b.advancePaid)
      setPaymentMethod(b.paymentMethod)
    }
  }

  const handleConfirmCheckIn = () => {
    setFormErr('')
    if (!roomNumber) {
      setFormErr('Select a ready room for check-in.')
      return
    }
    if (capacityExceeded) {
      const msg = `Room ${roomNumber} permits max ${maxPermittedCap} person(s). Choose a larger room below.`
      setFormErr(msg)
      notify('err', 'Room capacity exceeded', msg)
      return
    }
    const gstErr = optGstin.trim() ? validateGstin(optGstin) : null
    if (gstErr) { setFormErr(gstErr); return }

    if (newMode) {
      if (!custName.trim() || !custMobile.trim() || !custAddress.trim() || !custCity.trim() || !custState.trim()) {
        setFormErr('Please enter Full Name, Mobile, Address, City, and State for the guest.')
        return
      }
    }

    const effectiveIdNumber = newMode ? idNumber : (idNumber || selectedCustomer?.idProofNumber || '')
    const idErr = validateIdDocument(idType, effectiveIdNumber)
    if (idErr) { setFormErr(idErr); return }

    if (coGuests.some((g) => !g.name.trim())) {
      setFormErr('Please enter full names for all additional co-guests.')
      return
    }

    let finalCompId = companyId
    if (!finalCompId && optGstin.trim() && optCompanyName.trim()) {
      const createdComp = saveCompany({
        name: optCompanyName.trim(), address: custAddress || custCity || 'India', gstin: optGstin.trim().toUpperCase(),
        contactPerson: newMode ? custName : (selectedCustomer?.name ?? 'Guest'),
        contactNumber: newMode ? custMobile : (selectedCustomer?.mobile ?? ''),
        email: '', paymentTerms: 'Immediate', negotiatedDiscountPct: 0, active: true,
      })
      finalCompId = createdComp.id
    }

    let finalCustId = customerId
    if (newMode) {
      const created = saveCustomer({
        name: custName.trim(), mobile: custMobile.trim(), phoneNumber: custPhone.trim() || undefined,
        email: '', address: custAddress.trim(), city: custCity.trim(), state: custState.trim(),
        nationality: 'Indian', idProofType: idType, idProofNumber: idNumber.trim(), idProofAttachment: idAttachment || undefined, idVerified,
        purposeOfVisit: finalCompId || optGstin ? 'Business' : 'Leisure',
        companyId: finalCompId || undefined, companyName: optCompanyName.trim() || undefined, gstin: optGstin.trim().toUpperCase() || undefined,
      })
      finalCustId = created.id
    }

    const guestLabel = newMode ? custName.trim() : (selectedCustomer?.name ?? 'Guest')
    const adultCount = 1 + coGuests.filter((g) => g.guestType === 'Adult').length
    const childCount = coGuests.filter((g) => g.guestType === 'Child').length

    confirmAction({
      title: `Confirm Check-in · Room ${roomNumber}?`,
      message: `Complete check-in for ${totalPersons} person(s) in Room ${roomNumber} (${selectedCatObj?.name}) under ${checkoutPolicy}?`,
      details: [
        { label: 'Primary Guest', value: guestLabel },
        { label: 'Total Persons / Extra', value: `${totalPersons} (${extraPersonsCount} extra × ${inr(extraPersonRate)}/n)` },
        { label: 'Room + Extra Charge', value: `${inr(roomRentTotal + extraPersonTotal)} (${stayNights}n)` },
        { label: 'Advance Collected', value: `${inr(advancePaid)} (${paymentMethod})` },
      ],
      confirmLabel: 'Confirm & Check-in',
      onConfirm: () => {
        const res = executeGuidedCheckIn({
          existingBookingId: entryMode === 'reserved' && bookingId ? bookingId : undefined,
          customerId: finalCustId,
          idVerified,
          roomNumber,
          arrivalDate,
          departureDate,
          checkoutPolicy,
          shortStayHours: checkoutPolicy === 'Hourly Short-Stay' ? shortStayHours : undefined,
          totalPersons,
          adults: adultCount,
          children: childCount,
          additionalGuests: coGuests.map((g) => g.name).join(', '),
          additionalGuestList: coGuests,
          roomRate,
          rateOverrideReason: rateOverrideReason || undefined,
          companyId: finalCompId || undefined,
          advancePaid,
          paymentMethod,
          paymentReference: paymentRef || undefined,
          issueWifi,
          remarks,
        })
        if (!res.ok && res.error) {
          setFormErr(res.error)
          notify('err', 'Check-in blocked', res.error)
          return
        }
        showResultPopup({
          title: 'Check-in Confirmed',
          message: `${guestLabel} (+${coGuests.length} co-guest) checked into Room ${roomNumber}.`,
          details: [
            { label: 'Policy', value: checkoutPolicy },
            { label: 'Room + Extra Person', value: inr(roomRentTotal + extraPersonTotal) },
          ],
        })
        onNavigate('inhouse')
      },
    })
  }

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Front Office', 'Check-in']}
        title="Guest Check-in"
        description="Single-screen check-in: pick Walk-in or Reservation, select room & guests, confirm on right"
        secondaryActions={
          <div className="flex rounded-[10px] border border-line bg-surface p-0.5">
            <button
              type="button"
              onClick={() => { setEntryMode('walkin'); setBookingId(''); setFormErr('') }}
              className={cx('h-9 rounded-[8px] px-3.5 text-[13px] font-semibold transition-colors', entryMode === 'walkin' ? 'bg-brand text-white' : 'text-ink-2 hover:text-ink')}
            >
              Walk-in Guest
            </button>
            <button
              type="button"
              onClick={() => { setEntryMode('reserved'); if (!bookingId && pendingBookings[0]) selectBooking(pendingBookings[0].id); setFormErr('') }}
              className={cx('flex h-9 items-center gap-1.5 rounded-[8px] px-3.5 text-[13px] font-semibold transition-colors', entryMode === 'reserved' ? 'bg-brand text-white' : 'text-ink-2 hover:text-ink')}
            >
              From Reservation
              {pendingBookings.length > 0 && (
                <span className={cx('num rounded-full px-1.5 py-0.5 text-[10.5px] font-bold', entryMode === 'reserved' ? 'bg-white/20 text-white' : 'bg-brand-light text-brand')}>
                  {pendingBookings.length}
                </span>
              )}
            </button>
          </div>
        }
      />

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_340px]">
        {/* Left: 3 Calm Sequential Form Cards */}
        <div className="space-y-5">
          {entryMode === 'reserved' && (
            <ContentCard title="1. Select Confirmed / Pending Reservation" compact>
              {pendingBookings.length === 0 ? (
                <div className="text-[13px] text-ink-3">No pending arrivals found. Switch to Walk-in Guest above.</div>
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {pendingBookings.map((b) => (
                    <button
                      type="button"
                      key={b.id}
                      onClick={() => selectBooking(b.id)}
                      className={cx(
                        'flex items-center justify-between rounded-[11px] border p-3 text-left transition-colors',
                        bookingId === b.id ? 'border-brand bg-brand-light ring-1 ring-brand/30' : 'border-line bg-canvas/40 hover:bg-canvas',
                      )}
                    >
                      <div>
                        <div className="font-semibold text-ink">{b.customerName}</div>
                        <div className="num text-[12px] text-ink-3">Room {b.roomNumber} · {b.bookingNumber} · Adv {inr(b.advancePaid)}</div>
                      </div>
                      <StatusBadge tone="resv">{b.status}</StatusBadge>
                    </button>
                  ))}
                </div>
              )}
            </ContentCard>
          )}

          {/* Card 1: Guest Details & Identity Verification */}
          <ContentCard
            title={entryMode === 'reserved' ? '2. Guest & ID Verification' : '1. Guest Details & ID Verification'}
            action={
              entryMode === 'walkin' && (
                <div className="flex rounded-[9px] border border-line bg-canvas p-0.5 text-[12px]">
                  <button type="button" onClick={() => setNewMode(false)} className={cx('h-8 rounded-[7px] px-3 font-semibold transition-colors', !newMode ? 'bg-brand text-white' : 'text-ink-2 hover:text-ink')}>
                    Existing Guest
                  </button>
                  <button type="button" onClick={() => setNewMode(true)} className={cx('h-8 rounded-[7px] px-3 font-semibold transition-colors', newMode ? 'bg-brand text-white' : 'text-ink-2 hover:text-ink')}>
                    + New Guest
                  </button>
                </div>
              )
            }
          >
            <div className="space-y-4">
              {!newMode ? (
                <div>
                  <label className="text-[12px] font-medium text-ink-2">Registered Guest Profile</label>
                  <select
                    value={customerId}
                    onChange={(e) => {
                      setCustomerId(e.target.value)
                      const c = state.customers.find((x) => x.id === e.target.value)
                      if (c) { setIdType(c.idProofType === 'Aadhaar' ? 'Aadhaar Card' : c.idProofType); setIdNumber(c.idProofNumber); setIdVerified(c.idVerified); setOptCompanyName(c.companyName ?? ''); setOptGstin(c.gstin ?? '') }
                    }}
                    className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13.5px]"
                  >
                    {state.customers.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.mobile} ({c.regNumber})</option>)}
                  </select>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-[12px] font-medium text-ink-2">Full Name *</label>
                    <input required placeholder="e.g. Aarav Patel" value={custName} onChange={(e) => setCustName(e.target.value)} className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
                  </div>
                  <div>
                    <label className="text-[12px] font-medium text-ink-2">Mobile Number *</label>
                    <input required placeholder="+91 98..." value={custMobile} onChange={(e) => setCustMobile(e.target.value)} className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
                  </div>
                  <div>
                    <label className="text-[12px] font-medium text-ink-2">Phone (Optional)</label>
                    <input placeholder="Landline / alternate" value={custPhone} onChange={(e) => setCustPhone(e.target.value)} className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
                  </div>
                  <div>
                    <label className="text-[12px] font-medium text-ink-2">Address *</label>
                    <input required placeholder="Street / area *" value={custAddress} onChange={(e) => setCustAddress(e.target.value)} className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
                  </div>
                  <div>
                    <label className="text-[12px] font-medium text-ink-2">City *</label>
                    <input required placeholder="City *" value={custCity} onChange={(e) => setCustCity(e.target.value)} className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
                  </div>
                  <div>
                    <label className="text-[12px] font-medium text-ink-2">State *</label>
                    <input required placeholder="State *" value={custState} onChange={(e) => setCustState(e.target.value)} className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
                  </div>

                  {mobileMatches.length > 0 && (
                    <div className="sm:col-span-2 rounded-[10px] border border-warn/30 bg-warn-bg p-3 text-[12px] text-warn">
                      <div className="font-semibold">Matching customer profile(s) for this mobile:</div>
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        {mobileMatches.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => { setNewMode(false); setCustomerId(m.id); setIdType(m.idProofType === 'Aadhaar' ? 'Aadhaar Card' : m.idProofType); setIdNumber(m.idProofNumber); setIdVerified(m.idVerified) }}
                            className="rounded-[6px] bg-surface px-2.5 py-1 font-semibold text-brand hover:underline"
                          >
                            Use {m.name} ({m.regNumber})
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="grid gap-3 border-t border-line-soft pt-4 sm:grid-cols-3">
                <div>
                  <label className="text-[12px] font-medium text-ink-2">ID Proof Type</label>
                  <select value={idType} onChange={(e) => setIdType(e.target.value as IdProofType)} className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]">
                    <option value="Aadhaar Card">Aadhaar Card</option>
                    <option value="Driving Licence">Driving Licence</option>
                    <option value="Voter ID">Voter ID</option>
                    <option value="Passport">Passport</option>
                    <option value="Other Accepted Government ID">Other Accepted Government ID</option>
                  </select>
                </div>
                <div>
                  <label className="text-[12px] font-medium text-ink-2">ID Proof Number *</label>
                  <input value={idNumber} onChange={(e) => setIdNumber(e.target.value)} placeholder="Document number *" className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
                </div>
                <div>
                  <label className="text-[12px] font-medium text-ink-2">Document File (Optional)</label>
                  <input value={idAttachment} onChange={(e) => setIdAttachment(e.target.value)} placeholder="Scan filename" className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-[13px] font-medium text-ink">
                  <input type="checkbox" checked={idVerified} onChange={(e) => setIdVerified(e.target.checked)} className="size-4 accent-brand" />
                  Original government ID verified
                </label>
                <button
                  type="button"
                  onClick={() => setShowGstOptional((v) => !v)}
                  className="text-[12.5px] font-semibold text-brand hover:underline"
                >
                  {showGstOptional ? 'Hide Company / GSTIN' : '+ Add Company Name / GSTIN (Optional)'}
                </button>
              </div>

              {showGstOptional && (
                <div className="grid gap-3 rounded-[10px] border border-dashed border-line bg-canvas/60 p-3 sm:grid-cols-3">
                  <select value={companyId} onChange={(e) => {
                    setCompanyId(e.target.value)
                    const c = state.companies.find((x) => x.id === e.target.value)
                    if (c) { setOptCompanyName(c.name); setOptGstin(c.gstin) }
                  }} className="h-10 rounded-[8px] border border-line bg-surface px-2.5 text-[13px]">
                    <option value="">Manual Company / GSTIN</option>
                    {state.companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  <input value={optCompanyName} onChange={(e) => setOptCompanyName(e.target.value)} placeholder="Company Name (Optional)" className="h-10 rounded-[8px] border border-line bg-surface px-3 text-[13px]" />
                  <input value={optGstin} onChange={(e) => setOptGstin(e.target.value.toUpperCase())} placeholder="Party GSTIN (Optional)" className="num h-10 rounded-[8px] border border-line bg-surface px-3 text-[13px]" />
                </div>
              )}
            </div>
          </ContentCard>

          {/* Card 2: Room Selection, Stay Dates & Dynamic Persons */}
          <ContentCard title={entryMode === 'reserved' ? '3. Room, Stay Dates & Occupancy' : '2. Room, Stay Dates & Occupancy'}>
            <div className="space-y-4">
              <div>
                <div className="mb-2 text-[12px] font-medium text-ink-2">Ready Rooms ({readyRooms.length} available)</div>
                <div className="grid gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                  {readyRooms.map((r) => {
                    const cat = state.categories.find((c) => c.id === r.categoryId)
                    const active = roomNumber === r.number
                    return (
                      <button
                        type="button"
                        key={r.number}
                        onClick={() => {
                          setRoomNumber(r.number)
                          setRoomRate(r.customRate ?? r.defaultRate)
                          if (cat?.checkoutPolicy) setCheckoutPolicy(cat.checkoutPolicy)
                          setFormErr('')
                        }}
                        className={cx(
                          'flex items-center gap-2.5 rounded-[11px] border p-3 text-left transition-all',
                          active ? 'border-brand bg-brand-light ring-1 ring-brand/40' : 'border-line bg-surface hover:bg-canvas',
                        )}
                      >
                        <span className={cx('grid size-8 shrink-0 place-items-center rounded-[8px]', active ? 'bg-brand text-white' : 'bg-ok-bg text-ok')}>
                          <BedDouble className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="num text-[14px] font-bold text-ink">{r.number}</div>
                          <div className="truncate text-[11px] text-ink-3">{cat?.code ?? cat?.name} · Inc {cat?.includedCapacity ?? 2}/Max {cat?.maxPermittedCapacity ?? 3}</div>
                          <div className="num text-[12px] font-semibold text-brand">{inr(r.customRate ?? r.defaultRate)}/n</div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid gap-3 border-t border-line-soft pt-4 sm:grid-cols-2 lg:grid-cols-4">
                <div><label className="text-[12px] font-medium text-ink-2">Check-in Date</label><input type="date" value={arrivalDate} onChange={(e) => setArrivalDate(e.target.value)} className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
                <div>
                  <label className="text-[12px] font-medium text-ink-2">Checkout Policy</label>
                  <select value={checkoutPolicy} onChange={(e) => setCheckoutPolicy(e.target.value as CheckoutPolicyMode)} className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]">
                    <option value="Fixed Daily">Fixed ({state.hotel.checkOutTime})</option>
                    <option value="24-Hour Rolling">24h Rolling</option>
                    {state.hotel.allowHourlyShortStay && <option value="Hourly Short-Stay">Hourly Short-Stay</option>}
                  </select>
                </div>
                {checkoutPolicy === 'Hourly Short-Stay' ? (
                  <div><label className="text-[12px] font-medium text-ink-2">Hours</label><input type="number" min={2} max={12} value={shortStayHours} onChange={(e) => setShortStayHours(Number(e.target.value))} className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
                ) : (
                  <div><label className="text-[12px] font-medium text-ink-2">Expected Check-out</label><input type="date" value={departureDate} onChange={(e) => setDepartureDate(e.target.value)} className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
                )}
                <div><label className="text-[12px] font-medium text-ink-2">Rate / Night (₹)</label><input type="number" value={roomRate} onChange={(e) => setRoomRate(Number(e.target.value))} className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
              </div>

              {/* Dynamic Guest Count + Co-Guest Entry */}
              <div className="space-y-3 rounded-[11px] border border-line bg-canvas/60 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[13.5px] font-semibold text-ink">Total Persons &amp; Co-Guests</div>
                    <div className="text-[12px] text-ink-2">
                      Included capacity: <strong className="num">{includedCap}</strong> · Max permitted: <strong className="num">{maxPermittedCap}</strong>
                      {extraPersonsCount > 0 && <span className="ml-2 font-semibold text-warn">({extraPersonsCount} extra × {inr(extraPersonRate)}/n)</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-[9px] border border-line bg-surface p-1">
                    <button type="button" onClick={() => syncCoGuestsCount(totalPersons - 1)} className="grid size-8 place-items-center rounded-[7px] bg-canvas text-ink hover:bg-brand-light hover:text-brand" aria-label="Decrease persons">
                      <Minus className="size-4" />
                    </button>
                    <span className="num w-16 text-center text-[14px] font-bold text-ink">{totalPersons} {totalPersons === 1 ? 'Guest' : 'Guests'}</span>
                    <button type="button" onClick={() => syncCoGuestsCount(totalPersons + 1)} className="grid size-8 place-items-center rounded-[7px] bg-canvas text-ink hover:bg-brand-light hover:text-brand" aria-label="Increase persons">
                      <Plus className="size-4" />
                    </button>
                  </div>
                </div>

                {capacityExceeded && (
                  <div className="rounded-[9px] border border-err/40 bg-err-bg p-3 text-[12.5px] text-err space-y-2">
                    <div className="flex items-center gap-2 font-semibold">
                      <AlertTriangle className="size-4 shrink-0" />
                      {totalPersons} persons exceeds Room {roomNumber} max limit ({maxPermittedCap}).
                    </div>
                    {alternativeRooms.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-ink-2">Switch room:</span>
                        {alternativeRooms.slice(0, 5).map((alt) => (
                          <button
                            key={alt.number}
                            type="button"
                            onClick={() => { setRoomNumber(alt.number); setRoomRate(alt.customRate ?? alt.defaultRate); setFormErr('') }}
                            className="rounded-[6px] bg-surface px-2.5 py-1 text-[12px] font-semibold text-brand hover:underline"
                          >
                            Room {alt.number} ({inr(alt.customRate ?? alt.defaultRate)}/n)
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {coGuests.length > 0 && (
                  <div className="space-y-2.5">
                    {coGuests.map((cg, idx) => (
                      <div key={cg.id} className="grid gap-2.5 rounded-[10px] border border-line bg-surface p-3 sm:grid-cols-4">
                        <input
                          required
                          placeholder={`Person ${idx + 2} Full Name *`}
                          value={cg.name}
                          onChange={(e) => setCoGuests((prev) => prev.map((g, i) => (i === idx ? { ...g, name: e.target.value } : g)))}
                          className="h-10 rounded-[8px] border border-line bg-canvas px-3 text-[13px]"
                        />
                        <select
                          value={cg.guestType}
                          onChange={(e) => setCoGuests((prev) => prev.map((g, i) => (i === idx ? { ...g, guestType: e.target.value as 'Adult' | 'Child' } : g)))}
                          className="h-10 rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]"
                        >
                          <option value="Adult">Adult</option><option value="Child">Child</option>
                        </select>
                        <select
                          value={cg.idProofType ?? 'Aadhaar Card'}
                          onChange={(e) => setCoGuests((prev) => prev.map((g, i) => (i === idx ? { ...g, idProofType: e.target.value as IdProofType } : g)))}
                          className="h-10 rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]"
                        >
                          <option value="Aadhaar Card">Aadhaar Card</option><option value="Driving Licence">Driving Licence</option><option value="Voter ID">Voter ID</option><option value="Passport">Passport</option><option value="Other Accepted Government ID">Other Gov ID</option>
                        </select>
                        <input
                          placeholder="Co-guest ID # (if required)"
                          value={cg.idProofNumber ?? ''}
                          onChange={(e) => setCoGuests((prev) => prev.map((g, i) => (i === idx ? { ...g, idProofNumber: e.target.value } : g)))}
                          className="num h-10 rounded-[8px] border border-line bg-canvas px-3 text-[13px]"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </ContentCard>

          {/* Card 3: Advance Deposit & Wi-Fi */}
          <ContentCard title={entryMode === 'reserved' ? '4. Advance Payment & Wi-Fi' : '3. Advance Payment & Wi-Fi'}>
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <div><label className="text-[12px] font-medium text-ink-2">Advance Collected (₹)</label><input type="number" min={0} value={advancePaid} onChange={(e) => setAdvancePaid(Math.max(0, Number(e.target.value)))} className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[14px] font-semibold" /></div>
                <div><label className="text-[12px] font-medium text-ink-2">Payment Method</label><select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)} className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13.5px]">{state.hotel.enabledPaymentMethods.map((m) => <option key={m} value={m}>{m}</option>)}</select></div>
                <div><label className="text-[12px] font-medium text-ink-2">Reference / Notes</label><input value={paymentRef} onChange={(e) => setPaymentRef(e.target.value)} placeholder="UPI / Card / Receipt #" className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="flex items-center gap-2 text-[13px] font-medium text-ink">
                  <input type="checkbox" checked={issueWifi} onChange={(e) => setIssueWifi(e.target.checked)} className="size-4 accent-brand" />
                  Generate guest Wi-Fi voucher on <strong>{state.hotel.wifiSsid}</strong>
                </label>
                <input value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Check-in remarks (optional)" className="h-10 w-full sm:w-60 rounded-[8px] border border-line bg-canvas px-3 text-[12.5px]" />
              </div>
              <input value={rateOverrideReason} onChange={(e) => setRateOverrideReason(e.target.value)} placeholder="Rate override reason (only if rate changed)" className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[12.5px]" />
            </div>
          </ContentCard>
        </div>

        {/* Right: Sticky Live Check-in Summary */}
        <div className="xl:sticky xl:top-6">
          <ContentCard title="Check-in Summary" subtitle={roomNumber ? `Room ${roomNumber} · ${selectedCatObj?.name ?? 'Standard'}` : 'Select a room'}>
            <div className="space-y-3 text-[13px]">
              <div className="rounded-[10px] border border-line-soft bg-canvas p-3 space-y-1">
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-ink-3">Primary Guest</div>
                <div className="font-semibold text-ink">{newMode ? (custName || 'Enter guest name') : (selectedCustomer?.name ?? '—')}</div>
                <div className="flex items-center gap-1.5 text-[12px] text-ink-2">
                  <ShieldCheck className={cx('size-3.5', idVerified ? 'text-ok' : 'text-warn')} />
                  <span>{idType}: {idNumber || (newMode ? 'Pending' : selectedCustomer?.idProofNumber || 'Pending')}</span>
                </div>
              </div>

              <div className="space-y-2 border-t border-line-soft pt-3">
                <div className="flex justify-between"><span className="text-ink-2">Stay Duration</span><span className="num font-semibold text-ink">{stayNights} Night(s) · {checkoutPolicy}</span></div>
                <div className="flex justify-between"><span className="text-ink-2">Total Occupancy</span><span className="num font-semibold text-ink">{totalPersons} Person(s) ({extraPersonsCount} extra)</span></div>
                <div className="flex justify-between"><span className="text-ink-2">Base Room ({stayNights}n × {inr(roomRate)})</span><span className="num font-medium">{inr(roomRentTotal)}</span></div>
                {extraPersonTotal > 0 && (
                  <div className="flex justify-between text-warn"><span>Extra Persons ({extraPersonsCount} × {stayNights}n)</span><span className="num font-semibold">{inr(extraPersonTotal)}</span></div>
                )}
                <div className="flex justify-between border-t border-line pt-2 text-[14.5px] font-bold text-ink">
                  <span>Pre-Tax Stay Total</span>
                  <span className="num">{inr(roomRentTotal + extraPersonTotal)}</span>
                </div>
                <div className="flex justify-between text-ok">
                  <span>Advance Deposit ({paymentMethod})</span>
                  <span className="num font-semibold">– {inr(advancePaid)}</span>
                </div>
              </div>

              {formErr && (
                <div className="flex items-start gap-2 rounded-[9px] border border-err/40 bg-err-bg p-3 text-[12px] font-medium text-err">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                  <span>{formErr}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleConfirmCheckIn}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-brand text-[13.5px] font-semibold text-white shadow-sm hover:bg-brand-hover"
              >
                <CheckCircle2 className="size-4" /> Confirm &amp; Complete Check-in
              </button>
            </div>
          </ContentCard>
        </div>
      </div>
    </PageContainer>
  )
}

export function InHouseGuestsPage({ onNavigate }: { onNavigate: (k: string) => void }) {
  const { state, getBookingFinancials, getCheckoutAssessment, extendStay, changeRoom, addFolioCharge, updateStayGuests, confirmAction, showResultPopup, notify } = usePms()
  const [moveFor, setMoveFor] = useState<string | null>(null)
  const [targetRoom, setTargetRoom] = useState('')
  const [chargeFor, setChargeFor] = useState<string | null>(null)
  const [chargeType, setChargeType] = useState<'Extra Bed' | 'Extra Person' | 'Laundry' | 'Other' | 'Discount'>('Laundry')
  const [chargeDesc, setChargeDesc] = useState('')
  const [chargeAmt, setChargeAmt] = useState(500)
  const [guestFor, setGuestFor] = useState<string | null>(null)
  const [editTotalPersons, setEditTotalPersons] = useState(1)
  const [editGuestList, setEditGuestList] = useState<AdditionalGuest[]>([])
  const [guestErr, setGuestErr] = useState('')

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
              const assess = getCheckoutAssessment(b.id)
              return (
                <tr key={b.id}>
                  <td className="num px-4 py-3 font-semibold text-info">Room {b.roomNumber}</td>
                  <td className="px-3 py-3"><div className="font-semibold text-ink">{b.customerName}</div><div className="num text-[12px] text-ink-3">{b.customerMobile}</div></td>
                  <td className="num px-3 py-3 text-[12px] text-ink-2">
                    <div>In: {b.arrivalDate} {b.arrivalTime}</div>
                    <div>Out: {assess.expectedDateTime} <span className={cx('ml-1 rounded px-1.5 py-0.5 text-[10.5px] font-bold', assess.overdueMinutes > 0 ? 'bg-err-bg text-err' : 'bg-brand-light text-brand')}>{assess.remainingLabel}</span></div>
                  </td>
                  <td className="num px-3 py-3 text-right">{inr(fin.roomRent + fin.extraCharges)}</td>
                  <td className="num px-3 py-3 text-right">{inr(fin.canteenTotal)}</td>
                  <td className="num px-3 py-3 text-right text-ok">{inr(fin.totalPaid)}</td>
                  <td className={cx('num px-3 py-3 text-right font-semibold', fin.balanceDue > 0 ? 'text-warn' : 'text-ok')}>{inr(fin.balanceDue)}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex flex-wrap justify-end gap-1.5">
                      <button onClick={() => {
                        setGuestFor(b.id)
                        setEditTotalPersons(b.totalPersons ?? Math.max(1, b.adults + b.children))
                        setEditGuestList((b.additionalGuestList ?? []).map((g) => ({ ...g })))
                        setGuestErr('')
                      }} className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-line px-2.5 text-[12px] font-medium hover:bg-canvas"><Users className="size-3.5 text-brand" /> Guests ({b.totalPersons ?? b.adults + b.children})</button>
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

      <Modal open={!!guestFor} onClose={() => setGuestFor(null)} title="Manage In-House Guests (Mid-Stay Update)" subtitle="Add or remove co-guests; extra person folio charges & audit history update automatically." maxWidth="max-w-2xl">
        {(() => {
          const gb = stays.find((s) => s.id === guestFor)
          if (!gb) return null
          const gRoom = state.rooms.find((r) => r.number === gb.roomNumber)
          const gCat = state.categories.find((c) => c.id === gRoom?.categoryId)
          const incCap = gCat?.includedCapacity ?? 2
          const maxCap = gCat?.maxPermittedCapacity ?? 4
          const extraRate = gCat?.extraPersonCharge ?? 800
          const activeList = editGuestList.filter((g) => !g.removedAt)
          const removedList = editGuestList.filter((g) => !!g.removedAt)
          const neededCoGuests = Math.max(0, editTotalPersons - 1)
          const nextExtraCount = Math.max(0, editTotalPersons - incCap)

          const syncTotalPersons = (nextTotal: number) => {
            const clamped = Math.max(1, Math.min(maxCap, nextTotal))
            setEditTotalPersons(clamped)
            setGuestErr('')
            const targetActiveCount = Math.max(0, clamped - 1)
            setEditGuestList((prev) => {
              const currentActive = prev.filter((g) => !g.removedAt)
              const currentRemoved = prev.filter((g) => !!g.removedAt)
              if (currentActive.length < targetActiveCount) {
                const toAdd: AdditionalGuest[] = Array.from({ length: targetActiveCount - currentActive.length }, (_, idx) => ({
                  id: `AG-MID-${Date.now()}-${currentActive.length + idx}`,
                  name: '',
                  guestType: 'Adult',
                  idProofType: 'Aadhaar Card',
                  idProofNumber: '',
                  addedAt: `${state.hotel.businessDate} (Mid-stay)`,
                }))
                return [...currentActive, ...toAdd, ...currentRemoved]
              }
              if (currentActive.length > targetActiveCount) {
                const kept = currentActive.slice(0, targetActiveCount)
                const newlyRemoved = currentActive
                  .slice(targetActiveCount)
                  .filter((g) => g.name.trim())
                  .map((g) => ({ ...g, removedAt: `${state.hotel.businessDate} (Mid-stay)` }))
                return [...kept, ...newlyRemoved, ...currentRemoved]
              }
              return prev
            })
          }

          return (
            <div className="space-y-4">
              {guestErr && (
                <div className="flex items-center gap-2 rounded-[8px] border border-err/30 bg-err-bg px-3 py-2 text-[12.5px] font-medium text-err">
                  <AlertTriangle className="size-4 shrink-0" /> {guestErr}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-line bg-canvas p-3">
                <div>
                  <div className="text-[12px] font-bold uppercase tracking-wider text-ink-3">Person 1 (Primary Registered Guest)</div>
                  <div className="mt-0.5 font-semibold text-ink">{gb.customerName} <span className="num text-[12px] font-normal text-ink-3">({gb.customerMobile})</span></div>
                  <div className="mt-0.5 text-[11.5px] text-ink-2">
                    Room {gb.roomNumber} · Included: <strong className="num">{incCap}</strong> · Max Permitted: <strong className="num">{maxCap}</strong>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => syncTotalPersons(editTotalPersons - 1)} disabled={editTotalPersons <= 1} className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-line bg-surface hover:bg-canvas disabled:opacity-40"><Minus className="size-4" /></button>
                  <div className="num min-w-[44px] text-center text-[18px] font-bold text-ink">{editTotalPersons}</div>
                  <button type="button" onClick={() => syncTotalPersons(editTotalPersons + 1)} disabled={editTotalPersons >= maxCap} className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-line bg-surface hover:bg-canvas disabled:opacity-40"><Plus className="size-4" /></button>
                </div>
              </div>

              <div className={cx('rounded-[8px] border px-3 py-2 text-[12px]', nextExtraCount > 0 ? 'border-warn/30 bg-warn-bg text-warn' : 'border-brand-line bg-brand-light text-brand')}>
                {nextExtraCount > 0
                  ? `${nextExtraCount} extra person(s) above included ${incCap} → Extra charge ${inr(nextExtraCount * extraRate)} / night (${inr(nextExtraCount * extraRate * gb.nights)} total for ${gb.nights} night(s)).`
                  : `All ${editTotalPersons} person(s) are covered within room included capacity (${incCap}). Extra Person Charge: ₹0.`}
              </div>

              {neededCoGuests > 0 && (
                <div className="max-h-[260px] space-y-2.5 overflow-y-auto pr-1">
                  {activeList.slice(0, neededCoGuests).map((g, idx) => (
                    <div key={g.id} className="grid gap-2 rounded-[10px] border border-line bg-surface p-3 sm:grid-cols-12">
                      <div className="sm:col-span-5">
                        <label className="text-[11px] font-medium text-ink-3">Person {idx + 2} Name *</label>
                        <input
                          value={g.name}
                          onChange={(e) => setEditGuestList((prev) => prev.map((x) => (x.id === g.id ? { ...x, name: e.target.value } : x)))}
                          placeholder="Full name *"
                          className="mt-0.5 h-10 w-full rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-[11px] font-medium text-ink-3">Type</label>
                        <select
                          value={g.guestType}
                          onChange={(e) => setEditGuestList((prev) => prev.map((x) => (x.id === g.id ? { ...x, guestType: e.target.value as 'Adult' | 'Child' } : x)))}
                          className="mt-0.5 h-10 w-full rounded-[8px] border border-line bg-canvas px-2 text-[12px]"
                        >
                          <option value="Adult">Adult</option>
                          <option value="Child">Child</option>
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-[11px] font-medium text-ink-3">ID Proof</label>
                        <select
                          value={g.idProofType ?? 'Aadhaar Card'}
                          onChange={(e) => setEditGuestList((prev) => prev.map((x) => (x.id === g.id ? { ...x, idProofType: e.target.value as IdProofType } : x)))}
                          className="mt-0.5 h-10 w-full rounded-[8px] border border-line bg-canvas px-1.5 text-[11.5px]"
                        >
                          <option value="Aadhaar Card">Aadhaar Card</option>
                          <option value="Driving Licence">Driving Licence</option>
                          <option value="Voter ID">Voter ID</option>
                          <option value="Passport">Passport</option>
                          <option value="Other Accepted Government ID">Other Accepted Govt ID</option>
                        </select>
                      </div>
                      <div className="sm:col-span-3">
                        <label className="text-[11px] font-medium text-ink-3">ID Number</label>
                        <div className="mt-0.5 flex gap-1">
                          <input
                            value={g.idProofNumber ?? ''}
                            onChange={(e) => setEditGuestList((prev) => prev.map((x) => (x.id === g.id ? { ...x, idProofNumber: e.target.value.toUpperCase() } : x)))}
                            placeholder="ID #"
                            className="num h-10 w-full rounded-[8px] border border-line bg-canvas px-2 text-[12px]"
                          />
                          {editTotalPersons > 1 && (
                            <button
                              type="button"
                              title="Remove co-guest"
                              onClick={() => {
                                setEditTotalPersons((t) => Math.max(1, t - 1))
                                setEditGuestList((prev) => prev.map((x) => (x.id === g.id ? { ...x, removedAt: `${state.hotel.businessDate} (Mid-stay)` } : x)).filter((x) => x.name.trim() || !x.removedAt))
                              }}
                              className="flex h-10 w-9 shrink-0 items-center justify-center rounded-[8px] border border-line text-err hover:bg-err-bg"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {removedList.length > 0 && (
                <div className="rounded-[10px] border border-dashed border-line bg-canvas/70 p-3 text-[12px]">
                  <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-ink-3">Previous / Removed Co-Guest History</div>
                  <div className="space-y-1 text-ink-2">
                    {removedList.map((r) => (
                      <div key={r.id} className="flex justify-between">
                        <span>{r.name || 'Unnamed guest'} ({r.guestType})</span>
                        <span className="num text-[11px] text-ink-3">Removed {r.removedAt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-line pt-3">
                <button type="button" onClick={() => setGuestFor(null)} className="h-10 rounded-[8px] border border-line px-4 text-[13px] font-medium">Cancel</button>
                <button
                  type="button"
                  onClick={() => {
                    const activeSlice = editGuestList.filter((g) => !g.removedAt).slice(0, Math.max(0, editTotalPersons - 1))
                    if (activeSlice.some((g) => !g.name.trim())) {
                      setGuestErr('Please enter Guest Name for every active additional person.')
                      return
                    }
                    for (let i = 0; i < activeSlice.length; i++) {
                      const ag = activeSlice[i]
                      if (ag.idProofNumber?.trim()) {
                        const err = validateIdDocument(ag.idProofType ?? 'Aadhaar Card', ag.idProofNumber)
                        if (err) {
                          setGuestErr(`Person ${i + 2}: ${err}`)
                          return
                        }
                      }
                    }
                    confirmAction({
                      title: `Update Guests for Room ${gb.roomNumber}?`,
                      message: `Update occupancy from ${gb.totalPersons ?? gb.adults + gb.children} to ${editTotalPersons} person(s) and recalculate extra person charges?`,
                      details: [
                        { label: 'Total Persons', value: `${editTotalPersons}` },
                        { label: 'Extra Persons', value: `${nextExtraCount}` },
                        { label: 'Updated Extra Total', value: inr(nextExtraCount * extraRate * gb.nights) },
                      ],
                      confirmLabel: 'Confirm Guest Update',
                      onConfirm: () => {
                        const res = updateStayGuests(gb.id, editTotalPersons, editGuestList)
                        if (!res.ok && res.error) {
                          setGuestErr(res.error)
                        } else {
                          setGuestFor(null)
                          showResultPopup({
                            title: 'Guest Count Updated',
                            message: `Room ${gb.roomNumber} occupancy updated to ${editTotalPersons} person(s). Extra guest folio charge & register refreshed.`,
                            tone: 'ok',
                          })
                        }
                      },
                    })
                  }}
                  className="h-10 rounded-[8px] bg-brand px-4 text-[13px] font-semibold text-white hover:bg-brand-hover"
                >
                  Save Guest Changes
                </button>
              </div>
            </div>
          )
        })()}
      </Modal>
    </PageContainer>
  )
}

/** Section 20: Dedicated Check-out Review Screen */
export function CheckOutPage({ onNavigate }: { onNavigate: (k: string) => void }) {
  const { state, currentRole, getBookingFinancials, getCheckoutAssessment, executeCheckOut, confirmAction, showResultPopup, notify } = usePms()
  const stays = state.bookings.filter((b) => b.status === 'Checked-in')
  const [selectedId, setSelectedId] = useState<string>(stays[0]?.id ?? '')
  const [billingType, setBillingType] = useState<BillingType>('Combined Bill')
  const [isGst, setIsGst] = useState(true)
  const [companyId, setCompanyId] = useState('')
  const [optCompanyName, setOptCompanyName] = useState('')
  const [optCompanyAddress, setOptCompanyAddress] = useState('')
  const [optGstin, setOptGstin] = useState('')
  const [poRef, setPoRef] = useState('')
  const [empName, setEmpName] = useState('')
  const [lateFee, setLateFee] = useState(0)
  const [discountOverride, setDiscountOverride] = useState(0)
  const [companyShareAmt, setCompanyShareAmt] = useState(0)
  const [method1, setMethod1] = useState<PaymentMethod>('UPI')
  const [amt1, setAmt1] = useState(0)
  const [method2, setMethod2] = useState<PaymentMethod>('Cash')
  const [amt2, setAmt2] = useState(0)
  const [refundExcessMethod, setRefundExcessMethod] = useState<PaymentMethod>('Cash')
  const [printedInv, setPrintedInv] = useState<{ invoice: Invoice; isProforma: boolean } | null>(null)
  const [formErr, setFormErr] = useState('')

  const active = stays.find((b) => b.id === selectedId) ?? stays[0] ?? null
  const activeCustomer = active ? state.customers.find((c) => c.id === active.customerId) : undefined
  const activeRoom = active ? state.rooms.find((r) => r.number === active.roomNumber) : undefined
  const activeCat = activeRoom ? state.categories.find((c) => c.id === activeRoom.categoryId) : undefined
  const fin = active ? getBookingFinancials(active.id) : null
  const assess = active ? getCheckoutAssessment(active.id) : null
  const canApproveCredit = currentRole ? canPerformAction(currentRole, 'approve') : false

  const scopeRoomRent = !fin ? 0 : billingType === 'Canteen Bill' ? 0 : fin.roomRent
  const scopeExtraPerson = !fin ? 0 : billingType === 'Canteen Bill' ? 0 : fin.extraPersonTotal
  const scopeOtherExtras = !fin ? 0 : billingType === 'Canteen Bill' ? 0 : fin.extraCharges
  const scopeCanteen = !fin ? 0 : billingType === 'Room Bill' ? 0 : fin.canteenTotal
  const totalDiscount = (fin?.discounts ?? 0) + discountOverride
  const adjustedTaxable = fin ? Math.max(0, scopeRoomRent + scopeExtraPerson + scopeOtherExtras + scopeCanteen + lateFee - totalDiscount) : 0
  const effectiveTaxRate = fin && fin.taxableAmount > 0 ? fin.taxAmount / fin.taxableAmount : ((active?.taxPct ?? 12) / 100)
  const adjustedTax = isGst ? Math.round(adjustedTaxable * effectiveTaxRate) : 0
  const adjustedGross = adjustedTaxable + adjustedTax
  const adjustedBalanceDue = fin ? Math.max(0, adjustedGross - fin.totalPaid) : 0
  const adjustedExcessAdvance = fin ? Math.max(0, fin.totalPaid - adjustedGross) : 0
  const guestShareAmt = billingType === 'Split Guest & Company' ? Math.max(0, adjustedGross - companyShareAmt) : undefined

  const activeCanteenItems = useMemo(() => {
    if (!active || billingType === 'Room Bill') return []
    const items: { name: string; qty: number; amount: number }[] = []
    state.kotOrders
      .filter((o) => o.bookingId === active.id && o.status !== 'Cancelled')
      .forEach((o) => {
        o.items
          .filter((it) => !it.cancelled)
          .forEach((it) => {
            const rate = it.complimentary ? 0 : it.unitPrice
            items.push({ name: it.name, qty: it.qty, amount: it.qty * rate })
          })
      })
    return items
  }, [active, billingType, state.kotOrders])

  const selectStay = (id: string) => {
    setSelectedId(id)
    setFormErr('')
    const b = stays.find((x) => x.id === id)
    if (b) {
      const f = getBookingFinancials(b.id)
      const cust = state.customers.find((c) => c.id === b.customerId)
      const comp = b.companyId ? state.companies.find((c) => c.id === b.companyId) : undefined
      setCompanyId(b.companyId ?? '')
      setOptCompanyName(comp?.name ?? cust?.companyName ?? '')
      setOptCompanyAddress(comp?.billingAddress ?? '')
      setOptGstin(comp?.gstin ?? cust?.gstin ?? '')
      setLateFee(0)
      setDiscountOverride(0)
      setBillingType(b.companyId ? 'Company Bill' : 'Combined Bill')
      setCompanyShareAmt(b.companyId ? f.roomRent : 0)
      setAmt1(f.balanceDue)
      setAmt2(0)
    }
  }

  const effectiveCompanyName = optCompanyName.trim() || activeCustomer?.companyName || ''
  const effectiveGstin = (optGstin.trim() || activeCustomer?.gstin || '').toUpperCase()
  const fullAddress = [activeCustomer?.address, activeCustomer?.city, activeCustomer?.state].filter(Boolean).join(', ')
  const totalPersonsCount = active ? (active.totalPersons ?? Math.max(1, active.adults + active.children)) : 1
  const extraPersonsCount = active ? (active.extraPersons ?? 0) : 0

  const validateBillingInputs = (): string | null => {
    if (!active || !fin) return 'No active stay selected.'
    if (fin.pendingKotsCount > 0) return `${fin.pendingKotsCount} pending canteen KOT(s) must be delivered or cancelled before check-out.`
    if (effectiveGstin) {
      const gstErr = validateGstin(effectiveGstin)
      if (gstErr) return gstErr
    }
    if ((billingType === 'Company Bill' || billingType === 'Split Guest & Company') && isGst) {
      if (!effectiveCompanyName) return 'Company Name is required for Company Tax Invoice.'
      if (!effectiveGstin) return 'Valid 15-character Company GSTIN is required when Tax Invoice (GST) is checked for Company Billing.'
    }
    return null
  }

  const buildProformaInvoice = (): Invoice => {
    const comp = companyId ? state.companies.find((c) => c.id === companyId) : undefined
    const splitsUsed = [
      ...(amt1 > 0 ? [`${method1} (${inr(amt1)})`] : []),
      ...(amt2 > 0 ? [`${method2} (${inr(amt2)})`] : []),
    ]
    return {
      id: `PRO-${active!.id}`,
      invoiceNumber: `PRO-${active!.bookingNumber}`,
      regNumber: active!.regNumber ?? active!.bookingNumber,
      bookingId: active!.id,
      billingType,
      isGstInvoice: isGst,
      customerName: active!.customerName,
      customerMobile: active!.customerMobile,
      customerAddress: fullAddress,
      roomNumber: active!.roomNumber,
      roomCategoryName: activeCat?.name ?? 'Standard',
      checkInDateTime: `${active!.arrivalDate} ${active!.arrivalTime}`,
      checkOutDateTime: assess?.expectedDateTime ?? `${state.hotel.businessDate} 11:00`,
      totalPersons: totalPersonsCount,
      extraPersons: extraPersonsCount,
      extraPersonTotal: scopeExtraPerson,
      companyId: comp?.id,
      companyName: comp?.name || effectiveCompanyName || undefined,
      companyAddress: comp?.billingAddress || optCompanyAddress.trim() || undefined,
      companyGstin: comp?.gstin || effectiveGstin || undefined,
      poReference: poRef || undefined,
      employeeName: empName || undefined,
      roomRentTotal: scopeRoomRent,
      nights: active!.nights,
      extraChargesTotal: scopeOtherExtras + lateFee,
      canteenTotal: scopeCanteen,
      itemizedCanteen: activeCanteenItems,
      discountTotal: totalDiscount,
      taxableAmount: adjustedTaxable,
      taxAmount: adjustedTax,
      totalAmount: adjustedGross,
      advanceApplied: fin!.advancePaid,
      paymentsApplied: fin!.otherPayments,
      guestShareAmount: guestShareAmt,
      companyShareAmount: billingType === 'Split Guest & Company' ? companyShareAmt : undefined,
      balanceDue: adjustedBalanceDue,
      paymentMethodSummary: splitsUsed.length ? splitsUsed.join(' + ') : fin!.advancePaid > 0 ? 'Advance Adjusted' : 'Pending Settlement',
      status: 'Finalized',
      creditNotes: [],
      createdAt: `${state.hotel.businessDate} (Proforma)`,
    }
  }

  const triggerCheckout = (mode: 'print' | 'silent' | 'credit') => {
    setFormErr('')
    const err = validateBillingInputs()
    if (err) {
      setFormErr(err)
      return
    }
    const isCredit = mode === 'credit'
    confirmAction({
      title: isCredit ? `Approve Credit Check-out · Room ${active!.roomNumber}?` : `Confirm Check-out · Room ${active!.roomNumber}?`,
      message: `Finalize ${isGst ? 'GST' : 'Non-GST'} ${billingType} for ${active!.customerName}, mark Room ${active!.roomNumber} Dirty & revoke Wi-Fi access?`,
      tone: isCredit ? 'warn' : 'brand',
      details: [
        { label: 'Reg #', value: active!.regNumber ?? active!.bookingNumber },
        { label: 'Persons / Extra', value: `${totalPersonsCount} (${extraPersonsCount} extra)` },
        { label: 'Grand Total', value: inr(adjustedGross) },
        { label: adjustedExcessAdvance > 0 ? 'Excess Refund' : 'Settlement', value: adjustedExcessAdvance > 0 ? `${inr(adjustedExcessAdvance)} (${refundExcessMethod})` : inr(amt1 + amt2) },
      ],
      confirmLabel: mode === 'print' ? 'Confirm Check-out & Print' : isCredit ? 'Approve Credit Check-out' : 'Confirm Check-out',
      onConfirm: () => {
        const out = executeCheckOut({
          bookingId: active!.id,
          billingType,
          isGstInvoice: isGst,
          companyId: companyId || undefined,
          companyName: effectiveCompanyName || undefined,
          companyAddress: optCompanyAddress.trim() || undefined,
          companyGstin: effectiveGstin || undefined,
          poReference: poRef || undefined,
          employeeName: empName || undefined,
          discountAmount: discountOverride,
          lateFeeAmount: lateFee,
          guestShareAmount: guestShareAmt,
          companyShareAmount: billingType === 'Split Guest & Company' ? companyShareAmt : undefined,
          splits: [{ method: method1, amount: amt1 }, { method: method2, amount: amt2 }],
          creditApproved: isCredit,
          refundExcessMethod: adjustedExcessAdvance > 0 ? refundExcessMethod : undefined,
        })
        if (!out.ok && out.error) {
          setFormErr(out.error)
          notify('err', 'Check-out blocked', out.error)
        } else if (out.invoice) {
          if (mode === 'print') {
            setPrintedInv({ invoice: out.invoice, isProforma: false })
          } else {
            showResultPopup({
              title: `Checked Out · Room ${active!.roomNumber}`,
              message: `Invoice ${out.invoice.invoiceNumber} saved without opening print preview. You can reprint anytime from Billing & Invoices.`,
              tone: 'ok',
              actionLabel: 'Open Billing History',
              onAction: () => onNavigate('billing_invoices'),
            })
          }
        }
      },
    })
  }

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Front Office', 'Check-out']}
        title="Check-out Review & Final Settlement"
        description="Complete guest folio breakdown, GST & company billing, split payments, excess advance refund & invoice print"
      />

      {!active || !fin ? (
        <EmptyState icon={LogOut} title="No active in-house stays" description="Checked-in guests ready for check-out appear here." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[290px_1fr]">
          {/* Stay Selector */}
          <ContentCard title="In-house Rooms" subtitle={`${stays.length} active stay(s)`} compact>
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
                      <div className="num text-[11.5px] text-ink-3">{b.regNumber ?? b.bookingNumber} · Out {b.departureDate}</div>
                    </div>
                    <span className={cx('num text-[12px] font-semibold', f.excessAdvance > 0 ? 'text-info' : f.balanceDue > 0 ? 'text-warn' : 'text-ok')}>
                      {f.excessAdvance > 0 ? `Refund ${inr(f.excessAdvance)}` : inr(f.balanceDue)}
                    </span>
                  </button>
                )
              })}
            </div>
          </ContentCard>

          {/* Main Checkout Workspace */}
          <div className="space-y-4">
            {/* Guest & Stay Summary Header Card */}
            <ContentCard
              title={`Room ${active.roomNumber} (${activeCat?.name ?? 'Standard'}) · ${active.customerName}`}
              subtitle={`Reg #: ${active.regNumber ?? active.bookingNumber} · Folio: ${active.bookingNumber}`}
              compact
            >
              <div className="grid gap-3 text-[12.5px] sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-[8px] border border-line-soft bg-canvas p-2.5">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-ink-3">Guest &amp; Address</div>
                  <div className="mt-0.5 font-semibold text-ink">{active.customerName}</div>
                  <div className="num text-ink-2">{active.customerMobile}</div>
                  <div className="mt-0.5 line-clamp-2 text-[11.5px] text-ink-3">{fullAddress || 'Address on register'}</div>
                </div>
                <div className="rounded-[8px] border border-line-soft bg-canvas p-2.5">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-ink-3">Check-in &amp; Out</div>
                  <div className="num mt-0.5 text-ink">In: <strong>{active.arrivalDate} {active.arrivalTime}</strong></div>
                  <div className="num text-ink">Out: <strong>{assess?.expectedDateTime ?? active.departureDate}</strong></div>
                  <div className="num mt-0.5 text-[11.5px] font-semibold text-brand">{active.nights} Night(s) · {assess?.policy ?? 'Fixed'}</div>
                </div>
                <div className="rounded-[8px] border border-line-soft bg-canvas p-2.5">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-ink-3">Occupancy &amp; Extra</div>
                  <div className="num mt-0.5 font-semibold text-ink">{totalPersonsCount} Total Person(s)</div>
                  <div className="num text-ink-2">Included: {activeCat?.includedCapacity ?? 2} · Extra: <strong className={extraPersonsCount > 0 ? 'text-warn' : 'text-ok'}>{extraPersonsCount}</strong></div>
                  {(active.additionalGuestList ?? []).filter((g) => !g.removedAt).length > 0 && (
                    <div className="mt-0.5 truncate text-[11px] text-ink-3">
                      + {(active.additionalGuestList ?? []).filter((g) => !g.removedAt).map((g) => g.name).join(', ')}
                    </div>
                  )}
                </div>
                <div className="rounded-[8px] border border-line-soft bg-canvas p-2.5">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-ink-3">Checkout Policy Status</div>
                  <div className={cx('mt-0.5 font-semibold', assess && assess.overdueMinutes > 0 ? 'text-err' : 'text-ok')}>
                    {assess?.remainingLabel ?? 'On Schedule'}
                  </div>
                  {assess && assess.overdueMinutes > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <button type="button" onClick={() => setLateFee(assess.suggestedLateFee)} className="rounded-[6px] border border-err/30 bg-err-bg px-2 py-0.5 text-[11px] font-semibold text-err">
                        + Late Fee ({inr(assess.suggestedLateFee)})
                      </button>
                      <button type="button" onClick={() => setLateFee(assess.suggestedExtraDayFee)} className="rounded-[6px] border border-err/30 bg-err-bg px-2 py-0.5 text-[11px] font-semibold text-err">
                        + Extra Day ({inr(assess.suggestedExtraDayFee)})
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {fin.pendingKotsCount > 0 && (
                <div className="mt-3 flex items-center justify-between gap-3 rounded-[8px] border border-warn/40 bg-warn-bg p-3 text-[13px] text-warn">
                  <span className="flex items-center gap-2 font-medium"><AlertTriangle className="size-4 shrink-0" /> {fin.pendingKotsCount} pending canteen KOT(s) must be delivered or cancelled before check-out.</span>
                  <button onClick={() => onNavigate('active_orders')} className="font-semibold underline">Open Orders</button>
                </div>
              )}
              {formErr && (
                <div className="mt-3 flex items-center gap-2 rounded-[8px] border border-err/30 bg-err-bg p-3 text-[13px] font-medium text-err">
                  <AlertTriangle className="size-4 shrink-0" /> {formErr}
                </div>
              )}
            </ContentCard>

            {/* Controls + Sticky Billing Summary */}
            <div className="grid items-start gap-6 xl:grid-cols-[1fr_360px]">
              <ContentCard title="Billing Mode, Company GST & Payment Split">
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="text-[12px] font-medium text-ink-2">Billing Scope / Mode</label>
                      <select value={billingType} onChange={(e) => { setBillingType(e.target.value as BillingType); setFormErr('') }} className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]">
                        <option value="Combined Bill">Combined Bill (Room + Canteen)</option>
                        <option value="Individual Bill">Guest Paid (Individual)</option>
                        <option value="Room Bill">Room Charges Only</option>
                        <option value="Canteen Bill">Canteen Orders Only</option>
                        <option value="Company Bill">Company Paid (Corporate)</option>
                        <option value="Split Guest & Company">Split Guest &amp; Company</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[12px] font-medium text-ink-2">Late Checkout Fee (₹)</label>
                      <input type="number" min={0} value={lateFee} onChange={(e) => setLateFee(Math.max(0, Number(e.target.value)))} className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
                    </div>
                    <div>
                      <label className="text-[12px] font-medium text-ink-2">Checkout Discount (₹)</label>
                      <input
                        type="number"
                        min={0}
                        disabled={!canApproveCredit}
                        value={discountOverride}
                        onChange={(e) => setDiscountOverride(Math.max(0, Number(e.target.value)))}
                        title={canApproveCredit ? 'Approved checkout discount' : 'Manager/Owner approval required'}
                        className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px] disabled:opacity-50"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2.5 text-[13px] font-medium text-ink">
                    <input type="checkbox" checked={isGst} onChange={(e) => { setIsGst(e.target.checked); setFormErr('') }} className="size-4 accent-brand" />
                    Issue Tax GST Invoice (CGST + SGST breakdown)
                  </label>

                  {(billingType === 'Company Bill' || billingType === 'Split Guest & Company') ? (
                    <div className="space-y-3 rounded-[10px] border border-line bg-canvas/50 p-3.5">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-brand">Company Billing Details (GST Compliant)</div>
                      <select
                        value={companyId}
                        onChange={(e) => {
                          setCompanyId(e.target.value)
                          const c = state.companies.find((x) => x.id === e.target.value)
                          if (c) {
                            setOptCompanyName(c.name)
                            setOptCompanyAddress(c.billingAddress)
                            setOptGstin(c.gstin)
                          }
                        }}
                        className="h-11 w-full rounded-[8px] border border-line bg-surface px-3 text-[13px]"
                      >
                        <option value="">Custom / Enter Manual Company &amp; GSTIN…</option>
                        {state.companies.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.gstin})</option>)}
                      </select>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <input value={optCompanyName} onChange={(e) => setOptCompanyName(e.target.value)} placeholder="Company Name *" className="h-11 rounded-[8px] border border-line bg-surface px-3 text-[13px]" />
                        <input value={optGstin} onChange={(e) => setOptGstin(e.target.value.toUpperCase())} placeholder={isGst ? 'Party GSTIN (15 chars) *' : 'Party GSTIN (Optional)'} className="num h-11 rounded-[8px] border border-line bg-surface px-3 text-[13px]" />
                        <input value={optCompanyAddress} onChange={(e) => setOptCompanyAddress(e.target.value)} placeholder="Company Billing Address" className="h-11 rounded-[8px] border border-line bg-surface px-3 text-[13px] sm:col-span-2" />
                        <input value={poRef} onChange={(e) => setPoRef(e.target.value)} placeholder="PO Reference (Optional)" className="h-11 rounded-[8px] border border-line bg-surface px-3 text-[13px]" />
                        <input value={empName} onChange={(e) => setEmpName(e.target.value)} placeholder="Employee Name (Optional)" className="h-11 rounded-[8px] border border-line bg-surface px-3 text-[13px]" />
                      </div>
                      {billingType === 'Split Guest & Company' && (
                        <div className="grid gap-3 border-t border-line-soft pt-3 text-[12.5px] sm:grid-cols-2">
                          <div>
                            <label className="font-medium text-ink-2">Company Billed Share (₹)</label>
                            <input type="number" min={0} max={adjustedGross} value={companyShareAmt} onChange={(e) => setCompanyShareAmt(Math.min(adjustedGross, Math.max(0, Number(e.target.value))))} className="num mt-1 h-10 w-full rounded-[8px] border border-line bg-surface px-3" />
                          </div>
                          <div>
                            <label className="font-medium text-ink-2">Guest Personal Share</label>
                            <div className="num mt-1 flex h-10 items-center rounded-[8px] border border-line-soft bg-surface px-3 font-bold text-ink">{inr(guestShareAmt ?? 0)}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="grid gap-2.5 rounded-[10px] border border-dashed border-line bg-canvas/50 p-3.5 sm:grid-cols-2">
                      <div className="sm:col-span-2 text-[11px] font-semibold uppercase tracking-wider text-ink-3">Optional Firm / GSTIN on Individual Invoice</div>
                      <input value={optCompanyName} onChange={(e) => setOptCompanyName(e.target.value)} placeholder="Company / Firm Name (Optional)" className="h-10 rounded-[8px] border border-line bg-surface px-3 text-[12.5px]" />
                      <input value={optGstin} onChange={(e) => setOptGstin(e.target.value.toUpperCase())} placeholder="Guest GSTIN (Optional)" className="num h-10 rounded-[8px] border border-line bg-surface px-3 text-[12.5px]" />
                    </div>
                  )}

                  {adjustedExcessAdvance > 0 ? (
                    <div className="rounded-[10px] border border-info/30 bg-info-bg p-3.5 text-[13px]">
                      <div className="font-semibold text-info">Advance Exceeds Total Bill by {inr(adjustedExcessAdvance)}</div>
                      <p className="mt-0.5 text-[12px] text-ink-2">Select refund method below to settle excess advance back to the guest on check-out.</p>
                      <select value={refundExcessMethod} onChange={(e) => setRefundExcessMethod(e.target.value as PaymentMethod)} className="mt-2 h-10 w-full rounded-[8px] border border-line bg-surface px-3 text-[13px]">
                        <option value="Cash">Refund via Cash</option>
                        <option value="UPI">Refund via UPI</option>
                        <option value="Bank Transfer">Refund via Bank Transfer</option>
                      </select>
                    </div>
                  ) : adjustedBalanceDue > 0 && (
                    <div className="space-y-2.5 rounded-[10px] border border-line p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[12.5px] font-semibold text-ink">Final / Split Payment Collection</span>
                        <button type="button" onClick={() => { setAmt1(adjustedBalanceDue); setAmt2(0) }} className="text-[12px] font-semibold text-brand hover:underline">
                          Auto-fill {inr(adjustedBalanceDue)}
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <select value={method1} onChange={(e) => setMethod1(e.target.value as PaymentMethod)} className="h-11 rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]">
                          {state.hotel.enabledPaymentMethods.map((m) => <option key={m} value={m}>{m}</option>)}
                        </select>
                        <input type="number" min={0} value={amt1} onChange={(e) => setAmt1(Math.max(0, Number(e.target.value)))} className="num h-11 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
                        <select value={method2} onChange={(e) => setMethod2(e.target.value as PaymentMethod)} className="h-11 rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]">
                          {state.hotel.enabledPaymentMethods.map((m) => <option key={m} value={m}>{m}</option>)}
                        </select>
                        <input type="number" min={0} value={amt2} onChange={(e) => setAmt2(Math.max(0, Number(e.target.value)))} className="num h-11 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
                      </div>
                    </div>
                  )}
                </div>
              </ContentCard>

              {/* Sticky Billing Summary & Checkout Actions */}
              <div className="lg:sticky lg:top-6">
                <ContentCard title="Billing Summary" subtitle={`Folio ${active.bookingNumber}`}>
                  <div className="space-y-2.5 text-[13px]">
                    <div className="flex justify-between">
                      <span className="text-ink-2">Room Rent ({active.nights} nights)</span>
                      <span className="num font-medium text-ink">{inr(scopeRoomRent)}</span>
                    </div>
                    {scopeExtraPerson > 0 && (
                      <div className="flex justify-between text-warn">
                        <span>Extra Person ({extraPersonsCount} × {active.nights}N)</span>
                        <span className="num font-medium">{inr(scopeExtraPerson)}</span>
                      </div>
                    )}
                    {scopeCanteen > 0 && (
                      <div className="flex justify-between">
                        <span className="text-ink-2">Canteen Charges ({activeCanteenItems.length} items)</span>
                        <span className="num font-medium text-ink">{inr(scopeCanteen)}</span>
                      </div>
                    )}
                    {scopeOtherExtras > 0 && (
                      <div className="flex justify-between">
                        <span className="text-ink-2">Other Folio Charges</span>
                        <span className="num font-medium text-ink">{inr(scopeOtherExtras)}</span>
                      </div>
                    )}
                    {lateFee > 0 && (
                      <div className="flex justify-between text-err">
                        <span>Late Checkout Fee</span>
                        <span className="num font-medium">{inr(lateFee)}</span>
                      </div>
                    )}
                    {totalDiscount > 0 && (
                      <div className="flex justify-between text-ok">
                        <span>Discounts</span>
                        <span className="num font-medium">– {inr(totalDiscount)}</span>
                      </div>
                    )}

                    <div className="flex justify-between border-t border-line pt-2.5">
                      <span className="text-ink-2">Taxable Subtotal</span>
                      <span className="num font-semibold text-ink">{inr(adjustedTaxable)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-2">GST ({isGst ? 'CGST + SGST' : 'Non-GST'})</span>
                      <span className="num font-medium text-ink">{isGst ? inr(adjustedTax) : '₹0'}</span>
                    </div>
                    <div className="flex justify-between border-t border-line pt-2.5 text-[15px] font-bold text-ink">
                      <span>Total Bill</span>
                      <span className="num">{inr(adjustedGross)}</span>
                    </div>

                    <div className="flex justify-between text-ok">
                      <span>Advance Paid</span>
                      <span className="num font-medium">– {inr(fin.advancePaid)}</span>
                    </div>
                    {fin.otherPayments > 0 && (
                      <div className="flex justify-between text-ok">
                        <span>Prior Payments</span>
                        <span className="num font-medium">– {inr(fin.otherPayments)}</span>
                      </div>
                    )}

                    {adjustedExcessAdvance > 0 ? (
                      <div className="flex justify-between rounded-[8px] border border-info/30 bg-info-bg p-2.5 text-[15px] font-bold text-info">
                        <span>Excess Advance Refund</span>
                        <span className="num">{inr(adjustedExcessAdvance)}</span>
                      </div>
                    ) : (
                      <div className={cx('flex justify-between rounded-[8px] border p-2.5 text-[15px] font-bold', adjustedBalanceDue > 0 ? 'border-warn/30 bg-warn-bg text-warn' : 'border-ok/30 bg-ok-bg text-ok')}>
                        <span>Balance Payable</span>
                        <span className="num">{inr(adjustedBalanceDue)}</span>
                      </div>
                    )}
                  </div>

                  {/* Sticky mobile / Clean desktop action buttons */}
                  <div className="sticky bottom-0 z-10 -mx-4 mt-4 space-y-2 border-t border-line bg-surface px-4 py-3 sm:static sm:mx-0 sm:px-0 sm:pb-0">
                    <button
                      type="button"
                      onClick={() => {
                        const err = validateBillingInputs()
                        if (err) { setFormErr(err); return }
                        setPrintedInv({ isProforma: true, invoice: buildProformaInvoice() })
                      }}
                      className="flex h-11 w-full items-center justify-center gap-2 rounded-[10px] border border-line bg-canvas text-[13px] font-semibold text-ink hover:bg-surface"
                    >
                      <Printer className="size-4 text-brand" /> Preview Bill
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerCheckout('print')}
                      className="flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-brand text-[13px] font-semibold text-white shadow-sm hover:bg-brand-hover"
                    >
                      <LogOut className="size-4" /> Confirm Checkout &amp; Print
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerCheckout('silent')}
                      className="flex h-10 w-full items-center justify-center gap-2 rounded-[10px] border border-brand-line bg-brand-light text-[13px] font-semibold text-brand hover:bg-brand hover:text-white"
                    >
                      <CheckCircle2 className="size-4" /> Confirm Checkout (No Print)
                    </button>
                    {adjustedBalanceDue > amt1 + amt2 && canApproveCredit && (
                      <button
                        type="button"
                        onClick={() => triggerCheckout('credit')}
                        className="flex h-10 w-full items-center justify-center rounded-[10px] border border-warn/40 bg-warn-bg text-[12.5px] font-semibold text-warn"
                      >
                        Approve Credit Checkout ({inr(adjustedBalanceDue - (amt1 + amt2))} Credit)
                      </button>
                    )}
                  </div>
                </ContentCard>
              </div>
            </div>
          </div>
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
