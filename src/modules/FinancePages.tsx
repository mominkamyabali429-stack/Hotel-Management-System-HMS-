import React, { useState } from 'react'
import {
  FileText, Building2, CreditCard, TrendingUp, ReceiptIndianRupee, AlertCircle, Lock,
  Unlock, Printer, Share2, Plus, CheckCircle2, XCircle, RotateCcw, Camera, CalendarDays,
  ArrowRight, Wallet, Search, Download, Mail, MessageSquare, AlertTriangle, RefreshCw,
} from 'lucide-react'
import { usePms } from '../shared/state/PmsContext'
import { canPerformAction } from '../shared/lib/permissions'
import {
  ContentCard, Drawer, Modal, PageContainer, PageHeader, StatKpiCard, StatusBadge, TableContainer,
} from '../shared/components/LayoutKit'
import { cx, inr } from '../shared/lib/format'
import type { CompanyProfile, ExpenseCategory, IncomeCategory, Invoice, PaymentMethod, PaymentRecord } from '../types/pms'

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
  const [printMode, setPrintMode] = useState<'A4' | 'Thermal80' | 'Thermal58'>('A4')
  const [docView, setDocView] = useState<'Invoice' | 'Receipt'>('Invoice')
  const [simulateFail, setSimulateFail] = useState(false)
  const [printFailed, setPrintFailed] = useState(false)

  if (!invoice) return null
  const halfTax = Math.round(invoice.taxAmount / 2)
  const otherHalfTax = invoice.taxAmount - halfTax
  const isThermal = printMode !== 'A4'
  const reprintNumber = invoice.reprintCount ?? 0

  const handlePrint = () => {
    if (simulateFail) {
      setPrintFailed(true)
      notify('err', 'Printer Spool Error', 'Thermal/A4 printer did not respond. Invoice is saved safely — retry print without recreating check-out.')
      return
    }
    setPrintFailed(false)
    window.print()
  }

  const handleDownloadPdf = () => {
    setPrintFailed(false)
    notify('info', 'Preparing PDF Save', `Select "Save as PDF" in your browser print dialog for ${invoice.invoiceNumber}.`)
    window.print()
  }

  return (
    <Modal
      open={!!invoice}
      onClose={() => { setPrintFailed(false); onClose() }}
      title={`${isProforma ? 'Running Bill Preview' : docView === 'Receipt' ? 'Payment Receipt' : 'Tax Invoice'} · ${invoice.invoiceNumber}`}
      subtitle={`${state.hotel.hotelName}${state.hotel.gstin ? ` · GSTIN ${state.hotel.gstin}` : ''}`}
      maxWidth={printMode === 'Thermal58' ? 'max-w-[300px]' : printMode === 'Thermal80' ? 'max-w-sm' : 'max-w-2xl'}
    >
      <div className="space-y-4 text-[13px] text-ink">
        {/* Interactive Print Toolbar — hidden during window.print() */}
        <div className="no-print space-y-2.5 border-b border-line pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setPrintMode('A4')}
                className={cx('h-9 rounded-[8px] px-3 text-[12px] font-semibold transition-colors', printMode === 'A4' ? 'bg-brand text-white' : 'border border-line bg-surface text-ink-2 hover:bg-canvas')}
              >
                A4 GST
              </button>
              <button
                type="button"
                onClick={() => setPrintMode('Thermal80')}
                className={cx('h-9 rounded-[8px] px-3 text-[12px] font-semibold transition-colors', printMode === 'Thermal80' ? 'bg-brand text-white' : 'border border-line bg-surface text-ink-2 hover:bg-canvas')}
              >
                80mm Thermal
              </button>
              <button
                type="button"
                onClick={() => setPrintMode('Thermal58')}
                className={cx('h-9 rounded-[8px] px-3 text-[12px] font-semibold transition-colors', printMode === 'Thermal58' ? 'bg-brand text-white' : 'border border-line bg-surface text-ink-2 hover:bg-canvas')}
              >
                58mm Thermal
              </button>
              <button
                type="button"
                onClick={() => setDocView((v) => (v === 'Invoice' ? 'Receipt' : 'Invoice'))}
                className={cx('h-9 rounded-[8px] px-3 text-[12px] font-semibold transition-colors', docView === 'Receipt' ? 'bg-accent text-white' : 'border border-line bg-surface text-ink-2 hover:bg-canvas')}
              >
                {docView === 'Invoice' ? 'Payment Receipt View' : 'Back to Invoice'}
              </button>
            </div>
            <label className="flex cursor-pointer items-center gap-1.5 text-[11.5px] text-ink-3">
              <input type="checkbox" checked={simulateFail} onChange={(e) => { setSimulateFail(e.target.checked); if (!e.target.checked) setPrintFailed(false) }} className="accent-brand" />
              Test Print Error
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => notify('ok', 'Shared via WhatsApp', `Bill ${invoice.invoiceNumber} link sent to WhatsApp ${invoice.customerMobile}`)}
                className="flex h-9 items-center gap-1.5 rounded-[8px] border border-line bg-surface px-3 text-[12px] font-semibold text-ink hover:bg-canvas"
              >
                <MessageSquare className="size-3.5 text-ok" /> WhatsApp
              </button>
              <button
                type="button"
                onClick={() => notify('info', 'Sent via Email', `Invoice ${invoice.invoiceNumber} emailed to guest / company desk.`)}
                className="flex h-9 items-center gap-1.5 rounded-[8px] border border-line bg-surface px-3 text-[12px] font-semibold text-ink hover:bg-canvas"
              >
                <Mail className="size-3.5 text-info" /> Email
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="flex h-9 items-center gap-1.5 rounded-[8px] border border-line bg-surface px-3 text-[12px] font-semibold text-ink hover:bg-canvas"
              >
                <Download className="size-3.5 text-brand" /> Download PDF
              </button>
            </div>
            <button
              type="button"
              onClick={handlePrint}
              className="flex h-9 items-center gap-1.5 rounded-[8px] bg-brand px-4 text-[12px] font-semibold text-white shadow-sm hover:bg-brand-hover"
            >
              <Printer className="size-3.5" /> {docView === 'Receipt' ? 'Print Payment Receipt' : 'Print Invoice'}
            </button>
          </div>

          {printFailed && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-err/40 bg-err-bg p-2.5 text-[12px] text-err">
              <span className="flex items-center gap-1.5 font-medium">
                <AlertTriangle className="size-4 shrink-0" />
                Printer disconnected! Invoice <strong>{invoice.invoiceNumber}</strong> &amp; payment are already saved safely — retry without duplicating checkout.
              </span>
              <button
                type="button"
                onClick={() => { setSimulateFail(false); setPrintFailed(false); window.print() }}
                className="inline-flex h-8 items-center gap-1 rounded-[6px] bg-err px-3 text-[11.5px] font-semibold text-white"
              >
                <RefreshCw className="size-3" /> Retry Print Now
              </button>
            </div>
          )}
        </div>

        {/* Printable Sheet */}
        <div className={cx('rounded-[12px] border border-line bg-surface', printMode === 'Thermal58' ? 'p-3 text-[11px]' : isThermal ? 'p-4 text-[12px]' : 'p-6')}>
          {/* Header with Hotel Logo & Duplicate Indicator */}
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-brand text-[14px] font-bold tracking-wider text-accent">
                {state.hotel.logoText}
              </div>
              <div>
                <h3 className={cx('font-bold text-ink', isThermal ? 'text-[15px]' : 'text-[18px]')}>{state.hotel.hotelName}</h3>
                <p className="mt-0.5 text-[11.5px] text-ink-2">{state.hotel.address}</p>
                <p className="num text-[11.5px] text-ink-2">
                  Ph: {state.hotel.contactNumber} · {state.hotel.email}
                </p>
                {state.hotel.gstin && (
                  <p className="num mt-0.5 text-[11.5px] font-semibold text-brand">Hotel GSTIN: {state.hotel.gstin}</p>
                )}
              </div>
            </div>
            <div className="text-right">
              <div className="flex flex-wrap justify-end gap-1.5">
                <span className="inline-block rounded-full bg-brand-light px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-brand">
                  {docView === 'Receipt'
                    ? 'Payment Receipt'
                    : isProforma
                      ? 'Proforma / Running Bill'
                      : invoice.isGstInvoice
                        ? 'Tax Invoice (GST)'
                        : 'Hotel Bill'}
                </span>
                {!isProforma && reprintNumber > 0 && (
                  <span className="inline-block rounded-full border border-warn/40 bg-warn-bg px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-warn">
                    Duplicate Copy · Reprint #{reprintNumber}
                  </span>
                )}
              </div>
              <div className="num mt-1.5 text-[15px] font-bold text-ink">{invoice.invoiceNumber}</div>
              {invoice.regNumber && <div className="num text-[11px] font-medium text-ink-2">Reg #: {invoice.regNumber}</div>}
              <div className="num text-[11px] text-ink-3">Date: {invoice.createdAt}</div>
            </div>
          </div>

          {/* Guest, Company & Stay Metadata */}
          <div className={cx('mt-4 grid gap-3 rounded-[10px] border border-line-soft bg-canvas/70 p-3.5', isThermal ? 'grid-cols-1' : 'sm:grid-cols-2')}>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-ink-3">Bill To</div>
              <div className="mt-0.5 font-semibold text-ink">{invoice.companyName ?? invoice.customerName}</div>
              {invoice.companyName && <div className="text-[12px] text-ink-2">Guest: {invoice.customerName}</div>}
              <div className="num text-[12px] text-ink-2">Mobile: {invoice.customerMobile}</div>
              {invoice.companyAddress ? (
                <div className="text-[11.5px] text-ink-3">Billing Addr: {invoice.companyAddress}</div>
              ) : invoice.customerAddress ? (
                <div className="text-[11.5px] text-ink-3">{invoice.customerAddress}</div>
              ) : null}
              {invoice.companyGstin && (
                <div className="num mt-1 inline-block rounded bg-brand-light px-2 py-0.5 text-[11px] font-semibold text-brand">
                  Party GSTIN: {invoice.companyGstin}
                </div>
              )}
            </div>
            <div className={isThermal ? '' : 'sm:text-right'}>
              <div className="text-[10px] font-bold uppercase tracking-wider text-ink-3">Stay &amp; Folio Details</div>
              <div className="num mt-0.5 font-semibold text-ink">
                Room {invoice.roomNumber ?? 'Canteen'}{invoice.roomCategoryName ? ` (${invoice.roomCategoryName})` : ''}
              </div>
              <div className="text-[11.5px] text-ink-2">
                {invoice.billingType} · {invoice.nights} Night(s)
                {invoice.totalPersons ? ` · ${invoice.totalPersons} Person(s)` : ''}
                {invoice.extraPersons ? ` (${invoice.extraPersons} Extra)` : ''}
              </div>
              {(invoice.checkInDateTime || invoice.checkOutDateTime) && (
                <div className="num text-[11px] text-ink-3">
                  In: {invoice.checkInDateTime ?? '—'} · Out: {invoice.checkOutDateTime ?? '—'}
                </div>
              )}
              {invoice.poReference && <div className="num text-[11.5px] text-ink-2">PO Ref: {invoice.poReference}</div>}
              {invoice.paymentMethodSummary && <div className="text-[11px] font-medium text-brand">Paid Via: {invoice.paymentMethodSummary}</div>}
            </div>
          </div>

          {docView === 'Receipt' ? (
            <div className="mt-4 space-y-2 rounded-[10px] border border-line bg-canvas/40 p-4 text-[13px]">
              <div className="text-[11px] font-bold uppercase tracking-wider text-ink-3">Official Payment Receipt Summary</div>
              <div className="flex justify-between"><span>Total Invoice Value</span><span className="num font-semibold">{inr(invoice.totalAmount)}</span></div>
              <div className="flex justify-between text-ok"><span>Advance Adjusted</span><span className="num font-medium">{inr(invoice.advanceApplied)}</span></div>
              <div className="flex justify-between text-ok"><span>Settlement Payments Collected</span><span className="num font-medium">{inr(invoice.paymentsApplied)}</span></div>
              <div className="flex justify-between border-t border-line pt-2 font-bold">
                <span>Total Paid to Date</span>
                <span className="num text-ok">{inr(invoice.advanceApplied + invoice.paymentsApplied)}</span>
              </div>
              <div className="flex justify-between">
                <span>Payment Mode(s)</span>
                <span className="font-medium text-ink">{invoice.paymentMethodSummary ?? 'Recorded on Folio'}</span>
              </div>
              <div className={cx('flex justify-between font-bold', invoice.balanceDue > 0 ? 'text-warn' : 'text-ok')}>
                <span>Closing Balance</span>
                <span className="num">{inr(invoice.balanceDue)}</span>
              </div>
            </div>
          ) : (
            <div className="mt-4 overflow-hidden rounded-[10px] border border-line">
              <table className="w-full text-left">
                <thead className="bg-canvas text-[11px] font-bold uppercase tracking-wider text-ink-3">
                  <tr>
                    <th className="px-3.5 py-2.5">Particulars</th>
                    <th className="px-3.5 py-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-soft">
                  {invoice.roomRentTotal > 0 && (
                    <tr>
                      <td className="px-3.5 py-2.5">
                        Room Accommodation ({invoice.nights} night(s)){invoice.roomCategoryName ? ` · ${invoice.roomCategoryName}` : ''}
                      </td>
                      <td className="num px-3.5 py-2.5 text-right font-medium">{inr(invoice.roomRentTotal)}</td>
                    </tr>
                  )}
                  {(invoice.extraPersonTotal ?? 0) > 0 && (
                    <tr>
                      <td className="px-3.5 py-2.5">
                        Extra Person Charges ({invoice.extraPersons ?? 1} extra × {invoice.nights} night(s))
                      </td>
                      <td className="num px-3.5 py-2.5 text-right font-medium">{inr(invoice.extraPersonTotal ?? 0)}</td>
                    </tr>
                  )}
                  {invoice.itemizedCanteen && invoice.itemizedCanteen.length > 0 ? (
                    <>
                      <tr className="bg-canvas/30">
                        <td className="px-3.5 py-2 font-semibold text-ink-2">Canteen &amp; Kitchen Orders (Itemized)</td>
                        <td className="num px-3.5 py-2 text-right font-semibold">{inr(invoice.canteenTotal)}</td>
                      </tr>
                      {invoice.itemizedCanteen.map((item, idx) => (
                        <tr key={idx} className="text-[12px] text-ink-2">
                          <td className="px-5 py-1.5">• {item.name} × {item.qty}</td>
                          <td className="num px-3.5 py-1.5 text-right">{inr(item.amount)}</td>
                        </tr>
                      ))}
                    </>
                  ) : invoice.canteenTotal > 0 ? (
                    <tr>
                      <td className="px-3.5 py-2.5">Canteen &amp; Kitchen Orders (KOT)</td>
                      <td className="num px-3.5 py-2.5 text-right font-medium">{inr(invoice.canteenTotal)}</td>
                    </tr>
                  ) : null}
                  {invoice.extraChargesTotal > 0 && (
                    <tr>
                      <td className="px-3.5 py-2.5">Additional / Misc. Folio Charges</td>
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
                  {(invoice.companyShareAmount !== undefined || invoice.guestShareAmount !== undefined) && (
                    <tr className="bg-canvas text-[12px] text-ink-2">
                      <td className="px-3.5 py-2">Split Responsibility</td>
                      <td className="num px-3.5 py-2 text-right font-semibold">
                        Company {inr(invoice.companyShareAmount ?? 0)} · Guest {inr(invoice.guestShareAmount ?? 0)}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {invoice.creditNotes.length > 0 && (
            <div className="mt-3 rounded-[10px] bg-warn-bg p-3 text-[12px] text-warn">
              Credit Notes: {invoice.creditNotes.map((cn) => `${cn.id} (${inr(cn.amount)}: ${cn.reason})`).join('; ')}
            </div>
          )}

          <div className="mt-4 rounded-[8px] border border-line-soft bg-canvas/50 p-2.5 text-[10.5px] leading-relaxed text-ink-3">
            <strong className="text-ink-2">Terms &amp; Conditions:</strong> Standard check-out 11:00 AM (or 24h rolling where applicable). Valid government ID is mandatory for all registered guests. Subject to local jurisdiction. Retain this tax invoice for GST input credit.
          </div>

          <div className="mt-4 flex items-end justify-between border-t border-line-soft pt-4 text-[11px] text-ink-3">
            <div>
              <div>Thank you for staying with {state.hotel.hotelName}.</div>
              <div>{invoice.lastReprintedAt ? `Last reprinted: ${invoice.lastReprintedAt}` : 'Original hospitality tax folio.'}</div>
            </div>
            <div className="text-right">
              <div className="h-6" />
              <div className="border-t border-line px-3 pt-1 font-semibold text-ink-2">Authorized Signature</div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  )
}

export function BillingInvoicesPage() {
  const { state, getBookingFinancials, issueRefundOrCreditNote, reprintInvoice } = usePms()
  const [previewInv, setPreviewInv] = useState<{ invoice: Invoice; isProforma: boolean } | null>(null)
  const [refundInv, setRefundInv] = useState<Invoice | null>(null)
  const [rfdAmt, setRfdAmt] = useState(500)
  const [rfdReason, setRfdReason] = useState('')
  const [rfdMethod, setRfdMethod] = useState<PaymentMethod>('UPI')
  const [searchQ, setSearchQ] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const activeStays = state.bookings.filter((b) => b.status === 'Checked-in')
  const totalBilled = state.invoices.reduce((s, i) => s + i.totalAmount, 0)
  const totalGst = state.invoices.reduce((s, i) => s + i.taxAmount, 0)
  const totalPending = state.invoices.reduce((s, i) => s + i.balanceDue, 0)

  const filteredInvoices = state.invoices.filter((inv) => {
    const q = searchQ.trim().toLowerCase()
    const matchText = !q || [
      inv.invoiceNumber,
      inv.regNumber ?? '',
      inv.customerName,
      inv.customerMobile,
      inv.roomNumber ?? '',
      inv.companyName ?? '',
      inv.companyGstin ?? '',
    ].some((f) => f.toLowerCase().includes(q))
    const invDate = inv.createdAt.slice(0, 10)
    const matchFrom = !dateFrom || invDate >= dateFrom
    const matchTo = !dateTo || invDate <= dateTo
    return matchText && matchFrom && matchTo
  })

  const openRunningBill = (bookingId: string) => {
    const b = state.bookings.find((x) => x.id === bookingId)
    if (!b) return
    const fin = getBookingFinancials(b.id)
    const comp = b.companyId ? state.companies.find((c) => c.id === b.companyId) : undefined
    const cust = state.customers.find((c) => c.id === b.customerId)
    const room = state.rooms.find((r) => r.number === b.roomNumber)
    const cat = state.categories.find((c) => c.id === room?.categoryId)
    const itemized = state.kotOrders
      .filter((o) => o.bookingId === b.id && o.status !== 'Cancelled')
      .flatMap((o) => o.items.filter((it) => !it.cancelled).map((it) => ({ name: it.name, qty: it.qty, amount: it.complimentary ? 0 : it.qty * it.unitPrice })))
    const proforma: Invoice = {
      id: `PRO-${b.id}`,
      invoiceNumber: `PRO-${b.bookingNumber}`,
      regNumber: b.regNumber ?? b.bookingNumber,
      bookingId: b.id,
      billingType: comp ? 'Company Bill' : 'Individual Bill',
      isGstInvoice: true,
      customerName: b.customerName,
      customerMobile: b.customerMobile,
      customerAddress: [cust?.address, cust?.city, cust?.state].filter(Boolean).join(', '),
      roomNumber: b.roomNumber,
      roomCategoryName: cat?.name ?? 'Standard',
      checkInDateTime: `${b.arrivalDate} ${b.arrivalTime}`,
      checkOutDateTime: `${b.departureDate} 11:00`,
      totalPersons: b.totalPersons ?? b.adults + b.children,
      extraPersons: b.extraPersons ?? 0,
      extraPersonTotal: fin.extraPersonTotal,
      companyId: comp?.id,
      companyName: comp?.name ?? cust?.companyName,
      companyAddress: comp?.billingAddress,
      companyGstin: comp?.gstin ?? cust?.gstin,
      roomRentTotal: fin.roomRent,
      nights: b.nights,
      extraChargesTotal: fin.extraCharges,
      canteenTotal: fin.canteenTotal,
      itemizedCanteen: itemized,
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
        description="Searchable invoice history, duplicate/reprint tracking, running stay proforma folios & credit notes"
      />

      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatKpiCard label="Total Invoices" value={state.invoices.length} icon={FileText} tone="brand" />
        <StatKpiCard label="Total Billed" value={inr(totalBilled)} icon={TrendingUp} tone="ok" />
        <StatKpiCard label="GST Collected" value={inr(totalGst)} icon={ReceiptIndianRupee} tone="info" />
        <StatKpiCard label="Balance Pending" value={inr(totalPending)} icon={AlertCircle} tone="warn" />
      </div>

      {/* Multi-Criteria Invoice History Search Bar */}
      <div className="mb-5 flex flex-wrap items-center gap-3 rounded-[12px] border border-line bg-surface p-3.5 shadow-card">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
          <input
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            placeholder="Search by Invoice #, Reg #, Guest Name, Mobile, Room #, Company..."
            className="h-11 w-full rounded-[8px] border border-line bg-canvas pl-9 pr-3 text-[13px] outline-none focus:border-brand"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} aria-label="From Date" className="num h-11 rounded-[8px] border border-line bg-canvas px-3 text-[12.5px]" />
          <span className="text-[12px] text-ink-3">to</span>
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} aria-label="To Date" className="num h-11 rounded-[8px] border border-line bg-canvas px-3 text-[12.5px]" />
          {(searchQ || dateFrom || dateTo) && (
            <button type="button" onClick={() => { setSearchQ(''); setDateFrom(''); setDateTo('') }} className="h-11 rounded-[8px] border border-line px-3 text-[12.5px] font-medium text-ink-2 hover:bg-canvas">
              Clear
            </button>
          )}
        </div>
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
        <table className="w-full min-w-[960px] text-left text-[13px]">
          <thead className="border-b border-line bg-canvas text-[12px] text-ink-3">
            <tr>
              <th className="px-4 py-3 font-medium">Invoice &amp; Reg #</th>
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
            {filteredInvoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-canvas/50">
                <td className="px-4 py-3">
                  <div className="num font-semibold text-ink">
                    {inv.invoiceNumber}
                    {inv.isGstInvoice && <span className="ml-1.5 rounded bg-brand-light px-1.5 py-0.5 text-[10px] font-bold text-brand">GST</span>}
                    {(inv.reprintCount ?? 0) > 0 && <span className="ml-1.5 rounded bg-warn-bg px-1.5 py-0.5 text-[10px] font-bold text-warn">Reprint #{inv.reprintCount}</span>}
                  </div>
                  <div className="num text-[11.5px] text-ink-3">{inv.regNumber ? `${inv.regNumber} · ` : ''}{inv.createdAt}</div>
                </td>
                <td className="px-3 py-3">
                  <div className="font-medium text-ink">{inv.companyName ? `${inv.companyName} (${inv.customerName})` : inv.customerName}</div>
                  <div className="num text-[12px] text-ink-3">{inv.billingType} · {inv.customerMobile}{inv.companyGstin ? ` · GSTIN ${inv.companyGstin}` : ''}</div>
                </td>
                <td className="num px-3 py-3">{inv.roomNumber ?? 'Canteen'}</td>
                <td className="num px-3 py-3 text-right text-ink-2">{inr(inv.taxableAmount)} + {inr(inv.taxAmount)}</td>
                <td className="num px-3 py-3 text-right font-semibold">{inr(inv.totalAmount)}</td>
                <td className={cx('num px-3 py-3 text-right font-semibold', inv.balanceDue > 0 ? 'text-warn' : 'text-ok')}>{inr(inv.balanceDue)}</td>
                <td className="px-3 py-3"><StatusBadge tone={inv.status === 'Finalized' ? 'ok' : inv.status === 'Credit Approved' ? 'warn' : 'info'}>{inv.status}</StatusBadge></td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-1.5">
                    <button
                      onClick={() => {
                        const reprinted = reprintInvoice(inv.id)
                        setPreviewInv({ invoice: reprinted ?? inv, isProforma: false })
                      }}
                      className="inline-flex h-8 items-center gap-1 rounded-[10px] border border-brand-line bg-brand-light px-2.5 text-[12px] font-semibold text-brand hover:bg-brand hover:text-white"
                    >
                      <Printer className="size-3.5" /> {(inv.reprintCount ?? 0) > 0 ? 'Reprint' : 'Print Bill'}
                    </button>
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
  const { state, saveCompany, collectPayment, getBookingFinancials, notify } = usePms()
  const [open, setOpen] = useState(false)
  const [selectedComp, setSelectedComp] = useState<CompanyProfile | null>(null)
  const [previewInv, setPreviewInv] = useState<Invoice | null>(null)
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [gstin, setGstin] = useState('')
  const [contact, setContact] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [terms, setTerms] = useState<'Immediate' | 'Net 15' | 'Net 30'>('Net 15')
  const [disc, setDisc] = useState(10)
  const [creditLimit, setCreditLimit] = useState(150000)

  const getCompStats = (compId: string) => {
    const stays = state.bookings.filter((b) => b.companyId === compId)
    const invs = state.invoices.filter((i) => i.companyId === compId)
    const invoicedBal = invs.reduce((s, i) => s + i.balanceDue, 0)
    const activeBal = stays.filter((b) => b.status === 'Checked-in').reduce((s, b) => s + getBookingFinancials(b.id).balanceDue, 0)
    const pays = state.payments.filter((p) => stays.some((b) => b.id === p.bookingId) || invs.some((i) => i.id === p.invoiceId))
    return { stays, invs, pays, outstanding: invoicedBal + activeBal }
  }

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Administration', 'Company Profiles']}
        title="Corporate Customer Directory"
        description="Company GSTINs, negotiated room tariffs, credit limits, employee stay history, invoices & outstanding settlements"
        primaryAction={<button onClick={() => setOpen(true)} className="flex h-10 items-center gap-2 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white shadow-sm hover:bg-brand-hover"><Plus className="size-4" /> Add Corporate Account</button>}
      />

      <div className="grid gap-4 md:grid-cols-3">
        {state.companies.map((c) => {
          const stats = getCompStats(c.id)
          const limit = c.creditLimit ?? 150000
          const utilPct = Math.min(100, Math.round((stats.outstanding / Math.max(1, limit)) * 100))
          return (
            <div
              key={c.id}
              onClick={() => setSelectedComp(c)}
              className="cursor-pointer rounded-[16px] border border-line bg-surface p-5 shadow-[0_1px_2px_rgb(17_24_39/0.03)] transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-[16px] font-bold text-ink">{c.name}</h3>
                  <div className="num text-[12px] font-medium text-brand">GSTIN {c.gstin}</div>
                </div>
                <StatusBadge tone={c.active ? 'ok' : 'neutral'}>{c.paymentTerms}</StatusBadge>
              </div>
              <div className="mt-3 space-y-1.5 text-[12.5px] text-ink-2">
                <div className="truncate">{c.address}</div>
                <div>Contact: <strong className="text-ink">{c.contactPerson}</strong> · <span className="num">{c.contactNumber}</span></div>
                <div className="flex justify-between pt-1">
                  <span>Negotiated Discount: <strong className="num text-brand">{c.negotiatedDiscountPct}%</strong></span>
                  <span>Stays: <strong className="num text-ink">{stats.stays.length}</strong></span>
                </div>
              </div>
              <div className="mt-4 rounded-[10px] bg-canvas p-3">
                <div className="flex justify-between text-[11.5px]">
                  <span className="text-ink-3">Outstanding vs Credit Limit</span>
                  <span className={cx('num font-bold', stats.outstanding > 0 ? 'text-warn' : 'text-ok')}>{inr(stats.outstanding)} / {inr(limit)}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
                  <div className="h-full rounded-full bg-brand" style={{ width: `${utilPct}%` }} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Corporate Detail Drawer */}
      <Drawer
        open={!!selectedComp}
        onClose={() => setSelectedComp(null)}
        title={selectedComp?.name ?? ''}
        subtitle={selectedComp ? `GSTIN ${selectedComp.gstin} · ${selectedComp.paymentTerms}` : ''}
      >
        {selectedComp && (() => {
          const stats = getCompStats(selectedComp.id)
          return (
            <div className="space-y-5 text-[13px]">
              <div className="rounded-[12px] border border-line bg-canvas p-4 space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-ink-3">Corporate Billing Profile</div>
                <div className="text-ink-2">{selectedComp.address}</div>
                <div className="text-ink-2">Contact: <strong className="text-ink">{selectedComp.contactPerson}</strong> ({selectedComp.contactNumber})</div>
                {selectedComp.email && <div className="text-ink-3">{selectedComp.email}</div>}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-line-soft mt-2">
                  <div><span className="text-[11px] text-ink-3 block">Credit Limit</span><strong className="num">{inr(selectedComp.creditLimit ?? 150000)}</strong></div>
                  <div><span className="text-[11px] text-ink-3 block">Total Outstanding</span><strong className={cx('num', stats.outstanding > 0 ? 'text-warn' : 'text-ok')}>{inr(stats.outstanding)}</strong></div>
                </div>
              </div>

              {selectedComp.negotiatedCategoryRates && (
                <div className="space-y-2">
                  <div className="text-[12px] font-bold uppercase tracking-wider text-ink-3">Negotiated Room Tariffs</div>
                  <div className="divide-y divide-line-soft rounded-[12px] border border-line">
                    {Object.entries(selectedComp.negotiatedCategoryRates).map(([catId, rate]) => {
                      const cat = state.categories.find((c) => c.id === catId)
                      return (
                        <div key={catId} className="flex justify-between px-3 py-2">
                          <span>{cat?.name ?? catId}</span>
                          <span className="num font-semibold text-brand">{inr(rate)}/night</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <div className="text-[12px] font-bold uppercase tracking-wider text-ink-3">Employee Stay History ({stats.stays.length})</div>
                <div className="space-y-1.5">
                  {stats.stays.length === 0 ? <p className="text-ink-3">No corporate employee stays recorded yet.</p> : stats.stays.map((b) => (
                    <div key={b.id} className="flex items-center justify-between rounded-[10px] border border-line-soft p-2.5">
                      <div>
                        <div className="font-semibold text-ink">{b.customerName} · Room {b.roomNumber}</div>
                        <div className="num text-[11.5px] text-ink-3">{b.arrivalDate} → {b.departureDate}</div>
                      </div>
                      <StatusBadge tone={b.status === 'Checked-in' ? 'brand' : b.status === 'Completed' ? 'ok' : 'neutral'}>{b.status}</StatusBadge>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[12px] font-bold uppercase tracking-wider text-ink-3">Invoices ({stats.invs.length})</div>
                {stats.invs.length === 0 ? <p className="text-ink-3">No finalized company invoices yet.</p> : stats.invs.map((inv) => (
                  <div key={inv.id} className="flex items-center justify-between rounded-[10px] border border-line-soft p-2.5">
                    <div>
                      <div className="num font-semibold">{inv.invoiceNumber}</div>
                      <div className="num text-[11.5px] text-ink-3">Total {inr(inv.totalAmount)} · Due {inr(inv.balanceDue)}</div>
                    </div>
                    <div className="flex gap-1.5">
                      <button onClick={() => setPreviewInv(inv)} className="h-8 rounded-[8px] border border-line px-2.5 text-[11.5px] font-medium hover:bg-canvas">Print</button>
                      {inv.balanceDue > 0 && (
                        <button
                          onClick={() => {
                            const res = collectPayment({ invoiceId: inv.id, bookingId: inv.bookingId, customerName: selectedComp.name, amount: inv.balanceDue, method: 'Bank Transfer', txReference: `CORP-${inv.invoiceNumber}`, isAdvance: false })
                            if (!res.ok && res.error) notify('err', 'Error', res.error)
                          }}
                          className="h-8 rounded-[8px] bg-brand px-2.5 text-[11.5px] font-semibold text-white"
                        >
                          Settle
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })()}
      </Drawer>

      <InvoicePrintModal invoice={previewInv} onClose={() => setPreviewInv(null)} />

      <Modal open={open} onClose={() => setOpen(false)} title="Add Corporate Customer Profile">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            saveCompany({ name, address, gstin: gstin.toUpperCase(), contactPerson: contact, contactNumber: phone, email, paymentTerms: terms, negotiatedDiscountPct: disc, creditLimit, active: true })
            setOpen(false); setName(''); setGstin('')
          }}
          className="space-y-3"
        >
          <input required placeholder="Company Name *" value={name} onChange={(e) => setName(e.target.value)} className="h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
          <input required placeholder="Billing Address *" value={address} onChange={(e) => setAddress(e.target.value)} className="h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="GSTIN *" value={gstin} onChange={(e) => setGstin(e.target.value.toUpperCase())} className="num h-10 rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
            <select value={terms} onChange={(e) => setTerms(e.target.value as any)} className="h-10 rounded-[10px] border border-line bg-canvas px-2.5 text-[13px]">
              <option value="Immediate">Immediate</option><option value="Net 15">Net 15</option><option value="Net 30">Net 30</option>
            </select>
            <input required placeholder="Contact Person *" value={contact} onChange={(e) => setContact(e.target.value)} className="h-10 rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
            <input required placeholder="Contact Phone *" value={phone} onChange={(e) => setPhone(e.target.value)} className="num h-10 rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <input type="email" placeholder="Billing Email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-10 rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
            <input type="number" min={0} max={50} value={disc} onChange={(e) => setDisc(Number(e.target.value))} placeholder="Discount %" className="num h-10 rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
            <input type="number" min={0} step={5000} value={creditLimit} onChange={(e) => setCreditLimit(Number(e.target.value))} placeholder="Credit Limit ₹" className="num h-10 rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-[10px] border border-line px-4 text-[13px]">Cancel</button>
            <button type="submit" className="h-10 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white">Save Company</button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  )
}

export function PaymentsPage() {
  const { state, collectPayment, notify } = usePms()
  const [ledgerTab, setLedgerTab] = useState<'all' | 'advance' | 'payment'>('all')
  const [open, setOpen] = useState(false)
  const [receiptPay, setReceiptPay] = useState<PaymentRecord | null>(null)
  const [bookingId, setBookingId] = useState('')
  const [amount, setAmount] = useState(1000)
  const [method, setMethod] = useState<PaymentMethod>('UPI')
  const [ref, setRef] = useState('')
  const [remarks, setRemarks] = useState('')
  const [isAdv, setIsAdv] = useState(false)

  const activeStays = state.bookings.filter((b) => ['Confirmed', 'Checked-in', 'Pending'].includes(b.status))
  const totalAdv = state.payments.filter((p) => p.isAdvance && p.status === 'Completed').reduce((s, p) => s + p.amount, 0)
  const totalSettlement = state.payments.filter((p) => !p.isAdvance && p.status === 'Completed').reduce((s, p) => s + p.amount, 0)
  const totalRefunds = Math.abs(state.payments.filter((p) => p.status === 'Refunded').reduce((s, p) => s + p.amount, 0))

  const rows = state.payments.filter((p) => {
    if (ledgerTab === 'advance') return p.isAdvance
    if (ledgerTab === 'payment') return !p.isAdvance
    return true
  })

  const openModal = (asAdvance: boolean) => {
    setBookingId(activeStays[0]?.id ?? '')
    setIsAdv(asAdvance)
    setRef(`${asAdvance ? 'ADV' : 'RCPT'}-${Date.now().toString().slice(-5)}`)
    setRemarks('')
    setOpen(true)
  }

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Finance', 'Payments & Advances']}
        title="Advance Deposits & Payment Collections"
        description="Separate workflows for liability advance deposits vs settled payments & printable receipts (no duplicate revenue)"
        primaryAction={<button onClick={() => openModal(false)} className="flex h-10 items-center gap-2 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white shadow-sm hover:bg-brand-hover"><Plus className="size-4" /> Payment Received</button>}
        secondaryActions={<button onClick={() => openModal(true)} className="flex h-10 items-center gap-2 rounded-[10px] border border-brand-line bg-brand-light px-4 text-[13px] font-semibold text-brand hover:bg-brand hover:text-white"><Wallet className="size-4" /> Collect Advance</button>}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatKpiCard label="Advance Deposits Held" value={inr(totalAdv)} tone="brand" icon={Wallet} onClick={() => setLedgerTab('advance')} />
        <StatKpiCard label="Direct / Final Payments" value={inr(totalSettlement)} tone="ok" icon={CreditCard} onClick={() => setLedgerTab('payment')} />
        <StatKpiCard label="Refunds Issued" value={inr(totalRefunds)} tone="err" icon={RotateCcw} />
      </div>

      <div className="flex flex-wrap gap-2">
        {([
          ['all', `All Transactions (${state.payments.length})`],
          ['advance', 'Advance Collection'],
          ['payment', 'Payment Received / Settlements'],
        ] as const).map(([key, lbl]) => (
          <button
            key={key}
            onClick={() => setLedgerTab(key)}
            className={cx(
              'h-9 rounded-[10px] border px-3.5 text-[12.5px] font-semibold transition-colors',
              ledgerTab === key ? 'border-brand bg-brand text-white' : 'border-line bg-surface text-ink-2 hover:bg-canvas',
            )}
          >
            {lbl}
          </button>
        ))}
      </div>

      <TableContainer>
        <table className="w-full min-w-[900px] text-left text-[13px]">
          <thead className="border-b border-line bg-canvas text-[12px] text-ink-3">
            <tr><th className="px-4 py-3">TX # &amp; Type</th><th className="px-3 py-3">Customer / Room</th><th className="px-3 py-3">Method &amp; Ref</th><th className="px-3 py-3">Date / Time</th><th className="px-3 py-3">Status</th><th className="px-3 py-3 text-right">Amount</th><th className="px-4 py-3 text-right">Receipt</th></tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {rows.map((p) => (
              <tr key={p.id} className="hover:bg-canvas/50">
                <td className="num px-4 py-3 font-semibold">{p.txNumber} {p.isAdvance && <StatusBadge tone="resv">Advance</StatusBadge>}</td>
                <td className="px-3 py-3"><div className="font-medium">{p.customerName}</div><div className="text-[12px] text-ink-3">{p.roomNumber ? `Room ${p.roomNumber}` : 'Direct'} · {p.receivedBy}</div></td>
                <td className="px-3 py-3 text-ink-2">{p.method} · <span className="num">{p.txReference}</span></td>
                <td className="num px-3 py-3 text-[12px] text-ink-3">{p.createdAt}</td>
                <td className="px-3 py-3"><StatusBadge tone={p.status === 'Completed' ? 'ok' : p.status === 'Refunded' ? 'err' : 'warn'}>{p.status}</StatusBadge></td>
                <td className={cx('num px-3 py-3 text-right font-semibold', p.amount < 0 ? 'text-err' : 'text-ink')}>{inr(p.amount)}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => setReceiptPay(p)} className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-line px-2.5 text-[12px] font-medium hover:bg-canvas">
                    <Printer className="size-3.5" /> Receipt
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableContainer>

      <Modal open={open} onClose={() => setOpen(false)} title={isAdv ? 'Collect Advance Deposit' : 'Record Payment Received'}>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const b = activeStays.find((x) => x.id === bookingId)
            const out = collectPayment({
              bookingId: b?.id, customerName: b?.customerName ?? 'Walk-in Guest', roomNumber: b?.roomNumber,
              amount, method, txReference: ref || `REF-${Date.now().toString().slice(-5)}`, isAdvance: isAdv, remarks: remarks || undefined,
            })
            if (out.ok) { setOpen(false); setRef(''); setRemarks('') }
            else if (out.error) notify('err', 'Blocked', out.error)
          }}
          className="space-y-3"
        >
          <div className="flex rounded-[10px] border border-line bg-canvas p-1">
            {([[true, 'Advance Deposit (Booking/Stay)'], [false, 'Payment Received (Settlement)']] as const).map(([v, lbl]) => (
              <button key={lbl} type="button" onClick={() => setIsAdv(v)} className={cx('h-8 flex-1 rounded-[8px] text-[12px] font-semibold', isAdv === v ? 'bg-surface text-brand shadow-xs' : 'text-ink-2')}>
                {lbl}
              </button>
            ))}
          </div>
          <select value={bookingId} onChange={(e) => setBookingId(e.target.value)} className="h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]">
            <option value="">Direct / Unlinked Walk-in Customer</option>
            {activeStays.map((b) => <option key={b.id} value={b.id}>{b.customerName} · Room {b.roomNumber} ({b.bookingNumber})</option>)}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} className="h-10 rounded-[10px] border border-line bg-canvas px-2.5 text-[13px]">
              {state.hotel.enabledPaymentMethods.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <input type="number" min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="num h-10 rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
          </div>
          <input required placeholder="Transaction / UPI Reference #" value={ref} onChange={(e) => setRef(e.target.value)} className="num h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
          <input placeholder="Receipt remarks (optional)" value={remarks} onChange={(e) => setRemarks(e.target.value)} className="h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" />
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-[10px] border border-line px-4 text-[13px]">Cancel</button>
            <button type="submit" className="h-10 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white">Save Receipt</button>
          </div>
        </form>
      </Modal>

      {/* Printable Payment / Advance Receipt */}
      <Modal open={!!receiptPay} onClose={() => setReceiptPay(null)} title={`Receipt · ${receiptPay?.txNumber}`} maxWidth="max-w-md">
        {receiptPay && (
          <div className="space-y-4 text-[13px]">
            <div className="no-print flex justify-end border-b border-line pb-2">
              <button onClick={() => window.print()} className="flex h-9 items-center gap-1.5 rounded-[10px] bg-brand px-4 text-[12px] font-semibold text-white">
                <Printer className="size-3.5" /> Print Receipt
              </button>
            </div>
            <div className="rounded-[12px] border border-line bg-surface p-5 space-y-3">
              <div className="border-b border-line pb-3 text-center">
                <div className="text-[16px] font-bold text-ink">{state.hotel.hotelName}</div>
                <div className="text-[11px] text-ink-3">{state.hotel.address}</div>
                <div className="mt-1 inline-block rounded-full bg-brand-light px-2.5 py-0.5 text-[10.5px] font-bold uppercase text-brand">
                  {receiptPay.isAdvance ? 'Advance Deposit Receipt' : receiptPay.status === 'Refunded' ? 'Refund Voucher' : 'Payment Receipt'}
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between"><span className="text-ink-3">Receipt No.</span><strong className="num">{receiptPay.txNumber}</strong></div>
                <div className="flex justify-between"><span className="text-ink-3">Date / Time</span><span className="num">{receiptPay.createdAt}</span></div>
                <div className="flex justify-between"><span className="text-ink-3">Received From</span><strong>{receiptPay.customerName}</strong></div>
                {receiptPay.roomNumber && <div className="flex justify-between"><span className="text-ink-3">Room Number</span><strong className="num">{receiptPay.roomNumber}</strong></div>}
                <div className="flex justify-between"><span className="text-ink-3">Payment Mode</span><strong>{receiptPay.method} ({receiptPay.txReference})</strong></div>
                <div className="flex justify-between border-t border-line pt-2 text-[16px] font-bold text-ink"><span>Amount</span><span className="num">{inr(Math.abs(receiptPay.amount))}</span></div>
              </div>
              <div className="border-t border-line-soft pt-3 text-[11px] text-ink-3">Collected by: {receiptPay.receivedBy}</div>
            </div>
          </div>
        )}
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
  const { state, currentRole, addExpense, decideExpense, confirmAction, showResultPopup } = usePms()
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
                      <button onClick={() => confirmAction({ title: 'Approve Expense?', message: `Approve ${e.category} expense paid to ${e.paidTo}?`, details: [{ label: 'Amount', value: inr(e.amount) }, { label: 'Mode', value: e.paymentMethod }], confirmLabel: 'Approve', onConfirm: () => { if (decideExpense(e.id, 'Approved')) showResultPopup({ title: 'Expense Approved', message: `${e.category} (${inr(e.amount)}) approved.` }) } })} className="inline-flex h-8 items-center gap-1 rounded-[8px] bg-ok px-2.5 text-[12px] font-medium text-white"><CheckCircle2 className="size-3.5" /> Approve</button>
                      <button onClick={() => confirmAction({ title: 'Reject Expense?', message: `Reject ${e.category} expense (${inr(e.amount)})?`, confirmLabel: 'Reject', tone: 'err', onConfirm: () => decideExpense(e.id, 'Rejected') })} className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-err/30 px-2.5 text-[12px] font-medium text-err"><XCircle className="size-3.5" /> Reject</button>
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
  const { state, getBookingFinancials, collectPayment, confirmAction, showResultPopup, notify } = usePms()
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
                  <button onClick={() => confirmAction({ title: `Collect UPI Balance · Room ${b.roomNumber}?`, message: `Record UPI settlement for ${b.customerName}?`, details: [{ label: 'Amount', value: inr(fin.balanceDue) }], confirmLabel: 'Collect Payment', onConfirm: () => { const res = collectPayment({ bookingId: b.id, customerName: b.customerName, roomNumber: b.roomNumber, amount: fin.balanceDue, method: 'UPI', txReference: `SET-${b.roomNumber}-${Date.now().toString().slice(-4)}`, isAdvance: false }); if (res.ok) showResultPopup({ title: 'Payment Collected', message: `${inr(fin.balanceDue)} collected via UPI for Room ${b.roomNumber}.` }); else if (res.error) notify('err', 'Error', res.error) } })} className="h-8 rounded-[8px] bg-brand px-3 text-[12px] font-medium text-white">Collect UPI</button>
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
                  <button onClick={() => confirmAction({ title: `Settle Corporate / Credit Invoice ${inv.invoiceNumber}?`, message: `Record Bank Transfer settlement of ${inr(inv.balanceDue)} for ${inv.companyName ?? inv.customerName}?`, confirmLabel: 'Confirm Settlement', onConfirm: () => { const res = collectPayment({ invoiceId: inv.id, bookingId: inv.bookingId, customerName: inv.companyName ?? inv.customerName, roomNumber: inv.roomNumber, amount: inv.balanceDue, method: 'Bank Transfer', txReference: `INV-${inv.invoiceNumber}`, isAdvance: false }); if (res.ok) showResultPopup({ title: 'Invoice Settled', message: `${inv.invoiceNumber} settled via Bank Transfer.` }); else if (res.error) notify('err', 'Error', res.error) } })} className="h-8 rounded-[8px] bg-brand px-3 text-[12px] font-medium text-white">Settle Bank</button>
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
  const { state, currentRole, metrics, executeDailyClosing, reopenBusinessDate, advanceBusinessDate, confirmAction, showResultPopup, notify } = usePms()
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
        breadcrumbs={['Finance', 'Daily Closing & Night Audit']}
        title="Daily Closing, Business Date & Night Audit"
        description={`Business Date: ${state.hotel.businessDateLabel} · Active FY: ${state.hotel.activeFinancialYear} · Prevents duplicate room rent on date rollover`}
        primaryAction={
          state.hotel.dayClosed ? (
            <button
              onClick={() =>
                confirmAction({
                  title: 'Night Audit · Advance Business Date?',
                  message: `Roll hotel business date forward from ${state.hotel.businessDate} to the next business day? Night audit guarantees zero duplicate room charges.`,
                  confirmLabel: 'Advance Business Date',
                  onConfirm: () => {
                    const out = advanceBusinessDate()
                    if (!out.ok && out.error) notify('err', 'Rollover Blocked', out.error)
                    else showResultPopup({ title: 'Business Date Advanced', message: 'Hotel business date rolled forward cleanly with opening cash carried over.' })
                  },
                })
              }
              className="flex h-10 items-center gap-2 rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white shadow-sm hover:bg-brand-hover"
            >
              <CalendarDays className="size-4" /> Night Audit: Advance Business Date <ArrowRight className="size-4" />
            </button>
          ) : undefined
        }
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
                onClick={() =>
                  confirmAction({
                    title: `Execute Daily Closing (${state.hotel.businessDate})?`,
                    message: `Lock business date ${state.hotel.businessDate} with actual physical cash count of ${inr(actualCash)}?`,
                    details: [
                      { label: 'Expected Cash', value: inr(expectedCash) },
                      { label: 'Actual Counted', value: inr(actualCash) },
                      { label: 'Difference', value: inr(diff) },
                    ],
                    confirmLabel: 'Lock Business Date',
                    tone: diff !== 0 ? 'warn' : 'brand',
                    onConfirm: () => {
                      const out = executeDailyClosing(actualCash, reason)
                      if (!out.ok && out.error) notify('err', 'Closing Blocked', out.error)
                      else showResultPopup({ title: 'Day Closed & Locked', message: `Business date ${state.hotel.businessDate} is closed & locked.` })
                    },
                  })
                }
                className="flex h-10 items-center gap-2 rounded-[10px] bg-brand px-5 text-[13px] font-semibold text-white hover:bg-brand-hover"
              >
                <Lock className="size-4" /> Execute Daily Closing &amp; Lock Date
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-brand-line bg-brand-light p-4">
            <span className="text-[13px] font-medium text-brand">Business date {state.hotel.businessDate} is closed and locked.</span>
            {currentRole?.id === 'role-owner' && (
              <div className="flex gap-2">
                <input value={reopenReason} onChange={(e) => setReopenReason(e.target.value)} placeholder="Owner reopen reason" className="h-9 rounded-[8px] border border-line bg-surface px-3 text-[12px]" />
                <button
                  onClick={() =>
                    confirmAction({
                      title: 'Reopen Closed Business Date?',
                      message: `Reopen locked date ${state.hotel.businessDate}? This critical override will be recorded in the audit log.`,
                      confirmLabel: 'Reopen Date',
                      tone: 'warn',
                      onConfirm: () => reopenBusinessDate(reopenReason || 'Owner audited correction'),
                    })
                  }
                  className="flex h-9 items-center gap-1 rounded-[8px] bg-warn px-3 text-[12px] font-medium text-white"
                >
                  <Unlock className="size-3.5" /> Reopen
                </button>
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
