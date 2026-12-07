export type DefaultRole =
  | 'owner'
  | 'manager'
  | 'receptionist'
  | 'canteen_staff'
  | 'kitchen_staff'
  | 'accountant'
  | 'housekeeping_staff'

export type PermissionAction =
  | 'view'
  | 'add'
  | 'edit'
  | 'archive'
  | 'cancel'
  | 'approve'
  | 'refund'
  | 'print'
  | 'export'

export type ModuleGroupId =
  | 'overview'
  | 'front_office'
  | 'canteen'
  | 'finance'
  | 'reports'
  | 'admin'

export interface RoleDefinition {
  id: string
  name: string
  description: string
  isDefault: boolean
  mfaRequired: boolean
  allowedScreens: string[]
  actions: PermissionAction[]
}

export interface UserAccount {
  id: string
  name: string
  initials: string
  email: string
  phone: string
  password: string
  roleId: string
  status: 'Active' | 'Inactive'
  otpRequired: boolean
  lastActive: string
}

export type AcType = 'AC' | 'Non-AC'
export type OccupancyStatus = 'Available' | 'Occupied'
export type HousekeepingStatus = 'Clean' | 'Dirty' | 'Cleaning' | 'Ready'
export type MaintenanceStatus = 'Operational' | 'Under Maintenance' | 'Blocked'

export interface RoomCategory {
  id: string
  name: string
  code: string
  acType: AcType
  description: string
  includedCapacity: number
  maxPermittedCapacity: number
  maxAdults: number
  maxChildren: number
  baseRate: number
  hourlyRate?: number
  extraPersonCharge: number
  extraBedCharge: number
  checkoutPolicy?: CheckoutPolicyMode
  taxPct: number
  amenities: string[]
  active: boolean
}

export interface Room {
  id: string
  number: string
  floor: number
  categoryId: string
  defaultRate: number
  customRate?: number
  capacity: number
  amenities: string[]
  occupancyStatus: OccupancyStatus
  housekeepingStatus: HousekeepingStatus
  maintenanceStatus: MaintenanceStatus
  maintenanceNote?: string
  activeBookingId?: string
  activeCustomerId?: string
  rateOverrideReason?: string
}

export type IdProofType =
  | 'Aadhaar Card'
  | 'Driving Licence'
  | 'Voter ID'
  | 'Passport'
  | 'Other Accepted Government ID'
  | 'Aadhaar'
  | 'PAN Card'

export interface AdditionalGuest {
  id: string
  name: string
  guestType: 'Adult' | 'Child'
  idProofType?: IdProofType
  idProofNumber?: string
  addedAt?: string
  removedAt?: string
}

export interface CustomerProfile {
  id: string
  regNumber: string
  name: string
  mobile: string
  phoneNumber?: string
  alternateMobile?: string
  email: string
  address: string
  city: string
  state: string
  nationality: string
  idProofType: IdProofType
  idProofNumber: string
  idProofAttachment?: string
  idVerified: boolean
  vehicleNumber?: string
  purposeOfVisit: 'Business' | 'Leisure' | 'Family Event' | 'Transit' | 'Other'
  companyId?: string
  companyName?: string
  gstin?: string
  remarks?: string
  createdAt: string
}

export interface CustomerRegisterEntry {
  id: string
  regNumber: string
  customerId: string
  customerName: string
  mobile: string
  roomCategoryName: string
  roomNumber: string
  roomRate: number
  totalPersons?: number
  extraPersons?: number
  extraPersonChargeTotal?: number
  adults: number
  children: number
  additionalGuests?: string
  additionalGuestList?: AdditionalGuest[]
  checkInDateTime: string
  expectedCheckOutDateTime: string
  actualCheckOutDateTime?: string
  advanceAmount: number
  paymentMethod: PaymentMethod
  companyName?: string
  gstin?: string
  wifiCode?: string
  remarks?: string
  bookingId: string
}

export interface CompanyProfile {
  id: string
  name: string
  address: string
  gstin: string
  contactPerson: string
  contactNumber: string
  email: string
  paymentTerms: 'Immediate' | 'Net 15' | 'Net 30'
  negotiatedDiscountPct: number
  creditLimit?: number
  negotiatedCategoryRates?: Record<string, number>
  active: boolean
}

export interface WifiCredential {
  id: string
  ssid: string
  roomNumber: string
  customerId: string
  customerName: string
  customerMobile: string
  bookingId: string
  accessCode: string
  activatedAt: string
  expiresAt: string
  status: 'Active' | 'Expired' | 'Revoked'
  mode: 'Manual Voucher' | 'Router Provisioned'
}

export type CheckoutPolicyMode = 'Fixed Daily' | '24-Hour Rolling' | 'Hourly Short-Stay'

export interface FinancialYearRecord {
  id: string
  label: string
  startDate: string
  endDate: string
  status: 'Active' | 'Closed'
  closedAt?: string
  closedBy?: string
}

