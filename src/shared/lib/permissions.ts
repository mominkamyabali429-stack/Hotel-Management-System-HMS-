import type { ModuleGroupId, PermissionAction, RoleDefinition } from '../types/pms'

export interface NavItemDef {
  key: string
  label: string
  iconName: string
}

export interface NavGroupDef {
  id: ModuleGroupId
  label: string
  items: NavItemDef[]
}

/** Exact Section 6 Web Application Navigation Structure */
export const NAV_GROUPS: NavGroupDef[] = [
  {
    id: 'overview',
    label: 'OVERVIEW',
    items: [{ key: 'dashboard', label: 'Dashboard', iconName: 'LayoutDashboard' }],
  },
  {
    id: 'front_office',
    label: 'FRONT OFFICE',
    items: [
      { key: 'room_board', label: 'Room Board', iconName: 'LayoutGrid' },
      { key: 'reservations', label: 'Reservations', iconName: 'CalendarCheck' },
      { key: 'customer_register', label: 'Customer Register', iconName: 'BookUser' },
      { key: 'checkin', label: 'Check-in', iconName: 'LogIn' },
      { key: 'inhouse', label: 'In-house Guests', iconName: 'KeyRound' },
      { key: 'checkout', label: 'Check-out', iconName: 'LogOut' },
    ],
  },
  {
    id: 'canteen',
    label: 'CANTEEN',
    items: [
      { key: 'new_order', label: 'New Order', iconName: 'ShoppingBag' },
      { key: 'active_orders', label: 'Active Orders', iconName: 'ClipboardList' },
      { key: 'kitchen_kot', label: 'Kitchen / KOT', iconName: 'ChefHat' },
      { key: 'menu_management', label: 'Menu Management', iconName: 'UtensilsCrossed' },
      { key: 'order_history', label: 'Order History', iconName: 'History' },
    ],
  },
  {
    id: 'finance',
    label: 'FINANCE',
    items: [
      { key: 'billing_invoices', label: 'Billing & Invoices', iconName: 'FileText' },
      { key: 'payments', label: 'Payments', iconName: 'CreditCard' },
      { key: 'income', label: 'Income', iconName: 'TrendingUp' },
      { key: 'expenses', label: 'Expenses', iconName: 'ReceiptIndianRupee' },
      { key: 'outstanding', label: 'Outstanding Payments', iconName: 'AlertCircle' },
      { key: 'daily_closing', label: 'Daily Closing', iconName: 'Lock' },
    ],
  },
  {
    id: 'reports',
    label: 'REPORTS',
    items: [
      { key: 'daily_report', label: 'Daily Report', iconName: 'FileSpreadsheet' },
      { key: 'monthly_report', label: 'Monthly Report', iconName: 'CalendarRange' },
      { key: 'room_report', label: 'Room Report', iconName: 'BedDouble' },
      { key: 'canteen_report', label: 'Canteen Report', iconName: 'Coffee' },
      { key: 'payment_report', label: 'Payment Report', iconName: 'Wallet' },
      { key: 'income_expense_report', label: 'Income & Expense Report', iconName: 'Scale' },
    ],
  },
  {
    id: 'admin',
    label: 'ADMINISTRATION',
    items: [
      { key: 'rooms', label: 'Rooms', iconName: 'DoorOpen' },
      { key: 'room_categories', label: 'Room Categories', iconName: 'Layers' },
      { key: 'company_profiles', label: 'Company Profiles', iconName: 'Building2' },
      { key: 'users_roles', label: 'Users & Roles', iconName: 'ShieldCheck' },
      { key: 'wifi_settings', label: 'Wi-Fi Settings', iconName: 'Wifi' },
      { key: 'audit_history', label: 'Audit History', iconName: 'ScrollText' },
      { key: 'settings', label: 'Settings', iconName: 'Settings2' },
    ],
  },
]

const ALL_SCREEN_KEYS = NAV_GROUPS.flatMap((g) => g.items.map((i) => i.key))

