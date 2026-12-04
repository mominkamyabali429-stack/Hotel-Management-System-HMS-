import React, { useState } from 'react'
import {
  CalendarPlus, LogIn, ReceiptIndianRupee, ArrowRight, ChevronDown, Info, Wrench, Package, ChefHat, ShieldCheck,
  BedDouble, Building2, UserPlus,
} from 'lucide-react'
import { AppShell, type Role } from '../shared/components/AppShell'
import { StatusBadge } from '../shared/components/StatusBadge'
import {
  HOTEL, ARRIVAL_LIST, DEPARTURE_LIST, ROOMS, WEEK, ACTIVE_ORDERS, APPROVALS, LOW_STOCK, OUTSTANDING, summary,
} from '../shared/data/hotel'
import { inr, pct, cx } from '../shared/lib/format'

type Props = Partial<typeof args> & { onNavigate?: (key: string) => void }

export default function Dashboard(props: Props) {
  const { state, role, onNavigate } = { ...args, ...props }
  const s = summary()
  const [tab, setTab] = useState<'arrivals' | 'departures'>('arrivals')

  return (
    <AppShell active="dashboard" crumbs={['Overview', 'Dashboard']} role={role as Role} onNavigate={onNavigate}>
      <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Page heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[24px] font-semibold leading-8 tracking-tight sm:text-page">Today</h1>
              <span className="rounded-[6px] border border-warn/30 bg-warn-bg px-1.5 py-0.5 text-caption font-medium text-warn">Demo data</span>
            </div>
            <p className="mt-1 text-body text-ink-2">
              {HOTEL.businessDate} · business day open since 06:00 · figures as of 14:20
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="flex h-9 items-center gap-1.5 whitespace-nowrap rounded-control border border-line bg-surface px-3 text-support font-medium text-ink-2 transition-colors duration-150 hover:bg-canvas">
              {HOTEL.businessDateShort} <ChevronDown className="size-3.5" />
            </button>
            <QuickAction icon={CalendarPlus} label="New booking" onClick={() => onNavigate?.('reservations')} />
            <QuickAction icon={LogIn} label="Check in" onClick={() => onNavigate?.('checkin')} />
            <QuickAction icon={ReceiptIndianRupee} label="Add expense" onClick={() => onNavigate?.('expenses')} />
          </div>
        </div>

        {state === 'loading' ? (
          <LoadingState />
        ) : state === 'new-hotel' ? (
          <NewHotelState />
        ) : (
          <>
            {/* House status — the primary panel */}
            <section aria-labelledby="house" className="mt-6 rounded-panel border border-line bg-surface">
              <div className="grid lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
                <div className="border-b border-line p-5 lg:border-b-0 lg:border-r lg:p-6">
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 id="house" className="text-support font-medium text-ink-2">Occupancy tonight</h2>
                    <button onClick={() => onNavigate?.('rooms')} className="flex items-center gap-1 whitespace-nowrap text-support font-medium text-brand hover:text-brand-hover">
                      Room board <ArrowRight className="size-3.5" />
                    </button>
                  </div>
                  <div className="mt-2 flex items-baseline gap-3">
                    <span className="num text-[40px] font-semibold leading-[44px] tracking-tight">{pct(s.occupancy)}</span>
                    <span className="num text-body text-ink-2">{s.occupied} of {s.sellable} sellable rooms</span>
                  </div>
                  <OccupancyBar />
                </div>
                <Stat
                  label="Arrivals"
                  value={s.arrivals}
                  detail={`${ARRIVAL_LIST.filter((a) => roomReady(a.room)).length} rooms ready · ${ARRIVAL_LIST.filter((a) => !roomReady(a.room)).length} waiting on housekeeping`}
                  onClick={() => setTab('arrivals')}
                />
                <Stat
                  label="Departures"
                  value={s.departures}
                  detail={`${DEPARTURE_LIST.filter((d) => d.balance > 0).length} with balance due`}
                  onClick={() => setTab('departures')}
                />
                <Stat label="Vacant & ready to sell" value={s.ready - ARRIVAL_LIST.filter((a) => roomReady(a.room)).length} detail={`${s.vacant} vacant · ${s.oos} out of service`} last />
              </div>
            </section>

            <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
              {/* Arrivals / departures */}
              <section className="min-w-0 rounded-panel border border-line bg-surface">
                <div className="flex items-center justify-between gap-3 border-b border-line px-5 pt-4">
                  <div role="tablist" className="flex gap-5">
                    {(['arrivals', 'departures'] as const).map((t) => (
                      <button
                        key={t}
                        role="tab"
                        aria-selected={tab === t}
                        onClick={() => setTab(t)}
                        className={cx(
                          'relative -mb-px whitespace-nowrap border-b-2 pb-3 text-body font-medium capitalize transition-colors duration-150',
                          tab === t ? 'border-brand text-ink' : 'border-transparent text-ink-3 hover:text-ink',
                        )}
                      >
                        {t} <span className="num ml-1 text-ink-3">{t === 'arrivals' ? s.arrivals : s.departures}</span>
                      </button>
                    ))}
                  </div>
                  <button onClick={() => onNavigate?.(tab === 'arrivals' ? 'checkin' : 'checkout')} className="mb-3 whitespace-nowrap text-support font-medium text-brand hover:text-brand-hover">
                    View all
                  </button>
                </div>
                {tab === 'arrivals' ? <ArrivalsTable /> : <DeparturesTable />}
              </section>

              {/* Money today */}
              <section aria-labelledby="money" className="rounded-panel border border-line bg-surface p-5">
                <div className="flex items-center justify-between">
                  <h2 id="money" className="text-card font-semibold">Money today</h2>
                  <button onClick={() => onNavigate?.('dbr')} className="flex items-center gap-1 whitespace-nowrap text-support font-medium text-brand hover:text-brand-hover">
                    Daily report <ArrowRight className="size-3.5" />
                  </button>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4 border-b border-line pb-4">
                  <div>
                    <div className="text-caption text-ink-3">Earned (net, pre-tax)</div>
                    <div className="num mt-1 text-[24px] font-semibold leading-8 tracking-tight">{inr(s.net)}</div>
                  </div>
                  <div>
                    <div className="text-caption text-ink-3">Collected</div>
                    <div className="num mt-1 text-[24px] font-semibold leading-8 tracking-tight">{inr(s.collected)}</div>
                  </div>
                </div>
                <dl className="divide-y divide-line-soft text-support">
                  <Row label="Room revenue" value={inr(s.roomRevenue)} hint={`${s.occupied} room-nights`} />
                  <Row label="Food & beverage" value={inr(s.food)} />
                  <Row label="Services & other" value={inr(s.services + s.other)} />
                  <Row label="Expenses approved" value={inr(s.expApproved)} hint={`${inr(s.expPending)} pending`} />
                  <Row label="Outstanding to collect" value={inr(OUTSTANDING)} tone="warn" />
                </dl>
                <p className="mt-3 flex gap-1.5 rounded-control bg-canvas p-2.5 text-caption text-ink-2">
                  <Info className="mt-px size-3.5 shrink-0 text-ink-3" />
                  Collections include ₹23,200 in advances, which become revenue only when applied to a stay.
                </p>
              </section>
            </div>

            <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
              <RevenueChart />
              <Attention onNavigate={onNavigate} />
            </div>
          </>
        )}
      </div>
    </AppShell>
  )
}

