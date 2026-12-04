import React, { useState } from 'react'
import {
  FileText, Building2, CreditCard, TrendingUp, ReceiptIndianRupee, AlertCircle, Lock,
  Unlock, Printer, Share2, Plus, CheckCircle2, XCircle, RotateCcw, Camera,
} from 'lucide-react'
import { usePms } from '../shared/state/PmsContext'
import { canPerformAction } from '../shared/lib/permissions'
import {
  ContentCard, Modal, PageContainer, PageHeader, StatKpiCard, StatusBadge, TableContainer,
} from '../shared/components/LayoutKit'
import { cx, inr } from '../shared/lib/format'
import type { ExpenseCategory, IncomeCategory, Invoice, PaymentMethod } from '../types/pms'

const EXPENSE_CATS: ExpenseCategory[] = [
  'Electricity', 'Water', 'Rent', 'Staff Salary', 'Canteen Purchase', 'Milk',
  'Tea and Coffee Supplies', 'Grocery', 'Kitchen Gas', 'Cleaning Materials',
  'Room Maintenance', 'Internet', 'Transportation', 'Miscellaneous',
]

export function InvoicePrintModal({
  invoice,
  onClose,
  isProforma = false,
}: {
  invoice: Invoice | null
  onClose: () => void
  isProforma?: boolean
}) {
  const { state, notify } = usePms()
  const [printMode, setPrintMode] = useState<'A4' | 'Thermal'>('A4')

  if (!invoice) return null
  const halfTax = Math.round(invoice.taxAmount / 2)
  const otherHalfTax = invoice.taxAmount - halfTax

  return (
    <Modal
      open={!!invoice}
      onClose={onClose}
      title={`${isProforma ? 'Running Bill Preview' : 'Invoice'} · ${invoice.invoiceNumber}`}
      subtitle={`${state.hotel.hotelName}${state.hotel.gstin ? ` · GSTIN ${state.hotel.gstin}` : ''}`}
      maxWidth={printMode === 'Thermal' ? 'max-w-sm' : 'max-w-2xl'}
    >
      <div className="space-y-4 text-[13px] text-ink">
        {/* Interactive Print Toolbar — hidden during window.print() */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPrintMode('A4')}
              className={cx(
                'h-9 rounded-[10px] px-3 text-[12px] font-semibold transition-colors',
                printMode === 'A4' ? 'bg-brand text-white' : 'border border-line bg-surface text-ink-2 hover:bg-canvas',
              )}
            >
              A4 GST Invoice
            </button>
            <button
              type="button"
              onClick={() => setPrintMode('Thermal')}
              className={cx(
                'h-9 rounded-[10px] px-3 text-[12px] font-semibold transition-colors',
                printMode === 'Thermal' ? 'bg-brand text-white' : 'border border-line bg-surface text-ink-2 hover:bg-canvas',
              )}
            >
              Thermal 80mm
            </button>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => notify('info', 'Shared via WhatsApp/Email', `${invoice.invoiceNumber} sent to ${invoice.customerMobile}`)}
              className="flex h-9 items-center gap-1.5 rounded-[10px] border border-line bg-surface px-3 text-[12px] font-semibold text-ink hover:bg-canvas"
            >
              <Share2 className="size-3.5" /> Share
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex h-9 items-center gap-1.5 rounded-[10px] bg-brand px-4 text-[12px] font-semibold text-white shadow-[0_6px_16px_-4px_rgba(108,92,231,0.45)] hover:bg-brand-hover"
            >
              <Printer className="size-3.5" /> Print Bill
            </button>
          </div>
        </div>

        {/* Printable Sheet */}
        <div className={cx('rounded-[12px] border border-line bg-surface', printMode === 'Thermal' ? 'p-4 text-[12px]' : 'p-6')}>
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
            <div>
              <h3 className="text-[18px] font-bold text-ink">{state.hotel.hotelName}</h3>
              <p className="mt-0.5 text-[12px] text-ink-2">{state.hotel.address}</p>
              <p className="num text-[12px] text-ink-2">
                Ph: {state.hotel.contactNumber} · {state.hotel.email}
              </p>
              {state.hotel.gstin && (
                <p className="num mt-1 text-[12px] font-semibold text-brand">Hotel GSTIN: {state.hotel.gstin}</p>
              )}
            </div>
            <div className="text-right">
              <span className="inline-block rounded-full bg-brand-light px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-brand">
                {isProforma ? 'Proforma / Running Bill' : invoice.isGstInvoice ? 'Tax Invoice (GST)' : 'Hotel Bill'}
              </span>
              <div className="num mt-1.5 text-[15px] font-bold text-ink">{invoice.invoiceNumber}</div>
              <div className="num text-[11px] text-ink-3">Date: {invoice.createdAt}</div>
            </div>
          </div>

          <div className="mt-4 grid gap-3 rounded-[10px] border border-line-soft bg-canvas/70 p-3.5 sm:grid-cols-2">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-ink-3">Bill To</div>
              <div className="mt-0.5 font-semibold text-ink">{invoice.companyName ?? invoice.customerName}</div>
              {invoice.companyName && (
                <div className="text-[12px] text-ink-2">Guest: {invoice.customerName}</div>
              )}
              <div className="num text-[12px] text-ink-2">Mobile: {invoice.customerMobile}</div>
              {invoice.companyGstin && (
                <div className="num mt-1 inline-block rounded bg-brand-light px-2 py-0.5 text-[11px] font-semibold text-brand">
                  Party GSTIN: {invoice.companyGstin}
                </div>
              )}
            </div>
            <div className="sm:text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-ink-3">Stay &amp; Folio Details</div>
              <div className="num mt-0.5 font-semibold text-ink">Room {invoice.roomNumber ?? 'Canteen'}</div>
              <div className="text-[12px] text-ink-2">{invoice.billingType} · {invoice.nights} Night(s)</div>
              {invoice.poReference && <div className="num text-[12px] text-ink-2">PO Ref: {invoice.poReference}</div>}
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-[10px] border border-line">
            <table className="w-full text-left">
              <thead className="bg-canvas text-[11px] font-bold uppercase tracking-wider text-ink-3">
                <tr>
                  <th className="px-3.5 py-2.5">Particulars</th>
                  <th className="px-3.5 py-2.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                <tr>
                  <td className="px-3.5 py-2.5">Room Accommodation ({invoice.nights} nights)</td>
                  <td className="num px-3.5 py-2.5 text-right font-medium">{inr(invoice.roomRentTotal)}</td>
                </tr>
                {invoice.canteenTotal > 0 && (
                  <tr>
                    <td className="px-3.5 py-2.5">Canteen &amp; Kitchen Orders (KOT)</td>
                    <td className="num px-3.5 py-2.5 text-right font-medium">{inr(invoice.canteenTotal)}</td>
                  </tr>
                )}
                {invoice.extraChargesTotal > 0 && (
                  <tr>
                    <td className="px-3.5 py-2.5">Extra Guest / Misc. Folio Charges</td>
                    <td className="num px-3.5 py-2.5 text-right font-medium">{inr(invoice.extraChargesTotal)}</td>
                  </tr>
                )}
                {invoice.discountTotal > 0 && (
                  <tr className="text-ok">
                    <td className="px-3.5 py-2.5">Approved Discount</td>
                    <td className="num px-3.5 py-2.5 text-right font-medium">– {inr(invoice.discountTotal)}</td>
                  </tr>
                )}
                <tr className="bg-canvas/40">
                  <td className="px-3.5 py-2 font-medium text-ink-2">Taxable Subtotal</td>
                  <td className="num px-3.5 py-2 text-right font-semibold">{inr(invoice.taxableAmount)}</td>
                </tr>
                {invoice.isGstInvoice && invoice.taxAmount > 0 && (
                  <>
                    <tr>
                      <td className="px-3.5 py-2 text-ink-2">CGST</td>
                      <td className="num px-3.5 py-2 text-right font-medium">{inr(halfTax)}</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2 text-ink-2">SGST</td>
                      <td className="num px-3.5 py-2 text-right font-medium">{inr(otherHalfTax)}</td>
                    </tr>
                  </>
                )}
                <tr className="bg-brand-light/50 text-[15px] font-bold text-ink">
                  <td className="px-3.5 py-3">Grand Total</td>
                  <td className="num px-3.5 py-3 text-right">{inr(invoice.totalAmount)}</td>
                </tr>
                <tr className="text-ok">
                  <td className="px-3.5 py-2.5">Advance &amp; Payments Received</td>
                  <td className="num px-3.5 py-2.5 text-right font-semibold">– {inr(invoice.advanceApplied + invoice.paymentsApplied)}</td>
                </tr>
                <tr className={cx('font-bold', invoice.balanceDue > 0 ? 'text-warn' : 'text-ok')}>
                  <td className="px-3.5 py-2.5">Balance {invoice.balanceDue > 0 ? 'Payable' : 'Settled'}</td>
                  <td className="num px-3.5 py-2.5 text-right">{inr(invoice.balanceDue)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {invoice.creditNotes.length > 0 && (
            <div className="mt-3 rounded-[10px] bg-warn-bg p-3 text-[12px] text-warn">
              Credit Notes: {invoice.creditNotes.map((cn) => `${cn.id} (${inr(cn.amount)}: ${cn.reason})`).join('; ')}
            </div>
          )}

          <div className="mt-5 flex items-end justify-between border-t border-line-soft pt-4 text-[11px] text-ink-3">
            <div>
              <div>Thank you for staying with {state.hotel.hotelName}.</div>
              <div>Computer-generated hotel folio invoice.</div>
            </div>
            <div className="text-right">
              <div className="h-6" />
              <div className="border-t border-line px-3 pt-1 font-semibold text-ink-2">Authorised Signatory</div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  )
}