export type BookingType = 'Advance' | 'Walk-in' | 'Group' | 'Company'
export type BookingStatus = 'Pending' | 'Confirmed' | 'Checked-in' | 'Completed' | 'Cancelled' | 'No-show'
export type BookingSource = 'Direct' | 'Walk-in' | 'Phone' | 'Company' | 'Reference'

export interface Booking {
  id: string
  bookingNumber: string
  bookingType: BookingType
  customerId: string
  customerName: string
  customerMobile: string
  roomCategoryId: string
  roomNumber: string
  arrivalDate: string
  arrivalTime: string
  departureDate: string
  departureTime: string
  checkoutPolicy?: CheckoutPolicyMode
  shortStayHours?: number
  nights: number
  totalPersons?: number
  extraPersons?: number
  extraPersonRate?: number
  extraPersonChargeTotal?: number
  additionalGuestList?: AdditionalGuest[]
  adults: number
  children: number
  roomRate: number
  rateOverrideReason?: string
  discountAmount: number
  taxPct: number
  advancePaid: number
  paymentMethod: PaymentMethod
  source: BookingSource
  companyId?: string
  groupCode?: string
  specialRequests?: string
  status: BookingStatus
  createdAt: string
}

export type PaymentMethod =
  | 'Cash'
  | 'UPI'
  | 'Debit Card'
  | 'Credit Card'
  | 'Bank Transfer'
  | 'Credit / Pay Later'

export type CanteenCategory =
  | 'Tea & Coffee'
  | 'Breakfast'
  | 'Snacks'
  | 'Beverages'
  | 'Lunch'
  | 'Dinner'
  | 'Water'
  | 'Other Items'

export interface MenuItem {
  id: string
  code: string
  name: string
  category: CanteenCategory
  price: number
  taxPct: number
  unit: string
  description: string
  veg: boolean
  available: boolean
}

export type KotStatus = 'New' | 'Accepted' | 'Preparing' | 'Ready' | 'Delivered' | 'Cancelled'
export type OrderType = 'Room Service' | 'Direct Sale' | 'Dine-in' | 'Takeaway'

export interface KotOrderItem {
  id: string
  menuItemId: string
  name: string
  qty: number
  unitPrice: number
  taxPct: number
  complimentary?: boolean
  cancelled?: boolean
  cancelReason?: string
}

export interface KotOrder {
  id: string
  kotNumber: string
  orderNumber: string
  orderType: OrderType
  roomNumber?: string
  bookingId?: string
  customerName?: string
  counterRef: string
  orderedBy: string
  createdAt: string
  minsElapsed: number
  status: KotStatus
  notes?: string
  discountAmount: number
  items: KotOrderItem[]
  postedToFolio: boolean
  reprintCount: number
  paidDirectly: boolean
}

export interface FolioCharge {
  id: string
  bookingId: string
  date: string
  type: 'Room' | 'Canteen' | 'Extra Person' | 'Extra Bed' | 'Laundry' | 'Other' | 'Discount'
  description: string
  amount: number // positive for charge, negative for discount
  taxPct: number
  sourceRef?: string // idempotency ref e.g. KOT id
}

export type BillingType = 'Individual Bill' | 'Company Bill' | 'Room Bill' | 'Canteen Bill' | 'Combined Bill' | 'Split Guest & Company'

export interface Invoice {
  id: string
  invoiceNumber: string
  bookingId?: string
  orderId?: string
  billingType: BillingType
  isGstInvoice: boolean
  regNumber?: string
  customerName: string
  customerMobile: string
  customerAddress?: string
  roomNumber?: string
  roomCategoryName?: string
  checkInDateTime?: string
  checkOutDateTime?: string
  totalPersons?: number
  extraPersons?: number
  extraPersonTotal?: number
  companyId?: string
  companyName?: string
  companyAddress?: string
  companyGstin?: string
  poReference?: string
  employeeName?: string
  roomRentTotal: number
  nights: number
  extraChargesTotal: number
  canteenTotal: number
  itemizedCanteen?: { name: string; qty: number; amount: number }[]
  discountTotal: number
  taxableAmount: number
  taxAmount: number
  totalAmount: number
  advanceApplied: number
  paymentsApplied: number
  paymentMethodSummary?: string
  guestShareAmount?: number
  companyShareAmount?: number
  balanceDue: number
  status: 'Draft' | 'Finalized' | 'Credit Approved' | 'Cancelled'
  creditNotes: { id: string; amount: number; reason: string; createdAt: string }[]
  reprintCount?: number
  lastReprintedAt?: string
  reprintHistory?: { reprintedAt: string; reprintedBy: string }[]
  createdAt: string
}

