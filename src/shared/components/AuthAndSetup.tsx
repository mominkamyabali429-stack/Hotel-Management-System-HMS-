import React, { useState } from 'react'
import {
  Building2, KeyRound, Mail, Lock, ArrowRight, ArrowLeft, ShieldCheck, AlertCircle,
  CheckCircle2, RotateCcw, Crown, Briefcase, UserCheck, UtensilsCrossed, ChefHat,
  Calculator, Sparkles, Clock, Plus,
} from 'lucide-react'
import { usePms } from '../state/PmsContext'
import { cx } from '../lib/format'
import { Modal, StatusBadge } from './LayoutKit'
import type { AcType } from '../types/pms'

const ROLE_ICON: Record<string, typeof Crown> = {
  'role-owner': Crown,
  'role-manager': Briefcase,
  'role-receptionist': UserCheck,
  'role-canteen': UtensilsCrossed,
  'role-kitchen': ChefHat,
  'role-accountant': Calculator,
  'role-housekeeping': Sparkles,
}

export function AuthScreen() {
  const { state, pendingOtpUser, login, quickLogin, verifyOtp, cancelOtp, completeHotelSetup, resetDemoData } = usePms()
  const [mode, setMode] = useState<'login' | 'forgot' | 'reset' | 'setup'>('login')
  const [identifier, setIdentifier] = useState('arjun@meridian.in')
  const [password, setPassword] = useState('demo')
  const [error, setError] = useState('')
  const [otp, setOtp] = useState('123456')
  const [resetEmail, setResetEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')

  // First-time hotel setup wizard state
  const [wizStep, setWizStep] = useState(1)
  const [hotelName, setHotelName] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [contactNumber, setContactNumber] = useState('+91 ')
  const [email, setEmail] = useState('')
  const [gstin, setGstin] = useState('')
  const [currency, setCurrency] = useState('INR')
  const [checkInTime, setCheckInTime] = useState('14:00')
  const [checkOutTime, setCheckOutTime] = useState('11:00')
  const [wifiSsid, setWifiSsid] = useState('Hotel_Guest_WiFi')
  const [categoryName, setCategoryName] = useState('Deluxe AC')
  const [categoryCode, setCategoryCode] = useState('DLX')
  const [acType, setAcType] = useState<AcType>('AC')
  const [baseRate, setBaseRate] = useState(3200)
  const [roomListText, setRoomListText] = useState('101, 102, 103, 104, 201, 202')
  const [openingCash, setOpeningCash] = useState(10000)
  const [ownerName, setOwnerName] = useState('')
  const [ownerEmail, setOwnerEmail] = useState('')

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const res = login(identifier, password)
    if (!res.ok && res.error) setError(res.error)
  }

  const handleOtp = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!verifyOtp(otp)) setError('Invalid OTP code (enter at least 4 digits, e.g. 123456).')
  }

  const handleSetupFinish = (e: React.FormEvent) => {
    e.preventDefault()
    if (!hotelName.trim() || !ownerName.trim() || !ownerEmail.trim()) {
      setError('Hotel name, Owner name, and Owner email are required.')
      return
    }
    const roomNumbers = roomListText.split(',').map((s) => s.trim()).filter(Boolean)
    completeHotelSetup({
      hotelName: hotelName.trim(),
      address: address.trim() || city.trim(),
      city: city.trim() || 'Pune',
      contactNumber: contactNumber.trim(),
      email: email.trim() || ownerEmail.trim(),
      gstin: gstin.trim(),
      currency,
      checkInTime,
      checkOutTime,
      openingCashBalance: openingCash,
      wifiSsid: wifiSsid.trim() || 'Hotel_Guest_WiFi',
      categoryName,
      categoryCode,
      acType,
      baseRate,
      roomNumbers: roomNumbers.length ? roomNumbers : ['101', '102'],
      ownerName: ownerName.trim(),
      ownerEmail: ownerEmail.trim(),
    })
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <div className="mx-auto grid min-h-screen max-w-[1400px] lg:grid-cols-[1fr_1.15fr]">
        {/* Left: Auth & Setup Forms */}
        <div className="flex flex-col justify-between border-b border-line bg-surface p-6 sm:p-10 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-[10px] bg-midnight text-[14px] font-bold text-brass">
                {state.hotel.logoText || 'MR'}
              </span>
              <div>
                <div className="text-[15px] font-semibold leading-5 text-ink">{state.hotel.hotelName}</div>
                <div className="text-[12px] text-ink-3">Hospitality Operations Platform</div>
              </div>
            </div>
            <button onClick={resetDemoData} className="flex h-9 items-center gap-1.5 rounded-[8px] border border-line px-3 text-[12px] font-medium text-ink-2 hover:bg-canvas">
              <RotateCcw className="size-3.5" /> Reset Demo
            </button>
          </div>

          <div className="my-auto py-8">
            {pendingOtpUser ? (
              <form onSubmit={handleOtp} className="mx-auto max-w-md space-y-4">
                <StatusBadge tone="brand" icon={ShieldCheck}>OTP Verification Required</StatusBadge>
                <div>
                  <h1 className="text-[24px] font-semibold leading-[32px] text-ink">Enter verification code</h1>
                  <p className="mt-1 text-[13px] text-ink-2">
                    Privileged login for <span className="font-semibold text-ink">{pendingOtpUser.name}</span>. Demo OTP: <code className="rounded bg-canvas px-1.5 py-0.5 font-mono">123456</code>.
                  </p>
                </div>
                {error && <div className="rounded-[8px] border border-err/30 bg-err-bg p-3 text-[13px] text-err">{error}</div>}
                <div>
                  <label className="block text-[12px] font-medium text-ink-2">6-digit OTP</label>
                  <input value={otp} onChange={(e) => setOtp(e.target.value)} className="num mt-1.5 h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[18px] font-semibold tracking-[0.25em] focus:border-brand focus:bg-surface focus:outline-none" />
                </div>
                <div className="flex gap-2.5 pt-1">
                  <button type="button" onClick={cancelOtp} className="flex h-10 items-center gap-1.5 rounded-[8px] border border-line px-4 text-[13px] font-medium hover:bg-canvas"><ArrowLeft className="size-4" /> Back</button>
                  <button type="submit" className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white hover:bg-brand-hover">Verify &amp; Sign In <ArrowRight className="size-4" /></button>
                </div>
              </form>
            ) : mode === 'forgot' ? (
              <form onSubmit={(e) => { e.preventDefault(); setMode('reset') }} className="mx-auto max-w-md space-y-4">
                <button type="button" onClick={() => setMode('login')} className="flex items-center gap-1.5 text-[13px] font-medium text-brand hover:underline"><ArrowLeft className="size-4" /> Back to login</button>
                <h1 className="text-[24px] font-semibold text-ink">Forgot Password</h1>
                <p className="text-[13px] text-ink-2">Enter your registered staff email to receive a password reset verification.</p>
                <input required type="email" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} placeholder="staff@meridian.in" className="h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[14px]" />
                <button type="submit" className="h-10 w-full rounded-[8px] bg-brand text-[14px] font-medium text-white hover:bg-brand-hover">Continue to Reset</button>
              </form>
            ) : mode === 'reset' ? (
              <form onSubmit={(e) => { e.preventDefault(); setMode('login') }} className="mx-auto max-w-md space-y-4">
                <StatusBadge tone="ok">Verified: {resetEmail || 'staff@meridian.in'}</StatusBadge>
                <h1 className="text-[24px] font-semibold text-ink">Reset Password</h1>
                <input required type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password (min 4 chars)" className="h-11 w-full rounded-[8px] border border-line bg-canvas px-3 text-[14px]" />
                <button type="submit" className="h-10 w-full rounded-[8px] bg-brand text-[14px] font-medium text-white hover:bg-brand-hover">Save &amp; Return to Login</button>
              </form>
            ) : mode === 'setup' ? (
              <form onSubmit={handleSetupFinish} className="mx-auto max-w-md space-y-4">
                <button type="button" onClick={() => { setMode('login'); setError('') }} className="flex items-center gap-1.5 text-[13px] font-medium text-brand hover:underline"><ArrowLeft className="size-4" /> Back to login</button>
                <div>
                  <StatusBadge tone="brand">First-Time Hotel Setup Wizard</StatusBadge>
                  <h1 className="mt-2 text-[24px] font-semibold text-ink">Configure New Hotel</h1>
                  <p className="text-[13px] text-ink-2">Step {wizStep} of 3 · Launches cleanly without existing seed data</p>
                </div>
                {error && <div className="rounded-[8px] border border-err/30 bg-err-bg p-3 text-[13px] text-err">{error}</div>}
                {wizStep === 1 && (
                  <div className="grid gap-3">
                    <input value={hotelName} onChange={(e) => setHotelName(e.target.value)} placeholder="Hotel Name *" className="h-10 rounded-[8px] border border-line bg-canvas px-3 text-[14px]" />
                    <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street Address *" className="h-10 rounded-[8px] border border-line bg-canvas px-3 text-[14px]" />
                    <div className="grid grid-cols-2 gap-3">
                      <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City *" className="h-10 rounded-[8px] border border-line bg-canvas px-3 text-[14px]" />
                      <input value={gstin} onChange={(e) => setGstin(e.target.value)} placeholder="GSTIN (optional)" className="h-10 rounded-[8px] border border-line bg-canvas px-3 text-[14px]" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <input value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} placeholder="Contact Phone" className="h-10 rounded-[8px] border border-line bg-canvas px-3 text-[14px]" />
                      <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Hotel Email" className="h-10 rounded-[8px] border border-line bg-canvas px-3 text-[14px]" />
                    </div>
                    <button type="button" onClick={() => setWizStep(2)} className="h-10 w-full rounded-[8px] bg-brand font-medium text-white hover:bg-brand-hover">Next: Policies &amp; Rooms</button>
                  </div>
                )}
                {wizStep === 2 && (
                  <div className="grid gap-3">
                    <div className="grid grid-cols-3 gap-2">
                      <div><label className="text-[11px] text-ink-3">Currency</label><input value={currency} onChange={(e) => setCurrency(e.target.value)} className="mt-1 h-10 w-full rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]" /></div>
                      <div><label className="text-[11px] text-ink-3">Check-in</label><input value={checkInTime} onChange={(e) => setCheckInTime(e.target.value)} className="num mt-1 h-10 w-full rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]" /></div>
                      <div><label className="text-[11px] text-ink-3">Check-out</label><input value={checkOutTime} onChange={(e) => setCheckOutTime(e.target.value)} className="num mt-1 h-10 w-full rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]" /></div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input value={categoryName} onChange={(e) => setCategoryName(e.target.value)} placeholder="Category" className="h-10 rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]" />
                      <input value={categoryCode} onChange={(e) => setCategoryCode(e.target.value)} placeholder="Code" className="h-10 rounded-[8px] border border-line bg-canvas px-2.5 text-[13px]" />
                      <select value={acType} onChange={(e) => setAcType(e.target.value as AcType)} className="h-10 rounded-[8px] border border-line bg-canvas px-2 text-[13px]"><option value="AC">AC</option><option value="Non-AC">Non-AC</option></select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><label className="text-[11px] text-ink-3">Room Rate (₹)</label><input type="number" value={baseRate} onChange={(e) => setBaseRate(Number(e.target.value))} className="num mt-1 h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
                      <div><label className="text-[11px] text-ink-3">Wi-Fi SSID</label><input value={wifiSsid} onChange={(e) => setWifiSsid(e.target.value)} className="mt-1 h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
                    </div>
                    <div><label className="text-[11px] text-ink-3">Room Numbers (comma-separated)</label><input value={roomListText} onChange={(e) => setRoomListText(e.target.value)} className="num mt-1 h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[13px]" /></div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setWizStep(1)} className="h-10 rounded-[8px] border border-line px-4 text-[13px] font-medium">Back</button>
                      <button type="button" onClick={() => setWizStep(3)} className="h-10 flex-1 rounded-[8px] bg-brand text-[13px] font-medium text-white">Next: Cash &amp; Owner</button>
                    </div>
                  </div>
                )}
                {wizStep === 3 && (
                  <div className="grid gap-3">
                    <div><label className="text-[11px] text-ink-3">Opening Cash Balance (₹)</label><input type="number" value={openingCash} onChange={(e) => setOpeningCash(Number(e.target.value))} className="num mt-1 h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[14px]" /></div>
                    <input value={ownerName} onChange={(e) => setOwnerName(e.target.value)} placeholder="Owner Full Name *" className="h-10 rounded-[8px] border border-line bg-canvas px-3 text-[14px]" />
                    <input type="email" value={ownerEmail} onChange={(e) => setOwnerEmail(e.target.value)} placeholder="Owner Login Email *" className="h-10 rounded-[8px] border border-line bg-canvas px-3 text-[14px]" />
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setWizStep(2)} className="h-10 rounded-[8px] border border-line px-4 text-[13px] font-medium">Back</button>
                      <button type="submit" className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[8px] bg-brand text-[13px] font-medium text-white"><CheckCircle2 className="size-4" /> Complete Setup</button>
                    </div>
                  </div>
                )}
              </form>
            ) : (
              <form onSubmit={handleLogin} className="mx-auto max-w-md space-y-5">
                <div>
                  <StatusBadge tone="brand" icon={KeyRound}>Staff Sign In</StatusBadge>
                  <h1 className="mt-2.5 text-[24px] font-semibold leading-[32px] text-ink">Sign in to Hotel Operations</h1>
                  <p className="mt-1 text-[13px] text-ink-2">Authenticate with your staff credentials or select a role on the right.</p>
                </div>

                {error && (
                  <div role="alert" className="flex items-start gap-2 rounded-[8px] border border-err/30 bg-err-bg p-3 text-[13px] text-err">
                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="block text-[13px] font-medium text-ink">Email or Mobile *</label>
                    <div className="relative mt-1.5">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
                      <input value={identifier} onChange={(e) => setIdentifier(e.target.value)} className="h-11 w-full rounded-[8px] border border-line bg-canvas pl-9 pr-3 text-[14px] focus:border-brand focus:bg-surface focus:outline-none" />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between">
                      <label className="block text-[13px] font-medium text-ink">Password *</label>
                      <button type="button" onClick={() => setMode('forgot')} className="text-[12px] font-medium text-brand hover:underline">Forgot password?</button>
                    </div>
                    <div className="relative mt-1.5">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
                      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 w-full rounded-[8px] border border-line bg-canvas pl-9 pr-3 text-[14px] focus:border-brand focus:bg-surface focus:outline-none" />
                    </div>
                  </div>
                </div>

                <button type="submit" className="flex h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-brand text-[14px] font-medium text-white hover:bg-brand-hover">
                  Sign In <ArrowRight className="size-4" />
                </button>

                <div className="flex items-center justify-between border-t border-line pt-4">
                  <span className="text-[12px] text-ink-3">New property without existing data?</span>
                  <button type="button" onClick={() => { setMode('setup'); setError('') }} className="flex items-center gap-1 text-[13px] font-medium text-brand hover:underline">
                    <Plus className="size-3.5" /> First-Time Hotel Setup
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-[12px] text-ink-3">
            <span>Demo password: <code className="rounded bg-canvas px-1.5 py-0.5 font-mono text-ink">demo</code></span>
            <span>Inactive test: <code className="rounded bg-canvas px-1.5 py-0.5 font-mono text-ink">inactive@meridian.in</code></span>
          </div>
        </div>

        {/* Right: 7 Default Roles Quick Switcher (Midnight #0F1E33 editorial panel) */}
        <div className="flex flex-col justify-center bg-midnight p-6 text-white sm:p-10">
          <div className="mb-5">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-brass">Boutique Hospitality Platform</span>
            <h2 className="mt-1 text-[20px] font-bold text-white">Role-Based Workspace Access</h2>
            <p className="mt-1 text-[13px] text-white/70">Each staff role opens strictly its own authorized screens, controls, and confirmation dialogs.</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {state.users.map((u) => {
              const role = state.roles.find((r) => r.id === u.roleId)
              const Icon = ROLE_ICON[u.roleId] ?? UserCheck
              const inactive = u.status === 'Inactive'
              return (
                <button
                  key={u.id}
                  onClick={() => quickLogin(u.id, false)}
                  className={cx(
                    'flex items-start gap-3 rounded-[12px] border p-3.5 text-left transition-all',
                    inactive ? 'border-err/40 bg-err/15 hover:border-err' : 'border-white/15 bg-white/5 hover:border-brass/70 hover:bg-white/10',
                  )}
                >
                  <span className={cx('grid size-10 shrink-0 place-items-center rounded-[10px]', inactive ? 'bg-err/25 text-err' : 'bg-brand text-brass')}>
                    <Icon className="size-5" strokeWidth={1.85} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="truncate text-[13px] font-semibold text-white">{role?.name ?? 'Staff'}</span>
                      {inactive ? (
                        <StatusBadge tone="err">Inactive</StatusBadge>
                      ) : u.otpRequired ? (
                        <span className="rounded bg-brass/25 px-1.5 py-0.5 text-[10px] font-semibold text-brass">OTP</span>
                      ) : null}
                    </div>
                    <div className="truncate text-[12px] font-medium text-white/85">{u.name}</div>
                    <div className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-white/60">{role?.description}</div>
                  </div>
                </button>
              )
            })}
          </div>

          <div className="mt-5 flex items-center gap-3 rounded-[12px] border border-white/15 bg-white/5 p-3.5 text-[12px] text-white/80">
            <Building2 className="size-4 shrink-0 text-brass" />
            <span>
              <strong className="text-white">{state.hotel.hotelName}</strong> ({state.hotel.city}) · {state.rooms.length} rooms · Business date {state.hotel.businessDate} · {state.hotel.activeFinancialYear}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export function SessionExpiredModal() {
  const { state, currentUser, resumeSession, logout } = usePms()
  const [pw, setPw] = useState('')
  const [err, setErr] = useState(false)

  return (
    <Modal open={state.sessionExpired} onClose={() => {}} title="Session Expired" subtitle="Re-enter your password to unlock the terminal." maxWidth="max-w-sm">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!resumeSession(pw)) setErr(true)
          else { setPw(''); setErr(false) }
        }}
        className="space-y-4"
      >
        <div className="flex items-center gap-2 rounded-[8px] bg-warn-bg p-3 text-[12px] text-warn">
          <Clock className="size-4 shrink-0" />
          <span>Locked for <strong>{currentUser?.name}</strong> (demo password: <code>demo</code>)</span>
        </div>
        {err && <div className="text-[12px] font-medium text-err">Incorrect password.</div>}
        <input type="password" autoFocus required value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Password" className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[14px]" />
        <div className="flex gap-2">
          <button type="button" onClick={logout} className="h-10 flex-1 rounded-[8px] border border-line text-[13px] font-medium">Sign out</button>
          <button type="submit" className="h-10 flex-1 rounded-[8px] bg-brand text-[13px] font-medium text-white hover:bg-brand-hover">Unlock</button>
        </div>
      </form>
    </Modal>
  )
}

