import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { createInitialHmsState } from '../data/seed'
import { canPerformAction, maskIdProof } from '../lib/permissions'
import type {
  AcType, AdditionalGuest, BillingType, Booking, BookingSource, BookingStatus, BookingType,
  CheckoutPolicyMode, CompanyProfile, CustomerProfile, ExpenseCategory, ExpenseRecord,
  FinancialYearRecord, FolioCharge, HmsState, HotelConfig, HousekeepingStatus, IdProofType,
  IncomeCategory, Invoice, KotOrder, KotOrderItem, KotStatus, MaintenanceStatus, MenuItem,
  OrderType, PaymentMethod, PermissionAction, RoleDefinition, Room, RoomCategory, UserAccount,
} from '../types/pms'

const STORAGE_KEY = 'hms_enterprise_v4'

export function validateIdDocument(idType: IdProofType, idNumber: string): string | null {
  const clean = idNumber.replace(/\s+/g, '').toUpperCase()
  if (!clean) return 'ID Proof Number is required.'
  if (idType === 'Aadhaar Card' || idType === 'Aadhaar') {
    if (!/^\d{12}$/.test(clean)) return 'Aadhaar Card number must be exactly 12 digits.'
  } else if (idType === 'Passport') {
    if (!/^[A-Z0-9]{6,10}$/.test(clean)) return 'Passport number must be 6–10 alphanumeric characters.'
  } else if (idType === 'Driving Licence') {
    if (clean.length < 8) return 'Driving Licence number must be at least 8 characters.'
  } else if (idType === 'Voter ID') {
    if (clean.length < 8) return 'Voter ID number must be at least 8 characters.'
  } else if (clean.length < 5) {
    return 'Government ID number must be at least 5 characters.'
  }
  return null
}

export function validateGstin(gstin: string): string | null {
  const clean = gstin.trim().toUpperCase()
  if (!clean) return null
  if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(clean)) {
    return 'GSTIN must be a valid 15-character format (e.g. 27AABCM4521K1Z8).'
  }
  return null
}

export interface CheckoutAssessment {
  policy: CheckoutPolicyMode
  expectedDateTime: string
  remainingLabel: string
  overdueMinutes: number
  suggestedLateFee: number
  suggestedExtraDayFee: number
}

export interface ToastMsg {
  id: string
  tone: 'ok' | 'err' | 'warn' | 'info'
  title: string
  detail?: string
}

export interface ConfirmRequest {
  title: string
  message: string
  details?: { label: string; value: string }[]
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'brand' | 'warn' | 'err'
  onConfirm: () => void
}

export interface ResultPopup {
  title: string
  message: string
  details?: { label: string; value: string }[]
  tone?: 'ok' | 'info' | 'warn'
}

export interface BookingFinancials {
  roomRent: number
  extraPersonTotal: number
  canteenTotal: number
  extraCharges: number
  discounts: number
  taxableAmount: number
  taxAmount: number
  grossTotal: number
  advancePaid: number
  otherPayments: number
  totalPaid: number
  excessAdvance: number
  balanceDue: number
  pendingKotsCount: number
}

export interface DashboardMetrics {
  totalRooms: number
  availableRooms: number
  occupiedRooms: number
  reservedRooms: number
  cleaningRooms: number
  maintenanceRooms: number
  blockedRooms: number
  todaysCheckIns: number
  todaysCheckOuts: number
  todaysRoomRevenue: number
  todaysCanteenRevenue: number
  todaysTotalIncome: number
  todaysExpenses: number
  todaysCollections: number
  pendingPaymentsTotal: number
  pendingApprovalsCount: number
  activeKotCount: number
}

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
}

function nowStamp() {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function generateWifiVoucher(initials: string) {
  const num = Math.floor(1000 + Math.random() * 8999)
  const suf = initials.replace(/[^A-Z]/gi, '').slice(0, 2).toUpperCase() || 'GS'
  return `MRD-${num}-${suf}`
}

function loadState(): HmsState {
  const seed = createInitialHmsState()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as HmsState
      if (parsed && parsed.hotel && Array.isArray(parsed.rooms)) {
        const migratedRoles = Array.isArray(parsed.roles)
          ? parsed.roles.map((r) =>
              r.id === 'role-receptionist'
                ? { ...r, allowedScreens: r.allowedScreens.filter((s) => s !== 'dashboard') }
                : r,
            )
          : seed.roles
        return {
          ...seed,
          ...parsed,
          roles: migratedRoles,
          hotel: {
            ...seed.hotel,
            ...parsed.hotel,
            financialYears: Array.isArray(parsed.hotel.financialYears) && parsed.hotel.financialYears.length > 0
              ? parsed.hotel.financialYears
              : seed.hotel.financialYears,
          },
        }
      }
    }
  } catch {
    // ignore
  }
  return seed
}

type PmsContextValue = {
  state: HmsState
  currentUser: UserAccount | null
  currentRole: RoleDefinition | null
  pendingOtpUser: UserAccount | null
  metrics: DashboardMetrics
  toasts: ToastMsg[]
  dismissToast: (id: string) => void
  notify: (tone: ToastMsg['tone'], title: string, detail?: string) => void
  pendingConfirm: ConfirmRequest | null
  confirmAction: (req: ConfirmRequest) => void
  closeConfirm: () => void
  resultPopup: ResultPopup | null
  showResultPopup: (res: ResultPopup) => void
  closeResultPopup: () => void
  resetDemoData: () => void
  toggleOfflineMode: () => void

  // Auth & Setup
  login: (identifier: string, password: string) => { ok: boolean; error?: string; otpRequired?: boolean }
  quickLogin: (userId: string, skipOtp?: boolean) => void
  verifyOtp: (code: string) => boolean
  cancelOtp: () => void
  logout: () => void
  triggerSessionExpired: () => void
  resumeSession: (password: string) => boolean
  changePassword: (currentPw: string, nextPw: string) => { ok: boolean; error?: string }
  completeHotelSetup: (input: {
    hotelName: string
    address: string
    city: string
    contactNumber: string
    email: string
    gstin: string
    currency: string
    checkInTime: string
    checkOutTime: string
    openingCashBalance: number
    wifiSsid: string
    categoryName: string
    categoryCode: string
    acType: AcType
    baseRate: number
    roomNumbers: string[]
    ownerName: string
    ownerEmail: string
  }) => void
  updateHotelConfig: (patch: Partial<HotelConfig>) => void

  // Rooms & Categories
  saveCategory: (cat: Omit<RoomCategory, 'id'> & { id?: string }) => void
  addRoom: (input: { number: string; floor: number; categoryId: string; defaultRate: number; capacity: number }) => boolean
  updateRoomStatus: (roomNumber: string, patch: { housekeepingStatus?: HousekeepingStatus; maintenanceStatus?: MaintenanceStatus; maintenanceNote?: string }) => void
  overrideRoomRate: (roomNumber: string, customRate: number, reason: string) => boolean

  // Customers & Companies & Wi-Fi
  saveCustomer: (input: Omit<CustomerProfile, 'id' | 'regNumber' | 'createdAt'> & { id?: string }) => CustomerProfile
  saveCompany: (input: Omit<CompanyProfile, 'id'> & { id?: string }) => CompanyProfile
  issueWifiCredential: (input: { roomNumber: string; customerId: string; bookingId: string; expiresAt: string }) => void
  regenerateWifiCredential: (wifiId: string) => void
  revokeWifiCredential: (wifiId: string) => void

  // Bookings, Check-in, In-house, Check-out
  getBookingFinancials: (bookingId: string) => BookingFinancials
  getCheckoutAssessment: (bookingId: string) => CheckoutAssessment
  createBooking: (input: {
    bookingType: BookingType
    customerId: string
    roomNumber: string
    arrivalDate: string
    arrivalTime: string
    departureDate: string
    departureTime: string
    checkoutPolicy?: CheckoutPolicyMode
    shortStayHours?: number
    adults: number
    children: number
    roomRate: number
    rateOverrideReason?: string
    discountAmount: number
    advancePaid: number
    paymentMethod: PaymentMethod
    source: BookingSource
    companyId?: string
    groupCode?: string
    specialRequests?: string
    status: BookingStatus
  }) => { ok: boolean; error?: string; booking?: Booking }
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void
  executeGuidedCheckIn: (input: {
    existingBookingId?: string
    customerId: string
    idVerified: boolean
    roomNumber: string
    arrivalDate: string
    departureDate: string
    checkoutPolicy?: CheckoutPolicyMode
    shortStayHours?: number
    totalPersons?: number
    adults: number
    children: number
    additionalGuests?: string
    additionalGuestList?: AdditionalGuest[]
    roomRate: number
    rateOverrideReason?: string
    companyId?: string
    advancePaid: number
    paymentMethod: PaymentMethod
    paymentReference?: string
    issueWifi: boolean
    remarks?: string
  }) => { ok: boolean; error?: string; suggestedRooms?: string[] }
  updateStayGuests: (bookingId: string, nextTotalPersons: number, nextGuestList: AdditionalGuest[]) => { ok: boolean; error?: string }
  extendStay: (bookingId: string, extraNights: number) => { ok: boolean; error?: string }
  changeRoom: (bookingId: string, newRoomNumber: string) => { ok: boolean; error?: string }
  addFolioCharge: (bookingId: string, charge: Omit<FolioCharge, 'id' | 'bookingId' | 'date'>) => void
  addServiceEntry: (input: {
    bookingId: string
    serviceKind: 'Food' | 'Laundry' | 'Extra Person' | 'Extra Bed' | 'Other'
    menuItemId?: string
    qty: number
    customDescription?: string
    customAmount?: number
    notes?: string
  }) => { ok: boolean; error?: string }
  executeCheckOut: (input: {
    bookingId: string
    billingType: BillingType
    isGstInvoice: boolean
    companyId?: string
    companyName?: string
    companyAddress?: string
    companyGstin?: string
    poReference?: string
    employeeName?: string
    discountAmount?: number
    lateFeeAmount?: number
    guestShareAmount?: number
    companyShareAmount?: number
    splits: { method: PaymentMethod; amount: number; reference?: string }[]
    creditApproved?: boolean
    refundExcessMethod?: PaymentMethod
  }) => { ok: boolean; error?: string; invoice?: Invoice }
  reprintInvoice: (invoiceId: string) => Invoice | null

  // Canteen & KOT
  saveMenuItem: (item: Omit<MenuItem, 'id'> & { id?: string }) => void
  toggleMenuAvailability: (menuId: string) => void
  createKotOrder: (input: {
    orderType: OrderType
    roomNumber?: string
    counterRef: string
    items: Omit<KotOrderItem, 'id'>[]
    notes?: string
    discountAmount?: number
    payNowMethod?: PaymentMethod
  }) => { ok: boolean; error?: string; order?: KotOrder }
  addKotItemsToOrder: (orderId: string, items: Omit<KotOrderItem, 'id'>[], notes?: string) => void
  updateKotStatus: (orderId: string, status: KotStatus) => void
  cancelKotItem: (orderId: string, itemId: string, reason: string) => void
  reprintKot: (orderId: string) => void

  // Finance
  collectPayment: (input: {
    bookingId?: string
    invoiceId?: string
    customerName: string
    roomNumber?: string
    amount: number
    method: PaymentMethod
    txReference: string
    isAdvance: boolean
    remarks?: string
  }) => { ok: boolean; error?: string }
  issueRefundOrCreditNote: (invoiceId: string, amount: number, reason: string, method: PaymentMethod) => boolean
  addManualIncome: (input: { category: IncomeCategory; amount: number; paymentMethod: PaymentMethod; referenceNumber: string; description: string }) => void
  addExpense: (input: { category: ExpenseCategory; amount: number; paymentMethod: PaymentMethod; paidTo: string; referenceNumber: string; description: string; attachmentName?: string }) => void
  decideExpense: (expenseId: string, status: 'Approved' | 'Rejected') => boolean
  executeDailyClosing: (actualCash: number, discrepancyReason?: string) => { ok: boolean; error?: string }
  reopenBusinessDate: (reason: string) => boolean
  advanceBusinessDate: () => { ok: boolean; error?: string }
  createFinancialYear: (label: string, startDate: string, endDate: string) => boolean
  closeFinancialYear: (fyId: string) => boolean
  switchFinancialYear: (label: string) => void

  // Admin & Notifications
  saveRole: (role: RoleDefinition) => void
  saveUser: (user: Omit<UserAccount, 'id' | 'initials' | 'lastActive'> & { id?: string }) => void
  toggleUserStatus: (userId: string) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
}

