import React, { useEffect, useState } from 'react'
import { PmsProvider, usePms } from '../shared/state/PmsContext'
import { AuthScreen, ProfilePasswordModal, SessionExpiredModal } from '../shared/components/AuthAndSetup'
import { AppShell, PermissionDenied, ToastHost } from '../shared/components/LayoutKit'
import { canAccessScreen, getDefaultScreenForRole, NAV_GROUPS } from '../shared/lib/permissions'

import { DashboardPage } from '../modules/DashboardPage'
import { RoomBoardPage, RoomCategoriesPage, RoomsManagementPage } from '../modules/RoomBoardAndAdmin'
import { CustomerRegisterPage, WifiSettingsPage } from '../modules/CustomerAndWifiPages'
import { GuidedCheckInPage, InHouseGuestsPage, ReservationsPage, CheckOutPage } from '../modules/BookingAndStayPages'
import { ActiveOrdersPage, KitchenKotPage, MenuManagementPage, NewOrderPosPage, OrderHistoryPage } from '../modules/CanteenAndKotPages'
import {
  BillingInvoicesPage, CompanyProfilesPage, DailyClosingPage, ExpensesPage,
  IncomePage, OutstandingPaymentsPage, PaymentsPage,
} from '../modules/FinancePages'
import { AuditHistoryPage, ReportsPage, SettingsPage, UsersRolesPage } from '../modules/ReportsAndAdminPages'

export const viewport = 'web'

function findScreenLabel(key: string): string {
  for (const g of NAV_GROUPS) {
    const it = g.items.find((i) => i.key === key)
    if (it) return `${g.label} · ${it.label}`
  }
  return key
}

function WorkspaceRouter() {
  const { currentUser, currentRole, toasts, dismissToast } = usePms()
  const [screen, setScreen] = useState<string>('dashboard')
  const [profileOpen, setProfileOpen] = useState(false)

  useEffect(() => {
    if (currentUser && currentRole) {
      const def = getDefaultScreenForRole(currentRole)
      setScreen((prev) => (canAccessScreen(currentRole, prev) ? prev : def))
    }
  }, [currentUser?.id, currentRole?.id])

  if (!currentUser || !currentRole) {
    return (
      <>
        <AuthScreen />
        <ToastHost toasts={toasts} onDismiss={dismissToast} />
      </>
    )
  }

  const activeScreen = canAccessScreen(currentRole, screen) ? screen : getDefaultScreenForRole(currentRole)
  const go = (key: string) => setScreen(key)

  const renderScreen = () => {
    if (!canAccessScreen(currentRole, screen)) {
      return <PermissionDenied roleName={currentRole.name} screenLabel={findScreenLabel(screen)} />
    }
    switch (activeScreen) {
      case 'dashboard': return <DashboardPage onNavigate={go} />
      case 'room_board': return <RoomBoardPage onNavigate={go} />
      case 'reservations': return <ReservationsPage onNavigate={go} />
      case 'customer_register': return <CustomerRegisterPage onNavigate={go} />
      case 'checkin': return <GuidedCheckInPage onNavigate={go} />
      case 'inhouse': return <InHouseGuestsPage onNavigate={go} />
      case 'checkout': return <CheckOutPage onNavigate={go} />
      case 'new_order': return <NewOrderPosPage />
      case 'active_orders': return <ActiveOrdersPage />
      case 'kitchen_kot': return <KitchenKotPage />
      case 'menu_management': return <MenuManagementPage />
      case 'order_history': return <OrderHistoryPage />
      case 'billing_invoices': return <BillingInvoicesPage />
      case 'payments': return <PaymentsPage />
      case 'income': return <IncomePage />
      case 'expenses': return <ExpensesPage />
      case 'outstanding': return <OutstandingPaymentsPage />
      case 'daily_closing': return <DailyClosingPage />
      case 'daily_report':
      case 'monthly_report':
      case 'room_report':
      case 'canteen_report':
      case 'payment_report':
      case 'income_expense_report':
        return <ReportsPage screen={activeScreen} />
      case 'rooms': return <RoomsManagementPage />
      case 'room_categories': return <RoomCategoriesPage />
      case 'company_profiles': return <CompanyProfilesPage />
      case 'users_roles': return <UsersRolesPage />
      case 'wifi_settings': return <WifiSettingsPage />
      case 'audit_history': return <AuditHistoryPage />
      case 'settings': return <SettingsPage />
      default: return <DashboardPage onNavigate={go} />
    }
  }

  return (
    <>
      <AppShell active={activeScreen} onNavigate={go} onOpenProfileModal={() => setProfileOpen(true)}>
        {renderScreen()}
      </AppShell>
      <SessionExpiredModal />
      <ProfilePasswordModal open={profileOpen} onClose={() => setProfileOpen(false)} />
      <ToastHost toasts={toasts} onDismiss={dismissToast} />
    </>
  )
}

export default function HotelPmsWeb() {
  return (
    <PmsProvider>
      <WorkspaceRouter />
    </PmsProvider>
  )
}