export function BillingInvoicesPage() {
  const { state, getBookingFinancials, issueRefundOrCreditNote } = usePms()
  const [previewInv, setPreviewInv] = useState<{ invoice: Invoice; isProforma: boolean } | null>(null)
  const [refundInv, setRefundInv] = useState<Invoice | null>(null)
  const [rfdAmt, setRfdAmt] = useState(500)
  const [rfdReason, setRfdReason] = useState('')
  const [rfdMethod, setRfdMethod] = useState<PaymentMethod>('UPI')

  const activeStays = state.bookings.filter((b) => b.status === 'Checked-in')
  const totalBilled = state.invoices.reduce((s, i) => s + i.totalAmount, 0)
  const totalGst = state.invoices.reduce((s, i) => s + i.taxAmount, 0)
  const totalPending = state.invoices.reduce((s, i) => s + i.balanceDue, 0)

  const openRunningBill = (bookingId: string) => {
    const b = state.bookings.find((x) => x.id === bookingId)
    if (!b) return
    const fin = getBookingFinancials(b.id)
    const comp = b.companyId ? state.companies.find((c) => c.id === b.companyId) : undefined
    const cust = state.customers.find((c) => c.id === b.customerId)
    const proforma: Invoice = {
      id: `PRO-${b.id}`,
      invoiceNumber: `PRO-${b.bookingNumber}`,
      bookingId: b.id,
      billingType: comp ? 'Company Bill' : 'Individual Bill',
      isGstInvoice: true,
      customerName: b.customerName,
      customerMobile: b.customerMobile,
      roomNumber: b.roomNumber,
      companyId: comp?.id,
      companyName: comp?.name ?? cust?.companyName,
      companyGstin: comp?.gstin ?? cust?.gstin,
      roomRentTotal: fin.roomRent,
      nights: b.nights,
      extraChargesTotal: fin.extraCharges,
      canteenTotal: fin.canteenTotal,
      discountTotal: fin.discounts,
      taxableAmount: fin.taxableAmount,
      taxAmount: fin.taxAmount,
      totalAmount: fin.grossTotal,
      advanceApplied: fin.advancePaid,
      paymentsApplied: fin.otherPayments,
      balanceDue: fin.balanceDue,
      status: 'Finalized',
      creditNotes: [],
      createdAt: `${state.hotel.businessDate} (Proforma)`,
    }
    setPreviewInv({ invoice: proforma, isProforma: true })
  }

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Finance', 'Billing & Invoices']}
        title="Billing & GST Invoices"
        description="Print GST tax bills, running stay proforma folios, company bills & issue credit notes"
      />

      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatKpiCard label="Total Invoices" value={state.invoices.length} icon={FileText} tone="brand" />
        <StatKpiCard label="Total Billed" value={inr(totalBilled)} icon={TrendingUp} tone="ok" />
        <StatKpiCard label="GST Collected" value={inr(totalGst)} icon={ReceiptIndianRupee} tone="info" />
        <StatKpiCard label="Balance Pending" value={inr(totalPending)} icon={AlertCircle} tone="warn" />
      </div>

      {activeStays.length > 0 && (
        <div className="mb-5 rounded-[16px] border border-brand-line bg-brand-light/40 p-4">
          <div className="mb-2.5 flex items-center justify-between">
            <div>
              <h3 className="text-[14px] font-semibold text-ink">In-House Running Bills (Instant Preview &amp; Print)</h3>
              <p className="text-[12px] text-ink-2">Print a proforma GST bill for any current guest right now without waiting for check-out.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {activeStays.map((b) => {
              const fin = getBookingFinancials(b.id)
              return (
                <button
                  key={b.id}
                  onClick={() => openRunningBill(b.id)}
                  className="inline-flex items-center gap-2 rounded-[10px] border border-brand-line bg-surface px-3.5 py-2 text-[12px] font-semibold text-ink transition-colors hover:border-brand hover:bg-brand-light"
                >
                  <Printer className="size-3.5 text-brand" />
                  <span>Room {b.roomNumber} · {b.customerName}</span>
                  <span className="num text-brand">{inr(fin.grossTotal)}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      <TableContainer>
        <table className="w-full min-w-[900px] text-left text-[13px]">
          <thead className="border-b border-line bg-canvas text-[12px] text-ink-3">
            <tr>
              <th className="px-4 py-3 font-medium">Invoice #</th>
              <th className="px-3 py-3 font-medium">Type &amp; Bill-To</th>
              <th className="px-3 py-3 font-medium">Room</th>
              <th className="px-3 py-3 text-right font-medium">Taxable + GST</th>
              <th className="px-3 py-3 text-right font-medium">Total</th>
              <th className="px-3 py-3 text-right font-medium">Balance</th>
              <th className="px-3 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {state.invoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-canvas/50">
                <td className="num px-4 py-3 font-semibold">{inv.invoiceNumber} {inv.isGstInvoice && <span className="ml-1 rounded bg-brand-light px-1.5 py-0.5 text-[10px] font-bold text-brand">GST</span>}</td>
                <td className="px-3 py-3">
                  <div className="font-medium text-ink">{inv.companyName ? `${inv.companyName} (${inv.customerName})` : inv.customerName}</div>
                  <div className="text-[12px] text-ink-3">{inv.billingType} {inv.companyGstin && `· GSTIN ${inv.companyGstin}`}</div>
                </td>
                <td className="num px-3 py-3">{inv.roomNumber ?? 'Canteen'}</td>
                <td className="num px-3 py-3 text-right text-ink-2">{inr(inv.taxableAmount)} + {inr(inv.taxAmount)}</td>
                <td className="num px-3 py-3 text-right font-semibold">{inr(inv.totalAmount)}</td>
                <td className={cx('num px-3 py-3 text-right font-semibold', inv.balanceDue > 0 ? 'text-warn' : 'text-ok')}>{inr(inv.balanceDue)}</td>
                <td className="px-3 py-3"><StatusBadge tone={inv.status === 'Finalized' ? 'ok' : inv.status === 'Credit Approved' ? 'warn' : 'info'}>{inv.status}</StatusBadge></td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-1.5">
                    <button onClick={() => setPreviewInv({ invoice: inv, isProforma: false })} className="inline-flex h-8 items-center gap-1 rounded-[10px] border border-brand-line bg-brand-light px-2.5 text-[12px] font-semibold text-brand hover:bg-brand hover:text-white"><Printer className="size-3.5" /> Print Bill</button>
                    <button onClick={() => { setRefundInv(inv); setRfdAmt(500); setRfdReason('') }} className="inline-flex h-8 items-center gap-1 rounded-[10px] border border-line px-2.5 text-[12px] font-medium hover:bg-canvas"><RotateCcw className="size-3.5" /> Credit Note</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableContainer>

      <InvoicePrintModal
        invoice={previewInv?.invoice ?? null}
        isProforma={previewInv?.isProforma ?? false}
        onClose={() => setPreviewInv(null)}
      />

      <Modal open={!!refundInv} onClose={() => setRefundInv(null)} title={`Issue Credit Note · ${refundInv?.invoiceNumber}`}>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (refundInv && issueRefundOrCreditNote(refundInv.id, rfdAmt, rfdReason, rfdMethod)) setRefundInv(null)
          }}
          className="space-y-3"
        >
          <input type="number" min={1} max={refundInv?.totalAmount} value={rfdAmt} onChange={(e) => setRfdAmt(Number(e.target.value))} className="num h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          <select value={rfdMethod} onChange={(e) => setRfdMethod(e.target.value as PaymentMethod)} className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]">
            <option value="UPI">UPI</option><option value="Cash">Cash</option><option value="Bank Transfer">Bank Transfer</option>
          </select>
          <input required placeholder="Credit note / refund reason *" value={rfdReason} onChange={(e) => setRfdReason(e.target.value)} className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setRefundInv(null)} className="h-10 rounded-[8px] border border-line px-4 text-[13px]">Cancel</button>
            <button type="submit" className="h-10 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white">Issue Credit Note</button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  )
}

export function CompanyProfilesPage() {
  const { state, saveCompany } = usePms()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [gstin, setGstin] = useState('')
  const [contact, setContact] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [terms, setTerms] = useState<'Immediate' | 'Net 15' | 'Net 30'>('Net 15')
  const [disc, setDisc] = useState(10)

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Administration', 'Company Profiles']}
        title="Company Billing Directory"
        description="Reusable corporate billing accounts, GSTINs, negotiated discounts & credit terms"
        primaryAction={<button onClick={() => setOpen(true)} className="flex h-10 items-center gap-2 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white"><Plus className="size-4" /> Add Company</button>}
      />

      <div className="grid gap-4 md:grid-cols-3">
        {state.companies.map((c) => (
          <ContentCard key={c.id} title={c.name} subtitle={`GSTIN ${c.gstin}`} action={<StatusBadge tone={c.active ? 'ok' : 'neutral'}>{c.paymentTerms}</StatusBadge>}>
            <div className="space-y-1.5 text-[13px] text-ink-2">
              <div>{c.address}</div>
              <div>Contact: <strong>{c.contactPerson}</strong> · <span className="num">{c.contactNumber}</span></div>
              <div>Negotiated Discount: <strong className="num text-brand">{c.negotiatedDiscountPct}%</strong></div>
            </div>
          </ContentCard>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add Company Profile">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            saveCompany({ name, address, gstin, contactPerson: contact, contactNumber: phone, email, paymentTerms: terms, negotiatedDiscountPct: disc, active: true })
            setOpen(false); setName(''); setGstin('')
          }}
          className="space-y-3"
        >
          <input required placeholder="Company Name *" value={name} onChange={(e) => setName(e.target.value)} className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          <input required placeholder="Billing Address *" value={address} onChange={(e) => setAddress(e.target.value)} className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="GSTIN *" value={gstin} onChange={(e) => setGstin(e.target.value)} className="num h-10 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
            <select value={terms} onChange={(e) => setTerms(e.target.value as any)} className="h-10 rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]">
              <option value="Immediate">Immediate</option><option value="Net 15">Net 15</option><option value="Net 30">Net 30</option>
            </select>
            <input required placeholder="Contact Person *" value={contact} onChange={(e) => setContact(e.target.value)} className="h-10 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
            <input required placeholder="Contact Phone *" value={phone} onChange={(e) => setPhone(e.target.value)} className="num h-10 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input type="email" placeholder="Billing Email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-10 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
            <input type="number" min={0} max={50} value={disc} onChange={(e) => setDisc(Number(e.target.value))} placeholder="Discount %" className="num h-10 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-[8px] border border-line px-4 text-[13px]">Cancel</button>
            <button type="submit" className="h-10 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white">Save Company</button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  )
}

export function PaymentsPage() {
  const { state, collectPayment, notify } = usePms()
  const [open, setOpen] = useState(false)
  const [bookingId, setBookingId] = useState('')
  const [amount, setAmount] = useState(1000)
  const [method, setMethod] = useState<PaymentMethod>('UPI')
  const [ref, setRef] = useState('')
  const [isAdv, setIsAdv] = useState(false)

  const activeStays = state.bookings.filter((b) => ['Confirmed', 'Checked-in'].includes(b.status))

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Finance', 'Payments']}
        title="Payment Collections"
        description="Configurable payment modes, advance/partial/split receipts & duplicate submission guard"
        primaryAction={<button onClick={() => { setBookingId(activeStays[0]?.id ?? ''); setOpen(true) }} className="flex h-10 items-center gap-2 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white"><Plus className="size-4" /> Record Payment</button>}
      />

      <TableContainer>
        <table className="w-full min-w-[840px] text-left text-[13px]">
          <thead className="border-b border-line bg-canvas text-[12px] text-ink-3">
            <tr><th className="px-4 py-3">TX #</th><th className="px-3 py-3">Customer / Room</th><th className="px-3 py-3">Method &amp; Ref</th><th className="px-3 py-3">Verification</th><th className="px-3 py-3">Status</th><th className="px-4 py-3 text-right">Amount</th></tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {state.payments.map((p) => (
              <tr key={p.id}>
                <td className="num px-4 py-3 font-semibold">{p.txNumber} {p.isAdvance && <StatusBadge tone="resv">Advance</StatusBadge>}</td>
                <td className="px-3 py-3"><div className="font-medium">{p.customerName}</div><div className="text-[12px] text-ink-3">{p.roomNumber ? `Room ${p.roomNumber}` : 'Direct'} · {p.receivedBy}</div></td>
                <td className="px-3 py-3 text-ink-2">{p.method} · <span className="num">{p.txReference}</span></td>
                <td className="px-3 py-3"><StatusBadge tone={p.verifiedOnline ? 'ok' : 'neutral'}>{p.verifiedOnline ? 'Verified Ref' : 'Manual Recorded'}</StatusBadge></td>
                <td className="px-3 py-3"><StatusBadge tone={p.status === 'Completed' ? 'ok' : p.status === 'Refunded' ? 'err' : 'warn'}>{p.status}</StatusBadge></td>
                <td className={cx('num px-4 py-3 text-right font-semibold', p.amount < 0 ? 'text-err' : 'text-ink')}>{inr(p.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableContainer>

      <Modal open={open} onClose={() => setOpen(false)} title="Collect / Record Payment">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const b = activeStays.find((x) => x.id === bookingId)
            const out = collectPayment({
              bookingId: b?.id, customerName: b?.customerName ?? 'Walk-in', roomNumber: b?.roomNumber,
              amount, method, txReference: ref || `REF-${Date.now().toString().slice(-5)}`, isAdvance: isAdv,
            })
            if (out.ok) { setOpen(false); setRef('') }
            else if (out.error) notify('err', 'Blocked', out.error)
          }}
          className="space-y-3"
        >
          <select value={bookingId} onChange={(e) => setBookingId(e.target.value)} className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]">
            {activeStays.map((b) => <option key={b.id} value={b.id}>{b.customerName} · Room {b.roomNumber} ({b.bookingNumber})</option>)}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} className="h-10 rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]">
              {state.hotel.enabledPaymentMethods.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <input type="number" min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="num h-10 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          </div>
          <input required placeholder="Transaction / UPI Reference #" value={ref} onChange={(e) => setRef(e.target.value)} className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked={isAdv} onChange={(e) => setIsAdv(e.target.checked)} className="accent-brand" /> Mark as Advance Deposit</label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-[8px] border border-line px-4 text-[13px]">Cancel</button>
            <button type="submit" className="h-10 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white">Record Payment</button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  )
}

