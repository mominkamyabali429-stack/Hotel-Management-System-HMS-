import React, { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  LayoutGrid, List, User, CalendarCheck, Sparkles, Wrench, X, Moon, LogOut, ArrowRightLeft, BedDouble, Ban,
  Search, CheckCircle2, Loader2, CircleDashed, Eye,
} from 'lucide-react'
import { AppShell } from '../shared/components/AppShell'
import { StatusBadge } from '../shared/components/StatusBadge'
import { ROOMS, ARRIVAL_LIST, summary, type Room } from '../shared/data/hotel'
import { inr, cx } from '../shared/lib/format'

type Props = Partial<typeof args> & { onNavigate?: (key: string) => void }

export default function RoomBoard(props: Props) {
  const { view: initialView, housekeeping: initialHk, onNavigate } = { ...args, ...props }
  const [view, setView] = useState(initialView)
  const [floor, setFloor] = useState('all')
  const [category, setCategory] = useState('all')
  const [occ, setOcc] = useState('all')
  const [hk, setHk] = useState(initialHk)
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<Room | null>(null)
  const s = summary()

  const rooms = useMemo(
    () =>
      ROOMS.filter((r) => {
        if (floor !== 'all' && String(r.floor) !== floor) return false
        if (category !== 'all' && r.category !== category) return false
        if (occ === 'occupied' && !r.occupied) return false
        if (occ === 'vacant' && (r.occupied || r.outOfService)) return false
        if (occ === 'oos' && !r.outOfService) return false
        if (hk !== 'all' && r.housekeeping !== hk) return false
        if (q && !(`${r.number} ${r.guest ?? ''} ${r.arrivalGuest ?? ''}`.toLowerCase().includes(q.toLowerCase()))) return false
        return true
      }),
    [floor, category, occ, hk, q],
  )
  const floors = [...new Set(rooms.map((r) => r.floor))].sort((a, b) => b - a)
  const filtered = floor !== 'all' || category !== 'all' || occ !== 'all' || hk !== 'all' || q

  return (
    <AppShell active="rooms" crumbs={['Front Office', 'Room board']} onNavigate={onNavigate}>
      <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-[24px] font-semibold leading-8 tracking-tight sm:text-page">Room board</h1>
            <p className="num mt-1 text-body text-ink-2">
              {s.occupied} occupied · {s.vacant} vacant · {s.ready} ready · {s.oos} out of service · {s.total} rooms
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-control border border-line bg-surface p-0.5" role="radiogroup" aria-label="View">
              {([['grid', LayoutGrid, 'Floors'], ['list', List, 'List']] as const).map(([v, Icon, label]) => (
                <button
                  key={v}
                  role="radio"
                  aria-checked={view === v}
                  onClick={() => setView(v)}
                  className={cx(
                    'flex h-8 items-center gap-1.5 rounded-[6px] px-3 text-support font-medium transition-colors duration-150',
                    view === v ? 'bg-brand-subtle text-brand-deep' : 'text-ink-3 hover:text-ink',
                  )}
                >
                  <Icon className="size-4" /> {label}
                </button>
              ))}
            </div>
            <button className="h-9 whitespace-nowrap rounded-control bg-brand px-3 text-support font-medium text-white transition-colors duration-150 hover:bg-brand-hover">
              Add room
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <label className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Room or guest"
              aria-label="Search rooms"
              className="h-9 w-full rounded-control border border-line bg-surface pl-9 pr-3 text-support placeholder:text-ink-3 focus:border-brand focus:outline-none"
            />
          </label>
          <Filter label="Floor" value={floor} onChange={setFloor} options={[['all', 'All floors'], ['1', 'Floor 1'], ['2', 'Floor 2'], ['3', 'Floor 3'], ['4', 'Floor 4'], ['5', 'Floor 5']]} />
          <Filter label="Category" value={category} onChange={setCategory} options={[['all', 'All categories'], ['Standard', 'Standard'], ['Deluxe', 'Deluxe'], ['Suite', 'Suite']]} />
          <Filter label="Occupancy" value={occ} onChange={setOcc} options={[['all', 'Any occupancy'], ['occupied', 'Occupied'], ['vacant', 'Vacant'], ['oos', 'Out of service']]} />
          <Filter label="Housekeeping" value={hk} onChange={setHk} options={[['all', 'Any housekeeping'], ['dirty', 'Dirty'], ['cleaning', 'Cleaning'], ['clean', 'Inspection due'], ['inspected', 'Inspected']]} />
          {filtered && (
            <button
              onClick={() => { setFloor('all'); setCategory('all'); setOcc('all'); setHk('all'); setQ('') }}
              className="h-9 whitespace-nowrap px-2 text-support font-medium text-brand hover:text-brand-hover"
            >
              Clear filters
            </button>
          )}
        </div>

        <Legend />

        {rooms.length === 0 ? (
          <div className="mt-6 rounded-panel border border-dashed border-line bg-surface px-6 py-14 text-center">
            <p className="text-card font-semibold">No rooms match these filters</p>
            <p className="mt-1 text-body text-ink-2">Try a different floor or housekeeping status.</p>
          </div>
        ) : view === 'grid' ? (
          <div className="mt-4 space-y-6">
            {floors.map((f) => (
              <section key={f} aria-label={`Floor ${f}`}>
                <h2 className="mb-2 flex items-baseline gap-2 text-support font-semibold text-ink">
                  Floor {f}
                  <span className="num font-normal text-ink-3">
                    {ROOMS.filter((r) => r.floor === f && r.occupied).length}/{ROOMS.filter((r) => r.floor === f).length} occupied
                  </span>
                </h2>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5 xl:grid-cols-10">
                  {rooms.filter((r) => r.floor === f).map((r) => (
                    <RoomCell key={r.number} room={r} onClick={() => setSelected(r)} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <RoomTable rooms={rooms} onSelect={setSelected} />
        )}
      </div>

      <AnimatePresence>{selected && <RoomDrawer room={selected} onClose={() => setSelected(null)} />}</AnimatePresence>
    </AppShell>
  )
}

export const args = {
  view: 'grid',
  housekeeping: 'all',
}

export const argTypes = {
  view: { control: 'radio', options: ['grid', 'list'] },
  housekeeping: { control: 'select', options: ['all', 'dirty', 'cleaning', 'clean', 'inspected'] },
}

/* ---------------- Pieces ---------------- */

const HK: Record<string, { label: string; icon: typeof Sparkles; cls: string; tone: 'ok' | 'info' | 'warn' | 'err' }> = {
  inspected: { label: 'Inspected', icon: CheckCircle2, cls: 'text-ok', tone: 'ok' },
  clean: { label: 'Inspect', icon: Eye, cls: 'text-info', tone: 'info' },
  cleaning: { label: 'Cleaning', icon: Loader2, cls: 'text-warn', tone: 'warn' },
  dirty: { label: 'Dirty', icon: CircleDashed, cls: 'text-err', tone: 'err' },
}

function RoomCell({ room: r, onClick }: { room: Room; onClick: () => void }) {
  const h = HK[r.housekeeping]
  const arrival = ARRIVAL_LIST.find((a) => a.room === r.number)
  return (
    <button
      onClick={onClick}
      aria-label={`Room ${r.number}, ${r.category}, ${r.outOfService ? 'out of service' : r.occupied ? `occupied by ${r.guest}` : 'vacant'}, ${h.label}`}
      className={cx(
        'flex min-h-[96px] flex-col rounded-control border p-2.5 text-left transition-[border-color,background-color] duration-150',
        r.outOfService
          ? 'border-dashed border-neutral/40 bg-neutral-bg hover:border-neutral'
          : r.occupied
            ? 'border-brand/25 bg-brand-subtle hover:border-brand/60'
            : 'border-line bg-surface hover:border-ink-3',
      )}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="num text-body font-semibold text-ink">{r.number}</span>
        <span className="text-[11px] font-medium text-ink-3">{r.category === 'Standard' ? 'STD' : r.category === 'Deluxe' ? 'DLX' : 'STE'}</span>
      </div>
      <div className="mt-1 min-h-[18px] truncate text-caption">
        {r.outOfService ? (
          <span className="flex items-center gap-1 font-medium text-neutral"><Wrench className="size-3" />Out of service</span>
        ) : r.occupied ? (
          <span className="flex items-center gap-1 text-brand-deep"><User className="size-3 shrink-0" /><span className="truncate">{r.guest}</span></span>
        ) : arrival ? (
          <span className="flex items-center gap-1 text-resv"><CalendarCheck className="size-3 shrink-0" /><span className="truncate">Arr {arrival.eta}</span></span>
        ) : (
          <span className="text-ink-3">Vacant</span>
        )}
      </div>
      <div className="mt-auto flex items-center justify-between gap-1 pt-2 text-[11px] font-medium">
        {!r.outOfService ? (
          <span className={cx('flex items-center gap-1', h.cls)}>
            <h.icon className="size-3" strokeWidth={2} />{h.label}
          </span>
        ) : <span />}
        {r.departsToday && <span className="flex items-center gap-0.5 text-warn"><LogOut className="size-3" />Out</span>}
        {r.dnd && <span className="flex items-center gap-0.5 text-ink-3" title="Do not disturb"><Moon className="size-3" />DND</span>}
      </div>
    </button>
  )
}

function Legend() {
  return (
    <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-y border-line-soft py-2.5 text-caption text-ink-2">
      <li className="flex items-center gap-1.5"><span className="size-3 rounded-[3px] border border-brand/30 bg-brand-subtle" />Occupied</li>
      <li className="flex items-center gap-1.5"><span className="size-3 rounded-[3px] border border-line bg-surface" />Vacant</li>
      <li className="flex items-center gap-1.5"><CalendarCheck className="size-3.5 text-resv" />Arriving today</li>
      <li className="flex items-center gap-1.5"><LogOut className="size-3.5 text-warn" />Departing today</li>
      <li className="flex items-center gap-1.5"><span className="size-3 rounded-[3px] border border-dashed border-neutral/50 bg-neutral-bg" />Out of service</li>
      <li className="hidden h-4 w-px bg-line sm:block" />
      {Object.entries(HK).map(([k, v]) => (
        <li key={k} className={cx('flex items-center gap-1', v.cls)}><v.icon className="size-3.5" />{k === 'clean' ? 'Clean, inspection due' : v.label}</li>
      ))}
    </ul>
  )
}

function Filter({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cx(
        'h-9 rounded-control border bg-surface px-2.5 text-support focus:border-brand focus:outline-none',
        value !== 'all' ? 'border-brand/50 font-medium text-brand-deep' : 'border-line text-ink-2',
      )}
    >
      {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  )
}

function RoomTable({ rooms, onSelect }: { rooms: Room[]; onSelect: (r: Room) => void }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-panel border border-line bg-surface">
      <table className="w-full min-w-[760px] text-left text-support">
        <thead className="text-caption text-ink-3">
          <tr className="border-b border-line">
            {['Room', 'Category', 'Occupancy', 'Guest', 'Housekeeping', 'Maintenance', 'Rate'].map((h, i) => (
              <th key={h} className={cx('px-4 py-2.5 font-medium', i === 6 && 'text-right')}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rooms.map((r) => (
            <tr key={r.number} onClick={() => onSelect(r)} className="cursor-pointer border-b border-line-soft last:border-0 hover:bg-canvas">
              <td className="num px-4 py-2.5 font-semibold">{r.number}</td>
              <td className="px-4 py-2.5 text-ink-2">{r.category}</td>
              <td className="px-4 py-2.5">{r.outOfService ? <StatusBadge tone="neutral">Unavailable</StatusBadge> : r.occupied ? <StatusBadge tone="info" icon={User}>Occupied</StatusBadge> : <StatusBadge tone="neutral">Vacant</StatusBadge>}</td>
              <td className="px-4 py-2.5 text-ink-2">{r.guest ?? (r.arrivalGuest ? <span className="text-resv">Arriving · {r.arrivalGuest}</span> : '—')}</td>
              <td className="px-4 py-2.5"><StatusBadge tone={HK[r.housekeeping].tone} icon={HK[r.housekeeping].icon}>{HK[r.housekeeping].label}</StatusBadge></td>
              <td className="px-4 py-2.5">{r.outOfService ? <StatusBadge tone="err" icon={Wrench}>Out of service</StatusBadge> : <span className="text-ink-3">Operational</span>}</td>
              <td className="num px-4 py-2.5 text-right">{inr(r.rate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function RoomDrawer({ room: r, onClose }: { room: Room; onClose: () => void }) {
  const h = HK[r.housekeeping]
  const arrival = ARRIVAL_LIST.find((a) => a.room === r.number)
  return (
    <>
      <motion.div
        className="fixed inset-0 z-40 bg-ink/20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
      />
      <motion.aside
        role="dialog"
        aria-label={`Room ${r.number}`}
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[400px] flex-col bg-surface shadow-overlay"
        initial={{ x: 40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 40, opacity: 0 }}
        transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
      >
        <div className="flex items-start justify-between border-b border-line p-5">
          <div>
            <h2 className="num text-section font-semibold">Room {r.number}</h2>
            <p className="text-support text-ink-2">{r.category} · Floor {r.floor} · <span className="num">{inr(r.rate)}</span>/night</p>
          </div>
          <button onClick={onClose} className="grid size-9 place-items-center rounded-control text-ink-3 hover:bg-canvas" aria-label="Close">
            <X className="size-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          <h3 className="text-caption font-medium text-ink-3">Status</h3>
          <dl className="mt-2 divide-y divide-line-soft text-support">
            <DRow label="Occupancy">{r.outOfService ? <StatusBadge tone="neutral">Unavailable</StatusBadge> : r.occupied ? <StatusBadge tone="info" icon={User}>Occupied</StatusBadge> : <StatusBadge tone="neutral">Vacant</StatusBadge>}</DRow>
            <DRow label="Reservation today">{arrival ? <StatusBadge tone="resv">Reserved · {arrival.eta}</StatusBadge> : <span className="text-ink-3">None</span>}</DRow>
            <DRow label="Housekeeping"><StatusBadge tone={h.tone} icon={h.icon}>{h.label}</StatusBadge></DRow>
            <DRow label="Maintenance">{r.outOfService ? <StatusBadge tone="err" icon={Wrench}>Out of service</StatusBadge> : <StatusBadge tone="ok">Operational</StatusBadge>}</DRow>
          </dl>

          {(r.guest || arrival) && (
            <>
              <h3 className="mt-6 text-caption font-medium text-ink-3">{r.guest ? 'In-house guest' : 'Arriving guest'}</h3>
              <div className="mt-2 rounded-control border border-line p-3">
                <div className="text-body font-medium">{r.guest ?? arrival!.guest}</div>
                <div className="text-caption text-ink-3">
                  {r.guest ? `Checks out ${r.checkout}` : `${arrival!.id} · ${arrival!.nights} nights · ${arrival!.source}`}
                </div>
              </div>
            </>
          )}

          {r.outOfService && (
            <div className="mt-6 rounded-control bg-err-bg p-3 text-support text-err">
              {r.number === '207' ? 'MNT-118 · AC compressor failure, part expected 15 Nov.' : 'MNT-121 · Bathroom leak under repair, plumber on site.'}
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2 border-t border-line p-4">
          {r.occupied ? (
            <>
              <Act icon={LogOut} label="Check out" primary />
              <Act icon={ArrowRightLeft} label="Move room" />
              <Act icon={BedDouble} label="Add extra bed" />
              <Act icon={Sparkles} label="Request service" />
            </>
          ) : r.outOfService ? (
            <>
              <Act icon={Wrench} label="Open ticket" primary />
              <Act icon={CheckCircle2} label="Return to service" />
            </>
          ) : (
            <>
              <Act icon={User} label={arrival ? 'Check in' : 'Walk-in'} primary disabled={r.housekeeping !== 'inspected'} />
              <Act icon={Sparkles} label={r.housekeeping === 'clean' ? 'Mark inspected' : 'Assign cleaning'} />
              <Act icon={Ban} label="Block room" />
              <Act icon={Wrench} label="Report issue" />
            </>
          )}
        </div>
        {!r.occupied && !r.outOfService && r.housekeeping !== 'inspected' && (
          <p className="px-4 pb-4 text-caption text-ink-3">Check-in opens once housekeeping marks the room inspected.</p>
        )}
      </motion.aside>
    </>
  )
}

function DRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <dt className="text-ink-2">{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}

function Act({ icon: Icon, label, primary, disabled }: { icon: typeof User; label: string; primary?: boolean; disabled?: boolean }) {
  return (
    <button
      disabled={disabled}
      className={cx(
        'flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-control text-support font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50',
        primary ? 'bg-brand text-white hover:bg-brand-hover' : 'border border-line text-ink hover:bg-canvas',
      )}
    >
      <Icon className="size-4" /> {label}
    </button>
  )
}