export interface PaymentRecord {
  id: string
  txNumber: string
  bookingId?: string
  invoiceId?: string
  orderId?: string
  customerName: string
  roomNumber?: string
  amount: number
  method: PaymentMethod
  txReference: string
  isAdvance: boolean
  verifiedOnline: boolean
  status: 'Completed' | 'Pending' | 'Refunded'
  receivedBy: string
  createdAt: string
  remarks?: string
}

export type IncomeCategory =
  | 'Room Revenue'
  | 'Canteen Revenue'
  | 'Extra Person Charges'
  | 'Extra Bed Charges'
  | 'Laundry Charges'
  | 'Cancellation Charges'
  | 'Other Income'

export interface IncomeRecord {
  id: string
  category: IncomeCategory
  date: string
  amount: number
  paymentMethod: PaymentMethod
  referenceNumber: string
  description: string
  recordedBy: string
  isAutomatic: boolean
  sourceRef?: string
}

export type ExpenseCategory =
  | 'Electricity'
  | 'Water'
  | 'Rent'
  | 'Staff Salary'
  | 'Canteen Purchase'
  | 'Milk'
  | 'Tea and Coffee Supplies'
  | 'Grocery'
  | 'Kitchen Gas'
  | 'Cleaning Materials'
  | 'Room Maintenance'
  | 'Internet'
  | 'Transportation'
  | 'Miscellaneous'

export interface ExpenseRecord {
  id: string
  date: string
  category: ExpenseCategory
  amount: number
  paymentMethod: PaymentMethod
  paidTo: string
  referenceNumber: string
  description: string
  attachmentName?: string
  enteredBy: string
  approvalStatus: 'Pending' | 'Approved' | 'Rejected'
  approvedBy?: string
  correctionNote?: string
}

export interface DailyClosingRecord {
  id: string
  businessDate: string
  openingCash: number
  cashReceived: number
  upiReceived: number
  cardReceived: number
  bankReceived: number
  cashExpenses: number
  cashRefunds: number
  cashTransfers: number
  expectedClosingCash: number
  actualClosingCash: number
  difference: number
  discrepancyReason?: string
  pendingPaymentsTotal: number
  dailyRevenue: number
  dailyExpenses: number
  closedBy: string
  closedAt: string
  locked: boolean
}

export interface NotificationItem {
  id: string
  type:
    | 'Booking'
    | 'Check-in'
    | 'Check-out'
    | 'KOT'
    | 'Payment'
    | 'Expense'
    | 'Housekeeping'
    | 'Wi-Fi'
    | 'Closing'
  title: string
  detail: string
  targetScreen: string
  time: string
  read: boolean
}

export interface AuditEvent {
  id: string
  timestamp: string
  actor: string
  roleName: string
  action: string
  module: string
  entity: string
  details: string
  severity: 'info' | 'warn' | 'critical'
}

export interface HotelConfig {
  setupCompleted: boolean
  hotelName: string
  logoText: string
  address: string
  city: string
  contactNumber: string
  email: string
  gstin: string
  currency: string
  timezone: string
  checkInTime: string
  checkOutTime: string
  checkoutPolicyMode: CheckoutPolicyMode
  gracePeriodMinutes: number
  lateCheckoutHourlyFee: number
  lateCheckoutHalfDayThresholdHours: number
  allowHourlyShortStay: boolean
  billingPolicy: 'Post Canteen to Room Folio' | 'Separate Canteen Settlement'
  invoicePrefix: string
  nextInvoiceSeq: number
  gstRoomStdPct: number
  gstRoomLuxPct: number
  gstCanteenPct: number
  openingCashBalance: number
  businessDate: string
  businessDateLabel: string
  currentBusinessTime: string
  dayClosed: boolean
  activeFinancialYear: string
  financialYears: FinancialYearRecord[]
  lastNightAuditDate?: string
  wifiSsid: string
  wifiIntegrationMode: 'Manual Voucher' | 'Router Provisioned'
  wifiAutoRevokeOnCheckout: boolean
  kotPrinterName: string
  kotPrinterOnline: boolean
  enabledPaymentMethods: PaymentMethod[]
}

export interface HmsState {
  currentUserId: string | null
  pendingOtpUserId: string | null
  sessionExpired: boolean
  offlineMode: boolean
  hotel: HotelConfig
  roles: RoleDefinition[]
  users: UserAccount[]
  categories: RoomCategory[]
  rooms: Room[]
  companies: CompanyProfile[]
  customers: CustomerProfile[]
  registerEntries: CustomerRegisterEntry[]
  wifiCredentials: WifiCredential[]
  bookings: Booking[]
  menu: MenuItem[]
  kotOrders: KotOrder[]
  folioCharges: FolioCharge[]
  invoices: Invoice[]
  payments: PaymentRecord[]
  incomes: IncomeRecord[]
  expenses: ExpenseRecord[]
  closings: DailyClosingRecord[]
  notifications: NotificationItem[]
  auditLogs: AuditEvent[]
}