export function IncomePage() {
  const { state, addManualIncome } = usePms()
  const [open, setOpen] = useState(false)
  const [category, setCategory] = useState<IncomeCategory>('Other Income')
  const [amount, setAmount] = useState(1500)
  const [method, setMethod] = useState<PaymentMethod>('Bank Transfer')
  const [ref, setRef] = useState('')
  const [desc, setDesc] = useState('')

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Finance', 'Income']}
        title="Income Management"
        description="Earned hotel revenue (automatically derived from rooms & canteen plus manual entries; advances excluded)"
        primaryAction={<button onClick={() => setOpen(true)} className="flex h-10 items-center gap-2 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white"><Plus className="size-4" /> Add Manual Income</button>}
      />

      <TableContainer>
        <table className="w-full min-w-[760px] text-left text-[13px]">
          <thead className="border-b border-line bg-canvas text-[12px] text-ink-3">
            <tr><th className="px-4 py-3">Date</th><th className="px-3 py-3">Category</th><th className="px-3 py-3">Description &amp; Ref</th><th className="px-3 py-3">Source</th><th className="px-4 py-3 text-right">Amount</th></tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {state.incomes.map((i) => (
              <tr key={i.id}>
                <td className="num px-4 py-3 text-ink-3">{i.date}</td>
                <td className="px-3 py-3 font-semibold">{i.category}</td>
                <td className="px-3 py-3"><div>{i.description}</div><div className="num text-[12px] text-ink-3">{i.paymentMethod} · {i.referenceNumber}</div></td>
                <td className="px-3 py-3"><StatusBadge tone={i.isAutomatic ? 'info' : 'neutral'}>{i.isAutomatic ? 'Auto-posted' : `Manual (${i.recordedBy})`}</StatusBadge></td>
                <td className="num px-4 py-3 text-right font-semibold text-ok">{inr(i.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableContainer>

      <Modal open={open} onClose={() => setOpen(false)} title="Record Manual Income">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            addManualIncome({ category, amount, paymentMethod: method, referenceNumber: ref || 'MANUAL-INC', description: desc })
            setOpen(false); setDesc(''); setRef('')
          }}
          className="space-y-3"
        >
          <select value={category} onChange={(e) => setCategory(e.target.value as IncomeCategory)} className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]">
            {(['Laundry Charges', 'Extra Bed Charges', 'Extra Person Charges', 'Cancellation Charges', 'Other Income'] as const).map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input type="number" min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="num h-10 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
            <select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} className="h-10 rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]">
              {state.hotel.enabledPaymentMethods.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <input required placeholder="Description *" value={desc} onChange={(e) => setDesc(e.target.value)} className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          <input placeholder="Reference #" value={ref} onChange={(e) => setRef(e.target.value)} className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-[8px] border border-line px-4 text-[13px]">Cancel</button>
            <button type="submit" className="h-10 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white">Save Income</button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  )
}

export function ExpensesPage() {
  const { state, currentRole, addExpense, decideExpense } = usePms()
  const [open, setOpen] = useState(false)
  const [catFilter, setCatFilter] = useState('all')
  const [category, setCategory] = useState<ExpenseCategory>('Canteen Purchase')
  const [amount, setAmount] = useState(500)
  const [method, setMethod] = useState<PaymentMethod>('Cash')
  const [paidTo, setPaidTo] = useState('')
  const [ref, setRef] = useState('')
  const [desc, setDesc] = useState('')
  const [attachment, setAttachment] = useState('')

  const canApprove = currentRole ? canPerformAction(currentRole, 'approve') : false
  const list = state.expenses.filter((e) => catFilter === 'all' || e.category === catFilter)

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Finance', 'Expenses']}
        title="Expense Management"
        description="Category-wise hotel expenses, receipt attachments & manager/accountant approval workflow"
        primaryAction={<button onClick={() => setOpen(true)} className="flex h-10 items-center gap-2 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white"><Plus className="size-4" /> Add Expense</button>}
        filters={
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="h-10 rounded-[8px] border border-line bg-surface px-3 text-[13px]">
            <option value="all">All Categories</option>
            {EXPENSE_CATS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        }
      />

      <TableContainer>
        <table className="w-full min-w-[840px] text-left text-[13px]">
          <thead className="border-b border-line bg-canvas text-[12px] text-ink-3">
            <tr><th className="px-4 py-3">Date</th><th className="px-3 py-3">Category &amp; Paid To</th><th className="px-3 py-3">Description &amp; Mode</th><th className="px-3 py-3">Status</th><th className="px-3 py-3 text-right">Amount</th><th className="px-4 py-3 text-right">Approval</th></tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {list.map((e) => (
              <tr key={e.id}>
                <td className="num px-4 py-3 text-ink-3">{e.date}</td>
                <td className="px-3 py-3"><div className="font-semibold">{e.category}</div><div className="text-[12px] text-ink-3">{e.paidTo}</div></td>
                <td className="px-3 py-3"><div>{e.description}</div><div className="text-[12px] text-ink-3">{e.paymentMethod} · {e.referenceNumber} {e.attachmentName && `· 📎 ${e.attachmentName}`}</div></td>
                <td className="px-3 py-3"><StatusBadge tone={e.approvalStatus === 'Approved' ? 'ok' : e.approvalStatus === 'Rejected' ? 'err' : 'warn'}>{e.approvalStatus}</StatusBadge></td>
                <td className="num px-3 py-3 text-right font-semibold">{inr(e.amount)}</td>
                <td className="px-4 py-3 text-right">
                  {e.approvalStatus === 'Pending' && canApprove ? (
                    <div className="inline-flex gap-1.5">
                      <button onClick={() => decideExpense(e.id, 'Approved')} className="inline-flex h-8 items-center gap-1 rounded-[8px] bg-ok px-2.5 text-[12px] font-medium text-white"><CheckCircle2 className="size-3.5" /> Approve</button>
                      <button onClick={() => decideExpense(e.id, 'Rejected')} className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-err/30 px-2.5 text-[12px] font-medium text-err"><XCircle className="size-3.5" /> Reject</button>
                    </div>
                  ) : <span className="text-[12px] text-ink-3">{e.approvedBy ? `By ${e.approvedBy}` : 'Pending'}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableContainer>

      <Modal open={open} onClose={() => setOpen(false)} title="Record Expense">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            addExpense({ category, amount, paymentMethod: method, paidTo, referenceNumber: ref || 'BILL-NEW', description: desc, attachmentName: attachment || undefined })
            setOpen(false); setPaidTo(''); setDesc(''); setRef('')
          }}
          className="space-y-3"
        >
          <select value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)} className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]">
            {EXPENSE_CATS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input type="number" min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value))} placeholder="Amount ₹" className="num h-10 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
            <select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} className="h-10 rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]">
              <option value="Cash">Cash</option><option value="UPI">UPI</option><option value="Bank Transfer">Bank Transfer</option><option value="Debit Card">Debit Card</option>
            </select>
          </div>
          <input required placeholder="Paid To (Vendor / Payee) *" value={paidTo} onChange={(e) => setPaidTo(e.target.value)} className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          <input required placeholder="Description *" value={desc} onChange={(e) => setDesc(e.target.value)} className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Bill / Reference #" value={ref} onChange={(e) => setRef(e.target.value)} className="h-10 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
            <button type="button" onClick={() => setAttachment(`receipt-${Date.now().toString().slice(-4)}.jpg`)} className="flex h-10 items-center justify-center gap-1.5 rounded-[8px] border border-line bg-canvas text-[12px] font-medium text-ink-2">
              <Camera className="size-4 text-brand" /> {attachment ? attachment : 'Attach / Capture Bill'}
            </button>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-[8px] border border-line px-4 text-[13px]">Cancel</button>
            <button type="submit" className="h-10 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white">Submit Expense</button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  )
}

