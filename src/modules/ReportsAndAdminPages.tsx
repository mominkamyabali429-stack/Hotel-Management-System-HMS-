import React, { useState } from 'react'
import {
  FileSpreadsheet, CalendarRange, BedDouble, Coffee, Wallet, Scale, ShieldCheck,
  ScrollText, Settings2, FileDown, Printer, Plus, CheckCircle2, Ban, UserPlus,
} from 'lucide-react'
import { usePms } from '../shared/state/PmsContext'
import { canPerformAction, NAV_GROUPS } from '../shared/lib/permissions'
import {
  ContentCard, Modal, PageContainer, PageHeader, StatKpiCard, StatusBadge, TableContainer,
} from '../shared/components/LayoutKit'
import { cx, inr, pct } from '../shared/lib/format'
import type { CheckoutPolicyMode, PaymentMethod, PermissionAction, RoleDefinition } from '../types/pms'

type PeriodPreset = 'Today' | 'Yesterday' | 'This Week' | 'This Month' | 'Last Month' | 'This Year' | 'Custom'

export function ReportsPage({ screen }: { screen: string }) {
  const { state, currentRole, metrics, getBookingFinancials, notify } = usePms()
  const [period, setPeriod] = useState<PeriodPreset>('Today')
  const [fyFilter, setFyFilter] = useState<string>(state.hotel.activeFinancialYear)
  const [customFrom, setCustomFrom] = useState('2026-12-01')
  const [customTo, setCustomTo] = useState('2026-12-02')
  const [catFilter, setCatFilter] = useState('all')

  const canExport = currentRole ? canPerformAction(currentRole, 'export') : false
  const canPrint = currentRole ? canPerformAction(currentRole, 'print') : false

  const exportCsv = (title: string, rows: string[][]) => {
    if (!canExport) {
      notify('err', 'Export denied', 'Your role does not have report export permission.')
      return
    }
    const csv = rows.map((r) => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${title.toLowerCase().replace(/\s+/g, '-')}-${period.toLowerCase().replace(/\s+/g, '-')}.csv`
    a.click()
    URL.revokeObjectURL(url)
    notify('ok', `${title} exported as CSV/Excel`)
  }

  const fyMult = fyFilter !== state.hotel.activeFinancialYear ? 12 : 1
  const mult = (period === 'Yesterday' ? 0.92 : period === 'This Week' ? 5.8 : period === 'This Month' ? 18.4 : period === 'Last Month' ? 24.5 : period === 'This Year' ? 210 : 1) * fyMult

  const meta: Record<string, { title: string; desc: string }> = {
    daily_report: { title: 'Daily Business Report', desc: 'Earned revenue vs payment collections vs approved expenses & cash closing' },
    monthly_report: { title: 'Monthly & Yearly Business Report', desc: 'Aggregated room, canteen, tax, expense & net profit summary' },
    room_report: { title: 'Room Occupancy & Revenue Report', desc: 'Category-wise & room-wise performance, occupancy, ADR & RevPAR' },
    canteen_report: { title: 'Canteen Sales & KOT Report', desc: 'Item-wise canteen sales, KOT volumes & room service posting summary' },
    payment_report: { title: 'Payment Method, Company & Refund Report', desc: 'Breakdown by Cash, UPI, Cards, Bank Transfer, Corporate & Refunds' },
    income_expense_report: { title: 'Income vs Expense Report', desc: 'Accounting basis: Earned income (excluding advances) vs approved expenses' },
  }
  const currentMeta = meta[screen] ?? meta.daily_report

  const totalEarned = Math.round(metrics.todaysTotalIncome * mult)
  const totalExp = Math.round(metrics.todaysExpenses * mult)
  const totalCollected = Math.round(metrics.todaysCollections * mult)

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Reports', currentMeta.title]}
        title={currentMeta.title}
        description={currentMeta.desc}
        primaryAction={
          canExport ? (
            <button
              onClick={() =>
                exportCsv(currentMeta.title, [
                  ['Metric', 'Period', 'Amount'],
                  ['Total Earned Income', period, String(totalEarned)],
                  ['Total Collections', period, String(totalCollected)],
                  ['Approved Expenses', period, String(totalExp)],
                  ['Net Surplus', period, String(totalEarned - totalExp)],
                ])
              }
              className="flex h-10 items-center gap-2 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white hover:bg-brand-hover"
            >
              <FileDown className="size-4" /> Export Excel / CSV
            </button>
          ) : undefined
        }
        secondaryActions={
          canPrint ? (
            <button onClick={() => window.print()} className="flex h-10 items-center gap-2 rounded-[8px] border border-line bg-surface px-4 text-[13px] font-medium text-ink hover:bg-canvas">
              <Printer className="size-4" /> Print / PDF
            </button>
          ) : undefined
        }
        filters={
          <>
            <select value={fyFilter} onChange={(e) => setFyFilter(e.target.value)} className="h-10 rounded-[10px] border border-brand-line bg-brand-light px-3 text-[13px] font-semibold text-brand">
              {state.hotel.financialYears.map((fy) => (
                <option key={fy.id} value={fy.label}>{fy.label} ({fy.status})</option>
              ))}
            </select>
            <select value={period} onChange={(e) => setPeriod(e.target.value as PeriodPreset)} className="h-10 rounded-[10px] border border-line bg-surface px-3 text-[13px] font-medium">
              {(['Today', 'Yesterday', 'This Week', 'This Month', 'Last Month', 'This Year', 'Custom'] as const).map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            {period === 'Custom' && (
              <>
                <input type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} className="num h-10 rounded-[10px] border border-line bg-surface px-3 text-[13px]" />
                <input type="date" value={customTo} onChange={(e) => setCustomTo(e.target.value)} className="num h-10 rounded-[10px] border border-line bg-surface px-3 text-[13px]" />
              </>
            )}
            <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="h-10 rounded-[10px] border border-line bg-surface px-3 text-[13px]">
              <option value="all">All Room Categories</option>
              {state.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </>
        }
      />

      {/* Accounting Basis Banner */}
      <div className="rounded-[12px] border border-brand-line bg-brand-light px-4 py-2.5 text-[12px] font-medium text-brand">
        <strong>{fyFilter}</strong> · Business Date: {state.hotel.businessDateLabel} · Accounting Basis: Earned Revenue (Room + Canteen + Other Income) is tracked separately from Payment Collections &amp; Advance Deposits.
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatKpiCard label={`Earned Revenue (${period})`} value={inr(totalEarned)} tone="ok" icon={FileSpreadsheet} />
        <StatKpiCard label="Payment Collections" value={inr(totalCollected)} tone="brand" icon={Wallet} />
        <StatKpiCard label="Approved Expenses" value={inr(totalExp)} tone="err" icon={Scale} />
        <StatKpiCard label="Net Operating Margin" value={inr(totalEarned - totalExp)} tone="info" icon={CalendarRange} />
      </div>

      {(screen === 'room_report' || screen === 'daily_report' || screen === 'monthly_report') && (
        <ContentCard title="Room Category & Occupancy Report">
          <TableContainer>
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-line bg-canvas text-[12px] text-ink-3">
                <tr><th className="px-4 py-3">Category</th><th className="px-3 py-3">Total</th><th className="px-3 py-3">Occupied</th><th className="px-3 py-3">Occ %</th><th className="px-4 py-3 text-right">Est. Revenue ({period})</th></tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {state.categories.filter((c) => catFilter === 'all' || c.id === catFilter).map((c) => {
                  const rms = state.rooms.filter((r) => r.categoryId === c.id)
                  const occ = rms.filter((r) => r.occupancyStatus === 'Occupied')
                  const rev = Math.round(occ.reduce((s, r) => s + (r.customRate ?? r.defaultRate), 0) * mult)
                  return (
                    <tr key={c.id}>
                      <td className="px-4 py-3 font-semibold">{c.name} ({c.acType})</td>
                      <td className="num px-3 py-3">{rms.length}</td>
                      <td className="num px-3 py-3">{occ.length}</td>
                      <td className="num px-3 py-3">{pct(rms.length ? (occ.length / rms.length) * 100 : null)}</td>
                      <td className="num px-4 py-3 text-right font-semibold">{inr(rev)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </TableContainer>
        </ContentCard>
      )}

      {(screen === 'canteen_report' || screen === 'daily_report') && (
        <ContentCard title="Food Item Sales & KOT Summary">
          <TableContainer>
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-line bg-canvas text-[12px] text-ink-3">
                <tr><th className="px-4 py-3">KOT #</th><th className="px-3 py-3">Ref</th><th className="px-3 py-3">Order Type</th><th className="px-3 py-3">Status</th><th className="px-4 py-3 text-right">Amount</th></tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {state.kotOrders.map((k) => {
                  const amt = k.items.filter((i) => !i.cancelled && !i.complimentary).reduce((s, i) => s + i.qty * i.unitPrice, 0)
                  return (
                    <tr key={k.id}>
                      <td className="num px-4 py-3 font-semibold">{k.kotNumber}</td>
                      <td className="px-3 py-3">{k.counterRef}</td>
                      <td className="px-3 py-3">{k.orderType}</td>
                      <td className="px-3 py-3"><StatusBadge tone={k.status === 'Delivered' || k.status === 'Ready' ? 'ok' : 'info'}>{k.status}</StatusBadge></td>
                      <td className="num px-4 py-3 text-right font-semibold">{inr(amt)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </TableContainer>
        </ContentCard>
      )}

      {(screen === 'payment_report' || screen === 'income_expense_report' || screen === 'daily_report' || screen === 'monthly_report') && (
        <div className="grid gap-6 lg:grid-cols-2">
          <ContentCard title="Payment Method & Refund Report">
            <div className="divide-y divide-line-soft text-[13px]">
              {(['Cash', 'UPI', 'Credit Card', 'Debit Card', 'Bank Transfer'] as const).map((m) => {
                const amt = Math.round(state.payments.filter((p) => p.method === m && p.status === 'Completed').reduce((s, p) => s + p.amount, 0) * mult)
                return <div key={m} className="flex justify-between py-2.5"><span>{m}</span><span className="num font-semibold">{inr(amt)}</span></div>
              })}
              <div className="flex justify-between py-2.5 text-warn"><span>Outstanding In-house Balances</span><span className="num font-semibold">{inr(state.bookings.filter((b) => b.status === 'Checked-in').reduce((s, b) => s + getBookingFinancials(b.id).balanceDue, 0))}</span></div>
            </div>
          </ContentCard>

          <ContentCard title="Expense Category Summary">
            <div className="divide-y divide-line-soft text-[13px]">
              {state.expenses.map((e) => (
                <div key={e.id} className="flex justify-between py-2.5">
                  <span>{e.category} <span className="text-[12px] text-ink-3">({e.paidTo})</span></span>
                  <span className="num font-semibold">{inr(Math.round(e.amount * mult))}</span>
                </div>
              ))}
            </div>
          </ContentCard>
        </div>
      )}
    </PageContainer>
  )
}

export function UsersRolesPage() {
  const { state, currentUser, saveRole, saveUser, toggleUserStatus, confirmAction } = usePms()
  const [userOpen, setUserOpen] = useState(false)
  const [uName, setUName] = useState('')
  const [uEmail, setUEmail] = useState('')
  const [uPhone, setUPhone] = useState('+91 98')
  const [uRoleId, setURoleId] = useState(state.roles[2]?.id ?? 'role-receptionist')
  const [uOtp, setUOtp] = useState(false)

  const [roleOpen, setRoleOpen] = useState(false)
  const [editingRole, setEditingRole] = useState<RoleDefinition | null>(null)
  const [rName, setRName] = useState('')
  const [rDesc, setRDesc] = useState('')
  const [rActions, setRActions] = useState<PermissionAction[]>(['view', 'add'])
  const [rScreens, setRScreens] = useState<string[]>(['dashboard', 'room_board'])

  const ALL_ACTIONS: PermissionAction[] = ['view', 'add', 'edit', 'archive', 'cancel', 'approve', 'refund', 'print', 'export']

  const openRoleEditor = (r?: RoleDefinition) => {
    setEditingRole(r ?? null)
    setRName(r?.name ?? '')
    setRDesc(r?.description ?? '')
    setRActions(r?.actions ?? ['view'])
    setRScreens(r?.allowedScreens ?? ['dashboard'])
    setRoleOpen(true)
  }

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={['Administration', 'Users & Roles']}
        title="Users, Roles & Granular Permissions"
        description="7 default hospitality roles + custom role builder (View, Add, Edit, Archive, Cancel, Approve, Refund, Print, Export)"
        primaryAction={<button onClick={() => setUserOpen(true)} className="flex h-10 items-center gap-2 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white"><UserPlus className="size-4" /> Add Staff User</button>}
        secondaryActions={<button onClick={() => openRoleEditor()} className="flex h-10 items-center gap-2 rounded-[8px] border border-line bg-surface px-4 text-[13px] font-medium text-ink hover:bg-canvas"><Plus className="size-4" /> Custom Role</button>}
      />

      <ContentCard title="Staff Accounts">
        <TableContainer>
          <table className="w-full min-w-[740px] text-left text-[13px]">
            <thead className="border-b border-line bg-canvas text-[12px] text-ink-3">
              <tr><th className="px-4 py-3">Staff Member</th><th className="px-3 py-3">Role</th><th className="px-3 py-3">OTP</th><th className="px-3 py-3">Status</th><th className="px-4 py-3 text-right">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {state.users.map((u) => {
                const r = state.roles.find((rl) => rl.id === u.roleId)
                return (
                  <tr key={u.id}>
                    <td className="px-4 py-3"><div className="font-semibold">{u.name}</div><div className="text-[12px] text-ink-3">{u.email} · {u.phone}</div></td>
                    <td className="px-3 py-3"><StatusBadge tone="brand">{r?.name ?? 'Staff'}</StatusBadge></td>
                    <td className="px-3 py-3 text-[12px]">{u.otpRequired ? 'Required' : 'Optional'}</td>
                    <td className="px-3 py-3"><StatusBadge tone={u.status === 'Active' ? 'ok' : 'err'}>{u.status}</StatusBadge></td>
                    <td className="px-4 py-3 text-right">
                      {u.id !== currentUser?.id && (
                        <button
                          onClick={() =>
                            confirmAction({
                              title: `${u.status === 'Active' ? 'Deactivate' : 'Activate'} Staff User?`,
                              message: `${u.status === 'Active' ? 'Deactivate' : 'Activate'} ${u.name} (${r?.name ?? 'Staff'}) account access?`,
                              confirmLabel: u.status === 'Active' ? 'Deactivate' : 'Activate',
                              tone: u.status === 'Active' ? 'err' : 'brand',
                              onConfirm: () => toggleUserStatus(u.id),
                            })
                          }
                          className={cx('inline-flex h-8 items-center gap-1 rounded-[8px] border px-2.5 text-[12px] font-medium', u.status === 'Active' ? 'border-err/30 text-err hover:bg-err-bg' : 'border-ok/30 text-ok hover:bg-ok-bg')}
                        >
                          {u.status === 'Active' ? <><Ban className="size-3.5" /> Deactivate</> : <><CheckCircle2 className="size-3.5" /> Activate</>}
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </TableContainer>
      </ContentCard>

      <ContentCard title="Roles & Permission Matrix">
        <div className="grid gap-4 md:grid-cols-2">
          {state.roles.map((r) => (
            <div key={r.id} className="rounded-[12px] border border-line p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[15px] font-semibold text-ink">{r.name}</div>
                  <div className="text-[12px] text-ink-3">{r.description}</div>
                </div>
                <button onClick={() => openRoleEditor(r)} className="h-8 shrink-0 rounded-[8px] border border-line px-3 text-[12px] font-medium hover:bg-canvas">Edit Permissions</button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {r.actions.map((a) => <span key={a} className="rounded bg-canvas px-2 py-0.5 text-[11px] font-medium capitalize text-ink-2">{a}</span>)}
              </div>
            </div>
          ))}
        </div>
      </ContentCard>

      <Modal open={userOpen} onClose={() => setUserOpen(false)} title="Add Staff User">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            saveUser({ name: uName, email: uEmail, phone: uPhone, password: 'demo', roleId: uRoleId, status: 'Active', otpRequired: uOtp })
            setUserOpen(false); setUName(''); setUEmail('')
          }}
          className="space-y-3"
        >
          <input required placeholder="Full Name *" value={uName} onChange={(e) => setUName(e.target.value)} className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          <input required type="email" placeholder="Work Email *" value={uEmail} onChange={(e) => setUEmail(e.target.value)} className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          <input required placeholder="Mobile *" value={uPhone} onChange={(e) => setUPhone(e.target.value)} className="num h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          <select value={uRoleId} onChange={(e) => setURoleId(e.target.value)} className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]">
            {state.roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
          <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked={uOtp} onChange={(e) => setUOtp(e.target.checked)} className="accent-brand" /> Require OTP on login</label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setUserOpen(false)} className="h-10 rounded-[8px] border border-line px-4 text-[13px]">Cancel</button>
            <button type="submit" className="h-10 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white">Create Account</button>
          </div>
        </form>
      </Modal>

      <Modal open={roleOpen} onClose={() => setRoleOpen(false)} title={editingRole ? `Edit ${editingRole.name}` : 'Create Custom Role'} maxWidth="max-w-2xl">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            saveRole({
              id: editingRole?.id ?? `role-${Date.now().toString().slice(-4)}`,
              name: rName, description: rDesc, isDefault: editingRole?.isDefault ?? false,
              mfaRequired: editingRole?.mfaRequired ?? false, allowedScreens: rScreens, actions: rActions,
            })
            setRoleOpen(false)
          }}
          className="space-y-4"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <input required placeholder="Role Name *" value={rName} onChange={(e) => setRName(e.target.value)} className="h-10 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
            <input required placeholder="Description *" value={rDesc} onChange={(e) => setRDesc(e.target.value)} className="h-10 rounded-[8px] border border-line bg-canvas px-3 text-[13px]" />
          </div>
          <div>
            <div className="mb-2 text-[12px] font-semibold text-ink-2">Action Permissions</div>
            <div className="flex flex-wrap gap-2">
              {ALL_ACTIONS.map((a) => (
                <label key={a} className="flex items-center gap-1.5 rounded-[8px] border border-line px-3 py-1.5 text-[12px] capitalize">
                  <input
                    type="checkbox"
                    checked={rActions.includes(a)}
                    onChange={() => setRActions((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]))}
                    className="accent-brand"
                  />
                  {a}
                </label>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-2 text-[12px] font-semibold text-ink-2">Accessible Screens</div>
            <div className="grid max-h-48 grid-cols-2 gap-1.5 overflow-y-auto rounded-[8px] border border-line p-3 sm:grid-cols-3">
              {NAV_GROUPS.flatMap((g) => g.items).map((it) => (
                <label key={it.key} className="flex items-center gap-1.5 text-[12px]">
                  <input
                    type="checkbox"
                    checked={rScreens.includes(it.key)}
                    onChange={() => setRScreens((prev) => (prev.includes(it.key) ? prev.filter((x) => x !== it.key) : [...prev, it.key]))}
                    className="accent-brand"
                  />
                  <span className="truncate">{it.label}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setRoleOpen(false)} className="h-10 rounded-[8px] border border-line px-4 text-[13px]">Cancel</button>
            <button type="submit" className="h-10 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white">Save Role</button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  )
}

export function AuditHistoryPage() {
  const { state } = usePms()
  return (
    <PageContainer>
      <PageHeader breadcrumbs={['Administration', 'Audit History']} title="System Audit History" description="Immutable log of authentication, rate overrides, check-in/out, billing & daily closings" />
      <TableContainer>
        <table className="w-full min-w-[820px] text-left text-[13px]">
          <thead className="border-b border-line bg-canvas text-[12px] text-ink-3">
            <tr><th className="px-4 py-3">Timestamp</th><th className="px-3 py-3">Actor &amp; Role</th><th className="px-3 py-3">Module / Action</th><th className="px-3 py-3">Entity</th><th className="px-4 py-3">Details</th></tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {state.auditLogs.map((a) => (
              <tr key={a.id}>
                <td className="num px-4 py-3 text-[12px] text-ink-3">{a.timestamp}</td>
                <td className="px-3 py-3"><span className="font-medium">{a.actor}</span> <span className="text-[12px] text-ink-3">({a.roleName})</span></td>
                <td className="px-3 py-3"><StatusBadge tone={a.severity === 'critical' ? 'err' : a.severity === 'warn' ? 'warn' : 'info'}>{a.module} · {a.action}</StatusBadge></td>
                <td className="num px-3 py-3 font-semibold">{a.entity}</td>
                <td className="px-4 py-3 text-ink-2">{a.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableContainer>
    </PageContainer>
  )
}

export function SettingsPage() {
  const { state, currentRole, updateHotelConfig, createFinancialYear, closeFinancialYear, switchFinancialYear, confirmAction, showResultPopup } = usePms()
  const h = state.hotel
  const [hotelName, setHotelName] = useState(h.hotelName)
  const [address, setAddress] = useState(h.address)
  const [phone, setPhone] = useState(h.contactNumber)
  const [gstin, setGstin] = useState(h.gstin)
  const [checkIn, setCheckIn] = useState(h.checkInTime)
  const [checkOut, setCheckOut] = useState(h.checkOutTime)
  const [policyMode, setPolicyMode] = useState<CheckoutPolicyMode>(h.checkoutPolicyMode)
  const [graceMins, setGraceMins] = useState(h.gracePeriodMinutes)
  const [lateFeeHr, setLateFeeHr] = useState(h.lateCheckoutHourlyFee)
  const [halfDayHrs, setHalfDayHrs] = useState(h.lateCheckoutHalfDayThresholdHours)
  const [allowShortStay, setAllowShortStay] = useState(h.allowHourlyShortStay)
  const [bizTime, setBizTime] = useState(h.currentBusinessTime)
  const [billingPolicy, setBillingPolicy] = useState(h.billingPolicy)
  const [invPrefix, setInvPrefix] = useState(h.invoicePrefix)
  const [gstStd, setGstStd] = useState(h.gstRoomStdPct)
  const [gstLux, setGstLux] = useState(h.gstRoomLuxPct)
  const [gstFood, setGstFood] = useState(h.gstCanteenPct)
  const [printerOnline, setPrinterOnline] = useState(h.kotPrinterOnline)
  const [methods, setMethods] = useState<PaymentMethod[]>(h.enabledPaymentMethods)

  const [newFyLabel, setNewFyLabel] = useState('FY 2027-28')
  const [newFyStart, setNewFyStart] = useState('2027-04-01')
  const [newFyEnd, setNewFyEnd] = useState('2028-03-31')

  const ALL_METHODS: PaymentMethod[] = ['Cash', 'UPI', 'Debit Card', 'Credit Card', 'Bank Transfer', 'Credit / Pay Later']
  const canManageFy = currentRole?.id === 'role-owner' || currentRole?.id === 'role-accountant'

  return (
    <PageContainer>
      <PageHeader breadcrumbs={['Administration', 'Settings']} title="Hotel, Checkout Policy & Financial Year Settings" description="Configure property profile, 24-hour/fixed checkout policy, grace minutes, GST slabs, business clock & Financial Years" />

      <form
        onSubmit={(e) => {
          e.preventDefault()
          updateHotelConfig({
            hotelName, address, contactNumber: phone, gstin, checkInTime: checkIn, checkOutTime: checkOut,
            checkoutPolicyMode: policyMode, gracePeriodMinutes: graceMins, lateCheckoutHourlyFee: lateFeeHr,
            lateCheckoutHalfDayThresholdHours: halfDayHrs, allowHourlyShortStay: allowShortStay, currentBusinessTime: bizTime,
            billingPolicy, invoicePrefix: invPrefix, gstRoomStdPct: gstStd, gstRoomLuxPct: gstLux,
            gstCanteenPct: gstFood, kotPrinterOnline: printerOnline, enabledPaymentMethods: methods,
          })
        }}
        className="space-y-6"
      >
        <ContentCard title="Hotel Profile & Billing Policies">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div><label className="text-[12px] font-medium text-ink-2">Hotel Name</label><input value={hotelName} onChange={(e) => setHotelName(e.target.value)} className="mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div><label className="text-[12px] font-medium text-ink-2">Contact Number</label><input value={phone} onChange={(e) => setPhone(e.target.value)} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div><label className="text-[12px] font-medium text-ink-2">GSTIN</label><input value={gstin} onChange={(e) => setGstin(e.target.value.toUpperCase())} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div className="sm:col-span-2"><label className="text-[12px] font-medium text-ink-2">Address</label><input value={address} onChange={(e) => setAddress(e.target.value)} className="mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div>
              <label className="text-[12px] font-medium text-ink-2">Canteen Billing Policy</label>
              <select value={billingPolicy} onChange={(e) => setBillingPolicy(e.target.value as any)} className="mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]">
                <option value="Post Canteen to Room Folio">Post Canteen to Room Folio</option>
                <option value="Separate Canteen Settlement">Separate Canteen Settlement</option>
              </select>
            </div>
            <div><label className="text-[12px] font-medium text-ink-2">Invoice Prefix</label><input value={invPrefix} onChange={(e) => setInvPrefix(e.target.value)} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div><label className="text-[12px] font-medium text-ink-2">Active Business Date</label><input disabled value={h.businessDateLabel} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas/50 px-3 text-[13px] text-ink-3" /></div>
            <div><label className="text-[12px] font-medium text-ink-2">Operational Clock (HH:MM)</label><input value={bizTime} onChange={(e) => setBizTime(e.target.value)} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
          </div>
        </ContentCard>

        <ContentCard title="24-Hour & Configurable Checkout Policy">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="text-[12px] font-medium text-ink-2">Default Checkout Policy</label>
              <select value={policyMode} onChange={(e) => setPolicyMode(e.target.value as CheckoutPolicyMode)} className="mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]">
                <option value="Fixed Daily">Fixed Daily Checkout Time</option>
                <option value="24-Hour Rolling">Rolling 24-Hour Checkout (from Check-in)</option>
                <option value="Hourly Short-Stay">Hourly / Short-Stay Default</option>
              </select>
            </div>
            <div><label className="text-[12px] font-medium text-ink-2">Standard Check-in Time</label><input value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div><label className="text-[12px] font-medium text-ink-2">Fixed Check-out Time</label><input value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div><label className="text-[12px] font-medium text-ink-2">Grace Period (Minutes)</label><input type="number" min={0} max={240} value={graceMins} onChange={(e) => setGraceMins(Number(e.target.value))} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div><label className="text-[12px] font-medium text-ink-2">Late Checkout Hourly Fee (₹)</label><input type="number" min={0} value={lateFeeHr} onChange={(e) => setLateFeeHr(Number(e.target.value))} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div><label className="text-[12px] font-medium text-ink-2">Half-Day Charge After (Hrs)</label><input type="number" min={1} max={12} value={halfDayHrs} onChange={(e) => setHalfDayHrs(Number(e.target.value))} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
          </div>
          <label className="mt-4 flex items-center gap-2.5 text-[13px] font-medium text-ink">
            <input type="checkbox" checked={allowShortStay} onChange={(e) => setAllowShortStay(e.target.checked)} className="size-4 accent-brand" />
            Enable Hourly / Short-Stay Bookings on Check-in screen
          </label>
        </ContentCard>

        <ContentCard title="Tax Configuration, Payment Methods & KOT Printer">
          <div className="grid gap-4 sm:grid-cols-3">
            <div><label className="text-[12px] font-medium text-ink-2">Room GST Standard (%)</label><input type="number" value={gstStd} onChange={(e) => setGstStd(Number(e.target.value))} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div><label className="text-[12px] font-medium text-ink-2">Room GST Luxury (%)</label><input type="number" value={gstLux} onChange={(e) => setGstLux(Number(e.target.value))} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
            <div><label className="text-[12px] font-medium text-ink-2">Canteen GST (%)</label><input type="number" value={gstFood} onChange={(e) => setGstFood(Number(e.target.value))} className="num mt-1 h-10 w-full rounded-[10px] border border-line bg-canvas px-3 text-[13px]" /></div>
          </div>

          <div className="mt-4">
            <div className="mb-2 text-[12px] font-medium text-ink-2">Enabled Payment Methods</div>
            <div className="flex flex-wrap gap-2">
              {ALL_METHODS.map((m) => (
                <label key={m} className="flex items-center gap-2 rounded-[10px] border border-line px-3 py-2 text-[13px]">
                  <input
                    type="checkbox"
                    checked={methods.includes(m)}
                    onChange={() => setMethods((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]))}
                    className="accent-brand"
                  />
                  {m}
                </label>
              ))}
            </div>
          </div>

          <div className="mt-4 border-t border-line-soft pt-4">
            <label className="flex items-center gap-2.5 text-[13px] font-medium text-ink">
              <input type="checkbox" checked={printerOnline} onChange={(e) => setPrinterOnline(e.target.checked)} className="size-4 accent-brand" />
              KOT Printer ({h.kotPrinterName}) Online — uncheck to simulate printer failure fallback
            </label>
          </div>

          <div className="mt-5 flex justify-end">
            <button type="submit" className="h-10 rounded-[10px] bg-brand px-5 text-[13px] font-semibold text-white hover:bg-brand-hover">Save All Settings</button>
          </div>
        </ContentCard>
      </form>

      <ContentCard title="Financial Year Management" subtitle={`Active Reporting Year: ${h.activeFinancialYear}`}>
        <div className="space-y-4">
          <div className="divide-y divide-line-soft rounded-[12px] border border-line">
            {h.financialYears.map((fy) => (
              <div key={fy.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-[13px]">
                <div>
                  <span className="font-bold text-ink">{fy.label}</span>
                  <span className="num ml-2 text-[12px] text-ink-3">{fy.startDate} → {fy.endDate}</span>
                  {fy.closedAt && <span className="ml-2 text-[11px] text-ink-3">Locked {fy.closedAt} by {fy.closedBy}</span>}
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge tone={fy.status === 'Active' ? 'ok' : 'neutral'}>{fy.status}</StatusBadge>
                  {h.activeFinancialYear !== fy.label && (
                    <button type="button" onClick={() => switchFinancialYear(fy.label)} className="h-8 rounded-[8px] border border-line px-2.5 text-[12px] font-medium hover:bg-canvas">
                      Set Active
                    </button>
                  )}
                  {fy.status === 'Active' && canManageFy && (
                    <button
                      type="button"
                      onClick={() =>
                        confirmAction({
                          title: `Lock Financial Year ${fy.label}?`,
                          message: `Locking ${fy.label} prevents backdated modifications inside this accounting period. Continue?`,
                          confirmLabel: 'Lock Financial Year',
                          tone: 'warn',
                          onConfirm: () => { if (closeFinancialYear(fy.id)) showResultPopup({ title: 'Financial Year Locked', message: `${fy.label} is now locked against backdated edits.` }) },
                        })
                      }
                      className="h-8 rounded-[8px] border border-warn/40 bg-warn-bg px-2.5 text-[12px] font-semibold text-warn"
                    >
                      Lock FY
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {canManageFy && (
            <div className="flex flex-wrap items-end gap-3 rounded-[12px] border border-dashed border-line bg-canvas/60 p-3.5">
              <div><label className="text-[11px] font-medium text-ink-2">New FY Label</label><input value={newFyLabel} onChange={(e) => setNewFyLabel(e.target.value)} className="mt-1 h-9 rounded-[8px] border border-line bg-surface px-2.5 text-[13px]" /></div>
              <div><label className="text-[11px] font-medium text-ink-2">Start Date</label><input type="date" value={newFyStart} onChange={(e) => setNewFyStart(e.target.value)} className="num mt-1 h-9 rounded-[8px] border border-line bg-surface px-2.5 text-[13px]" /></div>
              <div><label className="text-[11px] font-medium text-ink-2">End Date</label><input type="date" value={newFyEnd} onChange={(e) => setNewFyEnd(e.target.value)} className="num mt-1 h-9 rounded-[8px] border border-line bg-surface px-2.5 text-[13px]" /></div>
              <button
                type="button"
                onClick={() => createFinancialYear(newFyLabel, newFyStart, newFyEnd)}
                className="flex h-9 items-center gap-1.5 rounded-[8px] bg-brand px-4 text-[12.5px] font-semibold text-white hover:bg-brand-hover"
              >
                <Plus className="size-3.5" /> Add &amp; Activate FY
              </button>
            </div>
          )}
        </div>
      </ContentCard>
    </PageContainer>
  )
}
