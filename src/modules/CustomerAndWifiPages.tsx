import React, { useMemo, useState } from 'react'
import {
  BookUser, Search, Plus, Eye, EyeOff, Wifi, RefreshCw, Ban, Copy, Share2,
  UserCheck, FileText, Building2, AlertCircle, CheckCircle2,
} from 'lucide-react'
import { usePms, validateGstin, validateIdDocument } from '../shared/state/PmsContext'
import { canPerformAction, maskIdProof } from '../shared/lib/permissions'
import {
  ContentCard, Drawer, EmptyState, FormSection, Modal, PageContainer, PageHeader,
  StatusBadge, TableContainer,
} from '../shared/components/LayoutKit'
import { cx, inr } from '../shared/lib/format'
import type { CustomerProfile, IdProofType } from '../types/pms'

export function CustomerRegisterPage({ onNavigate }: { onNavigate: (k: string) => void }) {
  const { state, currentRole, saveCustomer, confirmAction, showResultPopup, notify } = usePms()
  const [tab, setTab] = useState<'ledger' | 'directory'>('ledger')
  const [q, setQ] = useState('')
  const [selectedCustId, setSelectedCustId] = useState<string | null>(null)
  const [profileTab, setProfileTab] = useState<'personal' | 'current' | 'previous' | 'bookings' | 'invoices' | 'payments' | 'documents' | 'activity'>('personal')
  const [showRawId, setShowRawId] = useState(false)

  // New Customer Form
  const [addOpen, setAddOpen] = useState(false)
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [phoneNum, setPhoneNum] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [stateName, setStateName] = useState('')
  const [nationality, setNationality] = useState('Indian')
  const [idType, setIdType] = useState<IdProofType>('Aadhaar Card')
  const [idNumber, setIdNumber] = useState('')
  const [idFile, setIdFile] = useState('')
  const [vehicle, setVehicle] = useState('')
  const [purpose, setPurpose] = useState<CustomerProfile['purposeOfVisit']>('Business')
  const [companyId, setCompanyId] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [gstin, setGstin] = useState('')
  const [remarks, setRemarks] = useState('')
  const [formError, setFormError] = useState('')

  const canRevealId = currentRole ? canPerformAction(currentRole, 'view') && !['role-kitchen', 'role-housekeeping', 'role-canteen'].includes(currentRole.id) : false

  // Duplicate mobile detection without auto-merge (Section 12)
  const mobileMatches = useMemo(() => {
    const norm = mobile.replace(/[^0-9]/g, '')
    if (norm.length < 6) return []
    return state.customers.filter((c) => c.mobile.replace(/[^0-9]/g, '').includes(norm))
  }, [mobile, state.customers])

  const filteredEntries = state.registerEntries.filter((e) => {
    if (!q) return true
    const bkgNum = state.bookings.find((b) => b.id === e.bookingId)?.bookingNumber ?? ''
    return `${e.customerName} ${e.mobile} ${e.regNumber} ${e.roomNumber} ${bkgNum}`.toLowerCase().includes(q.toLowerCase())
  })

  const filteredCustomers = state.customers.filter((c) => {
    if (!q) return true
    const relatedBookings = state.bookings.filter((b) => b.customerId === c.id).map((b) => `${b.bookingNumber} ${b.roomNumber}`).join(' ')
    return `${c.name} ${c.mobile} ${c.regNumber} ${relatedBookings}`.toLowerCase().includes(q.toLowerCase())
  })

  const selectedCustomer = state.customers.find((c) => c.id === selectedCustId) ?? null

  const handleSaveNewCustomer = (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    const idErr = validateIdDocument(idType, idNumber)
    if (idErr) { setFormError(idErr); return }
    const gstErr = gstin.trim() ? validateGstin(gstin) : null
    if (gstErr) { setFormError(gstErr); return }
    const comp = companyId ? state.companies.find((c) => c.id === companyId) : undefined

    confirmAction({
      title: 'Confirm Customer Registration?',
      message: `Register ${name.trim()} (${mobile.trim()}) with ${idType} (${maskIdProof(idNumber.trim())})?`,
      details: [
        { label: 'Location', value: `${city.trim()}, ${stateName.trim()}` },
        { label: 'Company / GST', value: companyName.trim() || comp?.name ? `${companyName.trim() || comp?.name} ${gstin.trim() ? `(${gstin.trim().toUpperCase()})` : ''}` : 'Individual (No GST)' },
      ],
      confirmLabel: 'Confirm & Save Profile',
      onConfirm: () => {
        const created = saveCustomer({
          name: name.trim(),
          mobile: mobile.trim(),
          phoneNumber: phoneNum.trim() || undefined,
          email: email.trim() || `${name.toLowerCase().replace(/[^a-z]/g, '.')}@guest.in`,
          address: address.trim(),
          city: city.trim(),
          state: stateName.trim(),
          nationality: nationality.trim(),
          idProofType: idType,
          idProofNumber: idNumber.trim(),
          idProofAttachment: idFile || undefined,
          idVerified: true,
          vehicleNumber: vehicle.trim() || undefined,
          purposeOfVisit: purpose,
          companyId: companyId || undefined,
          companyName: companyName.trim() || comp?.name || undefined,
          gstin: gstin.trim().toUpperCase() || comp?.gstin || undefined,
          remarks: remarks.trim() || undefined,
        })
        setAddOpen(false)
        setName(''); setMobile(''); setPhoneNum(''); setAddress(''); setCity(''); setStateName('')
        setIdNumber(''); setIdFile(''); setRemarks(''); setCompanyId(''); setCompanyName(''); setGstin('')
        setSelectedCustId(created.id)
        showResultPopup({ title: 'Customer Registered', message: `${created.name} registered successfully.`, details: [{ label: 'Registration #', value: created.regNumber }] })
      },
    })
  }

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Front Office', 'Customer Register']}
        title="Customer Manual Entry Register"
        description="Digital chronological guest register & profile directory (shared mobile numbers remain distinct profiles)"
        primaryAction={
          <button onClick={() => setAddOpen(true)} className="flex h-10 items-center gap-2 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white hover:bg-brand-hover">
            <Plus className="size-4" /> New Customer Entry
          </button>
        }
        secondaryActions={
          <div className="flex rounded-[8px] border border-line bg-surface p-0.5">
            {([['ledger', 'Chronological Register'], ['directory', 'Customer Directory']] as const).map(([k, lbl]) => (
              <button key={k} onClick={() => setTab(k)} className={cx('h-9 rounded-[6px] px-3 text-[13px] font-medium', tab === k ? 'bg-brand-light text-brand' : 'text-ink-2 hover:text-ink')}>
                {lbl}
              </button>
            ))}
          </div>
        }
        filters={
          <label className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search mobile, name, reg #, room #, booking #…"
              className="h-10 w-full rounded-[8px] border border-line bg-canvas pl-9 pr-3 text-[13px]"
            />
          </label>
        }
      />

      {tab === 'ledger' ? (
        <TableContainer>
          <table className="w-full min-w-[960px] text-left text-[13px]">
            <thead className="border-b border-line bg-canvas text-[12px] text-ink-3">
              <tr>
                <th className="px-4 py-3 font-medium">Reg #</th>
                <th className="px-3 py-3 font-medium">Customer &amp; Mobile</th>
                <th className="px-3 py-3 font-medium">Room</th>
                <th className="px-3 py-3 font-medium">Check-in / Expected Out</th>
                <th className="px-3 py-3 text-right font-medium">Rate / Advance</th>
                <th className="px-3 py-3 font-medium">Company / GSTIN</th>
                <th className="px-4 py-3 font-medium">Wi-Fi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {filteredEntries.map((e) => (
                <tr key={e.id} onClick={() => { setSelectedCustId(e.customerId); setProfileTab('personal') }} className="cursor-pointer hover:bg-canvas/70">
                  <td className="num px-4 py-3 font-semibold text-brand">{e.regNumber}</td>
                  <td className="px-3 py-3">
                    <div className="font-medium text-ink">{e.customerName}</div>
                    <div className="num text-[12px] text-ink-3">{e.mobile} · {e.adults}A {e.children}C</div>
                  </td>
                  <td className="px-3 py-3"><span className="num font-semibold">{e.roomNumber}</span> <span className="text-[12px] text-ink-3">({e.roomCategoryName})</span></td>
                  <td className="num px-3 py-3 text-[12px] text-ink-2">
                    <div>In: {e.checkInDateTime}</div>
                    <div>Out: {e.actualCheckOutDateTime ?? e.expectedCheckOutDateTime}</div>
                  </td>
                  <td className="num px-3 py-3 text-right">
                    <div className="font-semibold">{inr(e.roomRate)}/n</div>
                    <div className="text-[12px] text-ok">Adv {inr(e.advanceAmount)} ({e.paymentMethod})</div>
                  </td>
                  <td className="px-3 py-3 text-[12px] text-ink-2">{e.companyName ? `${e.companyName} (${e.gstin})` : 'Individual'}</td>
                  <td className="px-4 py-3"><code className="rounded bg-canvas px-2 py-0.5 font-mono text-[12px]">{e.wifiCode ?? '—'}</code></td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableContainer>
      ) : (
        <TableContainer>
          <table className="w-full min-w-[820px] text-left text-[13px]">
            <thead className="border-b border-line bg-canvas text-[12px] text-ink-3">
              <tr>
                <th className="px-4 py-3 font-medium">Reg #</th>
                <th className="px-3 py-3 font-medium">Customer</th>
                <th className="px-3 py-3 font-medium">City / Nationality</th>
                <th className="px-3 py-3 font-medium">ID Proof (Masked)</th>
                <th className="px-3 py-3 font-medium">Purpose</th>
                <th className="px-4 py-3 text-right font-medium">Stays</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {filteredCustomers.map((c) => {
                const stays = state.bookings.filter((b) => b.customerId === c.id).length
                return (
                  <tr key={c.id} onClick={() => { setSelectedCustId(c.id); setProfileTab('personal') }} className="cursor-pointer hover:bg-canvas/70">
                    <td className="num px-4 py-3 font-semibold text-brand">{c.regNumber}</td>
                    <td className="px-3 py-3"><div className="font-medium text-ink">{c.name}</div><div className="num text-[12px] text-ink-3">{c.mobile} · {c.email}</div></td>
                    <td className="px-3 py-3 text-ink-2">{c.city || '—'}, {c.state || c.nationality}</td>
                    <td className="num px-3 py-3 text-[12px]">{c.idProofType}: {maskIdProof(c.idProofNumber)}</td>
                    <td className="px-3 py-3">{c.purposeOfVisit}</td>
                    <td className="num px-4 py-3 text-right font-semibold">{stays}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </TableContainer>
      )}

      {/* 8-Tab Customer Profile Drawer */}
      <Drawer
        open={!!selectedCustomer}
        onClose={() => { setSelectedCustId(null); setShowRawId(false) }}
        title={selectedCustomer?.name ?? ''}
        subtitle={selectedCustomer ? `${selectedCustomer.regNumber} · ${selectedCustomer.mobile}` : ''}
      >
        {selectedCustomer && (() => {
          const bookings = state.bookings.filter((b) => b.customerId === selectedCustomer.id)
          const activeStay = bookings.find((b) => b.status === 'Checked-in')
          const previousStays = bookings.filter((b) => b.status === 'Completed')
          const invoices = state.invoices.filter((i) => bookings.some((b) => b.id === i.bookingId))
          const payments = state.payments.filter((p) => bookings.some((b) => b.id === p.bookingId))
          const logs = state.auditLogs.filter((l) => l.details.includes(selectedCustomer.name) || l.entity === selectedCustomer.regNumber)

          const tabs = [
            ['personal', 'Personal'],
            ['current', 'Current Stay'],
            ['previous', 'Prev Stays'],
            ['bookings', 'Bookings'],
            ['invoices', 'Invoices'],
            ['payments', 'Payments'],
            ['documents', 'Documents'],
            ['activity', 'Activity'],
          ] as const

          return (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5 border-b border-line pb-3">
                {tabs.map(([k, lbl]) => (
                  <button
                    key={k}
                    onClick={() => setProfileTab(k)}
                    className={cx('rounded-[6px] px-2.5 py-1 text-[12px] font-medium', profileTab === k ? 'bg-brand text-white' : 'bg-canvas text-ink-2 hover:text-ink')}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              {profileTab === 'personal' && (
                <dl className="divide-y divide-line-soft text-[13px]">
                  <div className="flex justify-between py-2"><dt className="text-ink-3">Mobile Number</dt><dd className="num font-medium">{selectedCustomer.mobile}</dd></div>
                  <div className="flex justify-between py-2"><dt className="text-ink-3">Phone Number</dt><dd className="num">{selectedCustomer.phoneNumber ?? selectedCustomer.alternateMobile ?? '—'}</dd></div>
                  <div className="flex justify-between py-2"><dt className="text-ink-3">Email</dt><dd>{selectedCustomer.email}</dd></div>
                  <div className="flex justify-between py-2"><dt className="text-ink-3">Address</dt><dd className="text-right">{selectedCustomer.address}, {selectedCustomer.city}, {selectedCustomer.state}</dd></div>
                  <div className="flex justify-between py-2"><dt className="text-ink-3">Nationality</dt><dd>{selectedCustomer.nationality}</dd></div>
                  <div className="flex justify-between py-2"><dt className="text-ink-3">Vehicle</dt><dd className="num">{selectedCustomer.vehicleNumber ?? '—'}</dd></div>
                  <div className="flex justify-between py-2"><dt className="text-ink-3">Purpose</dt><dd>{selectedCustomer.purposeOfVisit}</dd></div>
                  <div className="flex justify-between py-2"><dt className="text-ink-3">Company / GSTIN</dt><dd className="num text-right">{selectedCustomer.companyName || selectedCustomer.gstin ? `${selectedCustomer.companyName ?? 'Company'} · ${selectedCustomer.gstin ?? ''}` : 'Optional (Not provided)'}</dd></div>
                  <div className="flex justify-between py-2"><dt className="text-ink-3">Remarks</dt><dd className="text-right">{selectedCustomer.remarks ?? '—'}</dd></div>
                </dl>
              )}

              {profileTab === 'current' && (
                activeStay ? (
                  <div className="rounded-[12px] border border-line bg-canvas p-4 space-y-2 text-[13px]">
                    <div className="font-semibold text-ink">Room {activeStay.roomNumber} · {activeStay.bookingNumber}</div>
                    <div className="num text-ink-2">{activeStay.arrivalDate} → {activeStay.departureDate} ({activeStay.nights} nights)</div>
                    <button onClick={() => { setSelectedCustId(null); onNavigate('inhouse') }} className="mt-2 text-[12px] font-medium text-brand hover:underline">Manage in In-house Guests →</button>
                  </div>
                ) : <p className="text-[13px] text-ink-3">No active in-house stay right now.</p>
              )}

              {profileTab === 'previous' && (
                previousStays.length === 0 ? <p className="text-[13px] text-ink-3">No completed previous stays.</p> : (
                  <div className="space-y-2">{previousStays.map((b) => <div key={b.id} className="rounded-[8px] border border-line p-3 text-[13px]"><div className="font-semibold">{b.bookingNumber} · Room {b.roomNumber}</div><div className="num text-[12px] text-ink-3">{b.arrivalDate} → {b.departureDate}</div></div>)}</div>
                )
              )}

              {profileTab === 'bookings' && (
                <div className="space-y-2">{bookings.map((b) => <div key={b.id} className="flex justify-between rounded-[8px] border border-line p-3 text-[13px]"><div><div className="font-semibold">{b.bookingNumber}</div><div className="num text-[12px] text-ink-3">Room {b.roomNumber} · {b.arrivalDate}</div></div><StatusBadge tone="info">{b.status}</StatusBadge></div>)}</div>
              )}

              {profileTab === 'invoices' && (
                invoices.length === 0 ? <p className="text-[13px] text-ink-3">No finalized invoices yet.</p> : (
                  <div className="space-y-2">{invoices.map((i) => <div key={i.id} className="flex justify-between rounded-[8px] border border-line p-3 text-[13px]"><div><div className="num font-semibold">{i.invoiceNumber}</div><div className="text-[12px] text-ink-3">{i.billingType}</div></div><div className="num font-semibold">{inr(i.totalAmount)}</div></div>)}</div>
                )
              )}

              {profileTab === 'payments' && (
                payments.length === 0 ? <p className="text-[13px] text-ink-3">No payment records.</p> : (
                  <div className="space-y-2">{payments.map((p) => <div key={p.id} className="flex justify-between rounded-[8px] border border-line p-3 text-[13px]"><div><div className="num font-semibold">{p.txNumber}</div><div className="text-[12px] text-ink-3">{p.method} · {p.createdAt}</div></div><div className="num font-semibold text-ok">{inr(p.amount)}</div></div>)}</div>
                )
              )}

              {profileTab === 'documents' && (
                <div className="rounded-[12px] border border-line bg-canvas p-4 space-y-2 text-[13px]">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{selectedCustomer.idProofType}</span>
                    {selectedCustomer.idVerified ? <StatusBadge tone="ok">Verified</StatusBadge> : <StatusBadge tone="warn">Pending</StatusBadge>}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="num font-semibold">{showRawId && canRevealId ? selectedCustomer.idProofNumber : maskIdProof(selectedCustomer.idProofNumber)}</span>
                    {canRevealId && (
                      <button onClick={() => setShowRawId((s) => !s)} className="flex items-center gap-1 text-[12px] font-medium text-brand">
                        {showRawId ? <><EyeOff className="size-3.5" /> Mask</> : <><Eye className="size-3.5" /> Reveal</>}
                      </button>
                    )}
                  </div>
                  {selectedCustomer.idProofAttachment && <div className="text-[12px] text-ink-3">Attachment: {selectedCustomer.idProofAttachment}</div>}
                </div>
              )}

              {profileTab === 'activity' && (
                logs.length === 0 ? <p className="text-[13px] text-ink-3">No activity records logged yet.</p> : (
                  <div className="space-y-2">{logs.map((l) => <div key={l.id} className="rounded-[8px] border border-line-soft p-2.5 text-[12px]"><div className="font-medium text-ink">{l.details}</div><div className="text-ink-3">{l.timestamp} · {l.actor}</div></div>)}</div>
                )
              )}
            </div>
          )
        })()}
      </Drawer>

      {/* Manual Customer Registration Modal — Organized FormSections + Mobile Search + Optional GST */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Manual Customer Registration" subtitle="Consistent 2-column guest registration · mobile lookup without auto-merging" maxWidth="max-w-2xl">
        <form onSubmit={handleSaveNewCustomer} className="space-y-6">
          {formError && (
            <div className="rounded-[8px] border border-err/30 bg-err-bg p-3 text-[13px] font-medium text-err">{formError}</div>
          )}

          <FormSection title="1. Personal Information" description="Mobile Number and Phone Number are stored as separate contact fields">
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="text-[12px] font-medium text-ink-2">Customer Full Name *</label><input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aarav Mehta" className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
              <div><label className="text-[12px] font-medium text-ink-2">Mobile Number *</label><input required value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="+91 98230 11223" className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
              <div><label className="text-[12px] font-medium text-ink-2">Phone Number (Optional)</label><input value={phoneNum} onChange={(e) => setPhoneNum(e.target.value)} placeholder="Landline / Alt Phone (Optional)" className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
              <div><label className="text-[12px] font-medium text-ink-2">Email (Optional)</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="guest@example.com" className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
              <div className="sm:col-span-2"><label className="text-[12px] font-medium text-ink-2">Address *</label><input required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, Area, Landmark *" className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
              <div><label className="text-[12px] font-medium text-ink-2">City *</label><input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="City *" className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
              <div><label className="text-[12px] font-medium text-ink-2">State *</label><input required value={stateName} onChange={(e) => setStateName(e.target.value)} placeholder="State *" className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
              <div><label className="text-[12px] font-medium text-ink-2">Vehicle Number</label><input value={vehicle} onChange={(e) => setVehicle(e.target.value)} placeholder="e.g. MH 12 AB 4820" className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
              <div>
                <label className="text-[12px] font-medium text-ink-2">Purpose of Visit</label>
                <select value={purpose} onChange={(e) => setPurpose(e.target.value as any)} className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]">
                  <option value="Business">Business</option><option value="Leisure">Leisure</option><option value="Family Event">Family Event</option><option value="Transit">Transit</option><option value="Other">Other</option>
                </select>
              </div>
            </div>

            {mobileMatches.length > 0 && (
              <div className="rounded-[12px] border border-warn/40 bg-warn-bg p-3.5 text-[12px]">
                <div className="flex items-center gap-1.5 font-semibold text-warn"><AlertCircle className="size-4" /> Existing profile(s) matched by mobile number:</div>
                <div className="mt-2 space-y-2">
                  {mobileMatches.map((m) => {
                    const prevStays = state.bookings.filter((b) => b.customerId === m.id)
                    return (
                      <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] bg-surface px-3 py-2">
                        <div>
                          <div><strong>{m.name}</strong> ({m.regNumber}) · {m.city}, {m.state}</div>
                          <div className="text-[11px] text-ink-3">Stay history: {prevStays.length} stay(s) · {m.idProofType}</div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setName(m.name); setMobile(m.mobile); setPhoneNum(m.phoneNumber ?? ''); setAddress(m.address); setCity(m.city); setStateName(m.state)
                              setIdType(m.idProofType === 'Aadhaar' ? 'Aadhaar Card' : m.idProofType); setIdNumber(m.idProofNumber)
                              setCompanyId(m.companyId ?? ''); setCompanyName(m.companyName ?? ''); setGstin(m.gstin ?? '')
                              notify('info', `Populated details from ${m.name}`)
                            }}
                            className="rounded-[6px] border border-brand px-2.5 py-1 text-[11.5px] font-semibold text-brand hover:bg-brand-light"
                          >
                            Auto-fill Form
                          </button>
                          <button
                            type="button"
                            onClick={() => { setAddOpen(false); setSelectedCustId(m.id); notify('info', `Selected existing profile: ${m.name}`) }}
                            className="rounded-[6px] bg-brand px-2.5 py-1 text-[11.5px] font-semibold text-white"
                          >
                            Select Existing
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
                <div className="mt-1.5 text-ink-2">Or keep filling below to register a separate profile without merging.</div>
              </div>
            )}
          </FormSection>

          <FormSection title="2. Company Information (Optional)" description="Do not force company details — optional during registration and editable at checkout">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-[12px] font-medium text-ink-2">Corporate Directory Account (Optional)</label>
                <select value={companyId} onChange={(e) => {
                  const cid = e.target.value
                  setCompanyId(cid)
                  const c = state.companies.find((x) => x.id === cid)
                  if (c) { setCompanyName(c.name); setGstin(c.gstin) }
                }} className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]">
                  <option value="">Individual Guest (No Company Billing)</option>
                  {state.companies.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.gstin})</option>)}
                </select>
              </div>
              <div><label className="text-[12px] font-medium text-ink-2">Company Name (Optional)</label><input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Optional" className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
              <div><label className="text-[12px] font-medium text-ink-2">GST Number (Optional)</label><input value={gstin} onChange={(e) => setGstin(e.target.value.toUpperCase())} placeholder="e.g. 27AABCM4521K1Z8 (Optional)" className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
            </div>
          </FormSection>

          <FormSection title="3. Identity Verification" description="All government ID types accepted · Document number masked after saving">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-[12px] font-medium text-ink-2">ID Proof Type *</label>
                <select value={idType} onChange={(e) => setIdType(e.target.value as IdProofType)} className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]">
                  <option value="Aadhaar Card">Aadhaar Card</option>
                  <option value="Driving Licence">Driving Licence</option>
                  <option value="Voter ID">Voter ID</option>
                  <option value="Passport">Passport</option>
                  <option value="Other Accepted Government ID">Other Accepted Government ID</option>
                </select>
              </div>
              <div><label className="text-[12px] font-medium text-ink-2">ID Proof Number *</label><input required value={idNumber} onChange={(e) => setIdNumber(e.target.value)} placeholder={idType === 'Aadhaar Card' ? '12-digit Aadhaar #' : `Enter ${idType} #`} className="num mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
              <div><label className="text-[12px] font-medium text-ink-2">ID Proof Attachment</label><input value={idFile} onChange={(e) => setIdFile(e.target.value)} placeholder="Document filename / scan tag" className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
              <div><label className="text-[12px] font-medium text-ink-2">Remarks</label><input value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Preferences / notes" className="mt-1 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
            </div>
          </FormSection>

          <div className="flex justify-end gap-2 border-t border-line-soft pt-3">
            <button type="button" onClick={() => setAddOpen(false)} className="h-10 rounded-[8px] border border-line px-4 text-[13px]">Cancel</button>
            <button type="submit" className="h-10 rounded-[8px] bg-brand px-5 text-[13px] font-semibold text-white">Save Customer Profile</button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  )
}

export function WifiSettingsPage() {
  const { state, updateHotelConfig, issueWifiCredential, regenerateWifiCredential, revokeWifiCredential, notify } = usePms()
  const [ssid, setSsid] = useState(state.hotel.wifiSsid)
  const [mode, setMode] = useState(state.hotel.wifiIntegrationMode)
  const [autoRevoke, setAutoRevoke] = useState(state.hotel.wifiAutoRevokeOnCheckout)
  const [issueOpen, setIssueOpen] = useState(false)
  const [bookingId, setBookingId] = useState('')

  const activeStays = state.bookings.filter((b) => b.status === 'Checked-in')

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Administration', 'Wi-Fi Settings']}
        title="Guest Wi-Fi Access Management"
        description="Unique non-mobile guest vouchers linked to active stays · auto-expires on checkout when enabled"
        primaryAction={
          <button onClick={() => { setBookingId(activeStays[0]?.id ?? ''); setIssueOpen(true) }} className="flex h-10 items-center gap-2 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white hover:bg-brand-hover">
            <Wifi className="size-4" /> Issue Voucher
          </button>
        }
      />

      <ContentCard title="Network & Provisioning Policy" subtitle="Clearly distinguishes manual voucher management from live router hotspot API provisioning.">
        <div className="grid gap-4 sm:grid-cols-3">
          <div><label className="text-[12px] font-medium text-ink-2">Guest Wi-Fi SSID</label><input value={ssid} onChange={(e) => setSsid(e.target.value)} className="mt-1 h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
          <div>
            <label className="text-[12px] font-medium text-ink-2">Provisioning Mode</label>
            <select value={mode} onChange={(e) => setMode(e.target.value as any)} className="mt-1 h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]">
              <option value="Manual Voucher">Manual Voucher Management (No router API)</option>
              <option value="Router Provisioned">Hotspot Router Provisioned</option>
            </select>
          </div>
          <div className="flex items-end">
            <label className="flex h-10 items-center gap-2 text-[13px] font-medium text-ink">
              <input type="checkbox" checked={autoRevoke} onChange={(e) => setAutoRevoke(e.target.checked)} className="accent-brand" />
              Auto-expire Wi-Fi at check-out
            </label>
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <button onClick={() => updateHotelConfig({ wifiSsid: ssid, wifiIntegrationMode: mode, wifiAutoRevokeOnCheckout: autoRevoke })} className="h-10 rounded-[8px] border border-line px-4 text-[13px] font-medium hover:bg-canvas">
            Save Wi-Fi Settings
          </button>
        </div>
      </ContentCard>

      <TableContainer>
        <table className="w-full min-w-[840px] text-left text-[13px]">
          <thead className="border-b border-line bg-canvas text-[12px] text-ink-3">
            <tr>
              <th className="px-4 py-3 font-medium">Room / Guest</th>
              <th className="px-3 py-3 font-medium">Network SSID</th>
              <th className="px-3 py-3 font-medium">Access Voucher</th>
              <th className="px-3 py-3 font-medium">Validity Window</th>
              <th className="px-3 py-3 font-medium">Mode / Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {state.wifiCredentials.map((w) => (
              <tr key={w.id}>
                <td className="px-4 py-3"><div className="font-semibold">Room {w.roomNumber} · {w.customerName}</div><div className="num text-[12px] text-ink-3">{w.customerMobile}</div></td>
                <td className="px-3 py-3 font-medium">{w.ssid}</td>
                <td className="px-3 py-3"><code className="rounded bg-brand-light px-2.5 py-1 font-mono text-[13px] font-semibold text-brand">{w.accessCode}</code></td>
                <td className="num px-3 py-3 text-[12px] text-ink-2">{w.activatedAt} → {w.expiresAt}</td>
                <td className="px-3 py-3">
                  <div className="flex flex-col gap-1">
                    <StatusBadge tone={w.status === 'Active' ? 'ok' : w.status === 'Expired' ? 'neutral' : 'err'}>{w.status}</StatusBadge>
                    <span className="text-[11px] text-ink-3">{w.mode}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-1.5">
                    <button onClick={() => { navigator.clipboard?.writeText(`Wi-Fi: ${w.ssid} | Code: ${w.accessCode}`); notify('ok', 'Credentials copied') }} className="grid size-8 place-items-center rounded-[8px] border border-line hover:bg-canvas" title="Copy"><Copy className="size-3.5" /></button>
                    <button onClick={() => notify('info', `Shared Wi-Fi voucher with ${w.customerMobile}`, `Code: ${w.accessCode}`)} className="grid size-8 place-items-center rounded-[8px] border border-line hover:bg-canvas" title="Share"><Share2 className="size-3.5" /></button>
                    <button onClick={() => regenerateWifiCredential(w.id)} className="grid size-8 place-items-center rounded-[8px] border border-line hover:bg-canvas" title="Regenerate"><RefreshCw className="size-3.5" /></button>
                    {w.status === 'Active' && (
                      <button onClick={() => revokeWifiCredential(w.id)} className="grid size-8 place-items-center rounded-[8px] border border-err/30 text-err hover:bg-err-bg" title="Revoke"><Ban className="size-3.5" /></button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableContainer>

      <Modal open={issueOpen} onClose={() => setIssueOpen(false)} title="Issue Guest Wi-Fi Voucher" subtitle="Generates a unique access code (never uses guest mobile number).">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const b = activeStays.find((s) => s.id === bookingId)
            if (b) issueWifiCredential({ roomNumber: b.roomNumber, customerId: b.customerId, bookingId: b.id, expiresAt: `${b.departureDate} 12:00` })
            setIssueOpen(false)
          }}
          className="space-y-4"
        >
          <select required value={bookingId} onChange={(e) => setBookingId(e.target.value)} className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]">
            {activeStays.map((b) => <option key={b.id} value={b.id}>Room {b.roomNumber} · {b.customerName} (Out {b.departureDate})</option>)}
          </select>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setIssueOpen(false)} className="h-10 rounded-[8px] border border-line px-4 text-[13px]">Cancel</button>
            <button type="submit" disabled={!bookingId} className="h-10 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white">Generate &amp; Issue</button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  )
}