export function OutstandingPaymentsPage() {
  const { state, getBookingFinancials, collectPayment } = usePms()
  const activeStays = state.bookings.filter((b) => b.status === 'Checked-in').map((b) => ({ b, fin: getBookingFinancials(b.id) })).filter((x) => x.fin.balanceDue > 0)
  const creditInvoices = state.invoices.filter((i) => i.balanceDue > 0)

  return (
    <PageContainer>
      <PageHeader breadcrumbs={['Finance', 'Outstanding Payments']} title="Outstanding Payments" description="Open guest folio balances and pending corporate/credit invoices" />
      <div className="grid gap-6 lg:grid-cols-2">
        <ContentCard title="In-house Guest Balances">
          <div className="divide-y divide-line-soft">
            {activeStays.length === 0 ? <p className="py-6 text-center text-[13px] text-ink-3">No pending guest balances.</p> : activeStays.map(({ b, fin }) => (
              <div key={b.id} className="flex items-center justify-between py-3">
                <div><div className="font-semibold">{b.customerName} · Room {b.roomNumber}</div><div className="num text-[12px] text-ink-3">Total {inr(fin.grossTotal)} · Paid {inr(fin.totalPaid)}</div></div>
                <div className="flex items-center gap-3">
                  <span className="num font-semibold text-warn">{inr(fin.balanceDue)}</span>
                  <button onClick={() => collectPayment({ bookingId: b.id, customerName: b.customerName, roomNumber: b.roomNumber, amount: fin.balanceDue, method: 'UPI', txReference: `SET-${b.roomNumber}`, isAdvance: false })} className="h-8 rounded-[8px] bg-brand px-3 text-[12px] font-medium text-white">Collect UPI</button>
                </div>
              </div>
            ))}
          </div>
        </ContentCard>

        <ContentCard title="Credit / Unpaid Invoices">
          <div className="divide-y divide-line-soft">
            {creditInvoices.length === 0 ? <p className="py-6 text-center text-[13px] text-ink-3">No unpaid finalized invoices.</p> : creditInvoices.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between py-3">
                <div><div className="num font-semibold">{inv.invoiceNumber} · {inv.companyName ?? inv.customerName}</div><div className="text-[12px] text-ink-3">{inv.billingType}</div></div>
                <div className="flex items-center gap-3">
                  <span className="num font-semibold text-err">{inr(inv.balanceDue)}</span>
                  <button onClick={() => collectPayment({ invoiceId: inv.id, bookingId: inv.bookingId, customerName: inv.companyName ?? inv.customerName, roomNumber: inv.roomNumber, amount: inv.balanceDue, method: 'Bank Transfer', txReference: `INV-${inv.invoiceNumber}`, isAdvance: false })} className="h-8 rounded-[8px] bg-brand px-3 text-[12px] font-medium text-white">Settle Bank</button>
                </div>
              </div>
            ))}
          </div>
        </ContentCard>
      </div>
    </PageContainer>
  )
}