export function ProfilePasswordModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { currentUser, currentRole, changePassword } = usePms()
  const [cur, setCur] = useState('')
  const [nxt, setNxt] = useState('')
  const [err, setErr] = useState('')

  return (
    <Modal open={open} onClose={onClose} title="User Profile & Password" subtitle={`${currentUser?.email} · ${currentRole?.name}`}>
      <div className="space-y-5">
        <div className="rounded-[8px] border border-line bg-canvas p-3.5 text-[13px]">
          <div className="font-semibold text-ink">{currentUser?.name}</div>
          <div className="text-ink-2">{currentUser?.phone} · Role: {currentRole?.name}</div>
          <div className="mt-1 text-[12px] text-ink-3">Permissions: {currentRole?.actions.join(', ')}</div>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setErr('')
            const res = changePassword(cur, nxt)
            if (!res.ok && res.error) setErr(res.error)
            else { setCur(''); setNxt(''); onClose() }
          }}
          className="space-y-3"
        >
          <div className="text-[14px] font-medium text-ink">Change Password</div>
          {err && <div className="text-[12px] text-err">{err}</div>}
          <input type="password" required value={cur} onChange={(e) => setCur(e.target.value)} placeholder="Current password (demo)" className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[14px]" />
          <input type="password" required value={nxt} onChange={(e) => setNxt(e.target.value)} placeholder="New password" className="h-10 w-full rounded-[8px] border border-line bg-canvas px-3 text-[14px]" />
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="h-10 rounded-[8px] border border-line px-4 text-[13px] font-medium">Close</button>
            <button type="submit" className="h-10 rounded-[8px] bg-brand px-4 text-[13px] font-medium text-white hover:bg-brand-hover">Update Password</button>
          </div>
        </form>
      </div>
    </Modal>
  )
}
