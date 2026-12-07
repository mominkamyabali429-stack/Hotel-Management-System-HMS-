import React, { useMemo, useState } from 'react'
import {
  LayoutGrid, List, Grid3X3, Search, Plus, User, CalendarCheck, Sparkles, Wrench, Ban,
  LogIn, LogOut, ArrowRightLeft, Wifi, CreditCard, Coffee, FileText, Clock, CheckCircle2,
  Building2, Edit3, AlertTriangle, BedDouble, KeyRound,
} from 'lucide-react'
import { usePms } from '../shared/state/PmsContext'
import { canAccessScreen, canPerformAction } from '../shared/lib/permissions'
import {
  ContentCard, Drawer, EmptyState, Modal, PageContainer, PageHeader,
  StatusBadge, TableContainer,
} from '../shared/components/LayoutKit'
import { cx, inr } from '../shared/lib/format'
import type { AcType, CheckoutPolicyMode, PaymentMethod, Room, RoomCategory } from '../types/pms'

type BoardStatus = 'Available' | 'Occupied' | 'Reserved' | 'Cleaning' | 'Maintenance' | 'Blocked'

export function RoomBoardPage({ onNavigate }: { onNavigate: (k: string) => void }) {
  const {
    state, currentRole, metrics, addRoom, updateRoomStatus, overrideRoomRate,
    extendStay, changeRoom, updateBookingStatus, addServiceEntry, collectPayment,
    notify, getBookingFinancials, getCheckoutAssessment, confirmAction, showResultPopup,
  } = usePms()

  const [view, setView] = useState<'grid' | 'compact' | 'list'>('grid')
  const [groupByFloor] = useState(true)
  const [floorFilter, setFloorFilter] = useState('all')
  const [catFilter, setCatFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'Available' | 'Occupied' | 'Reserved' | 'CleaningMaint'>('all')
  const [q, setQ] = useState('')
  const [selectedRoomNum, setSelectedRoomNum] = useState<string | null>(null)
  const [transferTarget, setTransferTarget] = useState('')
  const [showTransfer, setShowTransfer] = useState(false)
  const [showBlock, setShowBlock] = useState(false)
  const [blockReason, setBlockReason] = useState('')
  const [showRateEdit, setShowRateEdit] = useState(false)
  const [customRate, setCustomRate] = useState(0)
  const [rateReason, setRateReason] = useState('')

  // Direct Service Entry Modal (Tea/Coffee/Breakfast/Food -> KOT, Laundry/Misc -> Folio)
  const [serviceBookingId, setServiceBookingId] = useState<string | null>(null)
  const [serviceKind, setServiceKind] = useState<'Food' | 'Laundry' | 'Extra Person' | 'Extra Bed' | 'Other'>('Food')
  const [svcMenuId, setSvcMenuId] = useState(state.menu.find((m) => m.available)?.id ?? '')
  const [svcQty, setSvcQty] = useState(1)
  const [svcDesc, setSvcDesc] = useState('')
  const [svcAmt, setSvcAmt] = useState(250)
  const [svcNotes, setSvcNotes] = useState('')

  // Direct Advance / Payment Modal
  const [payBookingId, setPayBookingId] = useState<string | null>(null)
  const [payAmt, setPayAmt] = useState(1000)
  const [payMethod, setPayMethod] = useState<PaymentMethod>('UPI')
  const [payIsAdv, setPayIsAdv] = useState(true)
  const [payRef, setPayRef] = useState('')

  // Quick Add Room modal right from + Add Room CTA
  const [addOpen, setAddOpen] = useState(false)
  const [newNum, setNewNum] = useState('')
  const [newFloor, setNewFloor] = useState(1)
  const [newCatId, setNewCatId] = useState(state.categories[0]?.id ?? '')
  const [newRate, setNewRate] = useState(2800)

  const isHousekeeping = currentRole?.id === 'role-housekeeping'
  const canSeeFinance = !isHousekeeping && (currentRole ? canAccessScreen(currentRole, 'billing_invoices') : false)
  const canSeeGuestDetails = !isHousekeeping
  const canEditRoom = !isHousekeeping && (currentRole ? canPerformAction(currentRole, 'edit') : false)
  const canAddTxn = !isHousekeeping && (currentRole ? canPerformAction(currentRole, 'add') : false)
  const today = state.hotel.businessDate

  const getBoardStatus = (r: Room): BoardStatus => {
    if (r.maintenanceStatus === 'Blocked') return 'Blocked'
    if (r.maintenanceStatus === 'Under Maintenance') return 'Maintenance'
    if (r.occupancyStatus === 'Occupied') return 'Occupied'
    if (r.housekeepingStatus === 'Cleaning' || r.housekeepingStatus === 'Dirty') return 'Cleaning'
    const hasReservation = state.bookings.some(
      (b) => b.roomNumber === r.number && (b.status === 'Confirmed' || b.status === 'Pending') && today >= b.arrivalDate && today < b.departureDate,
    )
    if (hasReservation) return 'Reserved'
    return 'Available'
  }

  const enrichedRooms = useMemo(() => {
    return state.rooms
      .map((r) => {
        const cat = state.categories.find((c) => c.id === r.categoryId)
        const boardStatus = getBoardStatus(r)
        const activeBooking = r.activeBookingId ? state.bookings.find((b) => b.id === r.activeBookingId) : undefined
        const reservedBooking = !activeBooking
          ? state.bookings.find((b) => b.roomNumber === r.number && (b.status === 'Confirmed' || b.status === 'Pending') && today >= b.arrivalDate && today < b.departureDate)
          : undefined
        const effectiveRate = r.customRate ?? r.defaultRate
        const fin = activeBooking ? getBookingFinancials(activeBooking.id) : null
        const assess = activeBooking ? getCheckoutAssessment(activeBooking.id) : null
        return { room: r, cat, boardStatus, activeBooking, reservedBooking, effectiveRate, fin, assess }
      })
      .filter(({ room, boardStatus, activeBooking, reservedBooking }) => {
        if (floorFilter !== 'all' && String(room.floor) !== floorFilter) return false
        if (catFilter !== 'all' && room.categoryId !== catFilter) return false
        if (statusFilter === 'CleaningMaint') {
          if (!['Cleaning', 'Maintenance', 'Blocked'].includes(boardStatus)) return false
        } else if (statusFilter !== 'all' && boardStatus !== statusFilter) {
          return false
        }
        const guestName = activeBooking?.customerName ?? reservedBooking?.customerName ?? ''
        if (q && !`${room.number} ${guestName}`.toLowerCase().includes(q.toLowerCase())) return false
        return true
      })
  }, [state.rooms, state.categories, state.bookings, state.folioCharges, state.payments, state.hotel.currentBusinessTime, state.hotel.businessDate, floorFilter, catFilter, statusFilter, q, today])

  const floorNumbers = useMemo(
    () => Array.from(new Set(enrichedRooms.map((e) => e.room.floor))).sort((a, b) => a - b),
    [enrichedRooms],
  )
  const occupiedBookings = state.bookings.filter((b) => b.status === 'Checked-in')
  const selected = enrichedRooms.find((e) => e.room.number === selectedRoomNum) ?? null
  const readyAvailableRooms = state.rooms.filter(
    (r) => r.occupancyStatus === 'Available' && r.maintenanceStatus === 'Operational' && (r.housekeepingStatus === 'Ready' || r.housekeepingStatus === 'Clean'),
  )

  const openServiceModal = (bookingId?: string) => {
    const targetId = bookingId ?? occupiedBookings[0]?.id ?? null
    if (!targetId) {
      notify('warn', 'No active stay', 'Check in a guest first to post a room service entry.')
      return
    }
    setServiceBookingId(targetId)
    setServiceKind('Food')
    setSvcMenuId(state.menu.find((m) => m.available)?.id ?? '')
    setSvcQty(1)
    setSvcDesc('')
    setSvcNotes('')
  }

  const openPaymentModal = (bookingId: string, asAdvance: boolean, suggestedAmt = 1000) => {
    setPayBookingId(bookingId)
    setPayIsAdv(asAdvance)
    setPayAmt(Math.max(100, suggestedAmt))
    setPayRef(`${asAdvance ? 'ADV' : 'PAY'}-${Date.now().toString().slice(-5)}`)
  }

  const hasActiveFilter = statusFilter !== 'all' || floorFilter !== 'all' || catFilter !== 'all' || q.trim() !== ''
  const canManageRooms = !!currentRole && canAccessScreen(currentRole, 'rooms') && canEditRoom
  const canCheckIn = !!currentRole && canAccessScreen(currentRole, 'checkin')

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={[isHousekeeping ? 'Housekeeping' : 'Front Office', isHousekeeping ? 'Room Cleaning' : 'Room Board']}
        title={isHousekeeping ? 'Housekeeping Room Board' : 'Room Board'}
        description={isHousekeeping ? 'Tap dirty or cleaning rooms to mark them ready for guests' : 'Click any room card to view guest details, post charges, extend stay, or check out'}
        primaryAction={
          canManageRooms ? (
            <button
              onClick={() => { setNewCatId(state.categories[0]?.id ?? ''); setAddOpen(true) }}
              className="flex h-10 items-center gap-2 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white shadow-sm hover:bg-brand-hover"
            >
              <Plus className="size-4" /> Add Room
            </button>
          ) : canCheckIn ? (
            <button
              onClick={() => onNavigate('checkin')}
              className="flex h-10 items-center gap-2 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white shadow-sm hover:bg-brand-hover"
            >
              <LogIn className="size-4" /> New Check-in
            </button>
          ) : undefined
        }
        secondaryActions={
          <div className="flex rounded-[10px] border border-line bg-surface p-0.5">
            {([['grid', LayoutGrid, 'Grid'], ['compact', Grid3X3, 'Compact'], ['list', List, 'List']] as const).map(([v, Icon, lbl]) => (
              <button key={v} onClick={() => setView(v)} className={cx('flex h-9 items-center gap-1.5 rounded-[8px] px-3 text-[13px] font-medium transition-colors', view === v ? 'bg-brand text-white font-semibold' : 'text-ink-2 hover:text-ink')}>
                <Icon className="size-4" /> {lbl}
              </button>
            ))}
          </div>
        }
      />

      {/* Single Unified Status Counter Tabs + Search & Floor Filter Strip */}
      <div className="flex flex-col gap-3 rounded-[14px] border border-line bg-surface p-3 shadow-card lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { key: 'all', label: 'All Rooms', count: metrics.totalRooms, dot: 'bg-ink' },
              { key: 'Available', label: 'Ready', count: metrics.availableRooms, dot: 'bg-ok' },
              { key: 'Occupied', label: 'Occupied', count: metrics.occupiedRooms, dot: 'bg-brand' },
              { key: 'Reserved', label: 'Reserved', count: metrics.reservedRooms, dot: 'bg-info' },
              { key: 'CleaningMaint', label: 'Cleaning / Maint.', count: metrics.cleaningRooms + metrics.maintenanceRooms + metrics.blockedRooms, dot: 'bg-warn' },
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
                  activeTab
                    ? 'border-brand bg-brand text-white font-semibold shadow-sm'
                    : 'border-line bg-canvas/60 text-ink-2 hover:bg-canvas hover:text-ink',
                )}
              >
                <span className={cx('size-2 rounded-full', activeTab ? 'bg-accent' : tab.dot)} />
                <span>{tab.label}</span>
                <span className={cx('num rounded-md px-1.5 py-0.5 text-[11px] font-bold', activeTab ? 'bg-white/15 text-white' : 'bg-surface text-ink')}>
                  {tab.count}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="relative flex-1 sm:w-52 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Room # or guest..."
              className="h-9 w-full rounded-[9px] border border-line bg-canvas pl-9 pr-3 text-[12.5px] placeholder:text-ink-3 focus:border-brand focus:outline-none"
            />
          </label>
          <select value={floorFilter} onChange={(e) => setFloorFilter(e.target.value)} className="h-9 rounded-[9px] border border-line bg-canvas px-2.5 text-[12.5px] font-medium text-ink-2">
            <option value="all">All Floors</option>
            {Array.from(new Set(state.rooms.map((r) => r.floor))).sort((a, b) => a - b).map((f) => <option key={f} value={String(f)}>Floor {f}</option>)}
          </select>
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="h-9 rounded-[9px] border border-line bg-canvas px-2.5 text-[12.5px] font-medium text-ink-2">
            <option value="all">All Categories</option>
            {state.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => { setStatusFilter('all'); setFloorFilter('all'); setCatFilter('all'); setQ('') }}
              className="h-9 rounded-[9px] px-2.5 text-[12px] font-semibold text-brand hover:bg-brand-light"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Floor-Grouped Grid / Compact / List Views */}
      {enrichedRooms.length === 0 ? (
        <EmptyState icon={Building2} title="No rooms match these filters" description="Try clearing the room status or search filter." />
      ) : view === 'list' ? (
        <TableContainer>
          <table className="w-full min-w-[960px] text-left text-[13px]">
            <thead className="border-b border-line bg-canvas text-[12px] text-ink-3">
              <tr>
                <th className="px-4 py-3 font-medium">Room</th>
                <th className="px-3 py-3 font-medium">{canSeeGuestDetails ? 'Category & Tariff' : 'Category'}</th>
                <th className="px-3 py-3 font-medium">Status</th>
                {canSeeGuestDetails && <th className="px-3 py-3 font-medium">Guest</th>}
                {canSeeGuestDetails && <th className="px-3 py-3 font-medium">Expected Check-out</th>}
                {canSeeFinance && <th className="px-3 py-3 text-right font-medium">Balance Due</th>}
                <th className="px-4 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {enrichedRooms.map(({ room, cat, boardStatus, activeBooking, reservedBooking, effectiveRate, fin, assess }) => (
                <tr key={room.id} onClick={() => setSelectedRoomNum(room.number)} className="cursor-pointer hover:bg-canvas/60">
                  <td className="num px-4 py-3 font-bold text-ink">
                    <div className="flex items-center gap-2.5">
                      <span className={cx('grid size-8 place-items-center rounded-[9px]', boardStatus === 'Occupied' ? 'bg-brand text-white' : boardStatus === 'Cleaning' ? 'bg-warn-bg text-warn' : boardStatus === 'Reserved' ? 'bg-info-bg text-info' : boardStatus === 'Available' ? 'bg-ok-bg text-ok' : 'bg-canvas text-ink-3')}>
                        {boardStatus === 'Occupied' ? <KeyRound className="size-4" /> : boardStatus === 'Cleaning' ? <Sparkles className="size-4" /> : boardStatus === 'Reserved' ? <CalendarCheck className="size-4" /> : boardStatus === 'Maintenance' || boardStatus === 'Blocked' ? <Wrench className="size-4" /> : <BedDouble className="size-4" />}
                      </span>
                      <div>
                        <span>Room {room.number}</span>
                        <span className="ml-1.5 text-[11px] font-normal text-ink-3">F{room.floor}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-ink-2">
                    <span>{cat?.name}</span>
                    {canSeeGuestDetails && <span className="num ml-1.5 text-[12px] text-ink-3">· {inr(effectiveRate)}/n</span>}
                  </td>
                  <td className="px-3 py-3">
                    <StatusBadge tone={boardStatus === 'Available' ? 'ok' : boardStatus === 'Occupied' || boardStatus === 'Reserved' ? 'brand' : boardStatus === 'Cleaning' ? 'warn' : boardStatus === 'Maintenance' ? 'err' : 'neutral'}>
                      {boardStatus === 'Cleaning' ? room.housekeepingStatus : boardStatus}
                    </StatusBadge>
                  </td>
                  {canSeeGuestDetails && (
                    <td className="px-3 py-3 font-medium text-ink">
                      {activeBooking?.customerName ?? reservedBooking?.customerName ?? <span className="text-ink-3">—</span>}
                    </td>
                  )}
                  {canSeeGuestDetails && (
                    <td className="num px-3 py-3 text-[12px]">
                      {activeBooking ? (
                        <span className={assess && assess.overdueMinutes > 0 ? 'font-semibold text-err' : 'text-ink-2'}>
                          {assess?.expectedDateTime ?? activeBooking.departureDate}
                          {assess && <span className="ml-1.5 text-[11px] opacity-80">({assess.remainingLabel})</span>}
                        </span>
                      ) : reservedBooking ? (
                        <span className="text-ink-3">Arriving {reservedBooking.arrivalTime}</span>
                      ) : <span className="text-ink-3">—</span>}
                    </td>
                  )}
                  {canSeeFinance && (
                    <td className="num px-3 py-3 text-right">
                      {fin ? (
                        <span className={cx('font-bold', fin.balanceDue > 0 ? 'text-warn' : 'text-ok')}>
                          {fin.balanceDue > 0 ? inr(fin.balanceDue) : 'Settled'}
                        </span>
                      ) : <span className="text-ink-3">—</span>}
                    </td>
                  )}
                  <td className="px-4 py-3 text-right">
                    <button className="inline-flex h-8 items-center rounded-[8px] border border-line px-3 text-[12px] font-medium hover:bg-brand-light hover:text-brand">
                      Open
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableContainer>
      ) : (
        <div className="space-y-6">
          {(groupByFloor ? floorNumbers : [0]).map((floor) => {
            const list = groupByFloor ? enrichedRooms.filter((e) => e.room.floor === floor) : enrichedRooms
            if (list.length === 0) return null
            const readyCount = list.filter((x) => x.boardStatus === 'Available').length
            const occupiedCount = list.filter((x) => x.boardStatus === 'Occupied').length
            return (
              <div key={floor} className="space-y-3">
                {groupByFloor && (
                  <div className="flex items-center justify-between border-b border-line pb-2">
                    <span className="text-[11.5px] font-bold uppercase tracking-[0.08em] text-ink-3">Floor {floor}</span>
                    <span className="num text-[12px] text-ink-3">
                      <strong className="text-ok">{readyCount}</strong> ready · <strong className="text-ink">{occupiedCount}</strong> occupied · {list.length} total
                    </span>
                  </div>
                )}

                <div className={cx(
                  'grid gap-4',
                  view === 'compact' ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6' : 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
                )}>
                  {list.map(({ room, cat, boardStatus, activeBooking, reservedBooking, effectiveRate, fin, assess }) => {
                    const isOccupied = boardStatus === 'Occupied'
                    const isCleaning = boardStatus === 'Cleaning'
                    const isMaint = boardStatus === 'Maintenance' || boardStatus === 'Blocked'
                    const isReserved = boardStatus === 'Reserved'
                    const guest = activeBooking ?? reservedBooking
                    const initials = guest?.customerName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() ?? 'GS'
                    const personTotal = guest ? (guest.totalPersons ?? Math.max(1, guest.adults + guest.children)) : 1
                    const extraPersons = Math.max(0, personTotal - 1)
                    const isOverdue = !!assess && assess.overdueMinutes > 0

                    const topBorder = isOverdue
                      ? 'border-t-[3px] border-t-err'
                      : isOccupied
                        ? 'border-t-[3px] border-t-brand'
                        : isReserved
                          ? 'border-t-[3px] border-t-info'
                          : isCleaning
                            ? 'border-t-[3px] border-t-warn'
                            : isMaint
                              ? 'border-t-[3px] border-t-ink-3'
                              : 'border-t-[3px] border-t-ok'

                    const statusBadge = isOverdue
                      ? { label: 'Overdue', cls: 'bg-err-bg text-err' }
                      : isOccupied
                        ? { label: 'Occupied', cls: 'bg-brand text-white' }
                        : isReserved
                          ? { label: 'Reserved', cls: 'bg-info-bg text-info' }
                          : isCleaning
                            ? { label: room.housekeepingStatus, cls: 'bg-warn-bg text-warn' }
                            : isMaint
                              ? { label: boardStatus === 'Blocked' ? 'Blocked' : 'Maint.', cls: 'bg-canvas text-ink-3' }
                              : { label: 'Ready', cls: 'bg-ok-bg text-ok' }

                    const RoomIcon = isOccupied
                      ? KeyRound
                      : isReserved
                        ? CalendarCheck
                        : isCleaning
                          ? Sparkles
                          : isMaint
                            ? Wrench
                            : BedDouble

                    const iconTileCls = isOverdue
                      ? 'bg-err-bg text-err'
                      : isOccupied
                        ? 'bg-brand text-white'
                        : isReserved
                          ? 'bg-info-bg text-info'
                          : isCleaning
                            ? 'bg-warn-bg text-warn'
                            : isMaint
                              ? 'bg-canvas text-ink-3'
                              : 'bg-ok-bg text-ok'

                    if (view === 'compact') {
                      return (
                        <div
                          key={room.id}
                          onClick={() => { setSelectedRoomNum(room.number); setShowTransfer(false); setShowBlock(false); setShowRateEdit(false) }}
                          className={cx('cursor-pointer rounded-[12px] border border-line bg-surface p-3 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-md', topBorder)}
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <div className="flex items-center gap-2">
                              <span className={cx('grid size-7 shrink-0 place-items-center rounded-[8px]', iconTileCls)}>
                                <RoomIcon className="size-3.5" />
                              </span>
                              <span className="num text-[16px] font-bold text-ink">{room.number}</span>
                            </div>
                            <span className={cx('rounded-full px-2 py-0.5 text-[10px] font-semibold', statusBadge.cls)}>{statusBadge.label}</span>
                          </div>
                          <div className="mt-1.5 truncate text-[11px] text-ink-3">{cat?.name ?? 'Room'}{canSeeGuestDetails ? ` · ${inr(effectiveRate)}` : ''}</div>
                          <div className="mt-1.5 truncate text-[12px] font-semibold text-ink">
                            {canSeeGuestDetails ? (activeBooking?.customerName ?? reservedBooking?.customerName ?? statusBadge.label) : statusBadge.label}
                          </div>
                        </div>
                      )
                    }

                    return (
                      <div
                        key={room.id}
                        onClick={() => { setSelectedRoomNum(room.number); setShowTransfer(false); setShowBlock(false); setShowRateEdit(false) }}
                        className={cx(
                          'flex min-h-[172px] cursor-pointer flex-col justify-between rounded-[14px] border border-line bg-surface p-4 shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md',
                          topBorder,
                        )}
                      >
                        {/* Top Row: Room Icon + Room # + Category + Single Status Pill */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <span className={cx('grid size-10 shrink-0 place-items-center rounded-[11px]', iconTileCls)}>
                              <RoomIcon className="size-[19px]" strokeWidth={1.9} />
                            </span>
                            <div>
                              <div className={cx('num text-[22px] font-bold leading-6 tracking-tight', isMaint ? 'text-ink-3' : 'text-ink')}>
                                {room.number}
                              </div>
                              <div className="mt-0.5 text-[12px] text-ink-3">
                                {cat?.name ?? 'Standard'}{canSeeGuestDetails ? ` · ${inr(effectiveRate)}/n` : ''}
                              </div>
                            </div>
                          </div>
                          <span className={cx('inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold', statusBadge.cls)}>
                            {statusBadge.label}
                          </span>
                        </div>

                        {/* Calm Middle/Bottom Row — Max 2 Data Points */}
                        <div className="mt-4">
                          {isOccupied && activeBooking ? (
                            canSeeGuestDetails ? (
                              <div className="space-y-2.5">
                                <div className="flex items-center gap-2.5">
                                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-light text-[11px] font-bold text-brand">
                                    {initials}
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5">
                                      <span className="truncate text-[13.5px] font-semibold text-ink">{activeBooking.customerName}</span>
                                      {extraPersons > 0 && (
                                        <span className="num rounded bg-canvas px-1.5 py-0.5 text-[10.5px] font-semibold text-ink-2">+{extraPersons}</span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center justify-between border-t border-line-soft pt-2.5 text-[11.5px]">
                                  <span className={cx('num font-medium', isOverdue ? 'font-semibold text-err' : 'text-ink-3')}>
                                    {isOverdue ? assess?.remainingLabel : `Out ${assess?.expectedDateTime.slice(5) ?? activeBooking.departureDate.slice(5)}`}
                                  </span>
                                  {canSeeFinance && fin && (
                                    <span className={cx('num font-bold', fin.balanceDue > 0 ? 'text-warn' : 'text-ok')}>
                                      {fin.balanceDue > 0 ? `Due ${inr(fin.balanceDue)}` : 'Settled'}
                                    </span>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <div className="border-t border-line-soft pt-2.5 text-[12px] font-medium text-ink-2">
                                Occupied · HK: {room.housekeepingStatus}
                              </div>
                            )
                          ) : isReserved && reservedBooking && canSeeGuestDetails ? (
                            <div className="space-y-1 border-t border-line-soft pt-2.5">
                              <div className="truncate text-[13px] font-semibold text-ink">{reservedBooking.customerName}</div>
                              <div className="num text-[11.5px] text-info">Arriving Today · {reservedBooking.arrivalTime}</div>
                            </div>
                          ) : isCleaning ? (
                            <div className="flex items-center gap-2 rounded-[9px] bg-warn-bg/70 px-3 py-2 text-[12px] font-medium text-warn">
                              <Sparkles className="size-4 shrink-0" />
                              <span>Housekeeping · Tap to mark ready</span>
                            </div>
                          ) : isMaint ? (
                            <div className="flex items-center gap-2 rounded-[9px] bg-canvas px-3 py-2 text-[12px] text-ink-3">
                              <Wrench className="size-3.5 shrink-0" />
                              <span className="truncate">{room.maintenanceNote ?? boardStatus}</span>
                            </div>
                          ) : canCheckIn ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                onNavigate('checkin')
                              }}
                              className="flex h-9 w-full items-center justify-center gap-1.5 rounded-[9px] border border-dashed border-line bg-canvas/50 text-[12px] font-semibold text-ink-2 transition-colors hover:border-brand hover:bg-brand-light hover:text-brand"
                            >
                              <LogIn className="size-3.5" /> Walk-in Check-in
                            </button>
                          ) : (
                            <div className="border-t border-line-soft pt-2.5 text-[12px] text-ink-3">
                              Clean &amp; Ready
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Interactive Contextual Room Quick-Action Drawer */}
      <Drawer
        open={!!selected}
        onClose={() => setSelectedRoomNum(null)}
        title={selected ? `Room ${selected.room.number}` : ''}
        subtitle={selected ? `${selected.cat?.name} (${selected.cat?.acType}) · Floor ${selected.room.floor}${canSeeGuestDetails ? ` · ${inr(selected.effectiveRate)}/n` : ''}` : ''}
      >
        {selected && (() => {
          const { room, boardStatus, activeBooking, reservedBooking, effectiveRate, fin, assess } = selected
          const wifi = canSeeGuestDetails && activeBooking ? state.wifiCredentials.find((w) => w.bookingId === activeBooking.id && w.status === 'Active') : null
          return (
            <div className="space-y-5">
              <div className="rounded-[12px] border border-line bg-canvas p-4 space-y-2 text-[13px]">
                <div className="flex justify-between"><span className="text-ink-2">Room Status</span><StatusBadge tone={boardStatus === 'Available' ? 'ok' : boardStatus === 'Cleaning' ? 'warn' : boardStatus === 'Maintenance' ? 'err' : 'brand'}>{boardStatus}</StatusBadge></div>
                <div className="flex justify-between"><span className="text-ink-2">Housekeeping</span><span className="font-semibold">{room.housekeepingStatus}</span></div>
                <div className="flex justify-between"><span className="text-ink-2">Maintenance</span><span className="font-semibold">{room.maintenanceStatus}</span></div>
                {canSeeGuestDetails && <div className="flex justify-between"><span className="text-ink-2">Tariff</span><span className="num font-semibold">{inr(effectiveRate)}/night</span></div>}
              </div>

              {canSeeGuestDetails && (activeBooking || reservedBooking) && (
                <div className="rounded-[12px] border border-brand-line bg-brand-light p-4 space-y-2 text-[13px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-brand">{activeBooking ? 'Current Guest' : 'Reserved Guest'}</span>
                    {assess && (
                      <span className={cx('num rounded-full px-2 py-0.5 text-[11px] font-bold', assess.overdueMinutes > 0 ? 'bg-err text-white' : 'bg-surface text-brand')}>
                        {assess.remainingLabel}
                      </span>
                    )}
                  </div>
                  <div className="text-[15px] font-bold text-ink">{(activeBooking ?? reservedBooking)!.customerName}</div>
                  <div className="num text-ink-2">{(activeBooking ?? reservedBooking)!.customerMobile}</div>
                  <div className="rounded-[8px] bg-surface/80 p-2.5 text-[12px] space-y-1">
                    <div className="flex justify-between"><span className="text-ink-3">Check-in</span><span className="num font-medium">{(activeBooking ?? reservedBooking)!.arrivalDate} {(activeBooking ?? reservedBooking)!.arrivalTime}</span></div>
                    <div className="flex justify-between"><span className="text-ink-3">Expected Out</span><span className="num font-semibold text-ink">{assess ? assess.expectedDateTime : `${reservedBooking!.departureDate} ${reservedBooking!.departureTime}`}</span></div>
                    <div className="flex justify-between"><span className="text-ink-3">Checkout Policy</span><span className="font-medium text-brand">{assess?.policy ?? (activeBooking ?? reservedBooking)!.checkoutPolicy ?? state.hotel.checkoutPolicyMode}</span></div>
                  </div>
                  {canSeeFinance && fin && (
                    <div className="grid grid-cols-3 gap-2 rounded-[8px] bg-surface p-2.5 text-center text-[11.5px]">
                      <div><div className="text-ink-3">Running Bill</div><div className="num font-bold text-ink">{inr(fin.grossTotal)}</div></div>
                      <div><div className="text-ink-3">Advance Paid</div><div className="num font-bold text-ok">{inr(fin.advancePaid)}</div></div>
                      <div><div className="text-ink-3">Balance Due</div><div className={cx('num font-bold', fin.balanceDue > 0 ? 'text-warn' : 'text-ok')}>{inr(fin.balanceDue)}</div></div>
                    </div>
                  )}
                  {wifi && (
                    <div className="flex items-center justify-between rounded-[8px] bg-surface px-3 py-2 text-[12px]">
                      <span className="flex items-center gap-1.5 font-medium text-brand"><Wifi className="size-3.5" /> {wifi.ssid}</span>
                      <code className="font-mono font-bold text-ink">{wifi.accessCode}</code>
                    </div>
                  )}
                </div>
              )}

              {showTransfer && activeBooking && (
                <div className="space-y-3 rounded-[12px] border border-line p-3.5">
                  <div className="text-[13px] font-semibold">Change Room</div>
                  <select value={transferTarget} onChange={(e) => setTransferTarget(e.target.value)} className="h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]">
                    <option value="">Select ready room…</option>
                    {readyAvailableRooms.filter((rm) => rm.number !== room.number).map((rm) => <option key={rm.number} value={rm.number}>Room {rm.number}</option>)}
                  </select>
                  <div className="flex gap-2">
                    <button onClick={() => setShowTransfer(false)} className="h-9 flex-1 rounded-[8px] border border-line text-[13px]">Cancel</button>
                    <button disabled={!transferTarget} onClick={() => { if (changeRoom(activeBooking.id, transferTarget).ok) setSelectedRoomNum(null) }} className="h-9 flex-1 rounded-[8px] bg-brand text-[13px] font-medium text-white">Move</button>
                  </div>
                </div>
              )}

              {showBlock && (
                <div className="space-y-3 rounded-[12px] border border-err/30 bg-err-bg/40 p-3.5">
                  <div className="text-[13px] font-semibold text-err">Block / Maintenance</div>
                  <input value={blockReason} onChange={(e) => setBlockReason(e.target.value)} placeholder="Reason (e.g. AC repair)" className="h-10 w-full rounded-[10px] border border-line bg-surface px-3 text-[13px]" />
                  <div className="flex gap-2">
                    <button onClick={() => { updateRoomStatus(room.number, { maintenanceStatus: 'Under Maintenance', maintenanceNote: blockReason || 'Maintenance' }); setSelectedRoomNum(null) }} className="h-9 flex-1 rounded-[8px] bg-err text-[12px] font-medium text-white">Maintenance</button>
                    <button onClick={() => { updateRoomStatus(room.number, { maintenanceStatus: 'Blocked', maintenanceNote: blockReason || 'Blocked' }); setSelectedRoomNum(null) }} className="h-9 flex-1 rounded-[8px] bg-neutral text-[12px] font-medium text-white">Block</button>
                  </div>
                </div>
              )}

              {showRateEdit && (
                <div className="space-y-3 rounded-[12px] border border-line p-3.5">
                  <div className="text-[13px] font-semibold">Override Rate</div>
                  <input type="number" value={customRate} onChange={(e) => setCustomRate(Number(e.target.value))} className="num h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
                  <input value={rateReason} onChange={(e) => setRateReason(e.target.value)} placeholder="Override reason *" className="h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
                  <button onClick={() => { if (overrideRoomRate(room.number, customRate, rateReason || 'Rate adjustment')) setShowRateEdit(false) }} className="h-9 w-full rounded-[8px] bg-brand text-[13px] font-medium text-white">Save Rate</button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                {boardStatus === 'Occupied' && activeBooking && (
                  <>
                    {canAddTxn && <ActionBtn icon={Coffee} label="Service Entry" onClick={() => openServiceModal(activeBooking.id)} />}
                    {canSeeFinance && canAddTxn && <ActionBtn icon={CreditCard} label="Advance / Pay" onClick={() => openPaymentModal(activeBooking.id, true, fin?.balanceDue || 1000)} />}
                    {canAccessScreen(currentRole!, 'customer_register') && <ActionBtn icon={User} label="View Customer" onClick={() => { setSelectedRoomNum(null); onNavigate('customer_register') }} />}
                    {canSeeFinance && <ActionBtn icon={FileText} label="Bill & Print" onClick={() => { setSelectedRoomNum(null); onNavigate('billing_invoices') }} />}
                    {canAccessScreen(currentRole!, 'inhouse') && (
                      <>
                        <ActionBtn
                          icon={Clock}
                          label="+1 Night"
                          onClick={() =>
                            confirmAction({
                              title: `Extend Stay for Room ${room.number}?`,
                              message: `Extend ${activeBooking.customerName}'s stay by 1 extra night at ${inr(activeBooking.roomRate)}?`,
                              confirmLabel: 'Extend +1 Night',
                              onConfirm: () => {
                                const out = extendStay(activeBooking.id, 1)
                                if (!out.ok && out.error) notify('warn', 'Conflict', out.error)
                                else showResultPopup({ title: 'Stay Extended', message: `Room ${room.number} extended by 1 night.` })
                              },
                            })
                          }
                        />
                        <ActionBtn icon={ArrowRightLeft} label="Change Room" onClick={() => setShowTransfer(true)} />
                      </>
                    )}
                    {canAccessScreen(currentRole!, 'checkout') && <ActionBtn icon={LogOut} label="Check-out" primary onClick={() => { setSelectedRoomNum(null); onNavigate('checkout') }} />}
                  </>
                )}
                {boardStatus === 'Available' && (
                  <>
                    {canAccessScreen(currentRole!, 'checkin') && <ActionBtn icon={LogIn} label="Check-in Guest" primary onClick={() => { setSelectedRoomNum(null); onNavigate('checkin') }} />}
                    {canAccessScreen(currentRole!, 'reservations') && <ActionBtn icon={CalendarCheck} label="New Booking" onClick={() => { setSelectedRoomNum(null); onNavigate('reservations') }} />}
                    {canEditRoom && <><ActionBtn icon={Edit3} label="Edit Rate" onClick={() => { setCustomRate(effectiveRate); setShowRateEdit(true) }} /><ActionBtn icon={Ban} label="Block Room" onClick={() => setShowBlock(true)} /></>}
                  </>
                )}
                {boardStatus === 'Reserved' && reservedBooking && (
                  <>
                    {canAccessScreen(currentRole!, 'checkin') && <ActionBtn icon={LogIn} label="Check-in" primary onClick={() => { setSelectedRoomNum(null); onNavigate('checkin') }} />}
                    {canSeeFinance && canAddTxn && <ActionBtn icon={CreditCard} label="Collect Advance" onClick={() => openPaymentModal(reservedBooking.id, true, 1500)} />}
                    {canPerformAction(currentRole!, 'cancel') && (
                      <ActionBtn
                        icon={Ban}
                        label="Cancel"
                        onClick={() =>
                          confirmAction({
                            title: `Cancel Booking ${reservedBooking.bookingNumber}?`,
                            message: `Cancel reservation for ${reservedBooking.customerName} in Room ${room.number}?`,
                            confirmLabel: 'Cancel Booking',
                            tone: 'err',
                            onConfirm: () => { updateBookingStatus(reservedBooking.id, 'Cancelled'); setSelectedRoomNum(null) },
                          })
                        }
                      />
                    )}
                  </>
                )}
                {boardStatus === 'Cleaning' && (
                  <>
                    <ActionBtn icon={Sparkles} label="Start Cleaning" onClick={() => updateRoomStatus(room.number, { housekeepingStatus: 'Cleaning' })} />
                    <ActionBtn
                      icon={CheckCircle2}
                      label="Mark Ready"
                      primary
                      onClick={() =>
                        confirmAction({
                          title: `Mark Room ${room.number} Ready?`,
                          message: `Confirm housekeeping inspection is complete and Room ${room.number} is Ready for check-in.`,
                          confirmLabel: 'Mark Ready',
                          onConfirm: () => {
                            updateRoomStatus(room.number, { housekeepingStatus: 'Ready' })
                            setSelectedRoomNum(null)
                            showResultPopup({ title: 'Room Ready', message: `Room ${room.number} is now marked Ready for guests.` })
                          },
                        })
                      }
                    />
                  </>
                )}
                {(boardStatus === 'Maintenance' || boardStatus === 'Blocked') && canEditRoom && (
                  <ActionBtn
                    icon={CheckCircle2}
                    label="Return Ready"
                    primary
                    onClick={() =>
                      confirmAction({
                        title: `Restore Room ${room.number}?`,
                        message: `Clear ${boardStatus} status and return Room ${room.number} to Operational & Ready?`,
                        confirmLabel: 'Return Ready',
                        onConfirm: () => { updateRoomStatus(room.number, { maintenanceStatus: 'Operational', maintenanceNote: undefined, housekeepingStatus: 'Ready' }); setSelectedRoomNum(null) },
                      })
                    }
                  />
                )}
              </div>
            </div>
          )
        })()}
      </Drawer>

      {/* Direct Service Entry Modal (KOT + Folio) */}
      <Modal open={!!serviceBookingId} onClose={() => setServiceBookingId(null)} title="Quick Room Service Entry" subtitle="Food items route to Kitchen KOT; Laundry & Extras post directly to stay folio">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!serviceBookingId) return
            const out = addServiceEntry({
              bookingId: serviceBookingId,
              serviceKind,
              menuItemId: serviceKind === 'Food' ? svcMenuId : undefined,
              qty: svcQty,
              customDescription: svcDesc,
              customAmount: svcAmt,
              notes: svcNotes,
            })
            if (!out.ok && out.error) notify('err', 'Service Entry Blocked', out.error)
            else setServiceBookingId(null)
          }}
          className="space-y-4"
        >
          <div>
            <label className="text-[12px] font-medium text-ink-2">Occupied Room / Guest</label>
            <select value={serviceBookingId ?? ''} onChange={(e) => setServiceBookingId(e.target.value)} className="mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]">
              {occupiedBookings.map((b) => <option key={b.id} value={b.id}>Room {b.roomNumber} · {b.customerName}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[12px] font-medium text-ink-2">Service Category</label>
              <select value={serviceKind} onChange={(e) => setServiceKind(e.target.value as any)} className="mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]">
                <option value="Food">Tea / Coffee / Food (Kitchen KOT)</option>
                <option value="Laundry">Laundry Service</option>
                <option value="Extra Bed">Extra Bed Charge</option>
                <option value="Extra Person">Extra Person Charge</option>
                <option value="Other">Other Room Service</option>
              </select>
            </div>
            <div>
              <label className="text-[12px] font-medium text-ink-2">Quantity</label>
              <input type="number" min={1} value={svcQty} onChange={(e) => setSvcQty(Math.max(1, Number(e.target.value)))} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
            </div>
          </div>

          {serviceKind === 'Food' ? (
            <div>
              <label className="text-[12px] font-medium text-ink-2">Menu Item (Generates Kitchen KOT)</label>
              <select value={svcMenuId} onChange={(e) => setSvcMenuId(e.target.value)} className="mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]">
                {state.menu.filter((m) => m.available).map((m) => <option key={m.id} value={m.id}>{m.name} ({m.category}) · {inr(m.price)}</option>)}
              </select>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-[12px] font-medium text-ink-2">Description</label><input required value={svcDesc} onChange={(e) => setSvcDesc(e.target.value)} placeholder="e.g. Express Ironing (4 pcs)" className="mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
              <div><label className="text-[12px] font-medium text-ink-2">Unit Charge (₹)</label><input required type="number" min={1} value={svcAmt} onChange={(e) => setSvcAmt(Number(e.target.value))} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
            </div>
          )}

          <input value={svcNotes} onChange={(e) => setSvcNotes(e.target.value)} placeholder="Notes / delivery instruction (optional)" className="h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={() => setServiceBookingId(null)} className="h-10 rounded-[10px] border border-line px-4 text-[13px]">Cancel</button>
            <button type="submit" className="h-10 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white">Post Service</button>
          </div>
        </form>
      </Modal>

      {/* Direct Advance / Payment Collection Modal */}
      <Modal open={!!payBookingId} onClose={() => setPayBookingId(null)} title={payIsAdv ? 'Collect Advance Deposit' : 'Record Payment Received'}>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const b = state.bookings.find((x) => x.id === payBookingId)
            if (!b) return
            const out = collectPayment({
              bookingId: b.id,
              customerName: b.customerName,
              roomNumber: b.roomNumber,
              amount: payAmt,
              method: payMethod,
              txReference: payRef,
              isAdvance: payIsAdv,
            })
            if (!out.ok && out.error) notify('err', 'Payment Failed', out.error)
            else setPayBookingId(null)
          }}
          className="space-y-4"
        >
          <div className="flex rounded-[10px] border border-line bg-canvas p-1">
            {([[true, 'Advance Deposit'], [false, 'Payment Received']] as const).map(([val, lbl]) => (
              <button key={lbl} type="button" onClick={() => setPayIsAdv(val)} className={cx('h-8 flex-1 rounded-[8px] text-[12.5px] font-semibold', payIsAdv === val ? 'bg-surface text-brand shadow-xs' : 'text-ink-2')}>
                {lbl}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select value={payMethod} onChange={(e) => setPayMethod(e.target.value as PaymentMethod)} className="h-10 rounded-[10px] border border-line bg-canvas px-3 text-[13px]">
              {state.hotel.enabledPaymentMethods.filter((m) => m !== 'Credit / Pay Later').map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <input required type="number" min={1} value={payAmt} onChange={(e) => setPayAmt(Number(e.target.value))} className="num h-10 rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
          </div>
          <input required value={payRef} onChange={(e) => setPayRef(e.target.value)} placeholder="Receipt / Transaction Ref *" className="num h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setPayBookingId(null)} className="h-10 rounded-[10px] border border-line px-4 text-[13px]">Cancel</button>
            <button type="submit" className="h-10 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white">Save Receipt</button>
          </div>
        </form>
      </Modal>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add New Room">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (addRoom({ number: newNum.trim(), floor: newFloor, categoryId: newCatId, defaultRate: newRate, capacity: 2 })) {
              setAddOpen(false); setNewNum('')
            }
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-[12px] font-medium text-ink-2">Room Number *</label><input required value={newNum} onChange={(e) => setNewNum(e.target.value)} placeholder="311" className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div><label className="text-[12px] font-medium text-ink-2">Floor *</label><input type="number" min={1} value={newFloor} onChange={(e) => setNewFloor(Number(e.target.value))} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div>
              <label className="text-[12px] font-medium text-ink-2">Category *</label>
              <select value={newCatId} onChange={(e) => setNewCatId(e.target.value)} className="mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]">
                {state.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div><label className="text-[12px] font-medium text-ink-2">Nightly Rate (₹) *</label><input type="number" value={newRate} onChange={(e) => setNewRate(Number(e.target.value))} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAddOpen(false)} className="h-10 rounded-[10px] border border-line px-4 text-[13px]">Cancel</button>
            <button type="submit" className="h-10 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white">Create Room</button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  )
}

function ActionBtn({ icon: Icon, label, primary, onClick }: { icon: typeof User; label: string; primary?: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cx(
        'flex h-10 items-center justify-center gap-1.5 rounded-[10px] px-3 text-[12.5px] font-semibold transition-colors',
        primary ? 'bg-brand text-white hover:bg-brand-hover' : 'border border-line bg-surface text-ink hover:bg-canvas',
      )}
    >
      <Icon className="size-4 shrink-0" />
      <span className="truncate">{label}</span>
    </button>
  )
}

export function RoomsManagementPage() {
  const { state, addRoom, overrideRoomRate, updateRoomStatus } = usePms()
  const [addOpen, setAddOpen] = useState(false)
  const [number, setNumber] = useState('')
  const [floor, setFloor] = useState(1)
  const [categoryId, setCategoryId] = useState(state.categories[0]?.id ?? '')
  const [rate, setRate] = useState(2800)
  const [cap, setCap] = useState(2)
  const [overrideTarget, setOverrideTarget] = useState<Room | null>(null)
  const [customRate, setCustomRate] = useState(0)
  const [reason, setReason] = useState('')

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Administration', 'Rooms']}
        title="Room Management"
        description="Configure physical rooms, floor mapping, capacities, and audited rate overrides"
        primaryAction={
          <button onClick={() => { setCategoryId(state.categories[0]?.id ?? ''); setAddOpen(true) }} className="flex h-10 items-center gap-2 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white hover:bg-brand-hover">
            <Plus className="size-4" /> Add Room
          </button>
        }
      />

      <TableContainer>
        <table className="w-full min-w-[780px] text-left text-[13px]">
          <thead className="border-b border-line bg-canvas text-[12px] text-ink-3">
            <tr><th className="px-4 py-3 font-medium">Room #</th><th className="px-3 py-3 font-medium">Floor</th><th className="px-3 py-3 font-medium">Category</th><th className="px-3 py-3 font-medium">Capacity</th><th className="px-3 py-3 text-right font-medium">Default Rate</th><th className="px-3 py-3 text-right font-medium">Override</th><th className="px-3 py-3 font-medium">Status</th><th className="px-4 py-3 text-right font-medium">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {state.rooms.map((r) => {
              const cat = state.categories.find((c) => c.id === r.categoryId)
              return (
                <tr key={r.id}>
                  <td className="num px-4 py-3 font-bold">{r.number}</td>
                  <td className="num px-3 py-3">Floor {r.floor}</td>
                  <td className="px-3 py-3">{cat?.name} ({cat?.acType})</td>
                  <td className="num px-3 py-3">{r.capacity} guests</td>
                  <td className="num px-3 py-3 text-right">{inr(r.defaultRate)}</td>
                  <td className="num px-3 py-3 text-right">{r.customRate ? <span className="font-semibold text-brand">{inr(r.customRate)}</span> : '—'}</td>
                  <td className="px-3 py-3"><StatusBadge tone={r.maintenanceStatus === 'Operational' ? 'ok' : r.maintenanceStatus === 'Blocked' ? 'neutral' : 'err'}>{r.maintenanceStatus}</StatusBadge></td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button onClick={() => { setOverrideTarget(r); setCustomRate(r.customRate ?? r.defaultRate); setReason('') }} className="h-8 rounded-[8px] border border-line px-2.5 text-[12px] font-medium hover:bg-canvas">Override Rate</button>
                      <button onClick={() => updateRoomStatus(r.number, { maintenanceStatus: r.maintenanceStatus === 'Operational' ? 'Blocked' : 'Operational' })} className="h-8 rounded-[8px] border border-line px-2.5 text-[12px] font-medium hover:bg-canvas">{r.maintenanceStatus === 'Operational' ? 'Block' : 'Unblock'}</button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </TableContainer>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add New Room">
        <form onSubmit={(e) => { e.preventDefault(); if (addRoom({ number: number.trim(), floor, categoryId, defaultRate: rate, capacity: cap })) { setAddOpen(false); setNumber('') } }} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-[12px] font-medium text-ink-2">Room Number *</label><input required value={number} onChange={(e) => setNumber(e.target.value)} placeholder="311" className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div><label className="text-[12px] font-medium text-ink-2">Floor *</label><input type="number" min={1} max={20} value={floor} onChange={(e) => setFloor(Number(e.target.value))} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div><label className="text-[12px] font-medium text-ink-2">Category *</label><select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]">{state.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
            <div><label className="text-[12px] font-medium text-ink-2">Default Rate (₹) *</label><input type="number" min={100} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
          </div>
          <div><label className="text-[12px] font-medium text-ink-2">Capacity *</label><input type="number" min={1} max={10} value={cap} onChange={(e) => setCap(Number(e.target.value))} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setAddOpen(false)} className="h-10 rounded-[10px] border border-line px-4 text-[13px]">Cancel</button>
            <button type="submit" className="h-10 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white">Create Room</button>
          </div>
        </form>
      </Modal>

      <Modal open={!!overrideTarget} onClose={() => setOverrideTarget(null)} title={`Override Rate · Room ${overrideTarget?.number}`}>
        <form onSubmit={(e) => { e.preventDefault(); if (overrideTarget && overrideRoomRate(overrideTarget.number, customRate, reason)) setOverrideTarget(null) }} className="space-y-4">
          <input type="number" required value={customRate} onChange={(e) => setCustomRate(Number(e.target.value))} className="num h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[14px]" />
          <input required value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Override reason *" className="h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOverrideTarget(null)} className="h-10 rounded-[10px] border border-line px-4 text-[13px]">Cancel</button>
            <button type="submit" className="h-10 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white">Apply Override</button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  )
}

export function RoomCategoriesPage() {
  const { state, saveCategory, confirmAction, showResultPopup, notify } = usePms()
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<string | undefined>(undefined)
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [acType, setAcType] = useState<AcType>('AC')
  const [description, setDescription] = useState('')
  const [includedCap, setIncludedCap] = useState(2)
  const [maxPermittedCap, setMaxPermittedCap] = useState(3)
  const [maxAdults, setMaxAdults] = useState(2)
  const [maxChildren, setMaxChildren] = useState(1)
  const [baseRate, setBaseRate] = useState(3000)
  const [hourlyRate, setHourlyRate] = useState(1000)
  const [extraPerson, setExtraPerson] = useState(500)
  const [extraBed, setExtraBed] = useState(800)
  const [checkoutPolicy, setCheckoutPolicy] = useState<CheckoutPolicyMode>('Fixed Daily')
  const [taxPct, setTaxPct] = useState(12)
  const [active, setActive] = useState(true)

  const openEdit = (c?: RoomCategory) => {
    setEditId(c?.id)
    setName(c?.name ?? ''); setCode(c?.code ?? ''); setAcType(c?.acType ?? 'AC'); setDescription(c?.description ?? '')
    setIncludedCap(c?.includedCapacity ?? 2)
    setMaxPermittedCap(c?.maxPermittedCapacity ?? Math.max(c?.includedCapacity ?? 2, 3))
    setMaxAdults(c?.maxAdults ?? 2); setMaxChildren(c?.maxChildren ?? 1); setBaseRate(c?.baseRate ?? 3000)
    setHourlyRate(c?.hourlyRate ?? 1000); setExtraPerson(c?.extraPersonCharge ?? 500); setExtraBed(c?.extraBedCharge ?? 800)
    setCheckoutPolicy(c?.checkoutPolicy ?? state.hotel.checkoutPolicyMode)
    setTaxPct(c?.taxPct ?? 12); setActive(c?.active ?? true); setOpen(true)
  }

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Administration', 'Room Categories']}
        title="Room Categories & Guest Capacity"
        description="Configure included persons (1, 2, 3, 4+), max permitted occupancy, extra person/bed rates, checkout policy & GST"
        primaryAction={<button onClick={() => openEdit()} className="flex h-10 items-center gap-2 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white hover:bg-brand-hover"><Plus className="size-4" /> Add Category</button>}
      />

      <div className="grid gap-4 md:grid-cols-2">
        {state.categories.map((c) => {
          const roomCount = state.rooms.filter((r) => r.categoryId === c.id).length
          return (
            <ContentCard
              key={c.id}
              title={`${c.name} (${c.code})`}
              subtitle={`${c.acType} · Included: ${c.includedCapacity}p · Max Permitted: ${c.maxPermittedCapacity}p · ${roomCount} rooms`}
              action={
                <div className="flex items-center gap-2">
                  <StatusBadge tone={c.active ? 'ok' : 'neutral'}>{c.active ? 'Active' : 'Inactive'}</StatusBadge>
                  <button onClick={() => openEdit(c)} className="h-8 rounded-[8px] border border-line px-3 text-[12px] font-medium hover:bg-canvas">Edit</button>
                </div>
              }
            >
              <p className="text-[13px] text-ink-2">{c.description}</p>
              <div className="mt-4 grid grid-cols-2 gap-3 rounded-[10px] bg-canvas p-3 text-[13px] sm:grid-cols-5">
                <div><div className="text-[11px] text-ink-3">Base Rate</div><div className="num font-semibold">{inr(c.baseRate)}</div></div>
                <div><div className="text-[11px] text-ink-3">Included</div><div className="num font-semibold">{c.includedCapacity} Persons</div></div>
                <div><div className="text-[11px] text-ink-3">Max Limit</div><div className="num font-semibold text-brand">{c.maxPermittedCapacity} Persons</div></div>
                <div><div className="text-[11px] text-ink-3">Extra Person</div><div className="num font-semibold">{inr(c.extraPersonCharge)}</div></div>
                <div><div className="text-[11px] text-ink-3">Extra Bed / GST</div><div className="num font-semibold">{inr(c.extraBedCharge)} · {c.taxPct}%</div></div>
              </div>
              <div className="mt-2.5 text-[11.5px] text-ink-3">Default Policy: <strong className="text-ink-2">{c.checkoutPolicy ?? state.hotel.checkoutPolicyMode}</strong></div>
            </ContentCard>
          )
        })}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? 'Edit Room Category' : 'Add Room Category'} maxWidth="max-w-xl">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (maxPermittedCap < includedCap) {
              notify('err', 'Invalid Capacity', 'Maximum permitted capacity must be >= included person capacity.')
              return
            }
            confirmAction({
              title: `${editId ? 'Update' : 'Create'} Room Category "${name}"?`,
              message: `Save category with ${includedCap} included person(s), max ${maxPermittedCap} permitted, and ₹${extraPerson} extra person charge?`,
              confirmLabel: 'Save Category',
              onConfirm: () => {
                saveCategory({
                  id: editId, name, code, acType, description,
                  includedCapacity: includedCap, maxPermittedCapacity: maxPermittedCap,
                  maxAdults, maxChildren, baseRate, hourlyRate,
                  extraPersonCharge: extraPerson, extraBedCharge: extraBed,
                  checkoutPolicy, taxPct, amenities: [acType, 'Wi-Fi', 'TV'], active,
                })
                setOpen(false)
                showResultPopup({ title: 'Category Saved', message: `${name} (${includedCap} included / max ${maxPermittedCap} persons) updated.` })
              },
            })
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2"><label className="text-[12px] font-medium text-ink-2">Category Name *</label><input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div><label className="text-[12px] font-medium text-ink-2">Code *</label><input required value={code} onChange={(e) => setCode(e.target.value)} className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <label className="text-[12px] font-medium text-ink-2">AC / Non-AC *</label>
              <select value={acType} onChange={(e) => setAcType(e.target.value as AcType)} className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]"><option value="AC">AC</option><option value="Non-AC">Non-AC</option></select>
            </div>
            <div><label className="text-[12px] font-medium text-ink-2">Base Room Rate (₹) *</label><input type="number" min={100} value={baseRate} onChange={(e) => setBaseRate(Number(e.target.value))} className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div>
              <label className="text-[12px] font-medium text-ink-2">Checkout Policy</label>
              <select value={checkoutPolicy} onChange={(e) => setCheckoutPolicy(e.target.value as CheckoutPolicyMode)} className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]">
                <option value="Fixed Daily">Fixed Daily</option>
                <option value="24-Hour Rolling">24-Hour Rolling</option>
                <option value="Hourly Short-Stay">Hourly Short-Stay</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div><label className="text-[12px] font-medium text-ink-2">Included Persons *</label><input type="number" min={1} max={10} value={includedCap} onChange={(e) => setIncludedCap(Math.max(1, Number(e.target.value)))} className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div><label className="text-[12px] font-medium text-ink-2">Max Permitted *</label><input type="number" min={1} max={12} value={maxPermittedCap} onChange={(e) => setMaxPermittedCap(Math.max(1, Number(e.target.value)))} className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div><label className="text-[12px] font-medium text-ink-2">Extra Person (₹) *</label><input type="number" min={0} value={extraPerson} onChange={(e) => setExtraPerson(Math.max(0, Number(e.target.value)))} className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div><label className="text-[12px] font-medium text-ink-2">Extra Bed (₹) *</label><input type="number" min={0} value={extraBed} onChange={(e) => setExtraBed(Math.max(0, Number(e.target.value)))} className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div><label className="text-[12px] font-medium text-ink-2">Tax GST (%)</label><input type="number" min={0} max={28} value={taxPct} onChange={(e) => setTaxPct(Number(e.target.value))} className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div><label className="text-[12px] font-medium text-ink-2">Hourly Rate (₹)</label><input type="number" min={0} value={hourlyRate} onChange={(e) => setHourlyRate(Number(e.target.value))} className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div className="flex items-end">
              <label className="flex h-11 items-center gap-2 text-[13px] font-medium text-ink">
                <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="size-4 accent-brand" /> Active Category
              </label>
            </div>
          </div>
          <div><label className="text-[12px] font-medium text-ink-2">Description</label><input value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-[8px] border border-line px-4 text-[13px]">Cancel</button>
            <button type="submit" className="h-10 rounded-[8px] bg-brand px-5 text-[13px] font-semibold text-white">Save Category</button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  )
}
