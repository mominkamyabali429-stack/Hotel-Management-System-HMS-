import React from 'react'
import {
  BedDouble, CheckCircle2, UserCheck, CalendarCheck, Sparkles, Wrench, LogIn, LogOut,
  ReceiptIndianRupee, Coffee, TrendingUp, Wallet, CreditCard, AlertCircle, ChefHat,
  ArrowRight, Clock, ShieldCheck, BookUser,
} from 'lucide-react'
import { usePms } from '../shared/state/PmsContext'
import { canAccessScreen } from '../shared/lib/permissions'
import {
  ContentCard, PageContainer, PageHeader, SectionContainer, StatKpiCard, StatusBadge,
} from '../shared/components/LayoutKit'
import { cx, inr, pct } from '../shared/lib/format'

export function DashboardPage({ onNavigate }: { onNavigate: (key: string) => void }) {
  const { state, currentRole, metrics, getBookingFinancials } = usePms()
  const today = state.hotel.businessDate
  const canSeeFinance = currentRole ? canAccessScreen(currentRole, 'billing_invoices') : false

  const goIfAllowed = (screen: string) => {
    if (currentRole && canAccessScreen(currentRole, screen)) onNavigate(screen)
  }

  const upcomingBookings = state.bookings.filter((b) => b.status === 'Confirmed' || b.status === 'Pending').slice(0, 5)
  const expectedCheckouts = state.bookings.filter((b) => b.status === 'Checked-in').slice(0, 5)
  const recentEntries = state.registerEntries.slice(0, 5)
  const activeKots = state.kotOrders.filter((k) => !['Delivered', 'Cancelled'].includes(k.status)).slice(0, 5)
  const recentPayments = state.payments.slice(0, 5)
  const pendingExpenses = state.expenses.filter((e) => e.approvalStatus === 'Pending')

  const payBreakdown = (['Cash', 'UPI', 'Credit Card', 'Debit Card', 'Bank Transfer'] as const).map((m) => ({
    method: m,
    amount: state.payments.filter((p) => p.method === m && p.status === 'Completed').reduce((s, p) => s + p.amount, 0),
  }))
  const totalPayVol = Math.max(1, payBreakdown.reduce((s, p) => s + p.amount, 0))

  const occPct = metrics.totalRooms ? (metrics.occupiedRooms / metrics.totalRooms) * 100 : null

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Overview', 'Dashboard']}
        title="Operations Dashboard"
        description={`${state.hotel.hotelName} · ${state.hotel.businessDateLabel} · Click any metric to inspect records`}
        primaryAction={
          currentRole && canAccessScreen(currentRole, 'checkin') ? (
            <button onClick={() => onNavigate('checkin')} className="flex h-10 items-center gap-2 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white shadow-[0_6px_16px_-4px_rgba(108,92,231,0.45)] hover:bg-brand-hover">
              <LogIn className="size-4" /> Check-in &amp; Entry
            </button>
          ) : undefined
        }
        secondaryActions={
          currentRole && canAccessScreen(currentRole, 'room_board') ? (
            <button onClick={() => onNavigate('room_board')} className="flex h-10 items-center gap-2 rounded-[10px] border border-line bg-surface px-4 text-[13px] font-semibold text-ink hover:bg-canvas">
              <BedDouble className="size-4 text-brand" /> Room Board
            </button>
          ) : undefined
        }
      />

      {/* Room & Stay KPIs — 4-col balanced CkliQ rows */}
      <SectionContainer title="Room & Front Office Snapshot">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatKpiCard label="Total Rooms" value={metrics.totalRooms} icon={BedDouble} onClick={() => goIfAllowed('rooms')} />
          <StatKpiCard label="Available" value={metrics.availableRooms} tone="ok" icon={CheckCircle2} onClick={() => goIfAllowed('room_board')} />
          <StatKpiCard label="Occupied" value={metrics.occupiedRooms} tone="info" icon={UserCheck} onClick={() => goIfAllowed('inhouse')} />
          <StatKpiCard label="Reserved" value={metrics.reservedRooms} tone="resv" icon={CalendarCheck} onClick={() => goIfAllowed('reservations')} />
          <StatKpiCard label="Cleaning" value={metrics.cleaningRooms} tone="warn" icon={Sparkles} onClick={() => goIfAllowed('room_board')} />
          <StatKpiCard label="Maintenance" value={metrics.maintenanceRooms} tone="err" icon={Wrench} onClick={() => goIfAllowed('room_board')} />
          <StatKpiCard label="Today Check-ins" value={metrics.todaysCheckIns} tone="brand" icon={LogIn} onClick={() => goIfAllowed('checkin')} />
          <StatKpiCard label="Today Check-outs" value={metrics.todaysCheckOuts} tone="warn" icon={LogOut} onClick={() => goIfAllowed('checkout')} />
        </div>
      </SectionContainer>

      {/* Financial KPIs — 3-col balanced rows */}
      {canSeeFinance && (
        <SectionContainer title="Financial & Canteen Snapshot">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            <StatKpiCard label="Today's Room Revenue" value={inr(metrics.todaysRoomRevenue)} tone="info" icon={BedDouble} onClick={() => goIfAllowed('room_report')} />
            <StatKpiCard label="Today's Canteen Revenue" value={inr(metrics.todaysCanteenRevenue)} tone="brand" icon={Coffee} onClick={() => goIfAllowed('canteen_report')} />
            <StatKpiCard label="Today's Total Income" value={inr(metrics.todaysTotalIncome)} tone="ok" icon={TrendingUp} onClick={() => goIfAllowed('income')} />
            <StatKpiCard label="Today's Expenses" value={inr(metrics.todaysExpenses)} tone="err" icon={ReceiptIndianRupee} onClick={() => goIfAllowed('expenses')} />
            <StatKpiCard label="Today's Collections" value={inr(metrics.todaysCollections)} tone="brand" icon={CreditCard} onClick={() => goIfAllowed('payments')} />
            <StatKpiCard label="Pending Payments" value={inr(metrics.pendingPaymentsTotal)} tone="warn" icon={AlertCircle} onClick={() => goIfAllowed('outstanding')} />
          </div>
        </SectionContainer>
      )}

      {/* Charts & Breakdown Row */}
      <div className="grid gap-6 xl:grid-cols-3">
        {/* Room Occupancy Overview */}
        <ContentCard title="Room Occupancy Overview" subtitle={`${pct(occPct)} occupancy (${metrics.occupiedRooms}/${metrics.totalRooms} rooms)`}>
          <div className="flex h-3 gap-0.5 overflow-hidden rounded-full bg-canvas">
            {[
              { n: metrics.availableRooms, cls: 'bg-ok' },
              { n: metrics.occupiedRooms, cls: 'bg-info' },
              { n: metrics.reservedRooms, cls: 'bg-resv' },
              { n: metrics.cleaningRooms, cls: 'bg-warn' },
              { n: metrics.maintenanceRooms, cls: 'bg-err' },
              { n: metrics.blockedRooms, cls: 'bg-neutral' },
            ].map((s, idx) => (
              <div key={idx} className={s.cls} style={{ flexGrow: Math.max(0, s.n) }} />
            ))}
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-2.5 text-[13px]">
            {[
              ['Available', metrics.availableRooms, 'bg-ok'],
              ['Occupied', metrics.occupiedRooms, 'bg-info'],
              ['Reserved', metrics.reservedRooms, 'bg-resv'],
              ['Cleaning', metrics.cleaningRooms, 'bg-warn'],
              ['Maintenance', metrics.maintenanceRooms, 'bg-err'],
              ['Blocked', metrics.blockedRooms, 'bg-neutral'],
            ].map(([lbl, val, dot]) => (
              <div key={String(lbl)} className="flex items-center justify-between rounded-[8px] border border-line-soft px-3 py-2">
                <dt className="flex items-center gap-2 text-ink-2"><span className={cx('size-2.5 rounded-full', String(dot))} />{lbl}</dt>
                <dd className="num font-semibold text-ink">{val}</dd>
              </div>
            ))}
          </dl>
        </ContentCard>

        {/* Income vs Expense Chart */}
        {canSeeFinance && (
          <ContentCard title="Income vs Expense (7 Days)" subtitle="Operational trend · today is live">
            <div className="flex h-44 items-end gap-2.5 pt-2">
              {[
                { day: 'Thu', inc: 26400, exp: 7200 },
                { day: 'Fri', inc: 31200, exp: 8400 },
                { day: 'Sat', inc: 38900, exp: 9600 },
                { day: 'Sun', inc: 35600, exp: 7800 },
                { day: 'Mon', inc: 28100, exp: 6900 },
                { day: 'Tue', inc: 34100, exp: 8900 },
                { day: 'Today', inc: metrics.todaysTotalIncome, exp: metrics.todaysExpenses },
              ].map((d, i, arr) => {
                const max = Math.max(1, ...arr.map((x) => Math.max(x.inc, x.exp)))
                const isToday = i === arr.length - 1
                return (
                  <div key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                    <div className="flex h-full w-full items-end justify-center gap-1" title={`${d.day}: Income ${inr(d.inc)}, Expense ${inr(d.exp)}`}>
                      <div className={cx('w-full max-w-[16px] rounded-t-[3px]', isToday ? 'bg-brand' : 'bg-brand/75')} style={{ height: `${Math.max(5, (d.inc / max) * 100)}%` }} />
                      <div className="w-full max-w-[16px] rounded-t-[3px] bg-err/65" style={{ height: `${Math.max(4, (d.exp / max) * 100)}%` }} />
                    </div>
                    <span className={cx('text-[11px]', isToday ? 'font-semibold text-brand' : 'text-ink-3')}>{d.day}</span>
                  </div>
                )
              })}
            </div>
            <div className="mt-3 flex justify-center gap-4 text-[12px] text-ink-2">
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-brand" />Income</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-err/65" />Expense</span>
            </div>
          </ContentCard>
        )}

        {/* Payment Method Breakdown */}
        {canSeeFinance && (
          <ContentCard title="Payment Method Breakdown" subtitle="Completed collections across modes" action={<button onClick={() => goIfAllowed('payment_report')} className="text-[12px] font-medium text-brand hover:underline">Report</button>}>
            <div className="space-y-3">
              {payBreakdown.map((p) => (
                <div key={p.method}>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-ink-2">{p.method}</span>
                    <span className="num font-semibold text-ink">{inr(p.amount)}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-canvas">
                    <div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(100, (p.amount / totalPayVol) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </ContentCard>
        )}
      </div>

      {/* Operational Lists Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upcoming Bookings */}
        <ContentCard
          title="Upcoming Bookings"
          action={<button onClick={() => goIfAllowed('reservations')} className="flex items-center gap-1 text-[12px] font-medium text-brand hover:underline">All <ArrowRight className="size-3" /></button>}
        >
          <div className="divide-y divide-line-soft">
            {upcomingBookings.length === 0 ? (
              <p className="py-6 text-center text-[13px] text-ink-3">No upcoming bookings.</p>
            ) : upcomingBookings.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-3 py-2.5">
                <div>
                  <div className="text-[13px] font-medium text-ink">{b.customerName} · <span className="num font-semibold text-brand">Room {b.roomNumber}</span></div>
                  <div className="num text-[12px] text-ink-3">{b.bookingNumber} · {b.arrivalDate} → {b.departureDate} ({b.nights}n)</div>
                </div>
                <StatusBadge tone={b.status === 'Confirmed' ? 'resv' : 'warn'}>{b.status}</StatusBadge>
              </div>
            ))}
          </div>
        </ContentCard>

        {/* Expected Check-outs */}
        <ContentCard
          title="Expected Check-outs & Running Balances"
          action={<button onClick={() => goIfAllowed('checkout')} className="flex items-center gap-1 text-[12px] font-medium text-brand hover:underline">Check-out <ArrowRight className="size-3" /></button>}
        >
          <div className="divide-y divide-line-soft">
            {expectedCheckouts.map((b) => {
              const fin = getBookingFinancials(b.id)
              return (
                <div key={b.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div>
                    <div className="text-[13px] font-medium text-ink">{b.customerName} · <span className="num font-semibold text-info">Room {b.roomNumber}</span></div>
                    <div className="num text-[12px] text-ink-3">Expected: {b.departureDate} {b.departureTime}</div>
                  </div>
                  <div className="text-right">
                    <div className={cx('num text-[13px] font-semibold', fin.balanceDue > 0 ? 'text-warn' : 'text-ok')}>
                      {fin.balanceDue > 0 ? `${inr(fin.balanceDue)} due` : 'Settled'}
                    </div>
                    {b.departureDate === today && <span className="text-[11px] font-medium text-err">Due today</span>}
                  </div>
                </div>
              )
            })}
          </div>
        </ContentCard>

        {/* Recent Customer Entries */}
        <ContentCard
          title="Recent Customer Register Entries"
          action={<button onClick={() => goIfAllowed('customer_register')} className="flex items-center gap-1 text-[12px] font-medium text-brand hover:underline">Register <ArrowRight className="size-3" /></button>}
        >
          <div className="divide-y divide-line-soft">
            {recentEntries.map((re) => (
              <div key={re.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 place-items-center rounded-[8px] bg-brand-light text-brand"><BookUser className="size-4" /></span>
                  <div>
                    <div className="text-[13px] font-medium text-ink">{re.customerName}</div>
                    <div className="num text-[12px] text-ink-3">{re.regNumber} · Room {re.roomNumber} · {re.checkInDateTime}</div>
                  </div>
                </div>
                <span className="num text-[12px] font-medium text-ink-2">{re.mobile}</span>
              </div>
            ))}
          </div>
        </ContentCard>

        {/* Active KOT Orders */}
        <ContentCard
          title="Active KOT Orders"
          action={<button onClick={() => goIfAllowed('kitchen_kot')} className="flex items-center gap-1 text-[12px] font-medium text-brand hover:underline">Kitchen <ArrowRight className="size-3" /></button>}
        >
          <div className="divide-y divide-line-soft">
            {activeKots.length === 0 ? (
              <p className="py-6 text-center text-[13px] text-ink-3">No active KOTs.</p>
            ) : activeKots.map((k) => (
              <div key={k.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 place-items-center rounded-[8px] bg-warn-bg text-warn"><ChefHat className="size-4" /></span>
                  <div>
                    <div className="num text-[13px] font-semibold text-ink">{k.kotNumber} · {k.counterRef}</div>
                    <div className="text-[12px] text-ink-3">{k.items.filter((i) => !i.cancelled).length} item(s) · {k.createdAt}</div>
                  </div>
                </div>
                <StatusBadge tone={k.status === 'Ready' ? 'ok' : k.status === 'Preparing' ? 'warn' : 'info'}>{k.status}</StatusBadge>
              </div>
            ))}
          </div>
        </ContentCard>

        {/* Recent Payments */}
        {canSeeFinance && (
          <ContentCard
            title="Recent Payments"
            action={<button onClick={() => goIfAllowed('payments')} className="flex items-center gap-1 text-[12px] font-medium text-brand hover:underline">All <ArrowRight className="size-3" /></button>}
          >
            <div className="divide-y divide-line-soft">
              {recentPayments.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div>
                    <div className="text-[13px] font-medium text-ink">{p.customerName} {p.roomNumber && `· Room ${p.roomNumber}`}</div>
                    <div className="num text-[12px] text-ink-3">{p.txNumber} · {p.method} · {p.createdAt}</div>
                  </div>
                  <div className={cx('num text-[13px] font-semibold', p.amount < 0 ? 'text-err' : 'text-ok')}>{inr(p.amount)}</div>
                </div>
              ))}
            </div>
          </ContentCard>
        )}

        {/* Pending Approvals */}
        {canSeeFinance && (
          <ContentCard
            title="Pending Approvals"
            action={<button onClick={() => goIfAllowed('expenses')} className="flex items-center gap-1 text-[12px] font-medium text-brand hover:underline">Review <ArrowRight className="size-3" /></button>}
          >
            <div className="divide-y divide-line-soft">
              {pendingExpenses.length === 0 ? (
                <p className="py-6 text-center text-[13px] text-ink-3">No expenses awaiting approval.</p>
              ) : pendingExpenses.map((e) => (
                <div key={e.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-8 place-items-center rounded-[8px] bg-warn-bg text-warn"><ShieldCheck className="size-4" /></span>
                    <div>
                      <div className="text-[13px] font-medium text-ink">{e.category} · {e.paidTo}</div>
                      <div className="text-[12px] text-ink-3">Entered by {e.enteredBy} · {e.paymentMethod}</div>
                    </div>
                  </div>
                  <div className="num text-[13px] font-semibold text-warn">{inr(e.amount)}</div>
                </div>
              ))}
            </div>
          </ContentCard>
        )}
      </div>
    </PageContainer>
  )
}