/** Exact Section 26 Default Roles */
export const DEFAULT_ROLES: RoleDefinition[] = [
  {
    id: 'role-owner',
    name: 'Hotel Owner',
    description: 'Complete hotel access, financial reports, user management, settings & approvals',
    isDefault: true,
    mfaRequired: true,
    allowedScreens: ALL_SCREEN_KEYS,
    actions: ['view', 'add', 'edit', 'archive', 'cancel', 'approve', 'refund', 'print', 'export'],
  },
  {
    id: 'role-manager',
    name: 'Hotel Manager',
    description: 'Daily operations, rooms, bookings, customers, check-in/out & operational approvals',
    isDefault: true,
    mfaRequired: true,
    allowedScreens: ALL_SCREEN_KEYS.filter((k) => !['users_roles'].includes(k)),
    actions: ['view', 'add', 'edit', 'cancel', 'approve', 'refund', 'print', 'export'],
  },
  {
    id: 'role-receptionist',
    name: 'Receptionist',
    description: 'Room board, customer register, booking, check-in/out, food order, billing & collection',
    isDefault: true,
    mfaRequired: false,
    allowedScreens: [
      'dashboard',
      'room_board', 'reservations', 'customer_register', 'checkin', 'inhouse', 'checkout',
      'new_order', 'active_orders',
      'billing_invoices', 'payments', 'outstanding',
      'company_profiles', 'wifi_settings',
    ],
    actions: ['view', 'add', 'edit', 'cancel', 'print'],
  },
  {
    id: 'role-canteen',
    name: 'Canteen Staff',
    description: 'Food menu, create orders, active room numbers, generate KOT & order history',
    isDefault: true,
    mfaRequired: false,
    allowedScreens: [
      'new_order', 'active_orders', 'kitchen_kot', 'menu_management', 'order_history', 'billing_invoices',
    ],
    actions: ['view', 'add', 'edit', 'print'],
  },
  {
    id: 'role-kitchen',
    name: 'Kitchen Staff',
    description: 'View KOTs, accept orders, update prep status & mark ready (zero guest PII/financials)',
    isDefault: true,
    mfaRequired: false,
    allowedScreens: ['kitchen_kot', 'active_orders'],
    actions: ['view', 'edit', 'print'],
  },
  {
    id: 'role-accountant',
    name: 'Accountant',
    description: 'Billing, payments, income, expenses, daily closing & all financial reports',
    isDefault: true,
    mfaRequired: true,
    allowedScreens: [
      'dashboard',
      'billing_invoices', 'payments', 'income', 'expenses', 'outstanding', 'daily_closing',
      'daily_report', 'monthly_report', 'room_report', 'canteen_report', 'payment_report', 'income_expense_report',
      'company_profiles', 'audit_history',
    ],
    actions: ['view', 'add', 'edit', 'approve', 'refund', 'print', 'export'],
  },
  {
    id: 'role-housekeeping',
    name: 'Housekeeping Staff',
    description: 'Room cleaning status, assigned cleaning tasks & mark rooms ready (no guest IDs/billing)',
    isDefault: true,
    mfaRequired: false,
    allowedScreens: ['room_board'],
    actions: ['view', 'edit'],
  },
]

export function getDefaultScreenForRole(role: RoleDefinition): string {
  if (role.allowedScreens.includes('dashboard')) return 'dashboard'
  if (role.allowedScreens.includes('room_board')) return 'room_board'
  if (role.allowedScreens.includes('kitchen_kot')) return 'kitchen_kot'
  if (role.allowedScreens.includes('new_order')) return 'new_order'
  return role.allowedScreens[0] ?? 'dashboard'
}

export function canAccessScreen(role: RoleDefinition, screenKey: string): boolean {
  return role.allowedScreens.includes(screenKey)
}

export function canPerformAction(role: RoleDefinition, action: PermissionAction): boolean {
  return role.actions.includes(action)
}

export function getVisibleNavGroups(role: RoleDefinition): NavGroupDef[] {
  const allowed = new Set(role.allowedScreens)
  return NAV_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((i) => allowed.has(i.key)),
  })).filter((g) => g.items.length > 0)
}

export function maskIdProof(idNumber: string): string {
  if (!idNumber) return '—'
  if (idNumber.length <= 4) return '••••'
  return `${'•'.repeat(Math.max(4, idNumber.length - 4))}${idNumber.slice(-4)}`
}
