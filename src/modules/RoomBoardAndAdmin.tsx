import React, { useMemo, useState } from 'react'
import {
  LayoutGrid, List, Search, Plus, User, CalendarCheck, Sparkles, Wrench, Ban,
  LogIn, LogOut, ArrowRightLeft, Wifi, CreditCard, Coffee, FileText, Clock, CheckCircle2,
  MoreHorizontal, Building2, Edit3, Snowflake, Wind,
} from 'lucide-react'
import { usePms } from '../shared/state/PmsContext'
import { canAccessScreen, canPerformAction } from '../shared/lib/permissions'
import {
  ContentCard, Drawer, EmptyState, Modal, PageContainer, PageHeader,
  StatKpiCard, StatusBadge, TableContainer,
} from '../shared/components/LayoutKit'
import { cx, inr } from '../shared/lib/format'
import type { AcType, Room, RoomCategory } from '../types/pms'

type BoardStatus = 'Available' | 'Occupied' | 'Reserved' | 'Cleaning' | 'Maintenance' | 'Blocked'

export function RoomBoardPage({ onNavigate }: { onNavigate: (k: string) => void }) {
  const {
    state, currentRole, metrics, addRoom, updateRoomStatus, overrideRoomRate,
    extendStay, changeRoom, updateBookingStatus, notify, getBookingFinancials,
  } = usePms()

  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [floorFilter, setFloorFilter] = useState('all')
  const [catFilter, setCatFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [q, setQ] = useState('')
  const [selectedRoomNum, setSelectedRoomNum] = useState<string | null>(null)
  const [transferTarget, setTransferTarget] = useState('')
  const [showTransfer, setShowTransfer] = useState(false)
  const [showBlock, setShowBlock] = useState(false)
  const [blockReason, setBlockReason] = useState('')
  const [showRateEdit, setShowRateEdit] = useState(false)
  const [customRate, setCustomRate] = useState(0)
  const [rateReason, setRateReason] = useState('')

  // Quick Add Room modal right from + Add Room CTA
  const [addOpen, setAddOpen] = useState(false)
  const [newNum, setNewNum] = useState('')
  const [newFloor, setNewFloor] = useState(1)
  const [newCatId, setNewCatId] = useState(state.categories[0]?.id ?? '')
  const [newRate, setNewRate] = useState(2800)

  const canSeeFinance = currentRole ? canAccessScreen(currentRole, 'billing_invoices') : false
  const canEditRoom = currentRole ? canPerformAction(currentRole, 'edit') : false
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
        return { room: r, cat, boardStatus, activeBooking, reservedBooking, effectiveRate, fin }
      })
      .filter(({ room, boardStatus, activeBooking, reservedBooking }) => {
        if (floorFilter !== 'all' && String(room.floor) !== floorFilter) return false
        if (catFilter !== 'all' && room.categoryId !== catFilter) return false
        if (statusFilter !== 'all' && boardStatus !== statusFilter) return false
        const guestName = activeBooking?.customerName ?? reservedBooking?.customerName ?? ''
        if (q && !`${room.number} ${guestName}`.toLowerCase().includes(q.toLowerCase())) return false
        return true
      })
  }, [state.rooms, state.categories, state.bookings, state.folioCharges, state.payments, floorFilter, catFilter, statusFilter, q, today])

  const selected = enrichedRooms.find((e) => e.room.number === selectedRoomNum) ?? null
  const readyAvailableRooms = state.rooms.filter(
    (r) => r.occupancyStatus === 'Available' && r.maintenanceStatus === 'Operational' && (r.housekeepingStatus === 'Ready' || r.housekeepingStatus === 'Clean'),
  )

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Front Office', 'Rooms Inventory']}
        title="Rooms Inventory"
        description="Manage status, occupancy, and guests at a glance."
        primaryAction={
          canEditRoom ? (
            <button
              onClick={() => { setNewCatId(state.categories[0]?.id ?? ''); setAddOpen(true) }}
              className="flex h-10 items-center gap-2 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white shadow-[0_6px_16px_-4px_rgba(108,92,231,0.45)] hover:bg-brand-hover"
            >
              <Plus className="size-4" /> Add Room
            </button>
          ) : undefined
        }
        secondaryActions={
          <div className="flex rounded-[10px] border border-line bg-surface p-0.5">
            {([['grid', LayoutGrid, 'Cards'], ['list', List, 'List']] as const).map(([v, Icon, lbl]) => (
              <button key={v} onClick={() => setView(v)} className={cx('flex h-9 items-center gap-1.5 rounded-[8px] px-3 text-[13px] font-medium', view === v ? 'bg-brand-light text-brand' : 'text-ink-2 hover:text-ink')}>
                <Icon className="size-4" /> {lbl}
              </button>
            ))}
          </div>
        }
      />

      {/* CkliQ 4-Card KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatKpiCard label="Total Rooms" value={metrics.totalRooms} icon={Building2} onClick={() => setStatusFilter('all')} />
        <StatKpiCard label="Occupied" value={metrics.occupiedRooms} tone="brand" icon={User} onClick={() => setStatusFilter('Occupied')} />
        <StatKpiCard label="Ready" value={metrics.availableRooms} tone="ok" icon={CheckCircle2} onClick={() => setStatusFilter('Available')} />
        <StatKpiCard label="Cleaning" value={String(metrics.cleaningRooms).padStart(2, '0')} tone="warn" icon={Sparkles} onClick={() => setStatusFilter('Cleaning')} />
      </div>

      {/* CkliQ Search + Dot Filter Pills Row */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by room number or guest..."
              className="h-10 w-full rounded-[10px] border border-line bg-surface pl-9 pr-3 text-[13px] placeholder:text-ink-3 focus:border-brand focus:outline-none"
            />
          </label>
          <select value={floorFilter} onChange={(e) => setFloorFilter(e.target.value)} className="h-10 rounded-[10px] border border-line bg-surface px-3 text-[13px] font-medium text-ink-2">
            <option value="all">All Floors</option>
            {[1, 2, 3].map((f) => <option key={f} value={String(f)}>Floor {f}</option>)}
          </select>
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="h-10 rounded-[10px] border border-line bg-surface px-3 text-[13px] font-medium text-ink-2">
            <option value="all">All Categories</option>
            {state.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setStatusFilter('all')}
            className={cx(
              'flex h-9 items-center gap-1.5 rounded-[10px] px-3.5 text-[12.5px] font-semibold transition-colors',
              statusFilter === 'all' ? 'bg-ink text-white' : 'border border-line bg-surface text-ink-2 hover:bg-canvas',
            )}
          >
            <LayoutGrid className="size-3.5" /> All Rooms
          </button>
          {(
            [
              ['Available', 'Ready', 'bg-ok'],
              ['Occupied', 'Occupied', 'bg-brand'],
              ['Reserved', 'Reserved', 'bg-info'],
              ['Cleaning', 'Dirty', 'bg-warn'],
              ['Maintenance', 'Maint.', 'bg-err'],
            ] as const
          ).map(([key, label, dot]) => (
            <button
              key={key}
              onClick={() => setStatusFilter(statusFilter === key ? 'all' : key)}
              className={cx(
                'flex h-9 items-center gap-1.5 rounded-[10px] border px-3 text-[12.5px] font-medium transition-colors',
                statusFilter === key ? 'border-brand bg-brand-light font-semibold text-brand' : 'border-line bg-surface text-ink-2 hover:bg-canvas',
              )}
            >
              <span className={cx('size-2 rounded-full', dot)} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Creative 4-Column CkliQ Room Grid OR Table List */}
      {enrichedRooms.length === 0 ? (
        <EmptyState icon={Building2} title="No rooms match these filters" description="Try clearing the room status or search filter." />
      ) : view === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {enrichedRooms.map(({ room, cat, boardStatus, activeBooking, reservedBooking, effectiveRate, fin }) => {
            const isOccupied = boardStatus === 'Occupied'
            const isCleaning = boardStatus === 'Cleaning'
            const isMaint = boardStatus === 'Maintenance' || boardStatus === 'Blocked'
            const isReserved = boardStatus === 'Reserved'
            const guest = activeBooking ?? reservedBooking
            const initials = guest?.customerName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() ?? 'GS'
            const extraCount = guest ? Math.max(0, guest.adults + guest.children - 1) : 0

            const dotColor =
              isOccupied ? 'bg-brand'
                : isReserved ? 'bg-info'
                  : isCleaning ? 'bg-warn'
                    : isMaint ? 'bg-ink-3'
                      : 'bg-ok'

            return (
              <div
                key={room.id}
                onClick={() => { setSelectedRoomNum(room.number); setShowTransfer(false); setShowBlock(false); setShowRateEdit(false) }}
                className={cx(
                  'group flex min-h-[168px] cursor-pointer flex-col justify-between rounded-[16px] border p-4 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md',
                  isOccupied
                    ? 'border-brand-line bg-brand-light'
                    : 'border-line bg-surface',
                )}
              >
                {/* Top: Category Pill + Three Dots */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={cx(
                      'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                      isOccupied ? 'bg-surface text-ink-2' : 'bg-canvas text-ink-2',
                    )}>
                      {cat?.name ?? 'Standard'}
                    </span>
                    <button
                      onClick={(e) => { e.stopPropagation(); setSelectedRoomNum(room.number) }}
                      className="grid size-7 place-items-center rounded-full text-ink-3 hover:bg-surface/80 hover:text-ink"
                      aria-label={`Room ${room.number} options`}
                    >
                      <MoreHorizontal className="size-4" />
                    </button>
                  </div>

                  {/* Middle: Bold Room Number + Status Dot + Rate */}
                  <div className="mt-2.5 flex items-center justify-between">
                    <div className="flex items-baseline gap-2">
                      <span className={cx('num text-[26px] font-bold leading-8 tracking-tight', isMaint ? 'text-ink-3' : 'text-ink')}>
                        {room.number}
                      </span>
                      <span className="num text-[11.5px] font-medium text-ink-3">{inr(effectiveRate)}/n</span>
                    </div>
                    <span className={cx('size-2.5 rounded-full', dotColor)} title={boardStatus} />
                  </div>
                </div>

                {/* Bottom: CkliQ Contextual Footer */}
                <div className="mt-4">
                  {isOccupied && activeBooking ? (
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center -space-x-2">
                        <span className="grid size-8 place-items-center rounded-full border-2 border-brand-light bg-brand text-[11px] font-bold text-white">
                          {initials}
                        </span>
                        {extraCount > 0 && (
                          <span className="grid size-8 place-items-center rounded-full border-2 border-brand-light bg-brand-deep text-[11px] font-bold text-white">
                            +{extraCount}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 text-right">
                        <div className="truncate text-[13px] font-semibold text-ink">{activeBooking.customerName}</div>
                        <div className="num text-[11px] text-ink-2">
                          {activeBooking.arrivalDate.slice(5)} – {activeBooking.departureDate.slice(5)}
                          {canSeeFinance && fin && fin.balanceDue > 0 && (
                            <span className="ml-1.5 font-semibold text-warn">· Due {inr(fin.balanceDue)}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : isReserved && reservedBooking ? (
                    <div className="flex items-center justify-between rounded-[10px] border border-dashed border-brand/40 bg-brand-light/60 px-3 py-2 text-[12px]">
                      <span className="truncate font-semibold text-brand">Reserved · {reservedBooking.customerName}</span>
                      <span className="num text-[11px] text-ink-2">{reservedBooking.arrivalTime}</span>
                    </div>
                  ) : isCleaning ? (
                    <div className="flex items-center gap-2.5 rounded-[10px] bg-warn-bg px-3 py-2">
                      <Sparkles className="size-4 shrink-0 text-warn" />
                      <div className="min-w-0">
                        <div className="text-[12px] font-semibold text-warn">Housekeeping</div>
                        <div className="text-[11px] text-ink-2">{room.housekeepingStatus} · Tap to mark ready</div>
                      </div>
                    </div>
                  ) : isMaint ? (
                    <div className="flex items-center gap-2.5 rounded-[10px] bg-neutral-bg px-3 py-2">
                      <Wrench className="size-4 shrink-0 text-ink-3" />
                      <div className="min-w-0">
                        <div className="text-[12px] font-semibold text-ink-2">{boardStatus}</div>
                        <div className="truncate text-[11px] text-ink-3">{room.maintenanceNote ?? 'Unavailable'}</div>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        if (currentRole && canAccessScreen(currentRole, 'checkin')) onNavigate('checkin')
                        else setSelectedRoomNum(room.number)
                      }}
                      className="flex h-10 w-full items-center justify-center rounded-[10px] border border-dashed border-line bg-canvas/50 text-[12.5px] font-medium text-ink-3 transition-colors hover:border-brand/50 hover:bg-brand-light hover:text-brand"
                    >
                      Ready for Check-in
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <TableContainer>
          <table className="w-full min-w-[880px] text-left text-[13px]">
            <thead className="border-b border-line bg-canvas text-[12px] text-ink-3">
              <tr>
                <th className="px-4 py-3 font-medium">Room</th>
                <th className="px-3 py-3 font-medium">Category</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-3 py-3 font-medium">Customer</th>
                <th className="px-3 py-3 font-medium">Housekeeping</th>
                {canSeeFinance && <th className="px-3 py-3 text-right font-medium">Balance</th>}
                <th className="px-4 py-3 text-right font-medium">Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {enrichedRooms.map(({ room, cat, boardStatus, activeBooking, reservedBooking, effectiveRate, fin }) => (
                <tr key={room.id} onClick={() => setSelectedRoomNum(room.number)} className="cursor-pointer hover:bg-canvas/60">
                  <td className="num px-4 py-3 font-bold text-ink">{room.number}</td>
                  <td className="px-3 py-3 text-ink-2">{cat?.name} ({cat?.acType})</td>
                  <td className="px-3 py-3">
                    <StatusBadge tone={boardStatus === 'Available' ? 'ok' : boardStatus === 'Occupied' || boardStatus === 'Reserved' ? 'brand' : boardStatus === 'Cleaning' ? 'warn' : boardStatus === 'Maintenance' ? 'err' : 'neutral'}>
                      {boardStatus}
                    </StatusBadge>
                  </td>
                  <td className="px-3 py-3 font-medium">{activeBooking?.customerName ?? reservedBooking?.customerName ?? '—'}</td>
                  <td className="px-3 py-3 text-ink-2">{room.housekeepingStatus}</td>
                  {canSeeFinance && <td className="num px-3 py-3 text-right font-semibold text-warn">{fin && fin.balanceDue > 0 ? inr(fin.balanceDue) : '—'}</td>}
                  <td className="num px-4 py-3 text-right font-semibold">{inr(effectiveRate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableContainer>
      )}

      {/* Interactive Room Quick-Action Drawer */}
      <Drawer
        open={!!selected}
        onClose={() => setSelectedRoomNum(null)}
        title={selected ? `Room ${selected.room.number}` : ''}
        subtitle={selected ? `${selected.cat?.name} (${selected.cat?.acType}) · Floor ${selected.room.floor} · ${inr(selected.effectiveRate)}/n` : ''}
      >
        {selected && (() => {
          const { room, boardStatus, activeBooking, reservedBooking, effectiveRate, fin } = selected
          const wifi = activeBooking ? state.wifiCredentials.find((w) => w.bookingId === activeBooking.id && w.status === 'Active') : null
          return (
            <div className="space-y-5">
              <div className="rounded-[12px] border border-line bg-canvas p-4 space-y-2 text-[13px]">
                <div className="flex justify-between"><span className="text-ink-2">Room Status</span><StatusBadge tone={boardStatus === 'Available' ? 'ok' : boardStatus === 'Cleaning' ? 'warn' : boardStatus === 'Maintenance' ? 'err' : 'brand'}>{boardStatus}</StatusBadge></div>
                <div className="flex justify-between"><span className="text-ink-2">Housekeeping</span><span className="font-semibold">{room.housekeepingStatus}</span></div>
                <div className="flex justify-between"><span className="text-ink-2">Maintenance</span><span className="font-semibold">{room.maintenanceStatus}</span></div>
                <div className="flex justify-between"><span className="text-ink-2">Nightly Rate</span><span className="num font-semibold">{inr(effectiveRate)}</span></div>
              </div>

              {(activeBooking || reservedBooking) && (
                <div className="rounded-[12px] border border-brand-line bg-brand-light p-4 space-y-1.5 text-[13px]">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-brand">{activeBooking ? 'Current Guest' : 'Reserved Guest'}</div>
                  <div className="text-[15px] font-bold text-ink">{(activeBooking ?? reservedBooking)!.customerName}</div>
                  <div className="num text-ink-2">{(activeBooking ?? reservedBooking)!.customerMobile}</div>
                  <div className="num text-[12px] text-ink-2">{(activeBooking ?? reservedBooking)!.arrivalDate} → {(activeBooking ?? reservedBooking)!.departureDate}</div>
                  {canSeeFinance && fin && (
                    <div className="mt-2 flex justify-between border-t border-brand-line pt-2 font-semibold">
                      <span>Running Balance</span><span className={cx('num', fin.balanceDue > 0 ? 'text-warn' : 'text-ok')}>{inr(fin.balanceDue)}</span>
                    </div>
                  )}
                  {wifi && (
                    <div className="mt-2 flex items-center justify-between rounded-[8px] bg-surface px-3 py-2 text-[12px]">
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
                    {canAccessScreen(currentRole!, 'customer_register') && <ActionBtn icon={User} label="View Customer" onClick={() => { setSelectedRoomNum(null); onNavigate('customer_register') }} />}
                    {canSeeFinance && <ActionBtn icon={FileText} label="Bill & Print" onClick={() => { setSelectedRoomNum(null); onNavigate('billing_invoices') }} />}
                    {canAccessScreen(currentRole!, 'new_order') && <ActionBtn icon={Coffee} label="Canteen Order" onClick={() => { setSelectedRoomNum(null); onNavigate('new_order') }} />}
                    {canSeeFinance && <ActionBtn icon={CreditCard} label="Add Payment" onClick={() => { setSelectedRoomNum(null); onNavigate('payments') }} />}
                    {canAccessScreen(currentRole!, 'inhouse') && (
                      <>
                        <ActionBtn icon={Clock} label="+1 Night" onClick={() => { const out = extendStay(activeBooking.id, 1); if (!out.ok && out.error) notify('warn', 'Conflict', out.error) }} />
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
                    {canPerformAction(currentRole!, 'cancel') && <ActionBtn icon={Ban} label="Cancel" onClick={() => { updateBookingStatus(reservedBooking.id, 'Cancelled'); setSelectedRoomNum(null) }} />}
                  </>
                )}
                {boardStatus === 'Cleaning' && (
                  <>
                    <ActionBtn icon={Sparkles} label="Start Cleaning" onClick={() => updateRoomStatus(room.number, { housekeepingStatus: 'Cleaning' })} />
                    <ActionBtn icon={CheckCircle2} label="Mark Ready" primary onClick={() => { updateRoomStatus(room.number, { housekeepingStatus: 'Ready' }); setSelectedRoomNum(null) }} />
                  </>
                )}
                {(boardStatus === 'Maintenance' || boardStatus === 'Blocked') && canEditRoom && (
                  <ActionBtn icon={CheckCircle2} label="Return Ready" primary onClick={() => { updateRoomStatus(room.number, { maintenanceStatus: 'Operational', maintenanceNote: undefined, housekeepingStatus: 'Ready' }); setSelectedRoomNum(null) }} />
                )}
              </div>
            </div>
          )
        })()}
      </Drawer>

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
  const { state, saveCategory } = usePms()
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<string | undefined>(undefined)
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [acType, setAcType] = useState<AcType>('AC')
  const [description, setDescription] = useState('')
  const [maxAdults, setMaxAdults] = useState(2)
  const [maxChildren, setMaxChildren] = useState(1)
  const [baseRate, setBaseRate] = useState(3000)
  const [hourlyRate, setHourlyRate] = useState(1000)
  const [extraPerson, setExtraPerson] = useState(600)
  const [extraBed, setExtraBed] = useState(800)
  const [taxPct, setTaxPct] = useState(12)

  const openEdit = (c?: RoomCategory) => {
    setEditId(c?.id)
    setName(c?.name ?? ''); setCode(c?.code ?? ''); setAcType(c?.acType ?? 'AC'); setDescription(c?.description ?? '')
    setMaxAdults(c?.maxAdults ?? 2); setMaxChildren(c?.maxChildren ?? 1); setBaseRate(c?.baseRate ?? 3000)
    setHourlyRate(c?.hourlyRate ?? 1000); setExtraPerson(c?.extraPersonCharge ?? 600); setExtraBed(c?.extraBedCharge ?? 800)
    setTaxPct(c?.taxPct ?? 12); setOpen(true)
  }

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Administration', 'Room Categories']}
        title="Room Categories & Pricing"
        description="Configure AC/Non-AC classes, occupancy limits, extra person/bed charges & GST"
        primaryAction={<button onClick={() => openEdit()} className="flex h-10 items-center gap-2 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white hover:bg-brand-hover"><Plus className="size-4" /> Add Category</button>}
      />

      <div className="grid gap-4 md:grid-cols-2">
        {state.categories.map((c) => {
          const roomCount = state.rooms.filter((r) => r.categoryId === c.id).length
          return (
            <ContentCard key={c.id} title={`${c.name} (${c.code})`} subtitle={`${c.acType} · Max ${c.maxAdults} Adults · ${roomCount} rooms`} action={<button onClick={() => openEdit(c)} className="h-8 rounded-[8px] border border-line px-3 text-[12px] font-medium hover:bg-canvas">Edit</button>}>
              <p className="text-[13px] text-ink-2">{c.description}</p>
              <div className="mt-4 grid grid-cols-2 gap-3 rounded-[10px] bg-canvas p-3 text-[13px] sm:grid-cols-4">
                <div><div className="text-[11px] text-ink-3">Base Rate</div><div className="num font-semibold">{inr(c.baseRate)}</div></div>
                <div><div className="text-[11px] text-ink-3">Hourly</div><div className="num font-semibold">{inr(c.hourlyRate ?? 0)}</div></div>
                <div><div className="text-[11px] text-ink-3">Extra Bed</div><div className="num font-semibold">{inr(c.extraBedCharge)}</div></div>
                <div><div className="text-[11px] text-ink-3">Tax GST</div><div className="num font-semibold">{c.taxPct}%</div></div>
              </div>
            </ContentCard>
          )
        })}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? 'Edit Category' : 'Add Category'}>
        <form onSubmit={(e) => { e.preventDefault(); saveCategory({ id: editId, name, code, acType, description, maxAdults, maxChildren, baseRate, hourlyRate, extraPersonCharge: extraPerson, extraBedCharge: extraBed, taxPct, amenities: [acType, 'Wi-Fi', 'TV'], active: true }); setOpen(false) }} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <input required placeholder="Name *" value={name} onChange={(e) => setName(e.target.value)} className="col-span-2 h-10 rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
            <input required placeholder="Code *" value={code} onChange={(e) => setCode(e.target.value)} className="h-10 rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <select value={acType} onChange={(e) => setAcType(e.target.value as AcType)} className="h-10 rounded-[10px] border border-line bg-canvas px-2.5 text-[13px]"><option value="AC">AC</option><option value="Non-AC">Non-AC</option></select>
            <input type="number" value={maxAdults} onChange={(e) => setMaxAdults(Number(e.target.value))} placeholder="Adults" className="num h-10 rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
            <input type="number" value={baseRate} onChange={(e) => setBaseRate(Number(e.target.value))} placeholder="Rate ₹" className="num h-10 rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
          </div>
          <input placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-[10px] border border-line px-4 text-[13px]">Cancel</button>
            <button type="submit" className="h-10 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white">Save Category</button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  )
}