const PmsContext = createContext<PmsContextValue | null>(null)

export function PmsProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<HmsState>(loadState)
  const [toasts, setToasts] = useState<ToastMsg[]>([])
  const [pendingConfirm, setPendingConfirm] = useState<ConfirmRequest | null>(null)
  const [resultPopup, setResultPopup] = useState<ResultPopup | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore quota
    }
  }, [state])

  const notify = (tone: ToastMsg['tone'], title: string, detail?: string) => {
    const id = uid('TST')
    setToasts((prev) => [...prev, { id, tone, title, detail }])
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4500)
  }

  const dismissToast = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id))
  const confirmAction = (req: ConfirmRequest) => setPendingConfirm(req)
  const closeConfirm = () => setPendingConfirm(null)
  const showResultPopup = (res: ResultPopup) => setResultPopup(res)
  const closeResultPopup = () => setResultPopup(null)

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId],
  )

  const currentRole = useMemo(
    () => (currentUser ? state.roles.find((r) => r.id === currentUser.roleId) ?? state.roles[0] : null),
    [state.roles, currentUser],
  )

  const pendingOtpUser = useMemo(
    () => state.users.find((u) => u.id === state.pendingOtpUserId) ?? null,
    [state.users, state.pendingOtpUserId],
  )

  const pushAudit = (prev: HmsState, action: string, module: string, entity: string, details: string, severity: 'info' | 'warn' | 'critical' = 'info', actorOverride?: UserAccount): HmsState['auditLogs'] => {
    const actor = actorOverride ?? prev.users.find((u) => u.id === prev.currentUserId)
    const role = prev.roles.find((r) => r.id === actor?.roleId)
    return [
      {
        id: uid('AUD'),
        timestamp: `${prev.hotel.businessDate.slice(5)} ${nowStamp()}`,
        actor: actor?.name ?? 'System',
        roleName: role?.name ?? 'System',
        action,
        module,
        entity,
        details,
        severity,
      },
      ...prev.auditLogs,
    ]
  }

  const getCheckoutAssessment = (bookingId: string): CheckoutAssessment => {
    const b = state.bookings.find((x) => x.id === bookingId)
    if (!b) {
      return {
        policy: state.hotel.checkoutPolicyMode,
        expectedDateTime: `${state.hotel.businessDate} ${state.hotel.checkOutTime}`,
        remainingLabel: '—',
        overdueMinutes: 0,
        suggestedLateFee: 0,
        suggestedExtraDayFee: 0,
      }
    }
    const policy = b.checkoutPolicy ?? state.hotel.checkoutPolicyMode
    const expectedTime =
      policy === '24-Hour Rolling'
        ? b.departureTime || b.arrivalTime
        : b.departureTime || state.hotel.checkOutTime
    const expectedDateTime = `${b.departureDate} ${expectedTime}`
    const nowMs = new Date(`${state.hotel.businessDate}T${state.hotel.currentBusinessTime || '12:00'}:00`).getTime()
    const expMs = new Date(`${b.departureDate}T${expectedTime}:00`).getTime()
    const diffMins = Math.round((expMs - nowMs) / 60000)

    let remainingLabel = 'Due now'
    let overdueMinutes = 0
    if (diffMins >= 60) {
      const days = Math.floor(diffMins / 1440)
      const hrs = Math.floor((diffMins % 1440) / 60)
      remainingLabel = days > 0 ? `${days}d ${hrs}h left` : `${hrs}h ${diffMins % 60}m left`
    } else if (diffMins > 0) {
      remainingLabel = `${diffMins}m left`
    } else {
      const pastMins = Math.abs(diffMins)
      const hrs = Math.floor(pastMins / 60)
      const mins = pastMins % 60
      if (pastMins > state.hotel.gracePeriodMinutes) {
        overdueMinutes = pastMins - state.hotel.gracePeriodMinutes
        remainingLabel = hrs > 0 ? `Overdue ${hrs}h ${mins}m` : `Overdue ${mins}m`
      } else {
        remainingLabel = `Grace (${state.hotel.gracePeriodMinutes - pastMins}m left)`
      }
    }

    const billableLateHours = overdueMinutes > 0 ? Math.ceil(overdueMinutes / 60) : 0
    const suggestedLateFee =
      billableLateHours >= state.hotel.lateCheckoutHalfDayThresholdHours
        ? Math.round(b.roomRate * 0.5)
        : billableLateHours * state.hotel.lateCheckoutHourlyFee

    return {
      policy,
      expectedDateTime,
      remainingLabel,
      overdueMinutes,
      suggestedLateFee,
      suggestedExtraDayFee: overdueMinutes > 0 ? b.roomRate : 0,
    }
  }

  const getBookingFinancials = (bookingId: string): BookingFinancials => {
    const booking = state.bookings.find((b) => b.id === bookingId)
    const charges = state.folioCharges.filter((c) => c.bookingId === bookingId)
    const roomRent = charges.filter((c) => c.type === 'Room').reduce((s, c) => s + c.amount, 0)
    const extraPersonTotal = charges.filter((c) => c.type === 'Extra Person').reduce((s, c) => s + c.amount, 0)
    const canteenTotal = charges.filter((c) => c.type === 'Canteen').reduce((s, c) => s + c.amount, 0)
    const extraCharges = charges.filter((c) => !['Room', 'Canteen', 'Discount', 'Extra Person'].includes(c.type)).reduce((s, c) => s + c.amount, 0)
    const discounts = Math.abs(charges.filter((c) => c.type === 'Discount').reduce((s, c) => s + c.amount, 0))
    const taxableAmount = Math.max(0, roomRent + extraPersonTotal + canteenTotal + extraCharges - discounts)
    const taxAmount = Math.round(
      charges.reduce((s, c) => s + (c.amount > 0 ? c.amount * (c.taxPct / 100) : 0), 0),
    )
    const grossTotal = taxableAmount + taxAmount
    const bookingPayments = state.payments.filter((p) => p.bookingId === bookingId && p.status === 'Completed')
    const advancePaid = bookingPayments.filter((p) => p.isAdvance).reduce((s, p) => s + p.amount, 0) || (booking?.advancePaid ?? 0)
    const otherPayments = bookingPayments.filter((p) => !p.isAdvance).reduce((s, p) => s + p.amount, 0)
    const totalPaid = advancePaid + otherPayments
    const excessAdvance = Math.max(0, totalPaid - grossTotal)
    const balanceDue = Math.max(0, grossTotal - totalPaid)
    const pendingKotsCount = state.kotOrders.filter(
      (k) => k.bookingId === bookingId && !['Delivered', 'Cancelled'].includes(k.status),
    ).length
    return {
      roomRent,
      extraPersonTotal,
      canteenTotal,
      extraCharges,
      discounts,
      taxableAmount,
      taxAmount,
      grossTotal,
      advancePaid,
      otherPayments,
      totalPaid,
      excessAdvance,
      balanceDue,
      pendingKotsCount,
    }
  }

  const metrics = useMemo<DashboardMetrics>(() => {
    const today = state.hotel.businessDate
    const totalRooms = state.rooms.length
    const occupiedRooms = state.rooms.filter((r) => r.occupancyStatus === 'Occupied').length
    const maintenanceRooms = state.rooms.filter((r) => r.maintenanceStatus === 'Under Maintenance').length
    const blockedRooms = state.rooms.filter((r) => r.maintenanceStatus === 'Blocked').length
    const cleaningRooms = state.rooms.filter((r) => r.occupancyStatus === 'Available' && r.maintenanceStatus === 'Operational' && (r.housekeepingStatus === 'Cleaning' || r.housekeepingStatus === 'Dirty')).length
    const reservedTodayRooms = state.bookings
      .filter((b) => (b.status === 'Confirmed' || b.status === 'Pending') && b.arrivalDate === today)
      .map((b) => b.roomNumber)
    const reservedRooms = new Set(reservedTodayRooms).size
    const availableRooms = state.rooms.filter(
      (r) =>
        r.occupancyStatus === 'Available' &&
        r.maintenanceStatus === 'Operational' &&
        (r.housekeepingStatus === 'Ready' || r.housekeepingStatus === 'Clean') &&
        !reservedTodayRooms.includes(r.number),
    ).length

    const todaysCheckIns = state.bookings.filter((b) => (b.status === 'Confirmed' || b.status === 'Pending') && b.arrivalDate === today).length
    const todaysCheckOuts = state.bookings.filter((b) => b.status === 'Checked-in' && b.departureDate === today).length

    const todaysRoomRevenue = state.incomes.filter((i) => i.date === today && i.category === 'Room Revenue').reduce((s, i) => s + i.amount, 0)
    const todaysCanteenRevenue = state.incomes.filter((i) => i.date === today && i.category === 'Canteen Revenue').reduce((s, i) => s + i.amount, 0)
    const todaysTotalIncome = state.incomes.filter((i) => i.date === today).reduce((s, i) => s + i.amount, 0)
    const todaysExpenses = state.expenses.filter((e) => e.date === today && e.approvalStatus === 'Approved').reduce((s, e) => s + e.amount, 0)
    const todaysCollections = state.payments.filter((p) => p.createdAt.startsWith(today) && p.status === 'Completed').reduce((s, p) => s + p.amount, 0)

    const activeBookings = state.bookings.filter((b) => b.status === 'Checked-in')
    const pendingPaymentsTotal = activeBookings.reduce((sum, b) => sum + getBookingFinancials(b.id).balanceDue, 0)
    const pendingApprovalsCount = state.expenses.filter((e) => e.approvalStatus === 'Pending').length
    const activeKotCount = state.kotOrders.filter((k) => !['Delivered', 'Cancelled'].includes(k.status)).length

    return {
      totalRooms,
      availableRooms,
      occupiedRooms,
      reservedRooms,
      cleaningRooms,
      maintenanceRooms,
      blockedRooms,
      todaysCheckIns,
      todaysCheckOuts,
      todaysRoomRevenue,
      todaysCanteenRevenue,
      todaysTotalIncome,
      todaysExpenses,
      todaysCollections,
      pendingPaymentsTotal,
      pendingApprovalsCount,
      activeKotCount,
    }
  }, [state])

  // ---------------- Actions ----------------

  const resetDemoData = () => {
    const fresh = createInitialHmsState()
    setState(fresh)
    localStorage.removeItem(STORAGE_KEY)
    notify('info', 'Demo environment reset', 'All hotel records restored to clean baseline.')
  }

  const toggleOfflineMode = () => {
    setState((prev) => ({ ...prev, offlineMode: !prev.offlineMode }))
    notify(state.offlineMode ? 'ok' : 'warn', state.offlineMode ? 'Network connection restored' : 'Offline mode simulated', state.offlineMode ? 'Backend sync active.' : 'Bookings and payments require online verification.')
  }

  const login: PmsContextValue['login'] = (identifier, password) => {
    const q = identifier.trim().toLowerCase()
    const user = state.users.find((u) => u.email.toLowerCase() === q || u.phone.replace(/\s+/g, '') === q.replace(/\s+/g, ''))
    if (!user) return { ok: false, error: 'No staff account found for that email or mobile number.' }
    if (user.status === 'Inactive') return { ok: false, error: 'Account inactive/revoked. Contact the Hotel Owner.' }
    if (user.password !== password) return { ok: false, error: 'Incorrect password (demo password is "demo").' }
    if (user.otpRequired) {
      setState((prev) => ({ ...prev, pendingOtpUserId: user.id, sessionExpired: false }))
      return { ok: true, otpRequired: true }
    }
    setState((prev) => ({
      ...prev,
      currentUserId: user.id,
      pendingOtpUserId: null,
      sessionExpired: false,
      auditLogs: pushAudit(prev, 'USER_LOGIN', 'Auth', user.email, 'Authenticated successfully', 'info', user),
    }))
    notify('ok', `Welcome back, ${user.name}`)
    return { ok: true }
  }

  const quickLogin = (userId: string, skipOtp = false) => {
    const user = state.users.find((u) => u.id === userId)
    if (!user) return
    if (user.status === 'Inactive') {
      notify('err', 'Access Denied', `${user.name} is inactive and cannot log in.`)
      return
    }
    if (user.otpRequired && !skipOtp) {
      setState((prev) => ({ ...prev, pendingOtpUserId: user.id, sessionExpired: false }))
      return
    }
    setState((prev) => ({
      ...prev,
      currentUserId: user.id,
      pendingOtpUserId: null,
      sessionExpired: false,
      auditLogs: pushAudit(prev, 'USER_LOGIN', 'Auth', user.email, 'Authenticated via role selector', 'info', user),
    }))
    notify('ok', `Signed in as ${user.name}`)
  }

  const verifyOtp = (code: string) => {
    if (!pendingOtpUser || code.trim().length < 4) return false
    setState((prev) => ({
      ...prev,
      currentUserId: pendingOtpUser.id,
      pendingOtpUserId: null,
      sessionExpired: false,
      auditLogs: pushAudit(prev, 'OTP_VERIFIED', 'Auth', pendingOtpUser.email, 'OTP verified', 'info', pendingOtpUser),
    }))
    notify('ok', `OTP verified · Welcome ${pendingOtpUser.name}`)
    return true
  }

  const cancelOtp = () => setState((prev) => ({ ...prev, pendingOtpUserId: null }))

  const logout = () => {
    setState((prev) => ({
      ...prev,
      auditLogs: currentUser ? pushAudit(prev, 'USER_LOGOUT', 'Auth', currentUser.email, 'Signed out') : prev.auditLogs,
      currentUserId: null,
      pendingOtpUserId: null,
      sessionExpired: false,
    }))
  }

  const triggerSessionExpired = () => {
    setState((prev) => ({ ...prev, sessionExpired: true }))
  }

  const resumeSession = (password: string) => {
    if (!currentUser || currentUser.password !== password) return false
    setState((prev) => ({ ...prev, sessionExpired: false }))
    notify('ok', 'Session resumed')
    return true
  }

  const changePassword: PmsContextValue['changePassword'] = (currentPw, nextPw) => {
    if (!currentUser) return { ok: false, error: 'Not signed in.' }
    if (currentUser.password !== currentPw) return { ok: false, error: 'Current password is incorrect.' }
    if (nextPw.length < 4) return { ok: false, error: 'New password must be at least 4 characters.' }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, password: nextPw } : u)),
      auditLogs: pushAudit(prev, 'PASSWORD_CHANGED', 'Auth', currentUser.email, 'Updated account password', 'warn'),
    }))
    notify('ok', 'Password updated')
    return { ok: true }
  }

  const completeHotelSetup: PmsContextValue['completeHotelSetup'] = (input) => {
    const catId = uid('CAT')
    const newCategory: RoomCategory = {
      id: catId,
      name: input.categoryName,
      code: input.categoryCode.toUpperCase(),
      acType: input.acType,
      description: 'Initial configured room category',
      maxAdults: 2,
      maxChildren: 1,
      baseRate: input.baseRate,
      extraPersonCharge: 500,
      extraBedCharge: 700,
      taxPct: input.baseRate > 7500 ? 18 : 12,
      amenities: [input.acType, 'Wi-Fi', 'TV'],
      active: true,
    }
    const newRooms: Room[] = input.roomNumbers.map((num) => ({
      id: `rm-${num}`,
      number: num,
      floor: Number(num[0]) || 1,
      categoryId: catId,
      defaultRate: input.baseRate,
      capacity: 2,
      amenities: newCategory.amenities,
      occupancyStatus: 'Available',
      housekeepingStatus: 'Ready',
      maintenanceStatus: 'Operational',
    }))
    const initials = input.ownerName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'OW'
    const ownerUser: UserAccount = {
      id: uid('USR'),
      name: input.ownerName,
      initials,
      email: input.ownerEmail,
      phone: input.contactNumber,
      password: 'demo',
      roleId: 'role-owner',
      status: 'Active',
      otpRequired: false,
      lastActive: 'Setup wizard',
    }
    setState((prev) => ({
      ...prev,
      currentUserId: ownerUser.id,
      pendingOtpUserId: null,
      hotel: {
        ...prev.hotel,
        setupCompleted: true,
        hotelName: input.hotelName,
        logoText: input.hotelName.slice(0, 2).toUpperCase(),
        address: input.address,
        city: input.city,
        contactNumber: input.contactNumber,
        email: input.email,
        gstin: input.gstin,
        currency: input.currency,
        checkInTime: input.checkInTime,
        checkOutTime: input.checkOutTime,
        openingCashBalance: input.openingCashBalance,
        wifiSsid: input.wifiSsid,
      },
      users: [ownerUser, ...prev.users.filter((u) => u.id !== ownerUser.id)],
      categories: [newCategory],
      rooms: newRooms,
      customers: [],
      registerEntries: [],
      wifiCredentials: [],
      bookings: [],
      kotOrders: [],
      folioCharges: [],
      invoices: [],
      payments: [],
      incomes: [],
      expenses: [],
      closings: [],
      notifications: [],
      auditLogs: [{
        id: uid('AUD'),
        timestamp: nowStamp(),
        actor: ownerUser.name,
        roleName: 'Hotel Owner',
        action: 'HOTEL_SETUP_COMPLETED',
        module: 'Hotel Setup',
        entity: input.hotelName,
        details: `Configured clean property with ${newRooms.length} rooms and zero seed data`,
        severity: 'info',
      }],
    }))
    notify('ok', `${input.hotelName} ready for operations`, `${newRooms.length} rooms initialized cleanly.`)
  }

  const updateHotelConfig = (patch: Partial<HotelConfig>) => {
    setState((prev) => ({
      ...prev,
      hotel: { ...prev.hotel, ...patch },
      auditLogs: pushAudit(prev, 'SETTINGS_UPDATED', 'Settings', prev.hotel.hotelName, 'Updated hotel configuration'),
    }))
    notify('ok', 'Configuration saved')
  }

  // ---------------- Rooms & Categories ----------------

  const saveCategory: PmsContextValue['saveCategory'] = (cat) => {
    setState((prev) => {
      const exists = cat.id ? prev.categories.some((c) => c.id === cat.id) : false
      const id = cat.id ?? uid('CAT')
      const next: RoomCategory = { ...cat, id }
      return {
        ...prev,
        categories: exists ? prev.categories.map((c) => (c.id === id ? next : c)) : [...prev.categories, next],
        auditLogs: pushAudit(prev, exists ? 'CATEGORY_UPDATED' : 'CATEGORY_CREATED', 'Rooms', next.name, `Base rate ₹${next.baseRate}`),
      }
    })
    notify('ok', `Category "${cat.name}" saved`)
  }

  const addRoom: PmsContextValue['addRoom'] = (input) => {
    if (state.rooms.some((r) => r.number === input.number)) {
      notify('err', 'Duplicate room number', `Room ${input.number} already exists.`)
      return false
    }
    const cat = state.categories.find((c) => c.id === input.categoryId)
    const rm: Room = {
      id: `rm-${input.number}`,
      number: input.number,
      floor: input.floor,
      categoryId: input.categoryId,
      defaultRate: input.defaultRate,
      capacity: input.capacity,
      amenities: cat?.amenities ?? ['Wi-Fi', 'TV'],
      occupancyStatus: 'Available',
      housekeepingStatus: 'Ready',
      maintenanceStatus: 'Operational',
    }
    setState((prev) => ({
      ...prev,
      rooms: [...prev.rooms, rm],
      auditLogs: pushAudit(prev, 'ROOM_CREATED', 'Rooms', `Room ${rm.number}`, `Added on Floor ${rm.floor} at ₹${rm.defaultRate}`),
    }))
    notify('ok', `Room ${input.number} added`)
    return true
  }

  const updateRoomStatus: PmsContextValue['updateRoomStatus'] = (roomNumber, patch) => {
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) => (r.number === roomNumber ? { ...r, ...patch } : r)),
      auditLogs: pushAudit(prev, 'ROOM_STATUS_UPDATED', 'Room Board', `Room ${roomNumber}`, JSON.stringify(patch)),
    }))
    notify('ok', `Room ${roomNumber} updated`)
  }

  const overrideRoomRate = (roomNumber: string, customRate: number, reason: string) => {
    if (currentRole && !canPerformAction(currentRole, 'approve')) {
      notify('err', 'Authorization required', 'Authorized rate override requires Manager or Owner approval.')
      return false
    }
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) => (r.number === roomNumber ? { ...r, customRate, rateOverrideReason: reason } : r)),
      auditLogs: pushAudit(prev, 'RATE_OVERRIDDEN', 'Rooms', `Room ${roomNumber}`, `Custom rate ₹${customRate} — ${reason}`, 'warn'),
    }))
    notify('ok', `Room ${roomNumber} custom rate set to ₹${customRate}`)
    return true
  }

  // ---------------- Customers & Companies & Wi-Fi ----------------

  const saveCustomer: PmsContextValue['saveCustomer'] = (input) => {
    if (input.id) {
      const existing = state.customers.find((c) => c.id === input.id)!
      const updated: CustomerProfile = { ...existing, ...input }
      setState((prev) => ({
        ...prev,
        customers: prev.customers.map((c) => (c.id === updated.id ? updated : c)),
        auditLogs: pushAudit(prev, 'CUSTOMER_UPDATED', 'Customer Register', updated.regNumber, `Updated profile for ${updated.name}`),
      }))
      notify('ok', `Updated ${updated.name}`)
      return updated
    }
    const created: CustomerProfile = {
      ...input,
      id: uid('CUST'),
      regNumber: `REG-26-${Math.floor(1000 + Math.random() * 8999)}`,
      createdAt: `${state.hotel.businessDate} ${nowStamp()}`,
    }
    setState((prev) => ({
      ...prev,
      customers: [created, ...prev.customers],
      auditLogs: pushAudit(prev, 'CUSTOMER_REGISTERED', 'Customer Register', created.regNumber, `Registered ${created.name} (${maskIdProof(created.idProofNumber)})`),
    }))
    notify('ok', `Registered ${created.name}`, created.regNumber)
    return created
  }

  const saveCompany: PmsContextValue['saveCompany'] = (input) => {
    if (input.id) {
      const updated: CompanyProfile = { ...input, id: input.id }
      setState((prev) => ({
        ...prev,
        companies: prev.companies.map((c) => (c.id === updated.id ? updated : c)),
      }))
      notify('ok', `Updated ${updated.name}`)
      return updated
    }
    const created: CompanyProfile = { ...input, id: uid('COMP') }
    setState((prev) => ({
      ...prev,
      companies: [created, ...prev.companies],
      auditLogs: pushAudit(prev, 'COMPANY_CREATED', 'Company Billing', created.name, `GSTIN ${created.gstin}`),
    }))
    notify('ok', `Added company ${created.name}`)
    return created
  }

  const issueWifiCredential: PmsContextValue['issueWifiCredential'] = (input) => {
    const cust = state.customers.find((c) => c.id === input.customerId)
    if (!cust) return
    const cred = {
      id: uid('WF'),
      ssid: state.hotel.wifiSsid,
      roomNumber: input.roomNumber,
      customerId: cust.id,
      customerName: cust.name,
      customerMobile: cust.mobile,
      bookingId: input.bookingId,
      accessCode: generateWifiVoucher(cust.name),
      activatedAt: `${state.hotel.businessDate} ${nowStamp()}`,
      expiresAt: input.expiresAt,
      status: 'Active' as const,
      mode: state.hotel.wifiIntegrationMode,
    }
    setState((prev) => ({
      ...prev,
      wifiCredentials: [cred, ...prev.wifiCredentials],
      auditLogs: pushAudit(prev, 'WIFI_ISSUED', 'Wi-Fi', `Room ${input.roomNumber}`, `Issued ${cred.accessCode} (${cred.mode})`),
    }))
    notify('ok', `Wi-Fi voucher ${cred.accessCode} issued`, `Room ${input.roomNumber} · ${cust.name}`)
  }

  const regenerateWifiCredential = (wifiId: string) => {
    setState((prev) => {
      const target = prev.wifiCredentials.find((w) => w.id === wifiId)
      if (!target) return prev
      const nextCode = generateWifiVoucher(target.customerName)
      return {
        ...prev,
        wifiCredentials: prev.wifiCredentials.map((w) => (w.id === wifiId ? { ...w, accessCode: nextCode, status: 'Active' } : w)),
        auditLogs: pushAudit(prev, 'WIFI_REGENERATED', 'Wi-Fi', `Room ${target.roomNumber}`, `Regenerated access voucher ${nextCode}`),
      }
    })
    notify('ok', 'New Wi-Fi password generated')
  }

  const revokeWifiCredential = (wifiId: string) => {
    setState((prev) => ({
      ...prev,
      wifiCredentials: prev.wifiCredentials.map((w) => (w.id === wifiId ? { ...w, status: 'Revoked' } : w)),
      auditLogs: pushAudit(prev, 'WIFI_REVOKED', 'Wi-Fi', wifiId, 'Revoked guest Wi-Fi access', 'warn'),
    }))
    notify('warn', 'Wi-Fi access revoked')
  }

  // ---------------- Bookings, Check-in, In-house, Check-out ----------------

  const hasOverlap = (roomNumber: string, arr: string, dep: string, ignoreBookingId?: string) =>
    state.bookings.some(
      (b) =>
        b.id !== ignoreBookingId &&
        b.roomNumber === roomNumber &&
        !['Completed', 'Cancelled', 'No-show'].includes(b.status) &&
        !(dep <= b.arrivalDate || arr >= b.departureDate),
    )

  const createBooking: PmsContextValue['createBooking'] = (input) => {
    if (state.offlineMode) return { ok: false, error: 'Network offline: reservations require online availability verification.' }
    const room = state.rooms.find((r) => r.number === input.roomNumber)
    if (!room) return { ok: false, error: 'Selected room does not exist.' }
    if (room.maintenanceStatus !== 'Operational') return { ok: false, error: `Room ${room.number} is ${room.maintenanceStatus}.` }
    if (input.departureDate <= input.arrivalDate) return { ok: false, error: 'Departure date must be after arrival date.' }
    if (hasOverlap(input.roomNumber, input.arrivalDate, input.departureDate)) {
      return { ok: false, error: `Double-booking blocked: Room ${input.roomNumber} is already reserved for overlapping dates.` }
    }
    const cust = state.customers.find((c) => c.id === input.customerId)
    if (!cust) return { ok: false, error: 'Select or register a customer first.' }
    const cat = state.categories.find((c) => c.id === room.categoryId)
    const nights = Math.max(1, Math.round((new Date(input.departureDate).getTime() - new Date(input.arrivalDate).getTime()) / 86400000))
    const booking: Booking = {
      id: uid('BKG'),
      bookingNumber: `BKG-26-${Math.floor(4200 + Math.random() * 5700)}`,
      bookingType: input.bookingType,
      customerId: cust.id,
      customerName: cust.name,
      customerMobile: cust.mobile,
      roomCategoryId: room.categoryId,
      roomNumber: room.number,
      arrivalDate: input.arrivalDate,
      arrivalTime: input.arrivalTime,
      departureDate: input.departureDate,
      departureTime: input.departureTime,
      checkoutPolicy: input.checkoutPolicy ?? state.hotel.checkoutPolicyMode,
      shortStayHours: input.shortStayHours,
      nights,
      adults: input.adults,
      children: input.children,
      roomRate: input.roomRate,
      rateOverrideReason: input.rateOverrideReason,
      discountAmount: input.discountAmount,
      taxPct: cat?.taxPct ?? state.hotel.gstRoomStdPct,
      advancePaid: input.advancePaid,
      paymentMethod: input.paymentMethod,
      source: input.source,
      companyId: input.companyId,
      groupCode: input.groupCode,
      specialRequests: input.specialRequests,
      status: input.status,
      createdAt: `${state.hotel.businessDate} ${nowStamp()}`,
    }

    const advPayment = input.advancePaid > 0
      ? {
          id: uid('PAY'),
          txNumber: `TXN-${Math.floor(88300 + Math.random() * 9000)}`,
          bookingId: booking.id,
          customerName: cust.name,
          roomNumber: room.number,
          amount: input.advancePaid,
          method: input.paymentMethod,
          txReference: uid('ADV'),
          isAdvance: true,
          verifiedOnline: input.paymentMethod !== 'Cash',
          status: 'Completed' as const,
          receivedBy: currentUser?.name ?? 'Reception',
          createdAt: `${state.hotel.businessDate} ${nowStamp()}`,
        }
      : null

    setState((prev) => ({
      ...prev,
      bookings: [booking, ...prev.bookings],
      payments: advPayment ? [advPayment, ...prev.payments] : prev.payments,
      notifications: [
        { id: uid('NOT'), type: 'Booking', title: `New booking ${booking.bookingNumber}`, detail: `${cust.name} · Room ${room.number} (${nights}n)`, targetScreen: 'reservations', time: 'Just now', read: false },
        ...prev.notifications,
      ],
      auditLogs: pushAudit(prev, 'BOOKING_CREATED', 'Bookings', booking.bookingNumber, `${booking.bookingType} booking for ${cust.name} in Room ${room.number}`),
    }))
    notify('ok', `Booking ${booking.bookingNumber} created`, `Room ${room.number} reserved for ${cust.name}.`)
    return { ok: true, booking }
  }

  const updateBookingStatus = (bookingId: string, status: BookingStatus) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)),
      auditLogs: pushAudit(prev, `BOOKING_${status.toUpperCase()}`, 'Bookings', bookingId, `Status changed to ${status}`, status === 'Cancelled' || status === 'No-show' ? 'warn' : 'info'),
    }))
    notify('info', `Booking marked ${status}`)
  }

  const executeGuidedCheckIn: PmsContextValue['executeGuidedCheckIn'] = (input) => {
    if (state.offlineMode) return { ok: false, error: 'Offline mode: check-in confirmation requires online room locking.' }
    const room = state.rooms.find((r) => r.number === input.roomNumber)
    const cust = state.customers.find((c) => c.id === input.customerId)
    if (!room || !cust) return { ok: false, error: 'Valid customer and room are required.' }
    if (room.occupancyStatus === 'Occupied') return { ok: false, error: `Room ${room.number} is already occupied.` }
    if (room.maintenanceStatus !== 'Operational') return { ok: false, error: `Room ${room.number} is ${room.maintenanceStatus}.` }
    if (room.housekeepingStatus === 'Dirty' || room.housekeepingStatus === 'Cleaning') {
      return { ok: false, error: `Room ${room.number} is "${room.housekeepingStatus}". Housekeeping must mark it Ready/Clean before check-in.` }
    }
    if (!input.idVerified) return { ok: false, error: 'Identity verification must be confirmed (Step 3).' }

    const cat = state.categories.find((c) => c.id === room.categoryId)
    const totalPersons = Math.max(1, input.totalPersons ?? (input.adults + input.children))
    const maxCap = cat?.maxPermittedCapacity ?? Math.max(2, room.capacity)
    if (totalPersons > maxCap) {
      const altRooms = state.rooms
        .filter((rm) => {
          const rmCat = state.categories.find((c) => c.id === rm.categoryId)
          return (
            rm.number !== room.number &&
            rm.occupancyStatus === 'Available' &&
            rm.maintenanceStatus === 'Operational' &&
            (rm.housekeepingStatus === 'Ready' || rm.housekeepingStatus === 'Clean') &&
            (rmCat?.maxPermittedCapacity ?? rm.capacity) >= totalPersons
          )
        })
        .map((rm) => rm.number)
      return {
        ok: false,
        suggestedRooms: altRooms,
        error: `Room ${room.number} (${cat?.name}) permits max ${maxCap} person(s), cannot check in ${totalPersons}. ${altRooms.length ? `Available rooms for ${totalPersons}: ${altRooms.slice(0, 4).join(', ')}.` : 'Allocate an additional room.'}`,
      }
    }

    const includedCap = cat?.includedCapacity ?? 2
    const extraPersons = Math.max(0, totalPersons - includedCap)
    const extraPersonRate = cat?.extraPersonCharge ?? 0
    const policy = input.checkoutPolicy ?? cat?.checkoutPolicy ?? state.hotel.checkoutPolicyMode
    const arrTime = nowStamp()
    const isHourly = policy === 'Hourly Short-Stay'
    const shortHrs = Math.max(2, input.shortStayHours ?? 4)
    let depDate = input.departureDate
    let depTime = state.hotel.checkOutTime
    if (policy === '24-Hour Rolling') {
      depTime = arrTime
    } else if (isHourly) {
      const baseMs = new Date(`${input.arrivalDate}T${arrTime}:00`).getTime() + shortHrs * 3600000
      const endDt = new Date(baseMs)
      depDate = input.arrivalDate
      depTime = `${String(endDt.getHours()).padStart(2, '0')}:${String(endDt.getMinutes()).padStart(2, '0')}`
    }
    const nights = isHourly ? 1 : Math.max(1, Math.round((new Date(depDate).getTime() - new Date(input.arrivalDate).getTime()) / 86400000))
    const extraPersonChargeTotal = extraPersons * extraPersonRate * nights
    const bookingId = input.existingBookingId ?? uid('BKG')
    const bookingNum = input.existingBookingId
      ? state.bookings.find((b) => b.id === input.existingBookingId)?.bookingNumber ?? bookingId
      : `BKG-26-${Math.floor(4200 + Math.random() * 5700)}`

    const coGuestSummary = input.additionalGuestList && input.additionalGuestList.length > 0
      ? input.additionalGuestList.filter((g) => !g.removedAt).map((g) => g.name).join(', ')
      : input.additionalGuests

    const updatedBooking: Booking = {
      id: bookingId,
      bookingNumber: bookingNum,
      bookingType: input.existingBookingId ? 'Advance' : 'Walk-in',
      customerId: cust.id,
      customerName: cust.name,
      customerMobile: cust.mobile,
      roomCategoryId: room.categoryId,
      roomNumber: room.number,
      arrivalDate: input.arrivalDate,
      arrivalTime: arrTime,
      departureDate: depDate,
      departureTime: depTime,
      checkoutPolicy: policy,
      shortStayHours: isHourly ? shortHrs : undefined,
      nights,
      totalPersons,
      extraPersons,
      extraPersonRate,
      extraPersonChargeTotal,
      additionalGuestList: input.additionalGuestList,
      adults: input.adults,
      children: input.children,
      roomRate: input.roomRate,
      rateOverrideReason: input.rateOverrideReason,
      discountAmount: 0,
      taxPct: cat?.taxPct ?? state.hotel.gstRoomStdPct,
      advancePaid: input.advancePaid,
      paymentMethod: input.paymentMethod,
      source: input.existingBookingId ? 'Direct' : 'Walk-in',
      companyId: input.companyId,
      status: 'Checked-in',
      createdAt: `${state.hotel.businessDate} ${nowStamp()}`,
    }

    const company = input.companyId ? state.companies.find((c) => c.id === input.companyId) : undefined
    const wifiCode = input.issueWifi ? generateWifiVoucher(cust.name) : undefined

    const newRegEntry = {
      id: uid('REG'),
      regNumber: cust.regNumber,
      customerId: cust.id,
      customerName: cust.name,
      mobile: cust.mobile,
      roomCategoryName: cat?.name ?? 'Standard',
      roomNumber: room.number,
      roomRate: input.roomRate,
      totalPersons,
      extraPersons,
      extraPersonChargeTotal,
      adults: input.adults,
      children: input.children,
      additionalGuests: coGuestSummary,
      additionalGuestList: input.additionalGuestList,
      checkInDateTime: `${input.arrivalDate} ${arrTime}`,
      expectedCheckOutDateTime: `${depDate} ${depTime}`,
      advanceAmount: input.advancePaid,
      paymentMethod: input.paymentMethod,
      companyName: company?.name ?? cust.companyName,
      gstin: company?.gstin ?? cust.gstin,
      wifiCode,
      remarks: input.remarks,
      bookingId,
    }

    const roomCharge: FolioCharge = {
      id: uid('FC'),
      bookingId,
      date: input.arrivalDate,
      type: 'Room',
      description: isHourly
        ? `Room ${room.number} (${cat?.name ?? 'Room'}) · ${shortHrs}h Short Stay`
        : `Room ${room.number} (${cat?.name ?? 'Room'}) · ${nights} night(s)`,
      amount: input.roomRate * nights,
      taxPct: cat?.taxPct ?? state.hotel.gstRoomStdPct,
      sourceRef: `ROOM-INITIAL-${bookingId}`,
    }

    const extraPersonFolioCharge: FolioCharge | null = extraPersonChargeTotal > 0
      ? {
          id: uid('FC'),
          bookingId,
          date: input.arrivalDate,
          type: 'Extra Person',
          description: `Extra Person(s): ${extraPersons} × ₹${extraPersonRate} × ${nights} period(s)`,
          amount: extraPersonChargeTotal,
          taxPct: cat?.taxPct ?? state.hotel.gstRoomStdPct,
          sourceRef: `EXTRA-PERSONS-INITIAL-${bookingId}`,
        }
      : null

    const newWifi = wifiCode
      ? {
          id: uid('WF'),
          ssid: state.hotel.wifiSsid,
          roomNumber: room.number,
          customerId: cust.id,
          customerName: cust.name,
          customerMobile: cust.mobile,
          bookingId,
          accessCode: wifiCode,
          activatedAt: `${input.arrivalDate} ${nowStamp()}`,
          expiresAt: `${input.departureDate} 12:00`,
          status: 'Active' as const,
          mode: state.hotel.wifiIntegrationMode,
        }
      : null

    const newAdvPay = input.advancePaid > 0 && !input.existingBookingId
      ? {
          id: uid('PAY'),
          txNumber: `TXN-${Math.floor(88400 + Math.random() * 9000)}`,
          bookingId,
          customerName: cust.name,
          roomNumber: room.number,
          amount: input.advancePaid,
          method: input.paymentMethod,
          txReference: input.paymentReference || uid('CHK'),
          isAdvance: true,
          verifiedOnline: input.paymentMethod !== 'Cash',
          status: 'Completed' as const,
          receivedBy: currentUser?.name ?? 'Reception',
          createdAt: `${state.hotel.businessDate} ${nowStamp()}`,
        }
      : null

    setState((prev) => {
      const exists = prev.bookings.some((b) => b.id === bookingId)
      return {
        ...prev,
        bookings: exists ? prev.bookings.map((b) => (b.id === bookingId ? updatedBooking : b)) : [updatedBooking, ...prev.bookings],
        customers: prev.customers.map((c) => (c.id === cust.id ? { ...c, idVerified: true, companyId: input.companyId ?? c.companyId } : c)),
        rooms: prev.rooms.map((r) =>
          r.number === room.number
            ? { ...r, occupancyStatus: 'Occupied', activeBookingId: bookingId, activeCustomerId: cust.id }
            : r,
        ),
        registerEntries: [newRegEntry, ...prev.registerEntries],
        folioCharges: [
          ...prev.folioCharges,
          roomCharge,
          ...(extraPersonFolioCharge ? [extraPersonFolioCharge] : []),
        ],
        wifiCredentials: newWifi ? [newWifi, ...prev.wifiCredentials] : prev.wifiCredentials,
        payments: newAdvPay ? [newAdvPay, ...prev.payments] : prev.payments,
        auditLogs: pushAudit(prev, 'GUEST_CHECKIN', 'Check-in', bookingNum, `Checked in ${cust.name} into Room ${room.number}${wifiCode ? ` · Wi-Fi ${wifiCode}` : ''}`),
      }
    })
    notify('ok', `${cust.name} checked into Room ${room.number}`, wifiCode ? `Wi-Fi code: ${wifiCode}` : undefined)
    return { ok: true }
  }

  const extendStay = (bookingId: string, extraNights: number) => {
    const b = state.bookings.find((x) => x.id === bookingId)
    if (!b) return { ok: false, error: 'Stay not found.' }
    const d = new Date(b.departureDate)
    d.setDate(d.getDate() + extraNights)
    const newDep = d.toISOString().slice(0, 10)
    if (hasOverlap(b.roomNumber, b.departureDate, newDep, b.id)) {
      return { ok: false, error: `Room ${b.roomNumber} has an upcoming reservation conflict. Use Change Room instead.` }
    }
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((x) => (x.id === bookingId ? { ...x, departureDate: newDep, nights: x.nights + extraNights } : x)),
      folioCharges: [
        ...prev.folioCharges,
        { id: uid('FC'), bookingId, date: prev.hotel.businessDate, type: 'Room', description: `Stay extension · +${extraNights} night(s)`, amount: b.roomRate * extraNights, taxPct: b.taxPct },
      ],
      registerEntries: prev.registerEntries.map((re) => (re.bookingId === bookingId ? { ...re, expectedCheckOutDateTime: `${newDep} ${prev.hotel.checkOutTime}` } : re)),
      auditLogs: pushAudit(prev, 'STAY_EXTENDED', 'In-house', b.bookingNumber, `Extended to ${newDep}`),
    }))
    notify('ok', `Stay extended to ${newDep}`)
    return { ok: true }
  }

  const changeRoom = (bookingId: string, newRoomNumber: string) => {
    const b = state.bookings.find((x) => x.id === bookingId)
    const target = state.rooms.find((r) => r.number === newRoomNumber)
    if (!b || !target) return { ok: false, error: 'Room or booking not found.' }
    if (target.occupancyStatus === 'Occupied' || target.maintenanceStatus !== 'Operational') {
      return { ok: false, error: `Room ${newRoomNumber} is not available.` }
    }
    if (target.housekeepingStatus === 'Dirty' || target.housekeepingStatus === 'Cleaning') {
      return { ok: false, error: `Room ${newRoomNumber} is not cleaned yet.` }
    }
    const oldRoom = b.roomNumber
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((x) => (x.id === bookingId ? { ...x, roomNumber: newRoomNumber, roomCategoryId: target.categoryId } : x)),
      rooms: prev.rooms.map((r) => {
        if (r.number === oldRoom) return { ...r, occupancyStatus: 'Available', housekeepingStatus: 'Dirty', activeBookingId: undefined, activeCustomerId: undefined }
        if (r.number === newRoomNumber) return { ...r, occupancyStatus: 'Occupied', activeBookingId: bookingId, activeCustomerId: b.customerId }
        return r
      }),
      wifiCredentials: prev.wifiCredentials.map((w) => (w.bookingId === bookingId && w.status === 'Active' ? { ...w, roomNumber: newRoomNumber } : w)),
      registerEntries: prev.registerEntries.map((re) => (re.bookingId === bookingId ? { ...re, roomNumber: newRoomNumber } : re)),
      auditLogs: pushAudit(prev, 'ROOM_CHANGED', 'In-house', b.bookingNumber, `Moved ${b.customerName} from Room ${oldRoom} → ${newRoomNumber}; folio & history preserved`, 'warn'),
    }))
    notify('ok', `Moved to Room ${newRoomNumber}`, `Room ${oldRoom} marked Dirty for housekeeping.`)
    return { ok: true }
  }

  const addFolioCharge: PmsContextValue['addFolioCharge'] = (bookingId, charge) => {
    setState((prev) => ({
      ...prev,
      folioCharges: [...prev.folioCharges, { ...charge, id: uid('FC'), bookingId, date: prev.hotel.businessDate }],
      auditLogs: pushAudit(prev, 'FOLIO_CHARGE_ADDED', 'Billing', bookingId, `${charge.type}: ${charge.description} (₹${charge.amount})`),
    }))
    notify('ok', 'Charge added to guest folio')
  }

  const updateStayGuests: PmsContextValue['updateStayGuests'] = (bookingId, nextTotalPersons, nextGuestList) => {
    if (currentRole && !canPerformAction(currentRole, 'add') && !canPerformAction(currentRole, 'edit')) {
      return { ok: false, error: 'Unauthorized: role cannot update guest occupancy.' }
    }
    const b = state.bookings.find((x) => x.id === bookingId && x.status === 'Checked-in')
    if (!b) return { ok: false, error: 'Active checked-in stay not found.' }
    const cat = state.categories.find((c) => c.id === b.roomCategoryId)
    const maxCap = cat?.maxPermittedCapacity ?? 4
    if (nextTotalPersons < 1 || nextTotalPersons > maxCap) {
      return { ok: false, error: `Room ${b.roomNumber} (${cat?.name}) permits 1–${maxCap} persons.` }
    }
    const incCap = cat?.includedCapacity ?? 2
    const nextExtra = Math.max(0, nextTotalPersons - incCap)
    const rate = b.extraPersonRate ?? cat?.extraPersonCharge ?? 0
    const prevExtra = b.extraPersons ?? 0
    const diffExtra = nextExtra - prevExtra
    const extraChargeDelta = diffExtra > 0 ? diffExtra * rate * b.nights : 0
    const activeNames = nextGuestList.filter((g) => !g.removedAt).map((g) => g.name).join(', ')

    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((x) =>
        x.id === bookingId
          ? {
              ...x,
              totalPersons: nextTotalPersons,
              extraPersons: nextExtra,
              extraPersonRate: rate,
              extraPersonChargeTotal: (x.extraPersonChargeTotal ?? 0) + extraChargeDelta,
              additionalGuestList: nextGuestList,
              adults: Math.max(1, nextTotalPersons - x.children),
            }
          : x,
      ),
      registerEntries: prev.registerEntries.map((re) =>
        re.bookingId === bookingId
          ? {
              ...re,
              totalPersons: nextTotalPersons,
              extraPersons: nextExtra,
              additionalGuests: activeNames,
              additionalGuestList: nextGuestList,
            }
          : re,
      ),
      folioCharges:
        extraChargeDelta > 0
          ? [
              ...prev.folioCharges,
              {
                id: uid('FC'),
                bookingId,
                date: prev.hotel.businessDate,
                type: 'Extra Person',
                description: `Mid-stay extra guest (+${diffExtra} × ₹${rate} × ${b.nights}n)`,
                amount: extraChargeDelta,
                taxPct: cat?.taxPct ?? prev.hotel.gstRoomStdPct,
                sourceRef: `MIDSTAY-GUEST-${bookingId}-${Date.now().toString().slice(-5)}`,
              },
            ]
          : prev.folioCharges,
      auditLogs: pushAudit(prev, 'STAY_GUESTS_UPDATED', 'In-house', `Room ${b.roomNumber}`, `Total persons ${b.totalPersons ?? 1} → ${nextTotalPersons}; extra charge ₹${extraChargeDelta}`),
    }))
    notify('ok', `Updated Room ${b.roomNumber} guest occupancy (${nextTotalPersons} persons)`)
    return { ok: true }
  }

  const addServiceEntry: PmsContextValue['addServiceEntry'] = (input) => {
    if (state.hotel.dayClosed) return { ok: false, error: 'Current business date is locked. Reopen or advance business date first.' }
    if (currentRole && !canPerformAction(currentRole, 'add')) {
      return { ok: false, error: 'Your role is not authorized to add service entries.' }
    }
    const booking = state.bookings.find((b) => b.id === input.bookingId && b.status === 'Checked-in')
    if (!booking) return { ok: false, error: 'Service entry requires an active checked-in stay.' }
    const qty = Math.max(1, input.qty)

    if (input.serviceKind === 'Food' && input.menuItemId) {
      const item = state.menu.find((m) => m.id === input.menuItemId)
      if (!item || !item.available) return { ok: false, error: 'Selected menu item is unavailable.' }
      return createKotOrder({
        orderType: 'Room Service',
        roomNumber: booking.roomNumber,
        counterRef: `Room ${booking.roomNumber}`,
        notes: input.notes,
        items: [{ menuItemId: item.id, name: item.name, qty, unitPrice: item.price, taxPct: item.taxPct }],
      })
    }

    const unitAmt = Math.max(0, input.customAmount ?? 0)
    const totalAmt = unitAmt * qty
    if (totalAmt <= 0) return { ok: false, error: 'Service charge must be greater than ₹0.' }
    const desc = input.customDescription?.trim() || `${input.serviceKind} Service (x${qty})`
    const srcRef = `SVC-${booking.id}-${input.serviceKind}-${Date.now().toString().slice(-6)}`
    const incCategory: IncomeCategory =
      input.serviceKind === 'Laundry'
        ? 'Laundry Charges'
        : input.serviceKind === 'Extra Person'
          ? 'Extra Person Charges'
          : input.serviceKind === 'Extra Bed'
            ? 'Extra Bed Charges'
            : 'Other Income'

    setState((prev) => ({
      ...prev,
      folioCharges: [
        ...prev.folioCharges,
        {
          id: uid('FC'),
          bookingId: booking.id,
          date: prev.hotel.businessDate,
          type: input.serviceKind === 'Food' ? 'Canteen' : input.serviceKind,
          description: desc,
          amount: totalAmt,
          taxPct: prev.hotel.gstRoomStdPct,
          sourceRef: srcRef,
        },
      ],
      incomes: [
        {
          id: uid('INC'),
          category: incCategory,
          date: prev.hotel.businessDate,
          amount: totalAmt,
          paymentMethod: 'Credit / Pay Later',
          referenceNumber: srcRef,
          description: `Room ${booking.roomNumber} · ${desc}`,
          recordedBy: currentUser?.name ?? 'Reception',
          isAutomatic: true,
          sourceRef: srcRef,
        },
        ...prev.incomes,
      ],
      auditLogs: pushAudit(prev, 'SERVICE_POSTED', 'Front Office', `Room ${booking.roomNumber}`, `Posted ${desc} (₹${totalAmt}) to folio`),
    }))
    notify('ok', `Posted ${desc} to Room ${booking.roomNumber}`, `₹${totalAmt} added cleanly (single posting)`)
    return { ok: true }
  }

  const executeCheckOut: PmsContextValue['executeCheckOut'] = (input) => {
    if (state.offlineMode) return { ok: false, error: 'Offline mode: checkout and invoice finalization require online sync.' }
    const b = state.bookings.find((x) => x.id === input.bookingId)
    if (!b) return { ok: false, error: 'Active booking not found.' }
    if (b.status === 'Completed') return { ok: false, error: `Booking ${b.bookingNumber} is already checked out (duplicate checkout blocked).` }
    const fin = getBookingFinancials(b.id)
    if (fin.pendingKotsCount > 0) {
      return { ok: false, error: `${fin.pendingKotsCount} kitchen KOT order(s) are still pending/preparing for Room ${b.roomNumber}. Deliver or cancel before checkout.` }
    }
    const splitSum = input.splits.reduce((s, x) => s + x.amount, 0)
    const lateFee = Math.max(0, input.lateFeeAmount ?? 0)
    const extraDisc = Math.max(0, input.discountAmount ?? 0)
    const isRoomOnly = input.billingType === 'Room Bill'
    const isCanteenOnly = input.billingType === 'Canteen Bill'
    const lateTax = lateFee > 0 && input.isGstInvoice ? Math.round(lateFee * (b.taxPct / 100)) : 0
    const baseTaxable = isRoomOnly
      ? Math.max(0, fin.roomRent + fin.extraPersonTotal + fin.extraCharges - fin.discounts - extraDisc)
      : isCanteenOnly
        ? fin.canteenTotal
        : Math.max(0, fin.taxableAmount + lateFee - extraDisc)
    const effectiveTaxable = isRoomOnly ? baseTaxable + lateFee : baseTaxable
    const effectiveTax = !input.isGstInvoice
      ? 0
      : isRoomOnly
        ? Math.round((fin.roomRent + fin.extraPersonTotal + fin.extraCharges + lateFee) * (b.taxPct / 100))
        : isCanteenOnly
          ? Math.round(fin.canteenTotal * (state.hotel.gstCanteenPct / 100))
          : Math.max(0, fin.taxAmount + lateTax - Math.round(extraDisc * (b.taxPct / 100)))
    const effectiveGross = effectiveTaxable + effectiveTax
    const appliedPriorPaid = Math.min(fin.totalPaid, effectiveGross)
    const excessAdvance = Math.max(0, fin.totalPaid - effectiveGross)
    const effectiveBalanceDue = Math.max(0, effectiveGross - appliedPriorPaid)
    const remaining = Math.max(0, effectiveBalanceDue - splitSum)
    if (remaining > 0 && !input.creditApproved) {
      return { ok: false, error: `Remaining balance of ₹${remaining} must be collected or approved as Credit Checkout.` }
    }
    if (remaining > 0 && input.creditApproved && currentRole && !canPerformAction(currentRole, 'approve')) {
      return { ok: false, error: 'Authorized Credit Checkout requires Manager, Owner or Accountant approval.' }
    }

    const invNum = `${state.hotel.invoicePrefix}-${String(state.hotel.nextInvoiceSeq).padStart(4, '0')}`
    const comp = input.companyId ? state.companies.find((c) => c.id === input.companyId) : undefined
    const cust = state.customers.find((c) => c.id === b.customerId)
    const cat = state.categories.find((c) => c.id === b.roomCategoryId)
    const resolvedCompanyName = comp?.name || input.companyName?.trim() || cust?.companyName || undefined
    const resolvedCompanyAddr = comp?.address || input.companyAddress?.trim() || undefined
    const resolvedCompanyGstin = comp?.gstin || input.companyGstin?.trim() || cust?.gstin || undefined
    const roomKots = state.kotOrders.filter((k) => k.bookingId === b.id && k.status !== 'Cancelled')
    const itemizedCanteen = isRoomOnly
      ? []
      : roomKots.flatMap((k) =>
          k.items.filter((it) => !it.cancelled && !it.complimentary).map((it) => ({ name: it.name, qty: it.qty, amount: it.qty * it.unitPrice })),
        )
    const payMethodsUsed = Array.from(new Set(input.splits.filter((s) => s.amount > 0).map((s) => s.method)))
    const checkOutStamp = `${state.hotel.businessDate} ${nowStamp()}`

    const invoice: Invoice = {
      id: uid('INV'),
      invoiceNumber: invNum,
      bookingId: b.id,
      billingType: input.billingType,
      isGstInvoice: input.isGstInvoice,
      regNumber: cust?.regNumber,
      customerName: b.customerName,
      customerMobile: b.customerMobile,
      customerAddress: cust ? [cust.address, cust.city, cust.state].filter(Boolean).join(', ') : undefined,
      roomNumber: b.roomNumber,
      roomCategoryName: cat?.name,
      checkInDateTime: `${b.arrivalDate} ${b.arrivalTime}`,
      checkOutDateTime: checkOutStamp,
      totalPersons: b.totalPersons ?? (b.adults + b.children),
      extraPersons: b.extraPersons ?? 0,
      extraPersonTotal: isCanteenOnly ? 0 : fin.extraPersonTotal,
      companyId: comp?.id,
      companyName: resolvedCompanyName,
      companyAddress: resolvedCompanyAddr,
      companyGstin: resolvedCompanyGstin,
      poReference: input.poReference,
      employeeName: input.employeeName,
      roomRentTotal: isCanteenOnly ? 0 : fin.roomRent,
      nights: b.nights,
      extraChargesTotal: (isCanteenOnly ? 0 : fin.extraCharges) + lateFee,
      canteenTotal: isRoomOnly ? 0 : fin.canteenTotal,
      itemizedCanteen,
      discountTotal: isCanteenOnly ? 0 : fin.discounts + extraDisc,
      taxableAmount: effectiveTaxable,
      taxAmount: effectiveTax,
      totalAmount: effectiveGross,
      advanceApplied: fin.advancePaid,
      paymentsApplied: fin.otherPayments + splitSum,
      paymentMethodSummary: payMethodsUsed.length ? payMethodsUsed.join(' + ') : b.paymentMethod,
      guestShareAmount: input.guestShareAmount,
      companyShareAmount: input.companyShareAmount,
      balanceDue: remaining,
      status: remaining > 0 ? 'Credit Approved' : 'Finalized',
      creditNotes: excessAdvance > 0
        ? [{ id: uid('CN'), amount: excessAdvance, reason: `Excess advance refunded (${input.refundExcessMethod ?? 'UPI'})`, createdAt: checkOutStamp }]
        : [],
      reprintCount: 0,
      reprintHistory: [],
      createdAt: checkOutStamp,
    }

    const lateChargeRow: FolioCharge | null = lateFee > 0
      ? {
          id: uid('FC'),
          bookingId: b.id,
          date: state.hotel.businessDate,
          type: 'Other',
          description: 'Late checkout / policy extension fee',
          amount: lateFee,
          taxPct: b.taxPct,
          sourceRef: `LATE-${b.id}`,
        }
      : null
    const checkoutDiscRow: FolioCharge | null = extraDisc > 0
      ? {
          id: uid('FC'),
          bookingId: b.id,
          date: state.hotel.businessDate,
          type: 'Discount',
          description: 'Authorized checkout discount',
          amount: -extraDisc,
          taxPct: 0,
          sourceRef: `DISC-OUT-${b.id}`,
        }
      : null

    const newPayments = [
      ...input.splits
        .filter((s) => s.amount > 0)
        .map((s) => ({
          id: uid('PAY'),
          txNumber: `TXN-${Math.floor(88500 + Math.random() * 9000)}`,
          bookingId: b.id,
          invoiceId: invoice.id,
          customerName: b.customerName,
          roomNumber: b.roomNumber,
          amount: s.amount,
          method: s.method,
          txReference: s.reference || uid(s.method.slice(0, 3).toUpperCase()),
          isAdvance: false,
          verifiedOnline: s.method !== 'Cash',
          status: 'Completed' as const,
          receivedBy: currentUser?.name ?? 'Reception',
          createdAt: checkOutStamp,
        })),
      ...(excessAdvance > 0
        ? [
            {
              id: uid('PAY'),
              txNumber: `RFD-${Math.floor(1000 + Math.random() * 8999)}`,
              bookingId: b.id,
              invoiceId: invoice.id,
              customerName: b.customerName,
              roomNumber: b.roomNumber,
              amount: -excessAdvance,
              method: input.refundExcessMethod ?? ('UPI' as PaymentMethod),
              txReference: `EXCESS-${invNum}`,
              isAdvance: false,
              verifiedOnline: (input.refundExcessMethod ?? 'UPI') !== 'Cash',
              status: 'Refunded' as const,
              receivedBy: currentUser?.name ?? 'Reception',
              createdAt: checkOutStamp,
              remarks: 'Excess advance deposit refunded at checkout',
            },
          ]
        : []),
    ]

    setState((prev) => ({
      ...prev,
      hotel: { ...prev.hotel, nextInvoiceSeq: prev.hotel.nextInvoiceSeq + 1 },
      bookings: prev.bookings.map((x) => (x.id === b.id ? { ...x, status: 'Completed' } : x)),
      rooms: prev.rooms.map((r) =>
        r.number === b.roomNumber
          ? { ...r, occupancyStatus: 'Available', housekeepingStatus: 'Dirty', activeBookingId: undefined, activeCustomerId: undefined }
          : r,
      ),
      registerEntries: prev.registerEntries.map((re) => (re.bookingId === b.id ? { ...re, actualCheckOutDateTime: checkOutStamp } : re)),
      folioCharges: [
        ...prev.folioCharges,
        ...(lateChargeRow && !prev.folioCharges.some((fc) => fc.sourceRef === lateChargeRow.sourceRef) ? [lateChargeRow] : []),
        ...(checkoutDiscRow && !prev.folioCharges.some((fc) => fc.sourceRef === checkoutDiscRow.sourceRef) ? [checkoutDiscRow] : []),
      ],
      wifiCredentials: prev.hotel.wifiAutoRevokeOnCheckout
        ? prev.wifiCredentials.map((w) => (w.bookingId === b.id && w.status === 'Active' ? { ...w, status: 'Expired' } : w))
        : prev.wifiCredentials,
      invoices: [invoice, ...prev.invoices],
      payments: [...newPayments, ...prev.payments],
      notifications: [
        { id: uid('NOT'), type: 'Housekeeping', title: `Room ${b.roomNumber} requires cleaning`, detail: `${b.customerName} checked out · Room marked Dirty`, targetScreen: 'room_board', time: 'Just now', read: false },
        ...prev.notifications,
      ],
      auditLogs: pushAudit(prev, 'GUEST_CHECKOUT', 'Check-out', invNum, `Checked out Room ${b.roomNumber} (${b.customerName}); room marked Dirty & Wi-Fi expired`),
    }))
    notify('ok', `Check-out complete · ${invNum}`, `Room ${b.roomNumber} marked Dirty for housekeeping.`)
    return { ok: true, invoice }
  }

  const reprintInvoice = (invoiceId: string): Invoice | null => {
    const existing = state.invoices.find((i) => i.id === invoiceId)
    if (!existing) return null
    const stamp = `${state.hotel.businessDate} ${nowStamp()}`
    const updated: Invoice = {
      ...existing,
      reprintCount: (existing.reprintCount ?? 0) + 1,
      lastReprintedAt: stamp,
      reprintHistory: [...(existing.reprintHistory ?? []), { reprintedAt: stamp, reprintedBy: currentUser?.name ?? 'Staff' }],
    }
    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.map((i) => (i.id === invoiceId ? updated : i)),
      auditLogs: pushAudit(prev, 'INVOICE_REPRINTED', 'Billing', existing.invoiceNumber, `Reprinted duplicate copy #${updated.reprintCount} (zero duplicate ledger posting)`),
    }))
    notify('info', `Reprint #${updated.reprintCount} · ${existing.invoiceNumber}`, 'Original totals & billing preserved.')
    return updated
  }

  // ---------------- Canteen & KOT ----------------

  const saveMenuItem: PmsContextValue['saveMenuItem'] = (item) => {
    setState((prev) => {
      const exists = item.id ? prev.menu.some((m) => m.id === item.id) : false
      const id = item.id ?? uid('MN')
      const next: MenuItem = { ...item, id }
      return {
        ...prev,
        menu: exists ? prev.menu.map((m) => (m.id === id ? next : m)) : [...prev.menu, next],
        auditLogs: pushAudit(prev, exists ? 'MENU_UPDATED' : 'MENU_ADDED', 'Canteen', next.name, `₹${next.price} (${next.category})`),
      }
    })
    notify('ok', `Saved "${item.name}"`)
  }

  const toggleMenuAvailability = (menuId: string) => {
    setState((prev) => ({
      ...prev,
      menu: prev.menu.map((m) => (m.id === menuId ? { ...m, available: !m.available } : m)),
    }))
  }

  const createKotOrder: PmsContextValue['createKotOrder'] = (input) => {
    if (input.items.length === 0) return { ok: false, error: 'Add at least one food item to generate KOT.' }
    let booking: Booking | undefined
    if (input.orderType === 'Room Service') {
      booking = state.bookings.find((b) => b.roomNumber === input.roomNumber && b.status === 'Checked-in')
      if (!booking) return { ok: false, error: `Room ${input.roomNumber} does not have an active checked-in stay.` }
    }

    const orderId = uid('ORD')
    const kotNum = `KOT-${Math.floor(1045 + Math.random() * 900)}`
    const orderNum = `ORD-${Math.floor(520 + Math.random() * 400)}`
    const itemsWithIds = input.items.map((it) => ({ ...it, id: uid('KI') }))
    const subtotal = itemsWithIds.reduce((s, i) => s + (i.complimentary ? 0 : i.qty * i.unitPrice), 0) - (input.discountAmount ?? 0)
    const shouldPostFolio = input.orderType === 'Room Service' && state.hotel.billingPolicy === 'Post Canteen to Room Folio' && !!booking

    const newOrder: KotOrder = {
      id: orderId,
      kotNumber: kotNum,
      orderNumber: orderNum,
      orderType: input.orderType,
      roomNumber: input.roomNumber,
      bookingId: booking?.id,
      customerName: booking?.customerName,
      counterRef: input.roomNumber ? `Room ${input.roomNumber}` : input.counterRef,
      orderedBy: currentUser?.name ?? 'Canteen',
      createdAt: nowStamp(),
      minsElapsed: 0,
      status: 'New',
      notes: input.notes,
      discountAmount: input.discountAmount ?? 0,
      items: itemsWithIds,
      postedToFolio: shouldPostFolio,
      reprintCount: 0,
      paidDirectly: !!input.payNowMethod,
    }

    const directPay = input.payNowMethod
      ? {
          id: uid('PAY'),
          txNumber: `TXN-${Math.floor(88600 + Math.random() * 9000)}`,
          orderId,
          customerName: input.counterRef,
          roomNumber: input.roomNumber,
          amount: Math.max(0, Math.round(subtotal * 1.05)),
          method: input.payNowMethod,
          txReference: kotNum,
          isAdvance: false,
          verifiedOnline: input.payNowMethod !== 'Cash',
          status: 'Completed' as const,
          receivedBy: currentUser?.name ?? 'Canteen',
          createdAt: `${state.hotel.businessDate} ${nowStamp()}`,
        }
      : null

    setState((prev) => ({
      ...prev,
      kotOrders: [newOrder, ...prev.kotOrders],
      folioCharges: shouldPostFolio && booking
        ? [
            ...prev.folioCharges,
            { id: uid('FC'), bookingId: booking.id, date: prev.hotel.businessDate, type: 'Canteen', description: `Canteen · ${kotNum}`, amount: Math.max(0, subtotal), taxPct: prev.hotel.gstCanteenPct, sourceRef: orderId },
          ]
        : prev.folioCharges,
      incomes: [
        { id: uid('INC'), category: 'Canteen Revenue', date: prev.hotel.businessDate, amount: Math.max(0, subtotal), paymentMethod: input.payNowMethod ?? 'Credit / Pay Later', referenceNumber: kotNum, description: `Canteen order ${kotNum} (${newOrder.counterRef})`, recordedBy: 'System', isAutomatic: true, sourceRef: orderId },
        ...prev.incomes,
      ],
      payments: directPay ? [directPay, ...prev.payments] : prev.payments,
      notifications: [
        { id: uid('NOT'), type: 'KOT', title: `New ${kotNum} (${newOrder.counterRef})`, detail: `${itemsWithIds.length} item(s) sent to kitchen`, targetScreen: 'kitchen_kot', time: 'Just now', read: false },
        ...prev.notifications,
      ],
      auditLogs: pushAudit(prev, 'KOT_GENERATED', 'Canteen', kotNum, `${newOrder.orderType} · ${newOrder.counterRef} · ₹${subtotal}`),
    }))
    if (!state.hotel.kotPrinterOnline) {
      notify('warn', `${kotNum} queued (Printer offline)`, 'Order saved digitally to Kitchen Display; thermal printer retry queued.')
    } else {
      notify('ok', `${kotNum} sent to kitchen`, newOrder.counterRef)
    }
    return { ok: true, order: newOrder }
  }

  const addKotItemsToOrder: PmsContextValue['addKotItemsToOrder'] = (orderId, items, notes) => {
    if (items.length === 0) return
    const itemsWithIds = items.map((it) => ({ ...it, id: uid('KI') }))
    const addedSub = itemsWithIds.reduce((s, i) => s + (i.complimentary ? 0 : i.qty * i.unitPrice), 0)
    setState((prev) => {
      const ord = prev.kotOrders.find((o) => o.id === orderId)
      if (!ord) return prev
      const addFolio = ord.postedToFolio && ord.bookingId && addedSub > 0
      return {
        ...prev,
        kotOrders: prev.kotOrders.map((o) =>
          o.id === orderId
            ? { ...o, status: 'New', notes: notes || o.notes, items: [...o.items, ...itemsWithIds] }
            : o,
        ),
        folioCharges: addFolio
          ? [...prev.folioCharges, { id: uid('FC'), bookingId: ord.bookingId!, date: prev.hotel.businessDate, type: 'Canteen', description: `Add-on KOT · ${ord.kotNumber}`, amount: addedSub, taxPct: prev.hotel.gstCanteenPct, sourceRef: `${orderId}-ADD-${nowStamp()}` }]
          : prev.folioCharges,
        auditLogs: pushAudit(prev, 'KOT_ADDON', 'Canteen', ord.kotNumber, `Added ${itemsWithIds.length} item(s)`),
      }
    })
    notify('ok', 'Additional items added to KOT')
  }

  const updateKotStatus = (orderId: string, status: KotStatus) => {
    setState((prev) => {
      const ord = prev.kotOrders.find((o) => o.id === orderId)
      return {
        ...prev,
        kotOrders: prev.kotOrders.map((o) => (o.id === orderId ? { ...o, status } : o)),
        notifications: status === 'Ready' && ord
          ? [{ id: uid('NOT'), type: 'KOT', title: `${ord.kotNumber} Ready for Pickup`, detail: ord.counterRef, targetScreen: 'active_orders', time: 'Just now', read: false }, ...prev.notifications]
          : prev.notifications,
      }
    })
    notify('info', `KOT status updated to ${status}`)
  }

  const cancelKotItem = (orderId: string, itemId: string, reason: string) => {
    setState((prev) => ({
      ...prev,
      kotOrders: prev.kotOrders.map((o) =>
        o.id === orderId
          ? { ...o, items: o.items.map((it) => (it.id === itemId ? { ...it, cancelled: true, cancelReason: reason } : it)) }
          : o,
      ),
      auditLogs: pushAudit(prev, 'KOT_ITEM_CANCELLED', 'Canteen', orderId, `Cancelled item: ${reason}`, 'warn'),
    }))
    notify('warn', 'Food item cancelled', reason)
  }

  const reprintKot = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      kotOrders: prev.kotOrders.map((o) => (o.id === orderId ? { ...o, reprintCount: o.reprintCount + 1 } : o)),
    }))
    notify('info', 'KOT duplicate copy printed', 'Idempotency check: no duplicate order or charge created.')
  }

  // ---------------- Finance ----------------

  const collectPayment: PmsContextValue['collectPayment'] = (input) => {
    if (state.offlineMode) return { ok: false, error: 'Offline mode: payment collection blocked.' }
    if (state.hotel.dayClosed) return { ok: false, error: 'Business date is locked. Reopen or advance business date first.' }
    if (currentRole && !canPerformAction(currentRole, 'add')) return { ok: false, error: 'Not authorized to record payments.' }
    if (input.amount <= 0) return { ok: false, error: 'Amount must be greater than zero.' }
    if (state.payments.some((p) => p.txReference && p.txReference === input.txReference && p.amount === input.amount)) {
      return { ok: false, error: 'Duplicate transaction reference detected (idempotency guard).' }
    }
    const pay = {
      id: uid('PAY'),
      txNumber: `TXN-${Math.floor(88700 + Math.random() * 9000)}`,
      ...input,
      verifiedOnline: input.method !== 'Cash' && input.method !== 'Credit / Pay Later',
      status: input.method === 'Credit / Pay Later' ? ('Pending' as const) : ('Completed' as const),
      receivedBy: currentUser?.name ?? 'Staff',
      createdAt: `${state.hotel.businessDate} ${nowStamp()}`,
    }
    setState((prev) => ({
      ...prev,
      payments: [pay, ...prev.payments],
      bookings: input.bookingId && input.isAdvance
        ? prev.bookings.map((b) => (b.id === input.bookingId ? { ...b, advancePaid: b.advancePaid + input.amount } : b))
        : prev.bookings,
      invoices: input.invoiceId
        ? prev.invoices.map((inv) => {
            if (inv.id !== input.invoiceId) return inv
            const nextPaid = inv.paymentsApplied + input.amount
            const nextBal = Math.max(0, inv.totalAmount - inv.advanceApplied - nextPaid)
            return { ...inv, paymentsApplied: nextPaid, balanceDue: nextBal, status: nextBal === 0 ? 'Finalized' : inv.status }
          })
        : prev.invoices,
      auditLogs: pushAudit(prev, 'PAYMENT_RECORDED', 'Payments', pay.txNumber, `Collected ₹${pay.amount} via ${pay.method} (${pay.customerName})`),
    }))
    notify('ok', `Payment ${pay.txNumber} recorded`, `₹${pay.amount} · ${pay.method}`)
    return { ok: true }
  }

  const issueRefundOrCreditNote = (invoiceId: string, amount: number, reason: string, method: PaymentMethod) => {
    if (currentRole && !canPerformAction(currentRole, 'refund')) {
      notify('err', 'Permission denied', 'Your role does not have refund approval permission.')
      return false
    }
    setState((prev) => {
      const inv = prev.invoices.find((i) => i.id === invoiceId)
      if (!inv) return prev
      return {
        ...prev,
        invoices: prev.invoices.map((i) =>
          i.id === invoiceId
            ? { ...i, creditNotes: [...i.creditNotes, { id: uid('CN'), amount, reason, createdAt: `${prev.hotel.businessDate} ${nowStamp()}` }] }
            : i,
        ),
        payments: [
          {
            id: uid('PAY'), txNumber: `RFD-${Math.floor(1000 + Math.random() * 8999)}`,
            invoiceId, customerName: inv.customerName, roomNumber: inv.roomNumber,
            amount: -amount, method, txReference: `CN-${inv.invoiceNumber}`,
            isAdvance: false, verifiedOnline: method !== 'Cash', status: 'Refunded',
            receivedBy: currentUser?.name ?? 'Staff', createdAt: `${prev.hotel.businessDate} ${nowStamp()}`, remarks: reason,
          },
          ...prev.payments,
        ],
        auditLogs: pushAudit(prev, 'CREDIT_NOTE_REFUND', 'Billing', inv.invoiceNumber, `Issued ₹${amount} refund (${method}): ${reason}`, 'warn'),
      }
    })
    notify('warn', `Credit note & ₹${amount} refund recorded`)
    return true
  }

  const addManualIncome: PmsContextValue['addManualIncome'] = (input) => {
    if (state.hotel.dayClosed) {
      notify('err', 'Business date locked', 'Closed business dates cannot be modified.')
      return
    }
    setState((prev) => ({
      ...prev,
      incomes: [
        { id: uid('INC'), ...input, date: prev.hotel.businessDate, recordedBy: currentUser?.name ?? 'Staff', isAutomatic: false },
        ...prev.incomes,
      ],
      auditLogs: pushAudit(prev, 'MANUAL_INCOME', 'Income', input.category, `₹${input.amount} — ${input.description}`),
    }))
    notify('ok', 'Income entry recorded')
  }

  const addExpense: PmsContextValue['addExpense'] = (input) => {
    if (state.hotel.dayClosed) {
      notify('err', 'Business date locked', 'Closed dates cannot accept new expenses.')
      return
    }
    setState((prev) => ({
      ...prev,
      expenses: [
        { id: uid('EXP'), ...input, date: prev.hotel.businessDate, enteredBy: currentUser?.name ?? 'Staff', approvalStatus: 'Pending' },
        ...prev.expenses,
      ],
      auditLogs: pushAudit(prev, 'EXPENSE_ADDED', 'Expenses', input.category, `₹${input.amount} paid to ${input.paidTo}`),
    }))
    notify('ok', 'Expense submitted for approval')
  }

  const decideExpense = (expenseId: string, status: 'Approved' | 'Rejected') => {
    if (currentRole && !canPerformAction(currentRole, 'approve')) {
      notify('err', 'Permission denied', 'Only authorized approvers can approve or reject expenses.')
      return false
    }
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === expenseId ? { ...e, approvalStatus: status, approvedBy: currentUser?.name } : e)),
      auditLogs: pushAudit(prev, `EXPENSE_${status.toUpperCase()}`, 'Expenses', expenseId, `${status} by ${currentUser?.name}`),
    }))
    notify('ok', `Expense ${status.toLowerCase()}`)
    return true
  }

  const executeDailyClosing: PmsContextValue['executeDailyClosing'] = (actualCash, discrepancyReason) => {
    if (state.hotel.dayClosed) return { ok: false, error: 'Business date is already closed.' }
    if (currentRole && !canPerformAction(currentRole, 'approve')) {
      return { ok: false, error: 'Daily closing requires Manager, Accountant or Owner approval.' }
    }
    const today = state.hotel.businessDate
    const todaysPay = state.payments.filter((p) => p.createdAt.startsWith(today) && p.status === 'Completed')
    const cashReceived = todaysPay.filter((p) => p.method === 'Cash').reduce((s, p) => s + p.amount, 0)
    const upiReceived = todaysPay.filter((p) => p.method === 'UPI').reduce((s, p) => s + p.amount, 0)
    const cardReceived = todaysPay.filter((p) => p.method === 'Debit Card' || p.method === 'Credit Card').reduce((s, p) => s + p.amount, 0)
    const bankReceived = todaysPay.filter((p) => p.method === 'Bank Transfer').reduce((s, p) => s + p.amount, 0)
    const cashExpenses = state.expenses.filter((e) => e.date === today && e.approvalStatus === 'Approved' && e.paymentMethod === 'Cash').reduce((s, e) => s + e.amount, 0)
    const cashRefunds = Math.abs(state.payments.filter((p) => p.createdAt.startsWith(today) && p.status === 'Refunded' && p.method === 'Cash').reduce((s, p) => s + p.amount, 0))
    const expected = state.hotel.openingCashBalance + cashReceived - cashExpenses - cashRefunds
    const diff = actualCash - expected
    if (diff !== 0 && !discrepancyReason?.trim()) {
      return { ok: false, error: `Cash difference of ₹${Math.abs(diff)} requires an explanation before closing.` }
    }

    const closing: DailyClosingRecord = {
      id: uid('CLS'),
      businessDate: today,
      openingCash: state.hotel.openingCashBalance,
      cashReceived,
      upiReceived,
      cardReceived,
      bankReceived,
      cashExpenses,
      cashRefunds,
      cashTransfers: 0,
      expectedClosingCash: expected,
      actualClosingCash: actualCash,
      difference: diff,
      discrepancyReason,
      pendingPaymentsTotal: metrics.pendingPaymentsTotal,
      dailyRevenue: metrics.todaysTotalIncome,
      dailyExpenses: metrics.todaysExpenses,
      closedBy: currentUser?.name ?? 'Accountant',
      closedAt: `${today} ${nowStamp()}`,
      locked: true,
    }

    setState((prev) => ({
      ...prev,
      hotel: { ...prev.hotel, dayClosed: true },
      closings: [closing, ...prev.closings],
      auditLogs: pushAudit(prev, 'DAILY_CLOSING', 'Finance', today, `Closed business day; cash diff ₹${diff}`, 'critical'),
    }))
    notify('ok', `Business day ${today} closed & locked`)
    return { ok: true }
  }

  const reopenBusinessDate = (reason: string) => {
    if (currentRole?.id !== 'role-owner') {
      notify('err', 'Owner permission required', 'Only the Hotel Owner can reopen a closed business date.')
      return false
    }
    setState((prev) => ({
      ...prev,
      hotel: { ...prev.hotel, dayClosed: false },
      auditLogs: pushAudit(prev, 'BUSINESS_DATE_REOPENED', 'Finance', prev.hotel.businessDate, reason, 'critical'),
    }))
    notify('warn', 'Business date reopened', reason)
    return true
  }

  const advanceBusinessDate = () => {
    if (currentRole && !canPerformAction(currentRole, 'approve')) {
      return { ok: false, error: 'Night audit & date rollover requires Manager, Accountant or Owner approval.' }
    }
    if (!state.hotel.dayClosed) {
      return { ok: false, error: 'Execute Daily Closing for the current business date before advancing to next business day.' }
    }
    const currentDt = new Date(`${state.hotel.businessDate}T12:00:00`)
    currentDt.setDate(currentDt.getDate() + 1)
    const nextDate = currentDt.toISOString().slice(0, 10)
    const nextLabel = currentDt.toLocaleDateString('en-US', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })
    const latestClose = state.closings.find((c) => c.businessDate === state.hotel.businessDate)
    const nextOpeningCash = latestClose ? latestClose.actualClosingCash : state.hotel.openingCashBalance

    setState((prev) => ({
      ...prev,
      hotel: {
        ...prev.hotel,
        businessDate: nextDate,
        businessDateLabel: nextLabel,
        dayClosed: false,
        openingCashBalance: nextOpeningCash,
        lastNightAuditDate: prev.hotel.businessDate,
      },
      auditLogs: pushAudit(
        prev,
        'NIGHT_AUDIT_DATE_ROLLED',
        'Finance',
        nextDate,
        `Rolled business date from ${prev.hotel.businessDate} → ${nextDate} (Opening cash ₹${nextOpeningCash}; 0 duplicate room charges)`,
        'critical',
      ),
    }))
    notify('ok', `Business date advanced to ${nextLabel}`, `Opening cash carried forward: ₹${nextOpeningCash}`)
    return { ok: true }
  }

  const createFinancialYear = (label: string, startDate: string, endDate: string) => {
    if (currentRole && !canPerformAction(currentRole, 'approve')) {
      notify('err', 'Permission denied', 'Financial Year management requires Owner, Manager or Accountant permission.')
      return false
    }
    const fy: FinancialYearRecord = { id: uid('FY'), label: label.trim(), startDate, endDate, status: 'Active' }
    setState((prev) => ({
      ...prev,
      hotel: { ...prev.hotel, activeFinancialYear: fy.label, financialYears: [fy, ...prev.hotel.financialYears] },
      auditLogs: pushAudit(prev, 'FINANCIAL_YEAR_CREATED', 'Administration', fy.label, `${startDate} → ${endDate}`, 'warn'),
    }))
    notify('ok', `Financial Year ${fy.label} activated`)
    return true
  }

  const closeFinancialYear = (fyId: string) => {
    if (currentRole?.id !== 'role-owner' && currentRole?.id !== 'role-accountant') {
      notify('err', 'Authorization required', 'Closing a Financial Year requires Owner or Accountant approval.')
      return false
    }
    setState((prev) => {
      const target = prev.hotel.financialYears.find((f) => f.id === fyId)
      if (!target) return prev
      return {
        ...prev,
        hotel: {
          ...prev.hotel,
          financialYears: prev.hotel.financialYears.map((f) =>
            f.id === fyId ? { ...f, status: 'Closed', closedAt: `${prev.hotel.businessDate} ${nowStamp()}`, closedBy: currentUser?.name ?? 'Owner' } : f,
          ),
        },
        auditLogs: pushAudit(prev, 'FINANCIAL_YEAR_CLOSED', 'Finance', target.label, 'Financial year locked against backdated edits', 'critical'),
      }
    })
    notify('warn', 'Financial Year locked')
    return true
  }

  const switchFinancialYear = (label: string) => {
    setState((prev) => ({ ...prev, hotel: { ...prev.hotel, activeFinancialYear: label } }))
    notify('info', `Switched active FY view to ${label}`)
  }

  // ---------------- Admin ----------------

  const saveRole = (role: RoleDefinition) => {
    setState((prev) => {
      const exists = prev.roles.some((r) => r.id === role.id)
      return {
        ...prev,
        roles: exists ? prev.roles.map((r) => (r.id === role.id ? role : r)) : [...prev.roles, role],
        auditLogs: pushAudit(prev, exists ? 'ROLE_UPDATED' : 'ROLE_CREATED', 'Users & Roles', role.name, `Permissions: ${role.actions.join(', ')}`, 'warn'),
      }
    })
    notify('ok', `Role "${role.name}" saved`)
  }

  const saveUser: PmsContextValue['saveUser'] = (user) => {
    const initials = user.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'ST'
    setState((prev) => {
      const exists = user.id ? prev.users.some((u) => u.id === user.id) : false
      const id = user.id ?? uid('USR')
      const next: UserAccount = { ...user, id, initials, lastActive: exists ? 'Updated' : 'Invited' }
      return {
        ...prev,
        users: exists ? prev.users.map((u) => (u.id === id ? next : u)) : [next, ...prev.users],
        auditLogs: pushAudit(prev, exists ? 'USER_UPDATED' : 'USER_CREATED', 'Users & Roles', next.email, `Role assigned: ${next.roleId}`),
      }
    })
    notify('ok', `User "${user.name}" saved`)
  }

  const toggleUserStatus = (userId: string) => {
    setState((prev) => {
      const u = prev.users.find((x) => x.id === userId)
      if (!u) return prev
      const nextStatus = u.status === 'Active' ? 'Inactive' : 'Active'
      return {
        ...prev,
        users: prev.users.map((x) => (x.id === userId ? { ...x, status: nextStatus } : x)),
        auditLogs: pushAudit(prev, 'USER_STATUS_CHANGED', 'Users & Roles', u.email, `Set status to ${nextStatus}`, 'critical'),
      }
    })
    notify('warn', 'User status updated')
  }

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }))
  }

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }))
  }

  return (
    <PmsContext.Provider
      value={{
        state,
        currentUser,
        currentRole,
        pendingOtpUser,
        metrics,
        toasts,
        dismissToast,
        notify,
        pendingConfirm,
        confirmAction,
        closeConfirm,
        resultPopup,
        showResultPopup,
        closeResultPopup,
        resetDemoData,
        toggleOfflineMode,
        login,
        quickLogin,
        verifyOtp,
        cancelOtp,
        logout,
        triggerSessionExpired,
        resumeSession,
        changePassword,
        completeHotelSetup,
        updateHotelConfig,
        saveCategory,
        addRoom,
        updateRoomStatus,
        overrideRoomRate,
        saveCustomer,
        saveCompany,
        issueWifiCredential,
        regenerateWifiCredential,
        revokeWifiCredential,
        getBookingFinancials,
        getCheckoutAssessment,
        createBooking,
        updateBookingStatus,
        executeGuidedCheckIn,
        updateStayGuests,
        extendStay,
        changeRoom,
        addFolioCharge,
        addServiceEntry,
        executeCheckOut,
        reprintInvoice,
        saveMenuItem,
        toggleMenuAvailability,
        createKotOrder,
        addKotItemsToOrder,
        updateKotStatus,
        cancelKotItem,
        reprintKot,
        collectPayment,
        issueRefundOrCreditNote,
        addManualIncome,
        addExpense,
        decideExpense,
        executeDailyClosing,
        reopenBusinessDate,
        advanceBusinessDate,
        createFinancialYear,
        closeFinancialYear,
        switchFinancialYear,
        saveRole,
        saveUser,
        toggleUserStatus,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </PmsContext.Provider>
  )
}

export function usePms() {
  const ctx = useContext(PmsContext)
  if (!ctx) throw new Error('usePms must be used within PmsProvider')
  return ctx
}