export const args = {
  state: 'default',
  role: 'owner',
}

export const argTypes = {
  state: { control: 'radio', options: ['default', 'loading', 'new-hotel'] },
  role: { control: 'select', options: ['owner', 'manager', 'receptionist', 'cashier'] },
}

/* ---------------- Pieces ---------------- */

function roomReady(n: string) {
  return ROOMS.find((r) => r.number === n)?.housekeeping === 'inspected'
}

function QuickAction({ icon: Icon, label, onClick }: { icon: typeof CalendarPlus; label: string; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex h-9 items-center gap-1.5 whitespace-nowrap rounded-control border border-line bg-surface px-3 text-support font-medium text-ink transition-colors duration-150 hover:border-brand/40 hover:bg-brand-subtle"
    >
      <Icon className="size-4 text-brand" strokeWidth={1.75} /> {label}
    </button>
  )
}

function Stat({ label, value, detail, onClick, last }: { label: string; value: number; detail: string; onClick?: () => void; last?: boolean }) {
  const Comp = onClick ? 'button' : 'div'
  return (
    <Comp
      onClick={onClick}
      className={cx(
        'flex flex-col items-start border-line p-5 text-left lg:p-6',
        !last && 'border-b lg:border-b-0 lg:border-r',
        onClick && 'transition-colors duration-150 hover:bg-canvas',
      )}
    >
      <span className="text-support font-medium text-ink-2">{label}</span>
      <span className="num mt-2 text-metric font-semibold tracking-tight">{value}</span>
      <span className="mt-1 text-caption text-ink-3">{detail}</span>
    </Comp>
  )
}