export function DailyClosingPage() {
  const { state, currentRole, metrics, executeDailyClosing, reopenBusinessDate, notify } = usePms()
  const today = state.hotel.businessDate
  const todaysPay = state.payments.filter((p) => p.createdAt.startsWith(today) && p.status === 'Completed')
  const cashIn = todaysPay.filter((p) => p.method === 'Cash').reduce((s, p) => s + p.amount, 0)
  const upiIn = todaysPay.filter((p) => p.method === 'UPI').reduce((s, p) => s + p.amount, 0)
  const cardIn = todaysPay.filter((p) => p.method === 'Debit Card' || p.method === 'Credit Card').reduce((s, p) => s + p.amount, 0)
  const bankIn = todaysPay.filter((p) => p.method === 'Bank Transfer').reduce((s, p) => s + p.amount, 0)
  const cashExp = state.expenses.filter((e) => e.date === today && e.approvalStatus === 'Approved' && e.paymentMethod === 'Cash').reduce((s, e) => s + e.amount, 0)
  const expectedCash = state.hotel.openingCashBalance + cashIn - cashExp

  const [actualCash, setActualCash] = useState(expectedCash)
  const [reason, setReason] = useState('')
  const [reopenReason, setReopenReason] = useState('')
  const diff = actualCash - expectedCash

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Finance', 'Daily Closing']}
        title="Daily Cash & Business Closing"
        description={`Business Date: ${state.hotel.businessDateLabel} · Locks closed business dates against unauthorized modification`}
      />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatKpiCard label="Opening Cash" value={inr(state.hotel.openingCashBalance)} icon={CreditCard} />
        <StatKpiCard label="Cash Received" value={`+ ${inr(cashIn)}`} tone="ok" icon={TrendingUp} />
        <StatKpiCard label="Cash Expenses" value={`– ${inr(cashExp)}`} tone="err" icon={ReceiptIndianRupee} />
        <StatKpiCard label="Expected Closing Cash" value={inr(expectedCash)} tone="brand" icon={Lock} />
      </div>

      <ContentCard title="Collections & Cash Reconciliation">
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 text-[13px] mb-6">
          <div className="rounded-[8px] bg-canvas p-3"><div className="text-ink-3">UPI Received</div><div className="num font-semibold text-[16px]">{inr(upiIn)}</div></div>
          <div className="rounded-[8px] bg-canvas p-3"><div className="text-ink-3">Card Received</div><div className="num font-semibold text-[16px]">{inr(cardIn)}</div></div>
          <div className="rounded-[8px] bg-canvas p-3"><div className="text-ink-3">Bank Transfer</div><div className="num font-semibold text-[16px]">{inr(bankIn)}</div></div>
          <div className="rounded-[8px] bg-canvas p-3"><div className="text-ink-3">Pending Payments</div><div className="num font-semibold text-[16px] text-warn">{inr(metrics.pendingPaymentsTotal)}</div></div>
        </div>

        {!state.hotel.dayClosed ? (
          <div className="grid gap-4 sm:grid-cols-2 border-t border-line pt-4">
            <div>
              <label className="text-[12px] font-medium text-ink-2">Actual Physical Cash Counted (₹) *</label>
              <input type="number" value={actualCash} onChange={(e) => setActualCash(Number(e.target.value))} className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[15px] font-semibold" />
              <div className={cx('mt-1.5 text-[12px] font-medium', diff === 0 ? 'text-ok' : 'text-err')}>
                Difference: {diff === 0 ? '₹0 (Exact Match)' : `${diff > 0 ? '+' : '–'}${inr(Math.abs(diff))}`}
              </div>
            </div>
            <div>
              <label className="text-[12px] font-medium text-ink-2">Discrepancy Explanation {diff !== 0 && '*'}</label>
              <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Required if cash difference is non-zero" className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <button
                onClick={() => {
                  const out = executeDailyClosing(actualCash, reason)
                  if (!out.ok && out.error) notify('err', 'Closing Blocked', out.error)
                }}
                className="flex h-10 items-center gap-2 rounded-[8px] bg-brand px-5 text-[13px] font-medium text-white hover:bg-brand-hover"
              >
                <Lock className="size-4" /> Execute Daily Closing &amp; Lock Date
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-info/30 bg-info-bg p-4">
            <span className="text-[13px] font-medium text-info">Business date {state.hotel.businessDate} is closed and locked.</span>
            {currentRole?.id === 'role-owner' && (
              <div className="flex gap-2">
                <input value={reopenReason} onChange={(e) => setReopenReason(e.target.value)} placeholder="Owner reopen reason" className="h-9 rounded-[8px] border border-line bg-surface px-3 text-[12px]" />
                <button onClick={() => reopenBusinessDate(reopenReason || 'Owner audited correction')} className="flex h-9 items-center gap-1 rounded-[8px] bg-warn px-3 text-[12px] font-medium text-white"><Unlock className="size-3.5" /> Reopen</button>
              </div>
            )}
          </div>
        )}
      </ContentCard>

      <TableContainer>
        <table className="w-full min-w-[740px] text-left text-[13px]">
          <thead className="border-b border-line bg-canvas text-[12px] text-ink-3">
            <tr><th className="px-4 py-3">Date</th><th className="px-3 py-3 text-right">Opening</th><th className="px-3 py-3 text-right">Expected</th><th className="px-3 py-3 text-right">Actual</th><th className="px-3 py-3 text-right">Diff</th><th className="px-4 py-3">Closed By</th></tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {state.closings.map((c) => (
              <tr key={c.id}>
                <td className="num px-4 py-3 font-semibold">{c.businessDate}</td>
                <td className="num px-3 py-3 text-right">{inr(c.openingCash)}</td>
                <td className="num px-3 py-3 text-right">{inr(c.expectedClosingCash)}</td>
                <td className="num px-3 py-3 text-right font-semibold">{inr(c.actualClosingCash)}</td>
                <td className={cx('num px-3 py-3 text-right font-semibold', c.difference === 0 ? 'text-ok' : 'text-err')}>{inr(c.difference)}</td>
                <td className="px-4 py-3 text-ink-2">{c.closedBy} · {c.closedAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableContainer>
    </PageContainer>
  )
}
