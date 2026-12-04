import React from 'react'
import { FileDown, Share2, Printer, Lock, AlertTriangle, Info, ChevronLeft, ChevronRight, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { AppShell } from '../shared/components/AppShell'
import { StatusBadge } from '../shared/components/StatusBadge'
import { HOTEL, ROOMS, PAYMENTS, ADVANCES_TODAY, REFUNDS_TODAY, EXPENSES, CASH, OUTSTANDING, PREVIOUS_DAY, REVENUE, summary } from '../shared/data/hotel'
import { inr, pct, cx } from '../shared/lib/format'

type Props = Partial<typeof args> & { onNavigate?: (key: string) => void }

export default function DailyBusinessReport(props: Props) {
  const { state, onNavigate } = { ...args, ...props }
  const s = summary()
  const actual = state === 'day-open' ? null : state === 'closed' ? s.expectedClosing : CASH.actualClosing
  const variance = actual === null ? null : actual - s.expectedClosing
  const tax = taxes()
  const prevGross = PREVIOUS_DAY.roomRevenue + PREVIOUS_DAY.food + PREVIOUS_DAY.services + PREVIOUS_DAY.other
  const prevNet = prevGross - PREVIOUS_DAY.discounts
  const prevOcc = (PREVIOUS_DAY.occupied / PREVIOUS_DAY.sellable) * 100
  const totalExp = s.expApproved + s.expPending

  return (
    <AppShell active="dbr" crumbs={['Reports', 'Daily business report']} onNavigate={onNavigate}>
      <div className="mx-auto w-full max-w-[1080px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Heading */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-[24px] font-semibold leading-8 tracking-tight sm:text-page">Daily business report</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <div className="flex items-center rounded-control border border-line bg-surface">
                <button className="grid size-8 place-items-center text-ink-3 hover:text-ink" aria-label="Previous day"><ChevronLeft className="size-4" /></button>
                <span className="num px-1 text-support font-medium">{HOTEL.businessDate}</span>
                <button className="grid size-8 place-items-center text-ink-3 hover:text-ink disabled:opacity-40" disabled={state !== 'closed'} aria-label="Next day"><ChevronRight className="size-4" /></button>
              </div>
              {state === 'closed' ? (
                <StatusBadge tone="neutral" icon={Lock}>Day closed · 23:58</StatusBadge>
              ) : (
                <StatusBadge tone="info">Day open · live as of 14:20</StatusBadge>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <Btn icon={Printer} label="Print" />
            <Btn icon={FileDown} label="PDF" />
            <Btn icon={Share2} label="Share" primary />
          </div>
        </div>

        {state === 'variance' && (
          <div role="alert" className="mt-5 flex gap-3 rounded-panel border border-err/25 bg-err-bg p-4">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-err" />
            <div className="min-w-0 flex-1">
              <p className="text-body font-semibold text-err">Cash drawer is {inr(Math.abs(variance!))} short</p>
              <p className="mt-0.5 text-support text-ink-2">Counted {inr(actual)} against {inr(s.expectedClosing)} expected. The day can't be closed until the variance is explained and approved by a manager.</p>
            </div>
            <button className="h-9 shrink-0 self-center whitespace-nowrap rounded-control bg-surface px-3 text-support font-medium text-err ring-1 ring-err/30 hover:bg-err-bg">
              Explain variance
            </button>
          </div>
        )}

        {/* Headline */}
        <section className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-panel border border-line bg-line md:grid-cols-4">
          <Headline label="Net revenue earned" value={inr(s.net)} delta={s.net - prevNet} />
          <Headline label="Collected" value={inr(s.collected)} delta={s.collected - PREVIOUS_DAY.collected} />
          <Headline label="Occupancy" value={pct(s.occupancy)} sub={`${s.occupied} of ${s.sellable} sellable · was ${pct(prevOcc)}`} />
          <Headline label="Expenses" value={inr(totalExp)} sub={`${inr(s.expPending)} awaiting approval`} />
        </section>

        <div className="mt-8 grid gap-x-12 gap-y-10 lg:grid-cols-2">
          <Block title="Room operations">
            <L label="Total rooms" value={s.total} />
            <L label="Under maintenance" value={s.oos} />
            <L label="Sellable rooms" value={s.sellable} />
            <L label="Occupied" value={s.occupied} prev={PREVIOUS_DAY.occupied} />
            <L label="Available" value={s.vacant} />
            <L label="Arrivals today" value={s.arrivals} />
            <L label="Departures today" value={s.departures} />
            <L label="In-house guests" value={58} hint="across 38 rooms" />
            <L label="ADR" value={inr(s.adr)} hint="room revenue ÷ sold nights" />
            <L label="RevPAR" value={inr(s.revpar)} hint="room revenue ÷ sellable nights" />
          </Block>

          <Block title="Revenue" note="Earned today, before tax. Advances are not counted here.">
            <L label="Room revenue" value={inr(s.roomRevenue)} prev={PREVIOUS_DAY.roomRevenue} money />
            <L label="Food & beverage" value={inr(s.food)} prev={PREVIOUS_DAY.food} money />
            <L label="Services" value={inr(s.services)} hint={REVENUE.services.map((x) => x.label).join(', ')} />
            <L label="Other" value={inr(s.other)} hint="cancellation charge" />
            <L label="Discounts" value={`– ${inr(s.discounts)}`} />
            <L label="Net revenue" value={inr(s.net)} strong />
            <L label="Taxes (GST)" value={inr(tax)} hint="per configured tax rules" />
          </Block>

          <Block title="Collections" note="Money received today, by method.">
            {PAYMENTS.map((p) => <L key={p.method} label={p.method} value={inr(p.amount)} />)}
            <L label="Total collected" value={inr(s.collected)} strong />
            <L label="of which advances" value={inr(ADVANCES_TODAY)} hint="held as deposits" />
            <L label="Refunds" value={`– ${inr(s.refunds)}`} hint={REFUNDS_TODAY[0].ref} />
            <L label="Outstanding" value={inr(OUTSTANDING)} tone="warn" hint="open folios + corporate" />
          </Block>

          <Block title="Expenses">
            {EXPENSES.map((e) => (
              <L
                key={e.id}
                label={e.category}
                value={inr(e.amount)}
                hint={e.vendor}
                badge={e.status === 'pending' ? <StatusBadge tone="warn">Pending</StatusBadge> : undefined}
              />
            ))}
            <L label="Approved" value={inr(s.expApproved)} />
            <L label="Pending approval" value={inr(s.expPending)} />
            <L label="Total expenses" value={inr(totalExp)} strong />
          </Block>
        </div>

        {/* Cash summary — full width, it decides whether the day can close */}
        <section className="mt-10 rounded-panel border border-line bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-card font-semibold">Cash drawer</h2>
            <button onClick={() => onNavigate?.('cashbook')} className="text-support font-medium text-brand hover:text-brand-hover">Open cash book</button>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-y-5 sm:grid-cols-3 lg:grid-cols-6">
            <Cash label="Opening" value={inr(CASH.opening)} />
            <Cash label="Cash received" value={`+ ${inr(s.cashIn)}`} />
            <Cash label="Cash paid out" value={`– ${inr(s.cashOut)}`} />
            <Cash label="Expected closing" value={inr(s.expectedClosing)} strong />
            <Cash label="Counted" value={actual === null ? 'Not counted' : inr(actual)} muted={actual === null} />
            <Cash
              label="Variance"
              value={variance === null ? '—' : variance === 0 ? '₹0' : `${variance < 0 ? '–' : '+'} ${inr(Math.abs(variance))}`}
              tone={variance ? 'err' : variance === 0 ? 'ok' : undefined}
            />
          </div>
          <p className="mt-5 flex gap-1.5 text-caption text-ink-3">
            <Info className="mt-px size-3.5 shrink-0" />
            Expected closing = opening + cash received − approved cash expenses − cash refunds. Pending expenses are not deducted until approved.
          </p>
        </section>
      </div>
    </AppShell>
  )
}

export const args = {
  state: 'variance',
}

export const argTypes = {
  state: { control: 'radio', options: ['day-open', 'variance', 'closed'] },
}

/* ---------------- Pieces ---------------- */

function taxes() {
  const s = summary()
  const suite = ROOMS.filter((r) => r.occupied && r.rate > 7500).reduce((a, r) => a + r.rate, 0)
  const rest = s.roomRevenue - suite
  return Math.round(rest * 0.12 + suite * 0.18 + s.food * 0.05 + s.services * 0.18)
}

function Btn({ icon: Icon, label, primary }: { icon: typeof Share2; label: string; primary?: boolean }) {
  return (
    <button
      className={cx(
        'flex h-9 items-center gap-1.5 whitespace-nowrap rounded-control px-3 text-support font-medium transition-colors duration-150',
        primary ? 'bg-brand text-white hover:bg-brand-hover' : 'border border-line bg-surface text-ink hover:bg-canvas',
      )}
    >
      <Icon className="size-4" /> {label}
    </button>
  )
}

function Headline({ label, value, delta, sub }: { label: string; value: string; delta?: number; sub?: string }) {
  return (
    <div className="bg-surface p-4 sm:p-5">
      <div className="text-caption text-ink-3">{label}</div>
      <div className="num mt-1 text-[22px] font-semibold leading-8 tracking-tight sm:text-[26px]">{value}</div>
      {delta !== undefined ? (
        <div className={cx('num mt-0.5 flex items-center gap-0.5 text-caption', delta >= 0 ? 'text-ok' : 'text-err')}>
          {delta >= 0 ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
          {inr(Math.abs(delta))} vs {HOTEL.previousDate}
        </div>
      ) : (
        <div className="num mt-0.5 text-caption text-ink-3">{sub}</div>
      )}
    </div>
  )
}

function Block({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="border-b border-ink/80 pb-2 text-card font-semibold">{title}</h2>
      {note && <p className="mt-2 text-caption text-ink-3">{note}</p>}
      <dl className="mt-1 divide-y divide-line-soft">{children}</dl>
    </section>
  )
}

function L({
  label, value, hint, prev, money, strong, tone, badge,
}: {
  label: string; value: string | number; hint?: string; prev?: number; money?: boolean; strong?: boolean; tone?: 'warn'; badge?: React.ReactNode
}) {
  return (
    <div className={cx('flex items-baseline justify-between gap-4 py-2.5', strong && 'border-t border-line')}>
      <dt className="min-w-0 text-support">
        <span className={cx(strong ? 'font-semibold text-ink' : 'text-ink-2')}>{label}</span>
        {hint && <span className="block truncate text-caption text-ink-3 sm:ml-2 sm:inline">{hint}</span>}
      </dt>
      <dd className="flex shrink-0 items-baseline gap-2">
        {badge}
        {prev !== undefined && <span className="num hidden text-caption text-ink-3 sm:inline">{money ? inr(prev) : prev} prev</span>}
        <span className={cx('num text-support', strong ? 'font-semibold text-ink' : 'font-medium', tone === 'warn' ? 'text-warn' : !strong && 'text-ink')}>{value}</span>
      </dd>
    </div>
  )
}

function Cash({ label, value, strong, muted, tone }: { label: string; value: string; strong?: boolean; muted?: boolean; tone?: 'err' | 'ok' }) {
  return (
    <div>
      <div className="text-caption text-ink-3">{label}</div>
      <div className={cx('num mt-1 text-card', strong ? 'font-semibold' : 'font-medium', muted && 'text-ink-3', tone === 'err' && 'text-err', tone === 'ok' && 'text-ok')}>{value}</div>
    </div>
  )
}