function OccupancyBar() {
  const s = summary()
  const notReady = s.vacant - s.ready
  const segs = [
    { label: 'Occupied', n: s.occupied, cls: 'bg-brand' },
    { label: 'Vacant, ready', n: s.ready, cls: 'bg-ok' },
    { label: 'Vacant, not ready', n: notReady, cls: 'bg-warn' },
    { label: 'Out of service', n: s.oos, cls: 'bg-neutral' },
  ]
  return (
    <div className="mt-5">
      <div className="flex h-2 gap-0.5 overflow-hidden rounded-full" role="img" aria-label="Room mix">
        {segs.map((x) => (
          <div key={x.label} className={x.cls} style={{ flexGrow: x.n }} />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-caption text-ink-2">
        {segs.map((x) => (
          <li key={x.label} className="flex items-center gap-1.5">
            <span className={cx('size-2 rounded-[2px]', x.cls)} />
            {x.label} <span className="num font-semibold text-ink">{x.n}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ArrivalsTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[540px] text-left text-support">
        <thead className="text-caption text-ink-3">
          <tr className="border-b border-line">
            <th className="px-5 py-2.5 font-medium">Guest</th>
            <th className="px-3 py-2.5 font-medium">Room</th>
            <th className="px-3 py-2.5 font-medium">Room status</th>
            <th className="px-3 py-2.5 text-right font-medium">Advance</th>
            <th className="px-5 py-2.5"><span className="sr-only">Action</span></th>
          </tr>
        </thead>
        <tbody>
          {ARRIVAL_LIST.map((a) => {
            const room = ROOMS.find((r) => r.number === a.room)!
            return (
              <tr key={a.id} className="border-b border-line-soft last:border-0 hover:bg-canvas/60">
                <td className="px-5 py-3">
                  <div className="font-medium text-ink">{a.guest}</div>
                  <div className="text-caption text-ink-3"><span className="num">ETA {a.eta}</span> · {a.nights} {a.nights === 1 ? 'night' : 'nights'} · {a.source}</div>
                </td>
                <td className="num px-3 py-3">
                  <span className="font-medium text-ink">{a.room}</span>
                  <span className="block text-caption text-ink-3">{a.category}</span>
                </td>
                <td className="px-3 py-3"><HkBadge hk={room.housekeeping} /></td>
                <td className="num px-3 py-3 text-right">
                  <span className="text-ink">{a.paid ? inr(a.paid) : '—'}</span>
                  <span className="block text-caption text-ink-3">of {inr(a.total)}</span>
                </td>
                <td className="px-5 py-3 text-right">
                  <button
                    disabled={room.housekeeping !== 'inspected'}
                    title={room.housekeeping !== 'inspected' ? 'Room must be inspected before check-in' : undefined}
                    className="h-8 whitespace-nowrap rounded-control border border-line px-3 text-caption font-medium text-ink transition-colors duration-150 hover:bg-brand-subtle disabled:cursor-not-allowed disabled:text-ink-3 disabled:hover:bg-transparent"
                  >
                    Check in
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function DeparturesTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-left text-support">
        <thead className="text-caption text-ink-3">
          <tr className="border-b border-line">
            <th className="px-5 py-2.5 font-medium">Guest</th>
            <th className="px-3 py-2.5 font-medium">Room</th>
            <th className="px-3 py-2.5 font-medium">Folio</th>
            <th className="px-3 py-2.5 text-right font-medium">Balance</th>
            <th className="px-5 py-2.5"><span className="sr-only">Action</span></th>
          </tr>
        </thead>
        <tbody>
          {DEPARTURE_LIST.map((d) => (
            <tr key={d.id} className="border-b border-line-soft last:border-0 hover:bg-canvas/60">
              <td className="px-5 py-3">
                <div className="font-medium text-ink">{d.guest}</div>
                <div className="text-caption text-ink-3">{d.id} · due out 11:00</div>
              </td>
              <td className="num px-3 py-3 font-medium">{d.room}</td>
              <td className="px-3 py-3">
                {d.balance > 0 ? <StatusBadge tone="warn">Balance due</StatusBadge> : <StatusBadge tone="ok">Settled</StatusBadge>}
              </td>
              <td className="num px-3 py-3 text-right font-medium">{d.balance ? inr(d.balance) : '—'}</td>
              <td className="px-5 py-3 text-right">
                <button className="h-8 whitespace-nowrap rounded-control border border-line px-3 text-caption font-medium text-ink transition-colors duration-150 hover:bg-brand-subtle">
                  {d.balance > 0 ? 'Collect & check out' : 'Check out'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function HkBadge({ hk }: { hk: string }) {
  if (hk === 'inspected') return <StatusBadge tone="ok">Ready</StatusBadge>
  if (hk === 'clean') return <StatusBadge tone="info">Inspection due</StatusBadge>
  if (hk === 'cleaning') return <StatusBadge tone="warn">Cleaning</StatusBadge>
  return <StatusBadge tone="err">Dirty</StatusBadge>
}

function Row({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: 'warn' }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-2.5">
      <dt className="text-ink-2">
        {label}
        {hint && <span className="ml-1.5 text-caption text-ink-3">{hint}</span>}
      </dt>
      <dd className={cx('num font-medium', tone === 'warn' ? 'text-warn' : 'text-ink')}>{value}</dd>
    </div>
  )
}

function RevenueChart() {
  const s = summary()
  const data = WEEK.map((d, i) => (i === WEEK.length - 1 ? { ...d, revenue: s.net, expenses: s.expApproved } : d))
  const max = Math.max(...data.map((d) => d.revenue))
  return (
    <section aria-labelledby="trend" className="min-w-0 rounded-panel border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="trend" className="text-card font-semibold">Revenue vs expenses</h2>
          <p className="text-caption text-ink-3">Last 7 business days · net revenue pre-tax · today is partial</p>
        </div>
        <ul className="flex gap-4 text-caption text-ink-2">
          <li className="flex items-center gap-1.5"><span className="size-2 rounded-[2px] bg-brand" />Revenue</li>
          <li className="flex items-center gap-1.5"><span className="size-2 rounded-[2px] bg-[#98A2B3]" />Expenses</li>
        </ul>
      </div>
      <div className="mt-6 flex h-48 items-end gap-2 sm:gap-4">
        {data.map((d, i) => {
          const today = i === data.length - 1
          return (
            <div key={d.day} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
              <div className="flex h-full w-full items-end justify-center gap-1" title={`${d.day}: ${inr(d.revenue)} revenue, ${inr(d.expenses)} expenses`}>
                <div
                  className={cx('w-full max-w-[22px] rounded-t-[3px]', today ? 'bg-brand/45' : 'bg-brand')}
                  style={{ height: `${(d.revenue / max) * 100}%` }}
                />
                <div className="w-full max-w-[22px] rounded-t-[3px] bg-[#98A2B3]" style={{ height: `${(d.expenses / max) * 100}%` }} />
              </div>
              <span className={cx('text-caption', today ? 'font-semibold text-ink' : 'text-ink-3')}>{today ? 'Today' : d.day}</span>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function Attention({ onNavigate }: { onNavigate?: (k: string) => void }) {
  const preparing = ACTIVE_ORDERS.filter((o) => o.stage !== 'Ready').length
  const items = [
    { icon: ShieldCheck, title: `${APPROVALS.length} approvals waiting`, sub: APPROVALS.map((a) => a.what.split(' · ')[1] ?? a.what).join(', '), to: 'expenses', tone: 'warn' as const },
    { icon: ChefHat, title: `${ACTIVE_ORDERS.length} open kitchen orders`, sub: `${preparing} in prep · KOT-413 for Room 302 at 11 min`, to: 'kds' },
    { icon: BedDouble, title: '3 arrivals need rooms turned', sub: 'Rooms 305, 404, 409 · first guest due 14:00', to: 'housekeeping', tone: 'warn' as const },
    { icon: Wrench, title: '2 rooms out of service', sub: '207 AC compressor · 412 bathroom leak', to: 'maintenance' },
    { icon: Package, title: `${LOW_STOCK.length} items below minimum`, sub: LOW_STOCK.map((l) => l.item).join(', '), to: 'stock' },
  ]
  return (
    <section aria-labelledby="attn" className="rounded-panel border border-line bg-surface">
      <h2 id="attn" className="px-5 pb-2 pt-5 text-card font-semibold">Needs attention</h2>
      <ul>
        {items.map((it) => (
          <li key={it.title} className="border-t border-line-soft first:border-0">
            <button onClick={() => onNavigate?.(it.to)} className="flex w-full items-start gap-3 px-5 py-3 text-left transition-colors duration-150 hover:bg-canvas">
              <it.icon className={cx('mt-0.5 size-4 shrink-0', it.tone === 'warn' ? 'text-warn' : 'text-ink-3')} strokeWidth={1.75} />
              <span className="min-w-0 flex-1">
                <span className="block text-support font-medium text-ink">{it.title}</span>
                <span className="block truncate text-caption text-ink-3">{it.sub}</span>
              </span>
              <ArrowRight className="mt-0.5 size-3.5 shrink-0 text-ink-3" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

function LoadingState() {
  return (
    <div className="mt-6 animate-pulse space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="h-[168px] rounded-panel border border-line bg-surface" />
      <div className="grid gap-6 xl:grid-cols-[1.75fr_1fr]">
        <div className="h-[360px] rounded-panel border border-line bg-surface p-5">
          {[0, 1, 2, 3, 4].map((i) => <div key={i} className="mb-4 h-10 rounded-[6px] bg-line-soft" />)}
        </div>
        <div className="h-[360px] rounded-panel border border-line bg-surface" />
      </div>
    </div>
  )
}

function NewHotelState() {
  const steps = [
    { icon: Building2, title: 'Hotel information', done: true },
    { icon: BedDouble, title: 'Rooms & categories', done: false },
    { icon: ReceiptIndianRupee, title: 'Rates, taxes & policies', done: false },
    { icon: UserPlus, title: 'Invite your team', done: false },
  ]
  return (
    <section className="mt-6 grid gap-8 rounded-panel border border-line bg-surface p-6 lg:grid-cols-[1fr_1.2fr] lg:p-10">
      <div>
        <h2 className="text-section font-semibold">Finish setting up to start taking bookings</h2>
        <p className="mt-2 max-w-md text-body text-ink-2">
          Your dashboard fills in from real bookings, orders and payments. Nothing is shown until there is something to count.
        </p>
        <button className="mt-6 flex h-10 items-center gap-2 rounded-control bg-brand px-4 text-body font-medium text-white transition-colors duration-150 hover:bg-brand-hover">
          Continue setup <ArrowRight className="size-4" />
        </button>
      </div>
      <ol className="divide-y divide-line-soft">
        {steps.map((st, i) => (
          <li key={st.title} className="flex items-center gap-3 py-3">
            <span className={cx('num grid size-7 place-items-center rounded-full text-caption font-semibold', st.done ? 'bg-brand text-white' : 'border border-line text-ink-3')}>
              {i + 1}
            </span>
            <span className={cx('flex-1 text-body', st.done ? 'text-ink-3 line-through' : 'font-medium text-ink')}>{st.title}</span>
            {st.done ? <StatusBadge tone="ok">Done</StatusBadge> : i === 1 ? <StatusBadge tone="info">Next</StatusBadge> : null}
          </li>
        ))}
      </ol>
    </section>
  )
}
