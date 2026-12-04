import React, { useState } from 'react'
import {
  ShoppingBag, Search, Plus, Minus, Send, ChefHat, Printer, Trash2, CheckCircle2,
  Clock, UtensilsCrossed, Ban, AlertTriangle, History, ClipboardList,
} from 'lucide-react'
import { usePms } from '../shared/state/PmsContext'
import {
  ContentCard, EmptyState, Modal, PageContainer, PageHeader,
  StatusBadge, TableContainer,
} from '../shared/components/LayoutKit'
import { cx, inr } from '../shared/lib/format'
import type { CanteenCategory, KotOrder, KotOrderItem, KotStatus, OrderType, PaymentMethod } from '../types/pms'

const FOOD_CATS: ('All' | CanteenCategory)[] = [
  'All', 'Tea & Coffee', 'Breakfast', 'Snacks', 'Beverages', 'Lunch', 'Dinner', 'Water', 'Other Items',
]

export function NewOrderPosPage() {
  const { state, createKotOrder, addKotItemsToOrder, notify } = usePms()
  const [cat, setCat] = useState<'All' | CanteenCategory>('All')
  const [q, setQ] = useState('')
  const [orderType, setOrderType] = useState<OrderType>('Room Service')
  const [roomNumber, setRoomNumber] = useState('')
  const [counterRef, setCounterRef] = useState('Counter #1')
  const [notes, setNotes] = useState('')
  const [discount, setDiscount] = useState(0)
  const [payNow, setPayNow] = useState<'' | PaymentMethod>('')
  const [attachOrderId, setAttachOrderId] = useState('')
  const [cart, setCart] = useState<Omit<KotOrderItem, 'id'>[]>([])

  const occupiedRooms = state.rooms.filter((r) => r.occupancyStatus === 'Occupied')
  const effectiveRoom = roomNumber || occupiedRooms[0]?.number || ''
  const openOrders = state.kotOrders.filter((o) => !['Delivered', 'Cancelled'].includes(o.status))

  const menuItems = state.menu.filter(
    (m) => (cat === 'All' || m.category === cat) && (!q || `${m.name} ${m.code}`.toLowerCase().includes(q.toLowerCase())),
  )

  const addItem = (m: typeof state.menu[number]) => {
    if (!m.available) {
      notify('err', 'Item unavailable', `${m.name} is currently out of stock.`)
      return
    }
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.menuItemId === m.id && !i.complimentary)
      if (idx > -1) return prev.map((it, i) => (i === idx ? { ...it, qty: it.qty + 1 } : it))
      return [...prev, { menuItemId: m.id, name: m.name, qty: 1, unitPrice: m.price, taxPct: m.taxPct }]
    })
  }

  const updateQty = (idx: number, delta: number) => {
    setCart((prev) => prev.map((it, i) => (i === idx ? { ...it, qty: it.qty + delta } : it)).filter((it) => it.qty > 0))
  }

  const toggleComp = (idx: number) => {
    setCart((prev) => prev.map((it, i) => (i === idx ? { ...it, complimentary: !it.complimentary } : it)))
  }

  const subtotal = cart.reduce((s, i) => s + (i.complimentary ? 0 : i.qty * i.unitPrice), 0)
  const netSub = Math.max(0, subtotal - discount)
  const tax = Math.round(netSub * (state.hotel.gstCanteenPct / 100))

  const handleGenerateKot = () => {
    if (attachOrderId) {
      addKotItemsToOrder(attachOrderId, cart, notes)
      setCart([]); setNotes(''); setAttachOrderId('')
      return
    }
    const res = createKotOrder({
      orderType,
      roomNumber: orderType === 'Room Service' ? effectiveRoom : undefined,
      counterRef: orderType === 'Room Service' ? `Room ${effectiveRoom}` : counterRef,
      items: cart,
      notes,
      discountAmount: discount,
      payNowMethod: orderType !== 'Room Service' && payNow ? payNow : undefined,
    })
    if (res.ok) {
      setCart([]); setNotes(''); setDiscount(0)
    } else if (res.error) {
      notify('err', 'Cannot generate KOT', res.error)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Canteen', 'New Order']}
        title="Canteen POS"
        description="Fast order entry with room service folio posting, direct sales & KOT generation"
      />

      {!state.hotel.kotPrinterOnline && (
        <div className="flex items-center gap-2 rounded-[8px] border border-warn/40 bg-warn-bg px-4 py-2.5 text-[13px] text-warn">
          <AlertTriangle className="size-4 shrink-0" />
          <span>KOT Printer ({state.hotel.kotPrinterName}) is offline — orders will queue digitally on Kitchen Display.</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search food item or code…" className="h-10 w-full rounded-[8px] border border-line bg-surface pl-9 pr-3 text-[13px]" />
            </label>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {FOOD_CATS.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={cx('h-9 rounded-[8px] px-3 text-[12px] font-medium transition-colors', cat === c ? 'bg-brand text-white' : 'border border-line bg-surface text-ink-2 hover:bg-canvas')}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {menuItems.map((m) => (
              <button
                key={m.id}
                onClick={() => addItem(m)}
                disabled={!m.available}
                className={cx(
                  'flex flex-col justify-between rounded-[12px] border p-4 text-left transition-colors',
                  m.available ? 'border-line bg-surface hover:border-brand/50 hover:bg-brand-light/30' : 'cursor-not-allowed border-dashed border-line bg-canvas opacity-60',
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[14px] font-semibold text-ink">{m.name}</div>
                    <div className="text-[11px] text-ink-3">{m.code} · {m.category} · {m.unit}</div>
                  </div>
                  <span className={cx('mt-1 size-2.5 shrink-0 rounded-full', m.veg ? 'bg-ok' : 'bg-err')} />
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="num text-[14px] font-semibold text-brand">{inr(m.price)}</span>
                  {!m.available && <StatusBadge tone="err">Unavailable</StatusBadge>}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Active Order Cart */}
        <ContentCard title="Active Order & KOT Panel" className="flex flex-col justify-between">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {(['Room Service', 'Direct Sale', 'Dine-in', 'Takeaway'] as const).map((ot) => (
                <button
                  key={ot}
                  onClick={() => { setOrderType(ot); setAttachOrderId('') }}
                  className={cx('h-9 rounded-[8px] text-[12px] font-medium transition-colors', orderType === ot ? 'bg-brand text-white' : 'border border-line bg-canvas text-ink-2')}
                >
                  {ot}
                </button>
              ))}
            </div>

            {orderType === 'Room Service' ? (
              <select value={effectiveRoom} onChange={(e) => setRoomNumber(e.target.value)} className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]">
                {occupiedRooms.length === 0 ? <option value="">No occupied rooms</option> : occupiedRooms.map((r) => {
                  const bk = state.bookings.find((b) => b.id === r.activeBookingId)
                  return <option key={r.number} value={r.number}>Room {r.number} · {bk?.customerName}</option>
                })}
              </select>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <input value={counterRef} onChange={(e) => setCounterRef(e.target.value)} placeholder="Table / Counter ref" className="h-10 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
                <select value={payNow} onChange={(e) => setPayNow(e.target.value as any)} className="h-10 rounded-[8px] border border-line bg-canvas px-2.5 text-[12px]">
                  <option value="">Pay later / Open</option>
                  {state.hotel.enabledPaymentMethods.filter((m) => m !== 'Credit / Pay Later').map((m) => <option key={m} value={m}>Settle: {m}</option>)}
                </select>
              </div>
            )}

            {openOrders.length > 0 && (
              <select value={attachOrderId} onChange={(e) => setAttachOrderId(e.target.value)} className="h-9 w-full rounded-[8px] border border-line bg-canvas px-2.5 text-[12px]">
                <option value="">Create new KOT</option>
                {openOrders.map((o) => <option key={o.id} value={o.id}>Add to {o.kotNumber} ({o.counterRef})</option>)}
              </select>
            )}

            <div className="max-h-60 space-y-2 overflow-y-auto border-y border-line-soft py-3">
              {cart.length === 0 ? (
                <div className="py-8 text-center text-[13px] text-ink-3">Select food items on the left.</div>
              ) : cart.map((c, idx) => (
                <div key={`${c.menuItemId}-${idx}`} className="flex items-center justify-between gap-2 rounded-[8px] border border-line-soft p-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-medium text-ink">{c.name}</div>
                    <div className="flex items-center gap-2 text-[11px] text-ink-3">
                      <span className="num">{inr(c.unitPrice)}</span>
                      <button onClick={() => toggleComp(idx)} className={cx('underline', c.complimentary && 'font-semibold text-brand')}>
                        {c.complimentary ? 'Complimentary' : 'Make comp'}
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => updateQty(idx, -1)} className="grid size-7 place-items-center rounded border border-line hover:bg-canvas"><Minus className="size-3" /></button>
                    <span className="num w-6 text-center text-[13px] font-semibold">{c.qty}</span>
                    <button onClick={() => updateQty(idx, 1)} className="grid size-7 place-items-center rounded border border-line hover:bg-canvas"><Plus className="size-3" /></button>
                  </div>
                  <div className="num w-14 text-right text-[13px] font-semibold">{c.complimentary ? '₹0' : inr(c.qty * c.unitPrice)}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Special instructions…" className="col-span-2 h-9 rounded-[8px] border border-line bg-canvas px-3 text-[12px]" />
              <input type="number" min={0} value={discount} onChange={(e) => setDiscount(Number(e.target.value))} placeholder="Disc ₹" className="num h-9 rounded-[8px] border border-line bg-canvas px-2.5 text-[12px]" />
            </div>

            <div className="space-y-1 text-[13px]">
              <div className="flex justify-between text-ink-2"><span>Subtotal</span><span className="num">{inr(netSub)}</span></div>
              <div className="flex justify-between text-ink-2"><span>GST ({state.hotel.gstCanteenPct}%)</span><span className="num">{inr(tax)}</span></div>
              <div className="flex justify-between text-[15px] font-semibold text-ink"><span>Total</span><span className="num">{inr(netSub + tax)}</span></div>
            </div>

            <button
              disabled={cart.length === 0}
              onClick={handleGenerateKot}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-brand text-[14px] font-medium text-white hover:bg-brand-hover disabled:opacity-50"
            >
              <Send className="size-4" /> {attachOrderId ? 'Add Items to Existing KOT' : 'Generate KOT'}
            </button>
          </div>
        </ContentCard>
      </div>
    </PageContainer>
  )
}

export function ActiveOrdersPage() {
  const { state, updateKotStatus, cancelKotItem, reprintKot } = usePms()
  const [cancelTarget, setCancelTarget] = useState<{ orderId: string; itemId: string; name: string } | null>(null)
  const [reason, setReason] = useState('')
  const active = state.kotOrders.filter((o) => !['Delivered', 'Cancelled'].includes(o.status))

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Canteen', 'Active Orders']}
        title="Active Canteen Orders"
        description="Track KOT lifecycle, reprint duplicate copies without duplicating charges, or cancel items with reason"
      />

      {active.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No active canteen orders" description="Orders generated from Canteen POS appear here." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {active.map((o) => {
            const total = o.items.filter((i) => !i.cancelled && !i.complimentary).reduce((s, i) => s + i.qty * i.unitPrice, 0)
            return (
              <ContentCard
                key={o.id}
                title={`${o.kotNumber} · ${o.counterRef}`}
                subtitle={`${o.orderNumber} · ${o.orderType} · Ordered by ${o.orderedBy} at ${o.createdAt}`}
                action={<StatusBadge tone={o.status === 'Ready' ? 'ok' : o.status === 'Preparing' ? 'warn' : 'info'}>{o.status}</StatusBadge>}
              >
                <ul className="divide-y divide-line-soft text-[13px]">
                  {o.items.map((it) => (
                    <li key={it.id} className="flex items-center justify-between gap-2 py-2">
                      <div className={cx(it.cancelled && 'line-through text-ink-3')}>
                        <span className="num font-semibold">{it.qty}×</span> {it.name}
                        {it.complimentary && <span className="ml-1.5 text-[11px] font-medium text-brand">(Comp)</span>}
                        {it.cancelled && <span className="ml-1.5 text-[11px] text-err">Cancelled: {it.cancelReason}</span>}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="num font-medium">{it.complimentary ? '₹0' : inr(it.qty * it.unitPrice)}</span>
                        {!it.cancelled && (
                          <button onClick={() => { setCancelTarget({ orderId: o.id, itemId: it.id, name: it.name }); setReason('') }} className="text-err hover:underline" title="Cancel item">
                            <Trash2 className="size-3.5" />
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
                {o.notes && <div className="mt-2 rounded bg-warn-bg px-3 py-1.5 text-[12px] text-warn">Note: {o.notes}</div>}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line-soft pt-3">
                  <div className="num text-[14px] font-semibold">
                    {inr(total)} {o.postedToFolio && <span className="ml-1 text-[11px] font-medium text-brand">· Posted to Folio</span>}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => reprintKot(o.id)} className="flex h-8 items-center gap-1 rounded-[8px] border border-line px-2.5 text-[12px] font-medium hover:bg-canvas">
                      <Printer className="size-3.5" /> Reprint ({o.reprintCount})
                    </button>
                    {o.status === 'Ready' && (
                      <button onClick={() => updateKotStatus(o.id, 'Delivered')} className="h-8 rounded-[8px] bg-brand px-3 text-[12px] font-medium text-white">Mark Delivered</button>
                    )}
                  </div>
                </div>
              </ContentCard>
            )
          })}
        </div>
      )}

      <Modal open={!!cancelTarget} onClose={() => setCancelTarget(null)} title={`Cancel ${cancelTarget?.name}`}>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (cancelTarget) cancelKotItem(cancelTarget.orderId, cancelTarget.itemId, reason || 'Customer cancelled')
            setCancelTarget(null)
          }}
          className="space-y-4"
        >
          <input required placeholder="Mandatory cancellation reason *" value={reason} onChange={(e) => setReason(e.target.value)} className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCancelTarget(null)} className="h-10 rounded-[8px] border border-line px-4 text-[13px]">Keep</button>
            <button type="submit" className="h-10 rounded-[8px] bg-err px-4 text-[13px] font-medium text-white">Confirm Cancellation</button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  )
}

/** Section 18: Kitchen Display System with status columns & prep timers (no guest PII/billing) */
export function KitchenKotPage() {
  const { state, updateKotStatus, reprintKot } = usePms()
  const cols: { status: KotStatus; title: string; next?: KotStatus; btnLabel?: string }[] = [
    { status: 'New', title: 'New KOTs', next: 'Accepted', btnLabel: 'Accept' },
    { status: 'Accepted', title: 'Accepted', next: 'Preparing', btnLabel: 'Start Prep' },
    { status: 'Preparing', title: 'Preparing', next: 'Ready', btnLabel: 'Mark Ready' },
    { status: 'Ready', title: 'Ready for Pickup', next: 'Delivered', btnLabel: 'Handed Over' },
  ]

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Canteen', 'Kitchen / KOT']}
        title="Kitchen Display System (KDS)"
        description="Live KOT status columns & timers · customer identity documents and payment details are restricted"
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cols.map((col) => {
          const list = state.kotOrders.filter((k) => k.status === col.status)
          return (
            <div key={col.status} className="rounded-[12px] border border-line bg-surface p-4">
              <div className="mb-3 flex items-center justify-between border-b border-line pb-2">
                <span className="text-[14px] font-semibold text-ink">{col.title}</span>
                <span className="num rounded-full bg-canvas px-2 py-0.5 text-[12px] font-semibold text-ink-2">{list.length}</span>
              </div>
              <div className="space-y-3">
                {list.length === 0 ? (
                  <p className="py-8 text-center text-[12px] text-ink-3">Empty</p>
                ) : list.map((k) => (
                  <div key={k.id} className="rounded-[10px] border border-line bg-canvas p-3.5 space-y-2.5">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="num text-[14px] font-semibold text-ink">{k.kotNumber}</div>
                        <div className="text-[12px] font-semibold text-brand">{k.counterRef} · {k.orderType}</div>
                      </div>
                      <span className="num flex items-center gap-1 rounded bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-2">
                        <Clock className="size-3" /> {k.minsElapsed}m
                      </span>
                    </div>
                    <ul className="space-y-1 text-[13px]">
                      {k.items.map((it) => (
                        <li key={it.id} className={cx('flex items-start gap-2', it.cancelled && 'line-through text-err')}>
                          <span className="num rounded bg-surface px-1.5 font-semibold">{it.qty}×</span>
                          <span>{it.name}</span>
                        </li>
                      ))}
                    </ul>
                    {k.notes && <div className="rounded bg-warn-bg px-2 py-1 text-[11px] text-warn">{k.notes}</div>}
                    <div className="flex gap-2 pt-1">
                      <button onClick={() => reprintKot(k.id)} className="grid size-9 place-items-center rounded-[8px] border border-line bg-surface text-ink-2 hover:text-ink" title="Print KOT">
                        <Printer className="size-3.5" />
                      </button>
                      {col.next && (
                        <button onClick={() => updateKotStatus(k.id, col.next!)} className="h-9 flex-1 rounded-[8px] bg-brand text-[12px] font-medium text-white hover:bg-brand-hover">
                          {col.btnLabel}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </PageContainer>
  )
}

export function MenuManagementPage() {
  const { state, saveMenuItem, toggleMenuAvailability } = usePms()
  const [open, setOpen] = useState(false)
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [category, setCategory] = useState<CanteenCategory>('Snacks')
  const [price, setPrice] = useState(150)
  const [taxPct, setTaxPct] = useState(5)
  const [unit, setUnit] = useState('Plate')
  const [veg, setVeg] = useState(true)

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Canteen', 'Menu Management']}
        title="Food Menu Management"
        description="Configure food categories, pricing, GST rates & live item availability"
        primaryAction={<button onClick={() => setOpen(true)} className="flex h-10 items-center gap-2 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white"><Plus className="size-4" /> Add Menu Item</button>}
      />

      <TableContainer>
        <table className="w-full min-w-[760px] text-left text-[13px]">
          <thead className="border-b border-line bg-canvas text-[12px] text-ink-3">
            <tr><th className="px-4 py-3">Code</th><th className="px-3 py-3">Item</th><th className="px-3 py-3">Category</th><th className="px-3 py-3">Unit / Tax</th><th className="px-3 py-3 text-right">Price</th><th className="px-4 py-3 text-right">Availability</th></tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {state.menu.map((m) => (
              <tr key={m.id}>
                <td className="num px-4 py-3 font-medium text-ink-3">{m.code}</td>
                <td className="px-3 py-3"><div className="font-semibold text-ink">{m.name}</div><div className="text-[12px] text-ink-3">{m.description}</div></td>
                <td className="px-3 py-3">{m.category}</td>
                <td className="num px-3 py-3 text-ink-2">{m.unit} · {m.taxPct}% GST</td>
                <td className="num px-3 py-3 text-right font-semibold">{inr(m.price)}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => toggleMenuAvailability(m.id)} className={cx('inline-flex h-8 items-center gap-1.5 rounded-[8px] border px-3 text-[12px] font-medium', m.available ? 'border-ok/30 bg-ok-bg text-ok' : 'border-err/30 bg-err-bg text-err')}>
                    {m.available ? <CheckCircle2 className="size-3.5" /> : <Ban className="size-3.5" />}
                    {m.available ? 'Available' : 'Sold Out'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableContainer>

      <Modal open={open} onClose={() => setOpen(false)} title="Add Food Item">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            saveMenuItem({ code: code || 'ITEM', name, category, price, taxPct, unit, description: name, veg, available: true })
            setOpen(false); setName(''); setCode('')
          }}
          className="space-y-3"
        >
          <div className="grid grid-cols-3 gap-3">
            <input required placeholder="Code *" value={code} onChange={(e) => setCode(e.target.value)} className="h-10 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
            <input required placeholder="Item Name *" value={name} onChange={(e) => setName(e.target.value)} className="col-span-2 h-10 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select value={category} onChange={(e) => setCategory(e.target.value as CanteenCategory)} className="h-10 rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]">
              {FOOD_CATS.filter((c) => c !== 'All').map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="Unit (Plate/Cup)" className="h-10 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
            <input type="number" min={1} value={price} onChange={(e) => setPrice(Number(e.target.value))} placeholder="Price ₹" className="num h-10 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
            <input type="number" min={0} value={taxPct} onChange={(e) => setTaxPct(Number(e.target.value))} placeholder="GST %" className="num h-10 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          </div>
          <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked={veg} onChange={(e) => setVeg(e.target.checked)} className="accent-brand" /> Vegetarian</label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-[8px] border border-line px-4 text-[13px]">Cancel</button>
            <button type="submit" className="h-10 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white">Save Dish</button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  )
}

export function OrderHistoryPage() {
  const { state, reprintKot } = usePms()
  return (
    <PageContainer>
      <PageHeader breadcrumbs={['Canteen', 'Order History']} title="KOT & Order History" description="Complete chronological canteen & room service order archive" />
      <TableContainer>
        <table className="w-full min-w-[780px] text-left text-[13px]">
          <thead className="border-b border-line bg-canvas text-[12px] text-ink-3">
            <tr><th className="px-4 py-3">KOT / Order #</th><th className="px-3 py-3">Ref</th><th className="px-3 py-3">Type</th><th className="px-3 py-3">Items</th><th className="px-3 py-3">Status</th><th className="px-4 py-3 text-right">Reprint</th></tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {state.kotOrders.map((o) => (
              <tr key={o.id}>
                <td className="num px-4 py-3 font-semibold">{o.kotNumber} <span className="block text-[11px] font-normal text-ink-3">{o.orderNumber} · {o.createdAt}</span></td>
                <td className="px-3 py-3 font-medium">{o.counterRef}</td>
                <td className="px-3 py-3 text-ink-2">{o.orderType}</td>
                <td className="px-3 py-3 text-[12px]">{o.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}</td>
                <td className="px-3 py-3"><StatusBadge tone={o.status === 'Delivered' ? 'ok' : o.status === 'Cancelled' ? 'err' : 'info'}>{o.status}</StatusBadge></td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => reprintKot(o.id)} className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-line px-2.5 text-[12px] hover:bg-canvas">
                    <Printer className="size-3.5" /> Copy ({o.reprintCount})
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableContainer>
    </PageContainer>
  )
}
