import React, { useState } from 'react'
import {
  BedDouble, CheckCircle2, UserCheck, CalendarCheck, LogIn, LogOut,
  TrendingUp, Wallet, AlertCircle, ChefHat, ArrowRight, ShieldCheck, FileText, Lock,
} from 'lucide-react'
import { usePms } from '../shared/state/PmsContext'
import { canAccessScreen, canPerformAction } from '../shared/lib/permissions'
import {
  ContentCard, PageContainer, PageHeader, ReceptionQuickActions, StatKpiCard, StatusBadge,
} from '../shared/components/LayoutKit'
import { cx, inr, pct } from '../shared/lib/format'

export function DashboardPage({ onNavigate }: { onNavigate: (key: string) => void }) {
  const {
    state, currentRole, metrics, getBookingFinancials, getCheckoutAssessment,
    decideExpense, confirmAction, showResultPopup,
  } = usePms()
  const [execTab, setExecTab] = useState<'checkouts' | 'approvals' | 'kots'>('checkouts')

  const roleId = currentRole?.id ?? 'role-owner'
  const isReception = roleId === 'role-receptionist'
  const isAccountant = roleId === 'role-accountant'
  const canApprove = currentRole ? canPerformAction(currentRole, 'approve') : false

  const goIfAllowed = (screen: string) => {
    if (currentRole && canAccessScreen(currentRole, screen)) onNavigate(screen)
  }

  const upcomingBookings = state.bookings.filter((b) => b.status === 'Confirmed' || b.status === 'Pending').slice(0, 5)
  const expectedCheckouts = state.bookings.filter((b) => b.status === 'Checked-in').slice(0, 5)
  const activeKots = state.kotOrders.filter((k) => !['Delivered', 'Cancelled'].includes(k.status)).slice(0, 5)
  const recentPayments = state.payments.slice(0, 5)
  const pendingExpenses = state.expenses.filter((e) => e.approvalStatus === 'Pending')

  const payBreakdown = (['Cash', 'UPI', 'Credit Card', 'Debit Card', 'Bank Transfer'] as const).map((m) => ({
    method: m,
    amount: state.payments.filter((p) => p.method === m && p.status === 'Completed').reduce((s, p) => s + p.amount, 0),
  }))
  const totalPayVol = Math.max(1, payBreakdown.reduce((s, p) => s + p.amount, 0))
  const occPct = metrics.totalRooms ? (metrics.occupiedRooms / metrics.totalRooms) * 100 : null

  const handleExpenseDecision = (expenseId: string, status: 'Approved' | 'Rejected', desc: string, amt: number) => {
    confirmAction({
      title: `${status === 'Approved' ? 'Approve' : 'Reject'} Expense?`,
      message: `${status === 'Approved' ? 'Approve' : 'Reject'} expense entry for ${desc}?`,
      details: [{ label: 'Amount', value: inr(amt) }],
      confirmLabel: status === 'Approved' ? 'Approve Expense' : 'Reject Expense',
      tone: status === 'Approved' ? 'brand' : 'err',
      onConfirm: () => {
        if (decideExpense(expenseId, status)) {
          showResultPopup({ title: `Expense ${status}`, message: `${desc} (${inr(amt)}) marked ${status}.` })
        }
      },
    })
  }

  // 1. RECEPTIONIST ROLE-FOCUSED WORKSPACE
  if (isReception) {
    return (
      <PageContainer>
        <PageHeader
          breadcrumbs={['Front Office']}
          title="Front Desk Dashboard"
          description={`${state.hotel.hotelName} · ${state.hotel.businessDateLabel} · Focused arrival, stay & checkout desk`}
          primaryAction={
            <button onClick={() => onNavigate('checkin')} className="flex h-10 items-center gap-2 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white shadow-sm hover:bg-brand-hover">
              <LogIn className="size-4" /> New Check-in
            </button>
          }
          secondaryActions={
            <button onClick={() => onNavigate('room_board')} className="flex h-10 items-center gap-2 rounded-[10px] border border-line bg-surface px-4 text-[13px] font-semibold text-ink hover:bg-canvas">
              <BedDouble className="size-4 text-brass" /> Room Board
            </button>
          }
        />

        <ReceptionQuickActions onNavigate={onNavigate} />

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatKpiCard label="Ready Rooms" value={metrics.availableRooms} tone="ok" icon={CheckCircle2} onClick={() => goIfAllowed('room_board')} />
          <StatKpiCard label="Occupied Rooms" value={metrics.occupiedRooms} tone="brand" icon={UserCheck} onClick={() => goIfAllowed('inhouse')} />
          <StatKpiCard label="Today Arrivals" value={metrics.todaysCheckIns} tone="info" icon={CalendarCheck} onClick={() => goIfAllowed('reservations')} />
          <StatKpiCard label="Expected Check-outs" value={metrics.todaysCheckOuts} tone="warn" icon={LogOut} onClick={() => goIfAllowed('checkout')} />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <ContentCard title="In-house Check-outs & Due Balances" action={<button onClick={() => onNavigate('checkout')} className="flex items-center gap-1 text-[12px] font-semibold text-brand hover:underline">Check-out Desk <ArrowRight className="size-3" /></button>}>
            <div className="divide-y divide-line-soft">
              {expectedCheckouts.length === 0 ? <p className="py-6 text-center text-[13px] text-ink-3">No active in-house guests.</p> : expectedCheckouts.map((b) => {
                const fin = getBookingFinancials(b.id)
                const assess = getCheckoutAssessment(b.id)
                return (
                  <div key={b.id} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <div className="text-[13.5px] font-semibold text-ink">{b.customerName} · <span className="num text-brand">Room {b.roomNumber}</span></div>
                      <div className="num text-[12px] text-ink-3">Exp: {assess.expectedDateTime} · <span className={assess.overdueMinutes > 0 ? 'font-semibold text-err' : 'text-brand'}>{assess.remainingLabel}</span></div>
                    </div>
                    <button onClick={() => onNavigate('checkout')} className="h-8 rounded-[8px] border border-line bg-canvas px-3 text-[12px] font-semibold text-ink hover:border-brand hover:text-brand">
                      {fin.balanceDue > 0 ? `Settle ${inr(fin.balanceDue)}` : 'Check-out'}
                    </button>
                  </div>
                )
              })}
            </div>
          </ContentCard>

          <ContentCard title="Upcoming Arrivals & Reservations" action={<button onClick={() => onNavigate('reservations')} className="flex items-center gap-1 text-[12px] font-semibold text-brand hover:underline">Reservations <ArrowRight className="size-3" /></button>}>
            <div className="divide-y divide-line-soft">
              {upcomingBookings.length === 0 ? <p className="py-6 text-center text-[13px] text-ink-3">No upcoming bookings.</p> : upcomingBookings.map((b) => (
                <div key={b.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <div className="text-[13.5px] font-semibold text-ink">{b.customerName} · <span className="num text-brand">Room {b.roomNumber}</span></div>
                    <div className="num text-[12px] text-ink-3">{b.arrivalDate} → {b.departureDate} · Adv {inr(b.advancePaid)}</div>
                  </div>
                  <StatusBadge tone={b.status === 'Confirmed' ? 'resv' : 'warn'}>{b.status}</StatusBadge>
                </div>
              ))}
            </div>
          </ContentCard>
        </div>
      </PageContainer>
    )
  }

  // 2. ACCOUNTANT ROLE-FOCUSED WORKSPACE
  if (isAccountant) {
    return (
      <PageContainer>
        <PageHeader
          breadcrumbs={['Finance']}
          title="Finance & Accounts Desk"
          description={`${state.hotel.hotelName} · ${state.hotel.businessDateLabel} · ${state.hotel.activeFinancialYear}`}
          primaryAction={
            <button onClick={() => onNavigate('daily_closing')} className="flex h-10 items-center gap-2 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white shadow-sm hover:bg-brand-hover">
              <Lock className="size-4" /> Daily Closing
            </button>
          }
          secondaryActions={
            <button onClick={() => onNavigate('billing_invoices')} className="flex h-10 items-center gap-2 rounded-[10px] border border-line bg-surface px-4 text-[13px] font-semibold text-ink hover:bg-canvas">
              <FileText className="size-4 text-brass" /> GST Invoices
            </button>
          }
        />

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatKpiCard label="Earned Income Today" value={inr(metrics.todaysTotalIncome)} tone="ok" icon={TrendingUp} onClick={() => goIfAllowed('income')} />
          <StatKpiCard label="Collections Today" value={inr(metrics.todaysCollections)} tone="brand" icon={Wallet} onClick={() => goIfAllowed('payments')} />
          <StatKpiCard label="Approved Expenses" value={inr(metrics.todaysExpenses)} tone="err" icon={FileText} onClick={() => goIfAllowed('expenses')} />
          <StatKpiCard label="Pending Dues" value={inr(metrics.pendingPaymentsTotal)} tone="warn" icon={AlertCircle} onClick={() => goIfAllowed('outstanding')} />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <ContentCard title="Expenses Awaiting Approval" action={<button onClick={() => onNavigate('expenses')} className="text-[12px] font-semibold text-brand hover:underline">All Expenses</button>}>
            <div className="divide-y divide-line-soft">
              {pendingExpenses.length === 0 ? <p className="py-6 text-center text-[13px] text-ink-3">All expenses reconciled.</p> : pendingExpenses.map((e) => (
                <div key={e.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <div className="text-[13.5px] font-semibold text-ink">{e.category} · {e.paidTo}</div>
                    <div className="text-[12px] text-ink-3">{e.enteredBy} · {e.paymentMethod} · <strong className="num text-warn">{inr(e.amount)}</strong></div>
                  </div>
                  {canApprove && (
                    <div className="flex gap-1.5">
                      <button onClick={() => handleExpenseDecision(e.id, 'Approved', `${e.category} (${e.paidTo})`, e.amount)} className="h-8 rounded-[8px] bg-ok px-2.5 text-[12px] font-semibold text-white">Approve</button>
                      <button onClick={() => handleExpenseDecision(e.id, 'Rejected', `${e.category} (${e.paidTo})`, e.amount)} className="h-8 rounded-[8px] border border-err/30 px-2.5 text-[12px] font-medium text-err hover:bg-err-bg">Reject</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </ContentCard>

          <ContentCard title="Payment Mode Breakdown & Recent Receipts" action={<button onClick={() => onNavigate('payment_report')} className="text-[12px] font-semibold text-brand hover:underline">Report</button>}>
            <div className="space-y-3 mb-5">
              {payBreakdown.map((p) => (
                <div key={p.method}>
                  <div className="flex justify-between text-[12.5px]">
                    <span className="text-ink-2">{p.method}</span>
                    <span className="num font-semibold text-ink">{inr(p.amount)}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-canvas">
                    <div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(100, (p.amount / totalPayVol) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-line-soft pt-3 divide-y divide-line-soft">
              {recentPayments.slice(0, 3).map((p) => (
                <div key={p.id} className="flex justify-between py-2 text-[12.5px]">
                  <span className="text-ink-2">{p.txNumber} · {p.customerName}</span>
                  <span className="num font-semibold text-ok">{inr(p.amount)}</span>
                </div>
              ))}
            </div>
          </ContentCard>
        </div>
      </PageContainer>
    )
  }

  // 3. OWNER & MANAGER EXECUTIVE WORKSPACE (Calm 4 KPI + Quick Actions + 2 Clean Cards)
  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Overview', 'Executive Dashboard']}
        title="Executive Operations Summary"
        description={`${state.hotel.hotelName} · ${state.hotel.businessDateLabel} · ${state.hotel.activeFinancialYear}`}
        primaryAction={
          <button onClick={() => onNavigate('room_board')} className="flex h-10 items-center gap-2 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white shadow-sm hover:bg-brand-hover">
            <BedDouble className="size-4" /> Room Board
          </button>
        }
        secondaryActions={
          <button onClick={() => goIfAllowed('daily_report')} className="flex h-10 items-center gap-2 rounded-[10px] border border-line bg-surface px-4 text-[13px] font-semibold text-ink hover:bg-canvas">
            <FileText className="size-4 text-brass" /> Daily Report
          </button>
        }
      />

      <ReceptionQuickActions onNavigate={onNavigate} />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatKpiCard label="Occupancy" value={pct(occPct)} sub={`${metrics.occupiedRooms} / ${metrics.totalRooms} rooms (${metrics.availableRooms} ready)`} tone="brand" icon={BedDouble} onClick={() => goIfAllowed('room_board')} />
        <StatKpiCard label="Today's Revenue" value={inr(metrics.todaysTotalIncome)} sub={`Room ${inr(metrics.todaysRoomRevenue)} · Food ${inr(metrics.todaysCanteenRevenue)}`} tone="ok" icon={TrendingUp} onClick={() => goIfAllowed('income')} />
        <StatKpiCard label="Collections Today" value={inr(metrics.todaysCollections)} sub={`Pending dues: ${inr(metrics.pendingPaymentsTotal)}`} tone="info" icon={Wallet} onClick={() => goIfAllowed('payments')} />
        <StatKpiCard label="Needs Attention" value={metrics.pendingApprovalsCount + metrics.activeKotCount} sub={`${metrics.pendingApprovalsCount} expense approvals · ${metrics.activeKotCount} KOTs`} tone="warn" icon={ShieldCheck} onClick={() => setExecTab('approvals')} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Income vs Expense + Occupancy Summary */}
        <ContentCard title="Revenue & Room Status Overview" subtitle="7-day income vs expense & live inventory">
          <div className="flex h-40 items-end gap-2.5 pt-2">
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
                    <div className={cx('w-full max-w-[16px] rounded-t-[3px]', isToday ? 'bg-brand' : 'bg-brand/70')} style={{ height: `${Math.max(5, (d.inc / max) * 100)}%` }} />
                    <div className="w-full max-w-[16px] rounded-t-[3px] bg-brass/80" style={{ height: `${Math.max(4, (d.exp / max) * 100)}%` }} />
                  </div>
                  <span className={cx('text-[11px]', isToday ? 'font-semibold text-brand' : 'text-ink-3')}>{d.day}</span>
                </div>
              )
            })}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line-soft pt-3 text-[12px] text-ink-2">
            <div className="flex gap-4">
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-brand" />Income</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-brass" />Expense</span>
            </div>
            <div className="num text-ink-3">
              Ready {metrics.availableRooms} · Occupied {metrics.occupiedRooms} · Cleaning {metrics.cleaningRooms}
            </div>
          </div>
        </ContentCard>

        {/* Unified Action Queue (Tabbed to avoid 6 cluttered boxes) */}
        <ContentCard
          title="Priority Operations Queue"
          action={
            <div className="flex rounded-[8px] border border-line bg-canvas p-0.5 text-[11.5px]">
              {([
                ['checkouts', `Stays (${expectedCheckouts.length})`],
                ['approvals', `Approvals (${pendingExpenses.length})`],
                ['kots', `KOTs (${activeKots.length})`],
              ] as const).map(([k, lbl]) => (
                <button key={k} onClick={() => setExecTab(k)} className={cx('rounded-[6px] px-2.5 py-1 font-semibold', execTab === k ? 'bg-surface text-brand shadow-xs' : 'text-ink-3')}>
                  {lbl}
                </button>
              ))}
            </div>
          }
        >
          <div className="divide-y divide-line-soft">
            {execTab === 'checkouts' && expectedCheckouts.map((b) => {
              const fin = getBookingFinancials(b.id)
              const assess = getCheckoutAssessment(b.id)
              return (
                <div key={b.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div>
                    <div className="text-[13px] font-semibold text-ink">{b.customerName} · <span className="num text-brand">Room {b.roomNumber}</span></div>
                    <div className="num text-[11.5px] text-ink-3">Exp: {assess.expectedDateTime} · <span className={assess.overdueMinutes > 0 ? 'font-semibold text-err' : 'text-ink-2'}>{assess.remainingLabel}</span></div>
                  </div>
                  <button onClick={() => onNavigate('checkout')} className="h-8 rounded-[8px] border border-line bg-canvas px-2.5 text-[12px] font-semibold text-ink hover:border-brand">
                    {fin.balanceDue > 0 ? inr(fin.balanceDue) : 'Settled'}
                  </button>
                </div>
              )
            })}
            {execTab === 'approvals' && (pendingExpenses.length === 0 ? <p className="py-8 text-center text-[13px] text-ink-3">No pending approvals.</p> : pendingExpenses.map((e) => (
              <div key={e.id} className="flex items-center justify-between gap-3 py-2.5">
                <div>
                  <div className="text-[13px] font-semibold text-ink">{e.category} · {e.paidTo}</div>
                  <div className="text-[12px] text-ink-3">{e.enteredBy} · <strong className="num text-warn">{inr(e.amount)}</strong></div>
                </div>
                {canApprove && (
                  <div className="flex gap-1.5">
                    <button onClick={() => handleExpenseDecision(e.id, 'Approved', `${e.category} (${e.paidTo})`, e.amount)} className="h-8 rounded-[8px] bg-ok px-2.5 text-[12px] font-semibold text-white">Approve</button>
                    <button onClick={() => handleExpenseDecision(e.id, 'Rejected', `${e.category} (${e.paidTo})`, e.amount)} className="h-8 rounded-[8px] border border-err/30 px-2.5 text-[12px] text-err">Reject</button>
                  </div>
                )}
              </div>
            )))}
            {execTab === 'kots' && (activeKots.length === 0 ? <p className="py-8 text-center text-[13px] text-ink-3">No active kitchen tickets.</p> : activeKots.map((k) => (
              <div key={k.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 place-items-center rounded-[8px] bg-warn-bg text-warn"><ChefHat className="size-4" /></span>
                  <div>
                    <div className="num text-[13px] font-semibold text-ink">{k.kotNumber} · {k.counterRef}</div>
                    <div className="text-[12px] text-ink-3">{k.items.filter((i) => !i.cancelled).length} item(s) · {k.createdAt}</div>
                  </div>
                </div>
                <StatusBadge tone={k.status === 'Ready' ? 'ok' : 'warn'}>{k.status}</StatusBadge>
              </div>
            )))}
          </div>
        </ContentCard>
      </div>
    </PageContainer>
  )
}
