import React, { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  LayoutDashboard, LayoutGrid, CalendarCheck, BookUser, LogIn, KeyRound, LogOut,
  ShoppingBag, ClipboardList, ChefHat, UtensilsCrossed, History, FileText, CreditCard,
  TrendingUp, ReceiptIndianRupee, AlertCircle, Lock, FileSpreadsheet, CalendarRange,
  BedDouble, Coffee, Wallet, Scale, DoorOpen, Layers, Building2, ShieldCheck, Wifi,
  ScrollText, Settings2, Circle, ChevronRight, Search, Bell, Plus, CalendarDays,
  PanelLeftClose, PanelLeft, Menu, X, Home, MoreHorizontal, WifiOff, RotateCcw,
  UserCheck, CheckCircle2, AlertTriangle, Info, XCircle, Clock, Shield, Key,
  ChevronDown, Calculator, Users, Delete,
} from 'lucide-react'
import { usePms } from '../state/PmsContext'
import { canAccessScreen, getDefaultScreenForRole, getVisibleNavGroups, type NavGroupDef } from '../lib/permissions'
import { cx } from '../lib/format'
import type { ToastMsg } from '../state/PmsContext'

export const ICON_MAP: Record<string, typeof Circle> = {
  LayoutDashboard, LayoutGrid, CalendarCheck, BookUser, LogIn, KeyRound, LogOut,
  ShoppingBag, ClipboardList, ChefHat, UtensilsCrossed, History, FileText, CreditCard,
  TrendingUp, ReceiptIndianRupee, AlertCircle, Lock, FileSpreadsheet, CalendarRange,
  BedDouble, Coffee, Wallet, Scale, DoorOpen, Layers, Building2, ShieldCheck, Wifi,
  ScrollText, Settings2, Home, MoreHorizontal,
}

export function getIcon(name: string) {
  return ICON_MAP[name] ?? Circle
}

/* ---------------- Clean CkliQ-inspired Layout Primitives ---------------- */

export function PageContainer({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cx('mx-auto w-full max-w-[1520px] p-4 sm:p-6 lg:p-8 space-y-6', className)}>
      {children}
    </div>
  )
}

export function PageHeader({
  breadcrumbs,
  title,
  description,
  primaryAction,
  secondaryActions,
  filters,
}: {
  breadcrumbs: string[]
  title: string
  description?: string
  primaryAction?: React.ReactNode
  secondaryActions?: React.ReactNode
  filters?: React.ReactNode
}) {
  return (
    <header className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-[24px] font-bold leading-[32px] tracking-tight text-ink sm:text-[26px]">{title}</h1>
          {description && <p className="mt-0.5 text-[13.5px] text-ink-2">{description}</p>}
        </div>
        {(primaryAction || secondaryActions) && (
          <ActionBar>
            {secondaryActions}
            {primaryAction}
          </ActionBar>
        )}
      </div>
      {filters && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {filters}
        </div>
      )}
    </header>
  )
}

export function SectionContainer({
  title,
  description,
  action,
  children,
}: {
  title?: string
  description?: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="space-y-4">
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            {title && <h2 className="text-[17px] font-semibold leading-[24px] text-ink">{title}</h2>}
            {description && <p className="text-[13px] text-ink-2">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export function ContentCard({
  title,
  subtitle,
  action,
  compact = false,
  children,
  className,
}: {
  title?: string
  subtitle?: string
  action?: React.ReactNode
  compact?: boolean
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cx('rounded-[16px] border border-line bg-surface shadow-[0_1px_2px_rgb(17_24_39/0.03)]', compact ? 'p-4' : 'p-5', className)}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            {title && <h3 className="text-[15.5px] font-semibold leading-[22px] text-ink">{title}</h3>}
            {subtitle && <p className="text-[12.5px] text-ink-3">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  )
}

export function FormSection({ title, description, children }: { title?: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      {(title || description) && (
        <div className="border-b border-line-soft pb-2">
          {title && <h3 className="text-[15px] font-semibold text-ink">{title}</h3>}
          {description && <p className="text-[12px] text-ink-3">{description}</p>}
        </div>
      )}
      <div className="grid gap-4">{children}</div>
    </div>
  )
}

export function TableContainer({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cx('hms-table overflow-x-auto rounded-[16px] border border-line bg-surface shadow-card', className)}>
      {children}
    </div>
  )
}

export function FilterBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {children}
    </div>
  )
}

export function ActionBar({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2.5">{children}</div>
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-xl',
}: {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: React.ReactNode
  maxWidth?: string
}) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            className="no-print fixed inset-0 bg-ink/35 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            className={cx('print-area relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden rounded-[18px] border border-line bg-surface shadow-overlay', maxWidth)}
          >
            <div className="no-print flex items-start justify-between gap-3 border-b border-line-soft px-6 py-4">
              <div>
                <h2 className="text-[17px] font-semibold leading-[24px] text-ink">{title}</h2>
                {subtitle && <p className="mt-0.5 text-[12.5px] text-ink-3">{subtitle}</p>}
              </div>
              <button onClick={onClose} className="grid size-8 place-items-center rounded-full text-ink-3 hover:bg-canvas hover:text-ink" aria-label="Close">
                <X className="size-4" />
              </button>
            </div>
            <div className="overflow-y-auto p-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="no-print fixed inset-0 z-40 bg-ink/25 backdrop-blur-[1px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            className="no-print fixed inset-y-3 right-3 z-50 flex w-[calc(100%-24px)] max-w-[420px] flex-col overflow-hidden rounded-[20px] border border-line bg-surface shadow-overlay"
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 40, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
          >
            <div className="flex items-start justify-between gap-3 border-b border-line-soft px-5 py-4">
              <div>
                <h2 className="text-[17px] font-semibold text-ink">{title}</h2>
                {subtitle && <p className="text-[12.5px] text-ink-2">{subtitle}</p>}
              </div>
              <button onClick={onClose} className="grid size-8 place-items-center rounded-full text-ink-3 hover:bg-canvas" aria-label="Close drawer">
                <X className="size-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{children}</div>
            {footer && <div className="border-t border-line-soft p-4">{footer}</div>}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

export function MobileBottomSheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="no-print fixed inset-0 z-50 bg-ink/40 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            role="dialog"
            className="no-print fixed inset-x-0 bottom-0 z-50 max-h-[82vh] overflow-y-auto rounded-t-[20px] border-t border-line bg-surface p-5 shadow-overlay lg:hidden"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line" />
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-[16px] font-semibold text-ink">{title}</h3>
              <button onClick={onClose} className="grid size-9 place-items-center rounded-full text-ink-3 hover:bg-canvas"><X className="size-4" /></button>
            </div>
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

/* ---------------- Status Badges, CkliQ KPI Cards, Empty & States ---------------- */

export type BadgeTone = 'ok' | 'warn' | 'err' | 'info' | 'resv' | 'neutral' | 'brand'

const TONE_MAP: Record<BadgeTone, { cls: string; icon: typeof Circle }> = {
  ok: { cls: 'bg-ok-bg text-ok', icon: CheckCircle2 },
  warn: { cls: 'bg-warn-bg text-warn', icon: Clock },
  err: { cls: 'bg-err-bg text-err', icon: XCircle },
  info: { cls: 'bg-brand-light text-brand', icon: Info },
  resv: { cls: 'bg-brand-light text-brand', icon: CalendarCheck },
  neutral: { cls: 'bg-neutral-bg text-neutral', icon: Circle },
  brand: { cls: 'bg-brand-light text-brand', icon: CheckCircle2 },
}

export function StatusBadge({ tone, children, icon }: { tone: BadgeTone; children: React.ReactNode; icon?: typeof Circle }) {
  const m = TONE_MAP[tone]
  const Icon = icon ?? m.icon
  return (
    <span className={cx('inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[11.5px] font-semibold', m.cls)}>
      <Icon className="size-3.5 shrink-0" strokeWidth={2} />
      {children}
    </span>
  )
}

/** CkliQ-style Horizontal KPI Card: Uppercase small label + bold colored number left, soft icon badge right */
export function StatKpiCard({
  label,
  value,
  sub,
  icon: Icon,
  tone = 'neutral',
  onClick,
}: {
  label: string
  value: string | number
  sub?: string
  icon?: typeof Circle
  tone?: BadgeTone
  onClick?: () => void
}) {
  const iconCls =
    tone === 'ok' ? 'bg-ok-bg text-ok'
      : tone === 'warn' ? 'bg-warn-bg text-warn'
        : tone === 'err' ? 'bg-err-bg text-err'
          : tone === 'info' || tone === 'resv' || tone === 'brand' ? 'bg-brand-light text-brand'
            : 'bg-canvas text-ink-2'
  const valCls =
    tone === 'ok' ? 'text-ok'
      : tone === 'warn' ? 'text-warn'
        : tone === 'err' ? 'text-err'
          : tone === 'info' || tone === 'resv' || tone === 'brand' ? 'text-brand'
            : 'text-ink'
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag
      onClick={onClick}
      className={cx(
        'flex items-center justify-between gap-3 rounded-[14px] border border-line bg-surface px-4 py-3.5 text-left shadow-[0_1px_2px_rgb(17_24_39/0.03)]',
        onClick && 'transition-all hover:-translate-y-0.5 hover:border-brand/40',
      )}
    >
      <div className="min-w-0">
        <div className="truncate text-[10.5px] font-semibold uppercase tracking-wider text-ink-3">{label}</div>
        <div className={cx('num mt-1 text-[22px] font-bold leading-7 tracking-tight sm:text-[24px]', valCls)}>{value}</div>
        {sub && <div className="mt-0.5 truncate text-[11px] text-ink-3">{sub}</div>}
      </div>
      {Icon && (
        <span className={cx('grid size-10 shrink-0 place-items-center rounded-[10px]', iconCls)}>
          <Icon className="size-[18px]" strokeWidth={1.85} />
        </span>
      )}
    </Tag>
  )
}

export function EmptyState({ icon: Icon = Info, title, description, action }: { icon?: typeof Circle; title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-[16px] border border-dashed border-line bg-surface px-6 py-12 text-center">
      <div className="mx-auto grid size-11 place-items-center rounded-full bg-brand-light text-brand">
        <Icon className="size-5" />
      </div>
      <h3 className="mt-3 text-[16px] font-semibold text-ink">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-[13.5px] text-ink-2">{description}</p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  )
}

export function PermissionDenied({ roleName, screenLabel }: { roleName: string; screenLabel: string }) {
  return (
    <PageContainer>
      <div className="mx-auto max-w-lg rounded-[16px] border border-line bg-surface p-8 text-center">
        <div className="mx-auto grid size-12 place-items-center rounded-full bg-err-bg text-err">
          <Lock className="size-6" />
        </div>
        <h2 className="mt-4 text-[18px] font-semibold text-ink">Access Denied</h2>
        <p className="mt-1.5 text-[14px] text-ink-2">
          Your role <span className="font-semibold text-ink">{roleName}</span> does not have permission to view <span className="font-semibold text-ink">{screenLabel}</span>.
        </p>
      </div>
    </PageContainer>
  )
}

export function ToastHost({ toasts, onDismiss }: { toasts: ToastMsg[]; onDismiss: (id: string) => void }) {
  return (
    <div className="no-print pointer-events-none fixed bottom-20 right-4 z-[60] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0 lg:bottom-5">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = t.tone === 'ok' ? CheckCircle2 : t.tone === 'err' ? XCircle : t.tone === 'warn' ? AlertTriangle : Info
          const cls =
            t.tone === 'ok' ? 'border-ok/30 bg-surface text-ok'
              : t.tone === 'err' ? 'border-err/30 bg-surface text-err'
                : t.tone === 'warn' ? 'border-warn/30 bg-surface text-warn'
                  : 'border-brand/30 bg-surface text-brand'
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              className={cx('pointer-events-auto flex items-start gap-2.5 rounded-[14px] border p-3.5 shadow-overlay', cls)}
            >
              <Icon className="mt-0.5 size-4 shrink-0" />
              <div className="min-w-0 flex-1 text-ink">
                <div className="text-[13px] font-semibold">{t.title}</div>
                {t.detail && <div className="mt-0.5 text-[12px] text-ink-2">{t.detail}</div>}
              </div>
              <button onClick={() => onDismiss(t.id)} className="text-ink-3 hover:text-ink"><X className="size-3.5" /></button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}

/* ---------------- Streamlined CkliQ-style AppShell, Sidebar & TopHeader ---------------- */

export function AppShell({
  active,
  onNavigate,
  onOpenProfileModal,
  children,
}: {
  active: string
  onNavigate: (key: string) => void
  onOpenProfileModal: () => void
  children: React.ReactNode
}) {
  const {
    state, currentRole, toggleOfflineMode, pendingConfirm, closeConfirm, resultPopup, closeResultPopup,
  } = usePms()
  const [collapsed, setCollapsed] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [calcOpen, setCalcOpen] = useState(false)
  const [moreSheetOpen, setMoreSheetOpen] = useState(false)

  const groups = useMemo(() => (currentRole ? getVisibleNavGroups(currentRole) : []), [currentRole])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((o) => !o)
      }
    }
    const onUtil = (e: Event) => {
      const detail = (e as CustomEvent<'search' | 'calculator'>).detail
      if (detail === 'search') setSearchOpen(true)
      if (detail === 'calculator') setCalcOpen(true)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('hms:utility', onUtil)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('hms:utility', onUtil)
    }
  }, [])

  return (
    <div className="flex h-screen w-full overflow-hidden bg-canvas text-ink">
      {/* Desktop Sidebar (Midnight #0F1E33 editorial sidebar with Cobalt & Antique Brass accents) */}
      <aside
        className={cx(
          'no-print hidden shrink-0 flex-col border-r border-midnight bg-midnight text-white transition-[width] duration-200 ease-[var(--ease-out-strong)] lg:flex',
          collapsed ? 'w-[74px]' : 'w-[244px]',
        )}
      >
        <Sidebar groups={groups} active={active} collapsed={collapsed} onNavigate={onNavigate} />
        <div className="border-t border-white/10 p-2.5">
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="flex h-9 w-full items-center justify-center gap-2 rounded-[10px] px-3 text-[12.5px] font-medium text-white/65 hover:bg-white/10 hover:text-white"
          >
            {collapsed ? <PanelLeft className="size-4" /> : <><PanelLeftClose className="size-4" /><span className="flex-1 text-left">Collapse</span></>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div className="no-print fixed inset-0 z-40 bg-midnight/45 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawerOpen(false)} />
            <motion.aside
              className="no-print fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col border-r border-midnight bg-midnight text-white shadow-overlay lg:hidden"
              initial={{ x: -264 }}
              animate={{ x: 0 }}
              exit={{ x: -264 }}
            >
              <button onClick={() => setDrawerOpen(false)} className="absolute right-3 top-3.5 grid size-9 place-items-center rounded-full text-white/70 hover:bg-white/10"><X className="size-4" /></button>
              <Sidebar groups={groups} active={active} collapsed={false} onNavigate={(k) => { setDrawerOpen(false); onNavigate(k) }} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <TopHeader
          onMenu={() => setDrawerOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenCalc={() => setCalcOpen(true)}
          onNavigate={onNavigate}
          onOpenProfile={onOpenProfileModal}
        />

        {state.offlineMode && (
          <div className="no-print flex items-center justify-between gap-3 border-b border-warn/25 bg-warn-bg px-4 py-2 text-[12px] text-warn lg:px-6">
            <span className="flex items-center gap-2 font-medium"><WifiOff className="size-3.5 shrink-0" /> Offline mode active · Reservations and payments require online verification.</span>
            <button onClick={toggleOfflineMode} className="shrink-0 font-semibold underline">Reconnect</button>
          </div>
        )}

        {state.hotel.dayClosed && (
          <div className="no-print flex items-center justify-between gap-3 border-b border-brand-line bg-brand-light px-4 py-2 text-[12px] text-brand lg:px-6">
            <span className="font-medium">Business date {state.hotel.businessDate} is closed &amp; locked via Daily Closing.</span>
            {currentRole && canAccessScreen(currentRole, 'daily_closing') && (
              <button onClick={() => onNavigate('daily_closing')} className="shrink-0 font-semibold underline">View closing</button>
            )}
          </div>
        )}

        <main className="min-h-0 flex-1 overflow-y-auto pb-20 lg:pb-0">{children}</main>
      </div>

      {/* Mobile Bottom Nav */}
      <MobileBottomNav active={active} onNavigate={onNavigate} onOpenMore={() => setMoreSheetOpen(true)} />

      <MobileBottomSheet open={moreSheetOpen} onClose={() => setMoreSheetOpen(false)} title="Modules & Quick Actions">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Registration', key: 'customer_register', icon: BookUser },
              { label: 'New Booking', key: 'reservations', icon: CalendarCheck },
              { label: 'Check-in', key: 'checkin', icon: LogIn },
              { label: 'Service Entry', key: 'room_board', icon: Coffee },
              { label: 'Advance / Pay', key: 'payments', icon: CreditCard },
              { label: 'Corporate', key: 'company_profiles', icon: Building2 },
              { label: 'Room Checkout', key: 'checkout', icon: LogOut },
              { label: 'Billing & Print', key: 'billing_invoices', icon: FileText },
            ]
              .filter((a) => currentRole && canAccessScreen(currentRole, a.key))
              .map((a) => (
                <button key={`${a.key}-${a.label}`} onClick={() => { setMoreSheetOpen(false); onNavigate(a.key) }} className="flex min-h-[44px] items-center gap-2 rounded-[10px] border border-line bg-canvas px-3 text-[13px] font-medium text-ink">
                  <a.icon className="size-4 text-brand" /> {a.label}
                </button>
              ))}
            <button onClick={() => { setMoreSheetOpen(false); setSearchOpen(true) }} className="flex min-h-[44px] items-center gap-2 rounded-[10px] border border-line bg-canvas px-3 text-[13px] font-medium text-ink">
              <Search className="size-4 text-brand" /> Customer Search
            </button>
            <button onClick={() => { setMoreSheetOpen(false); setCalcOpen(true) }} className="flex min-h-[44px] items-center gap-2 rounded-[10px] border border-brand-line bg-brand-light px-3 text-[13px] font-semibold text-brand">
              <Calculator className="size-4" /> Calculator
            </button>
          </div>
          <div className="space-y-3 border-t border-line-soft pt-3">
            {groups.map((g) => (
              <div key={g.id}>
                <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-3">{g.label}</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {g.items.map((it) => {
                    const Icon = getIcon(it.iconName)
                    return (
                      <button
                        key={it.key}
                        onClick={() => { setMoreSheetOpen(false); onNavigate(it.key) }}
                        className={cx('flex min-h-[44px] items-center gap-2 rounded-[10px] px-2.5 text-left text-[13px] font-medium', it.key === active ? 'bg-brand text-white' : 'text-ink-2 hover:bg-canvas')}
                      >
                        <Icon className="size-4 shrink-0" />
                        <span className="truncate">{it.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </MobileBottomSheet>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} onNavigate={onNavigate} />
      <QuickCalculatorModal open={calcOpen} onClose={() => setCalcOpen(false)} />

      {/* Global Confirmation Popup */}
      <Modal
        open={!!pendingConfirm}
        onClose={closeConfirm}
        title={pendingConfirm?.title ?? 'Confirm Action'}
        maxWidth="max-w-md"
      >
        {pendingConfirm && (
          <div className="space-y-4">
            <div className={cx(
              'flex items-start gap-3 rounded-[12px] border p-3.5 text-[13px]',
              pendingConfirm.tone === 'err'
                ? 'border-err/30 bg-err-bg text-err'
                : pendingConfirm.tone === 'warn'
                  ? 'border-warn/30 bg-warn-bg text-warn'
                  : 'border-brand-line bg-brand-light text-ink',
            )}>
              {pendingConfirm.tone === 'err' ? (
                <AlertTriangle className="mt-0.5 size-5 shrink-0" />
              ) : (
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brass" />
              )}
              <p className="leading-5">{pendingConfirm.message}</p>
            </div>
            {pendingConfirm.details && pendingConfirm.details.length > 0 && (
              <div className="divide-y divide-line-soft rounded-[10px] border border-line bg-canvas/70 text-[12.5px]">
                {pendingConfirm.details.map((d) => (
                  <div key={d.label} className="flex justify-between px-3 py-2">
                    <span className="text-ink-3">{d.label}</span>
                    <span className="num font-semibold text-ink">{d.value}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={closeConfirm}
                className="h-10 rounded-[10px] border border-line bg-surface px-4 text-[13px] font-medium text-ink-2 hover:bg-canvas"
              >
                {pendingConfirm.cancelLabel ?? 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const fn = pendingConfirm.onConfirm
                  closeConfirm()
                  fn()
                }}
                className={cx(
                  'h-10 rounded-[10px] px-5 text-[13px] font-semibold text-white',
                  pendingConfirm.tone === 'err'
                    ? 'bg-err hover:opacity-90'
                    : pendingConfirm.tone === 'warn'
                      ? 'bg-warn hover:opacity-90'
                      : 'bg-brand hover:bg-brand-hover',
                )}
              >
                {pendingConfirm.confirmLabel ?? 'Confirm'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Post-Action Completion Popup */}
      <Modal
        open={!!resultPopup}
        onClose={closeResultPopup}
        title={resultPopup?.title ?? 'Confirmed'}
        maxWidth="max-w-sm"
      >
        {resultPopup && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-[12px] border border-ok/25 bg-ok-bg p-3.5 text-[13px] text-ok">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
              <p className="leading-5 text-ink">{resultPopup.message}</p>
            </div>
            {resultPopup.details && resultPopup.details.length > 0 && (
              <div className="divide-y divide-line-soft rounded-[10px] border border-line bg-canvas/70 text-[12.5px]">
                {resultPopup.details.map((d) => (
                  <div key={d.label} className="flex justify-between px-3 py-2">
                    <span className="text-ink-3">{d.label}</span>
                    <span className="num font-semibold text-ink">{d.value}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={closeResultPopup}
                className="h-10 rounded-[10px] bg-brand px-5 text-[13px] font-semibold text-white hover:bg-brand-hover"
              >
                OK, Got it
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export function triggerUtilityModal(kind: 'search' | 'calculator') {
  window.dispatchEvent(new CustomEvent('hms:utility', { detail: kind }))
}

/** Reusable Reception & Operations Quick Actions Bar (respects user role permissions) */
export function ReceptionQuickActions({
  onNavigate,
  onSelectService,
  compact = false,
}: {
  onNavigate: (key: string) => void
  onSelectService?: () => void
  compact?: boolean
}) {
  const { currentRole } = usePms()
  if (!currentRole) return null

  const items: Array<{
    id: string
    label: string
    icon: typeof Circle
    screen?: string
    onClick: () => void
    accent?: boolean
  }> = [
    { id: 'reg', label: 'Registration', icon: BookUser, screen: 'customer_register', onClick: () => onNavigate('customer_register') },
    { id: 'bkg', label: 'New Booking', icon: CalendarCheck, screen: 'reservations', onClick: () => onNavigate('reservations') },
    { id: 'chk', label: 'Check-in', icon: LogIn, screen: 'checkin', onClick: () => onNavigate('checkin'), accent: true },
    { id: 'svc', label: 'Service Entry', icon: Coffee, screen: 'room_board', onClick: () => (onSelectService ? onSelectService() : onNavigate('new_order')) },
    { id: 'adv', label: 'Advance Deposit', icon: Wallet, screen: 'payments', onClick: () => onNavigate('payments') },
    { id: 'pay', label: 'Payment Received', icon: CreditCard, screen: 'payments', onClick: () => onNavigate('payments') },
    { id: 'corp', label: 'Corporate', icon: Building2, screen: 'company_profiles', onClick: () => onNavigate('company_profiles') },
    { id: 'srch', label: 'Customer Search', icon: Search, onClick: () => triggerUtilityModal('search') },
    { id: 'out', label: 'Room Checkout', icon: LogOut, screen: 'checkout', onClick: () => onNavigate('checkout') },
    { id: 'calc', label: 'Calculator', icon: Calculator, onClick: () => triggerUtilityModal('calculator') },
  ]

  const visible = items.filter((it) => !it.screen || canAccessScreen(currentRole, it.screen))
  if (visible.length === 0) return null

  return (
    <div className={cx('no-print rounded-[16px] border border-line bg-surface shadow-[0_1px_2px_rgb(17_24_39/0.03)]', compact ? 'p-3' : 'p-4')}>
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-ink-3">Quick Front-Desk Actions</span>
        <span className="hidden text-[11px] text-ink-3 sm:inline">Shortcut: <kbd className="rounded border border-line bg-canvas px-1.5 py-0.5 text-[10px]">Ctrl+K</kbd> Search</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {visible.map((it) => (
          <button
            key={it.id}
            type="button"
            onClick={it.onClick}
            className={cx(
              'inline-flex h-9 items-center gap-1.5 rounded-[10px] border px-3 text-[12.5px] font-semibold transition-all hover:-translate-y-0.5',
              it.accent
                ? 'border-brand bg-brand text-white shadow-sm hover:bg-brand-hover'
                : 'border-line bg-canvas/70 text-ink hover:border-brand/40 hover:bg-brand-light hover:text-brand',
            )}
          >
            <it.icon className={cx('size-3.5 shrink-0', it.accent ? 'text-white' : 'text-brand')} />
            <span>{it.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

/** Calm, Role-Isolated Midnight Sidebar Navigation */
export function Sidebar({
  groups,
  active,
  collapsed,
  onNavigate,
}: {
  groups: NavGroupDef[]
  active: string
  collapsed: boolean
  onNavigate: (k: string) => void
}) {
  const { state, currentRole } = usePms()
  const [openGroup, setOpenGroup] = useState<string | null>(null)

  const unread = state.notifications.filter((n) => !n.read).length
  const mainGroups = groups.filter((g) => g.id !== 'admin')
  const adminGroup = groups.find((g) => g.id === 'admin')
  const adminLinks = adminGroup?.items ?? []

  // Keep single-role users (Reception, Canteen, Kitchen, Housekeeping) direct & clean; collapse extra groups for Owner/Manager/Accountant
  const isCompactRole = currentRole ? !['role-owner', 'role-manager', 'role-accountant'].includes(currentRole.id) : false

  return (
    <>
      <div className={cx('flex h-16 shrink-0 items-center gap-2.5 border-b border-white/10 px-4', collapsed ? 'justify-center px-0' : 'px-5')}>
        <button
          onClick={() => currentRole && onNavigate(getDefaultScreenForRole(currentRole))}
          className="flex items-center gap-2.5 text-left"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-brass text-[14px] font-bold text-midnight shadow-sm">
            <BedDouble className="size-[18px]" />
          </span>
          {!collapsed && (
            <div className="min-w-0">
              <div className="truncate text-[15.5px] font-bold leading-5 tracking-tight text-white">
                {state.hotel.hotelName.split(' ').slice(0, 2).join(' ')}
              </div>
              <div className="truncate text-[11px] font-semibold text-brass">{currentRole?.name}</div>
            </div>
          )}
        </button>
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-3 space-y-4" aria-label="Primary Sidebar">
        <ul className="space-y-1">
          {mainGroups.map((g) => {
            if (g.items.length === 1) {
              const item = g.items[0]
              const Icon = getIcon(item.iconName)
              const isActive = item.key === active
              return (
                <li key={item.key}>
                  <button
                    onClick={() => onNavigate(item.key)}
                    title={collapsed ? item.label : undefined}
                    className={cx(
                      'flex h-10 w-full items-center gap-3 rounded-[10px] px-3 text-[13.5px] font-medium transition-all duration-150',
                      collapsed && 'justify-center px-0',
                      isActive
                        ? 'bg-brand text-white ring-1 ring-brass/50 shadow-sm'
                        : 'text-white/75 hover:bg-white/10 hover:text-white',
                    )}
                  >
                    <Icon className={cx('size-[18px] shrink-0', isActive ? 'text-brass' : 'text-white/55')} strokeWidth={1.85} />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </button>
                </li>
              )
            }

            if (isCompactRole && (g.id === 'front_office' || g.id === 'canteen')) {
              return (
                <React.Fragment key={g.id}>
                  {g.items.map((item) => {
                    const Icon = getIcon(item.iconName)
                    const isActive = item.key === active
                    return (
                      <li key={item.key}>
                        <button
                          onClick={() => onNavigate(item.key)}
                          title={collapsed ? item.label : undefined}
                          className={cx(
                            'flex h-10 w-full items-center gap-3 rounded-[10px] px-3 text-[13.5px] font-medium transition-all duration-150',
                            collapsed && 'justify-center px-0',
                            isActive
                              ? 'bg-brand text-white ring-1 ring-brass/50 shadow-sm'
                              : 'text-white/75 hover:bg-white/10 hover:text-white',
                          )}
                        >
                          <Icon className={cx('size-[18px] shrink-0', isActive ? 'text-brass' : 'text-white/55')} strokeWidth={1.85} />
                          {!collapsed && <span className="truncate">{item.label}</span>}
                        </button>
                      </li>
                    )
                  })}
                </React.Fragment>
              )
            }

            const hasActiveChild = g.items.some((i) => i.key === active)
            const isExpanded = openGroup === g.id || hasActiveChild
            const GroupIcon = getIcon(g.items[0].iconName)
            const groupTitle =
              g.id === 'front_office'
                ? 'Front Office'
                : g.id === 'canteen'
                  ? 'Canteen & KOT'
                  : g.id === 'finance'
                    ? 'Billing & Finance'
                    : 'Reports'

            return (
              <li key={g.id}>
                <button
                  onClick={() => (collapsed ? onNavigate(g.items[0].key) : setOpenGroup(openGroup === g.id ? null : g.id))}
                  title={collapsed ? groupTitle : undefined}
                  className={cx(
                    'flex h-10 w-full items-center gap-3 rounded-[10px] px-3 text-[13.5px] font-medium transition-colors',
                    collapsed && 'justify-center px-0',
                    hasActiveChild ? 'bg-white/12 text-white font-semibold' : 'text-white/75 hover:bg-white/10 hover:text-white',
                  )}
                >
                  <GroupIcon className={cx('size-[18px] shrink-0', hasActiveChild ? 'text-brass' : 'text-white/55')} strokeWidth={1.85} />
                  {!collapsed && (
                    <>
                      <span className="flex-1 truncate text-left">{groupTitle}</span>
                      <ChevronDown className={cx('size-3.5 text-white/55 transition-transform', isExpanded && 'rotate-180')} />
                    </>
                  )}
                </button>
                {!collapsed && isExpanded && (
                  <ul className="mt-1 ml-4 space-y-0.5 border-l border-white/15 pl-2.5">
                    {g.items.map((item) => {
                      const Icon = getIcon(item.iconName)
                      const isActive = item.key === active
                      return (
                        <li key={item.key}>
                          <button
                            onClick={() => onNavigate(item.key)}
                            className={cx(
                              'flex h-8.5 w-full items-center gap-2 rounded-[8px] px-2.5 text-[12.5px] font-medium transition-colors',
                              isActive
                                ? 'bg-brand text-white ring-1 ring-brass/40'
                                : 'text-white/70 hover:bg-white/10 hover:text-white',
                            )}
                          >
                            <Icon className={cx('size-3.5 shrink-0', isActive ? 'text-brass' : 'text-white/50')} />
                            <span className="truncate">{item.label}</span>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>

        {adminLinks.length > 0 && (
          <div className="border-t border-white/10 pt-3">
            {!collapsed && <div className="mb-1.5 px-3 text-[10.5px] font-semibold uppercase tracking-wider text-brass/90">Administration</div>}
            <ul className="space-y-0.5">
              {adminLinks.map((item) => {
                const Icon = getIcon(item.iconName)
                const isActive = item.key === active
                return (
                  <li key={item.key}>
                    <button
                      onClick={() => onNavigate(item.key)}
                      title={collapsed ? item.label : undefined}
                      className={cx(
                        'flex h-9 w-full items-center gap-3 rounded-[10px] px-3 text-[13px] font-medium transition-all',
                        collapsed && 'justify-center px-0',
                        isActive
                          ? 'bg-brand text-white ring-1 ring-brass/40'
                          : 'text-white/75 hover:bg-white/10 hover:text-white',
                      )}
                    >
                      <Icon className={cx('size-[17px] shrink-0', isActive ? 'text-brass' : 'text-white/55')} strokeWidth={1.85} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {!collapsed && unread > 0 && currentRole?.id !== 'role-kitchen' && currentRole?.id !== 'role-housekeeping' && (
          <div className="mx-1 rounded-[12px] border border-brass/35 bg-white/5 p-3 text-[12px]">
            <div className="font-semibold text-brass">{unread} Active Alerts</div>
            <div className="mt-0.5 text-white/70">Open header bell for check-outs, KOTs or approvals.</div>
          </div>
        )}
      </nav>
    </>
  )
}

export function TopHeader({
  onMenu,
  onOpenSearch,
  onOpenCalc,
  onNavigate,
  onOpenProfile,
}: {
  onMenu: () => void
  onOpenSearch: () => void
  onOpenCalc: () => void
  onNavigate: (k: string) => void
  onOpenProfile: () => void
}) {
  const {
    state, currentUser, currentRole, quickLogin, logout, triggerSessionExpired,
    toggleOfflineMode, markNotificationRead, markAllNotificationsRead, resetDemoData, confirmAction,
  } = usePms()

  const [createOpen, setCreateOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [userOpen, setUserOpen] = useState(false)
  const unread = state.notifications.filter((n) => !n.read).length

  const quickActions = [
    { label: 'Customer Manual Entry', key: 'customer_register', icon: BookUser },
    { label: 'New Booking', key: 'reservations', icon: CalendarCheck },
    { label: 'Check-in Guest', key: 'checkin', icon: LogIn },
    { label: 'New Canteen Order', key: 'new_order', icon: ShoppingBag },
    { label: 'Billing & Print', key: 'billing_invoices', icon: FileText },
    { label: 'Record Expense', key: 'expenses', icon: ReceiptIndianRupee },
  ].filter((a) => currentRole && canAccessScreen(currentRole, a.key))

  return (
    <header className="no-print relative flex h-16 shrink-0 items-center gap-3 border-b border-line bg-surface px-4 lg:px-8">
      <button onClick={onMenu} className="grid size-10 place-items-center rounded-[10px] text-ink-2 hover:bg-canvas lg:hidden" aria-label="Open menu">
        <Menu className="size-5" />
      </button>

      <button
        onClick={onOpenSearch}
        className="flex h-10 flex-1 items-center gap-2.5 rounded-[10px] border border-line bg-canvas px-3 text-left text-[13px] text-ink-3 transition-colors hover:border-brand/40 hover:bg-surface sm:max-w-[320px]"
      >
        <Search className="size-4 shrink-0" />
        <span className="flex-1 truncate">Search rooms, guests, bills…</span>
        <kbd className="hidden rounded border border-line bg-surface px-1.5 text-[11px] font-medium text-ink-3 sm:inline">⌘K</kbd>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <button
          onClick={() => currentRole && canAccessScreen(currentRole, 'daily_closing') && onNavigate('daily_closing')}
          title="Active Business Date & Financial Year"
          className="hidden h-10 items-center gap-2 rounded-[10px] border border-line bg-canvas px-3 text-[12px] font-medium text-ink-2 hover:border-brand/40 md:flex"
        >
          <CalendarDays className="size-4 text-brand" />
          <span className="num">{state.hotel.businessDateLabel}</span>
          <span className="rounded bg-brand-light px-1.5 py-0.5 text-[10.5px] font-bold text-brand">{state.hotel.activeFinancialYear}</span>
        </button>

        <button
          onClick={onOpenCalc}
          title="Quick Tariff & GST Calculator"
          className="grid size-10 place-items-center rounded-[10px] border border-line bg-surface text-ink-2 hover:border-brand/40 hover:bg-brand-light hover:text-brand"
          aria-label="Quick Calculator"
        >
          <Calculator className="size-4" />
        </button>

        <button
          onClick={toggleOfflineMode}
          title={state.offlineMode ? 'Offline (Reconnect)' : 'Online (Simulate offline)'}
          className={cx('grid size-10 place-items-center rounded-[10px] border transition-colors', state.offlineMode ? 'border-warn/30 bg-warn-bg text-warn' : 'border-line bg-surface text-ok hover:bg-canvas')}
        >
          {state.offlineMode ? <WifiOff className="size-4" /> : <Wifi className="size-4" />}
        </button>

        {quickActions.length > 0 && (
          <div className="relative">
            <button
              onClick={() => { setCreateOpen((o) => !o); setNotifOpen(false); setUserOpen(false) }}
              className="hidden h-10 items-center gap-1.5 rounded-[10px] bg-brand px-3.5 text-[13px] font-medium text-white shadow-sm hover:bg-brand-hover sm:flex"
            >
              <Plus className="size-4" /> Quick Entry
            </button>
            <AnimatePresence>
              {createOpen && (
                <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="absolute right-0 top-12 z-40 w-56 rounded-[14px] border border-line bg-surface p-1.5 shadow-overlay">
                  {quickActions.map((a) => (
                    <button key={a.key} onClick={() => { setCreateOpen(false); onNavigate(a.key) }} className="flex h-10 w-full items-center gap-2.5 rounded-[10px] px-3 text-left text-[13px] font-medium text-ink hover:bg-brand-light hover:text-brand">
                      <a.icon className="size-4 text-brand" />
                      <span>{a.label}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        <div className="relative">
          <button
            onClick={() => { setNotifOpen((o) => !o); setCreateOpen(false); setUserOpen(false) }}
            className="relative grid size-10 place-items-center rounded-[10px] border border-line bg-surface text-ink-2 hover:bg-canvas"
          >
            <Bell className="size-[18px]" />
            {unread > 0 && <span className="num absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[10px] font-semibold text-white">{unread}</span>}
          </button>
          <AnimatePresence>
            {notifOpen && (
              <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="absolute right-0 top-12 z-40 w-80 rounded-[14px] border border-line bg-surface shadow-overlay">
                <div className="flex items-center justify-between border-b border-line px-4 py-3">
                  <span className="text-[13px] font-semibold text-ink">Notifications ({unread})</span>
                  <button onClick={markAllNotificationsRead} className="text-[12px] font-medium text-brand hover:underline">Mark all read</button>
                </div>
                <div className="max-h-80 divide-y divide-line-soft overflow-y-auto">
                  {state.notifications.length === 0 ? <div className="p-4 text-center text-[13px] text-ink-3">All clear!</div> : state.notifications.map((n) => (
                    <button
                      key={n.id}
                      onClick={() => { markNotificationRead(n.id); setNotifOpen(false); if (currentRole && canAccessScreen(currentRole, n.targetScreen)) onNavigate(n.targetScreen) }}
                      className={cx('flex w-full flex-col gap-0.5 px-4 py-3 text-left hover:bg-canvas', !n.read && 'bg-brand-light/60')}
                    >
                      <div className="flex items-center justify-between gap-2"><span className="text-[13px] font-medium text-ink">{n.title}</span><span className="text-[11px] text-ink-3">{n.time}</span></div>
                      <span className="text-[12px] text-ink-2">{n.detail}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative">
          <button onClick={() => { setUserOpen((o) => !o); setNotifOpen(false); setCreateOpen(false) }} className="flex h-10 items-center gap-2 rounded-[10px] border border-line bg-surface px-2.5 hover:bg-canvas">
            <span className="grid size-7 place-items-center rounded-full bg-brand-light text-[12px] font-bold text-brand">{currentUser?.initials}</span>
            <span className="hidden text-left xl:block">
              <span className="block text-[13px] font-semibold leading-4 text-ink">{currentUser?.name}</span>
              <span className="block text-[11px] text-ink-3">{currentRole?.name}</span>
            </span>
            <ChevronDown className="size-3.5 text-ink-3" />
          </button>
          <AnimatePresence>
            {userOpen && (
              <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="absolute right-0 top-12 z-40 w-72 rounded-[14px] border border-line bg-surface p-2 shadow-overlay">
                <div className="border-b border-line-soft px-2.5 pb-2.5 pt-1">
                  <div className="text-[13px] font-semibold text-ink">{currentUser?.name}</div>
                  <div className="text-[12px] text-ink-3">{currentUser?.email} · {currentRole?.name}</div>
                </div>
                {currentRole?.id === 'role-owner' && (
                  <div className="py-1.5 border-b border-line-soft">
                    <div className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-ink-3"><Shield className="size-3" /> Preview Staff Role</div>
                    <div className="max-h-44 space-y-0.5 overflow-y-auto">
                      {state.users.filter((u) => u.status === 'Active').map((u) => {
                        const rName = state.roles.find((r) => r.id === u.roleId)?.name ?? 'Staff'
                        return (
                          <button key={u.id} onClick={() => { setUserOpen(false); quickLogin(u.id, true) }} className={cx('flex w-full items-center justify-between rounded-[8px] px-2.5 py-1.5 text-left text-[12px]', u.id === currentUser?.id ? 'bg-brand-light font-semibold text-brand' : 'text-ink-2 hover:bg-canvas')}>
                            <span>{rName} · {u.name}</span>
                            {u.id === currentUser?.id && <UserCheck className="size-3.5 text-brand" />}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}
                <div className="space-y-0.5 pt-1.5">
                  <button onClick={() => { setUserOpen(false); onOpenProfile() }} className="flex h-9 w-full items-center gap-2 rounded-[8px] px-2.5 text-left text-[13px] text-ink-2 hover:bg-canvas"><Key className="size-4" /> Profile &amp; Password</button>
                  <button onClick={() => { setUserOpen(false); triggerSessionExpired() }} className="flex h-9 w-full items-center gap-2 rounded-[8px] px-2.5 text-left text-[13px] text-ink-2 hover:bg-canvas"><Clock className="size-4" /> Lock Session</button>
                  {currentRole?.id === 'role-owner' && (
                    <button
                      onClick={() => {
                        setUserOpen(false)
                        confirmAction({
                          title: 'Reset Demo Data?',
                          message: 'This restores sample rooms, stays, payments and menu items to baseline.',
                          confirmLabel: 'Reset Demo Data',
                          tone: 'warn',
                          onConfirm: resetDemoData,
                        })
                      }}
                      className="flex h-9 w-full items-center gap-2 rounded-[8px] px-2.5 text-left text-[13px] text-ink-2 hover:bg-canvas"
                    >
                      <RotateCcw className="size-4" /> Reset Demo Data
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setUserOpen(false)
                      confirmAction({
                        title: 'Sign Out?',
                        message: `Sign out ${currentUser?.name ?? 'current user'} (${currentRole?.name ?? 'Staff'}) from this session?`,
                        confirmLabel: 'Sign Out',
                        tone: 'err',
                        onConfirm: logout,
                      })
                    }}
                    className="flex h-9 w-full items-center gap-2 rounded-[8px] px-2.5 text-left text-[13px] text-err hover:bg-err-bg"
                  >
                    <LogOut className="size-4" /> Sign Out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}

function MobileBottomNav({ active, onNavigate, onOpenMore }: { active: string; onNavigate: (k: string) => void; onOpenMore: () => void }) {
  const { currentRole } = usePms()
  const isReception = currentRole?.id === 'role-receptionist'
  const items = isReception
    ? [
        { key: 'room_board', label: 'Room Board', icon: LayoutGrid, fallback: 'room_board' },
        { key: 'checkin', label: 'Check-in', icon: LogIn, fallback: 'room_board' },
        { key: 'reservations', label: 'Bookings', icon: CalendarCheck, fallback: 'room_board' },
        { key: 'checkout', label: 'Check-out', icon: LogOut, fallback: 'room_board' },
      ]
    : [
        { key: 'dashboard', label: 'Home', icon: Home, fallback: 'room_board' },
        { key: 'room_board', label: 'Rooms', icon: LayoutGrid, fallback: 'room_board' },
        { key: 'reservations', label: 'Bookings', icon: CalendarCheck, fallback: 'checkin' },
        { key: 'new_order', label: 'Orders', icon: ShoppingBag, fallback: 'kitchen_kot' },
      ]
  return (
    <nav className="no-print fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-line bg-surface px-2 lg:hidden">
      {items.map((it) => {
        const target = currentRole && canAccessScreen(currentRole, it.key) ? it.key : currentRole && canAccessScreen(currentRole, it.fallback) ? it.fallback : null
        return (
          <button key={it.label} disabled={!target} onClick={() => target && onNavigate(target)} className={cx('flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-[10px] px-2 text-[11px] font-medium disabled:opacity-30', target === active ? 'text-brand font-semibold' : 'text-ink-3')}>
            <it.icon className="size-5" />
            <span>{it.label}</span>
          </button>
        )
      })}
      <button onClick={onOpenMore} className="flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-[10px] px-2 text-[11px] font-medium text-ink-3">
        <MoreHorizontal className="size-5" />
        <span>More</span>
      </button>
    </nav>
  )
}

function GlobalSearchModal({ open, onClose, onNavigate }: { open: boolean; onClose: () => void; onNavigate: (k: string) => void }) {
  const { state, currentRole } = usePms()
  const [q, setQ] = useState('')
  const query = q.trim().toLowerCase()
  const navItems = (currentRole ? getVisibleNavGroups(currentRole) : [])
    .flatMap((g) => g.items.map((i) => ({ ...i, group: g.label })))
    .filter((i) => !query || i.label.toLowerCase().includes(query))
    .slice(0, 6)
  const roomMatches = currentRole && canAccessScreen(currentRole, 'room_board') && query
    ? state.rooms.filter((r) => r.number.includes(query)).slice(0, 4)
    : []
  const customerMatches = currentRole && canAccessScreen(currentRole, 'customer_register') && query
    ? state.customers.filter((c) => `${c.name} ${c.mobile} ${c.regNumber} ${c.companyName ?? ''} ${c.gstin ?? ''}`.toLowerCase().includes(query)).slice(0, 5)
    : []
  const companyMatches = currentRole && canAccessScreen(currentRole, 'company_profiles') && query
    ? state.companies.filter((c) => `${c.name} ${c.gstin}`.toLowerCase().includes(query)).slice(0, 3)
    : []

  return (
    <Modal open={open} onClose={onClose} title="Customer & Operations Search" subtitle="Search guests, mobile, registration #, company GSTIN, rooms or screens">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type guest name, mobile, GSTIN, room 101, or module…" className="h-11 w-full rounded-[10px] border border-line bg-canvas pl-10 pr-3 text-[14px]" />
      </div>
      <div className="mt-4 space-y-4">
        {customerMatches.length > 0 && (
          <div className="space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-3">Customers</div>
            {customerMatches.map((c) => (
              <button key={c.id} onClick={() => { onNavigate('customer_register'); onClose() }} className="flex w-full items-center justify-between rounded-[10px] border border-line-soft px-3 py-2 text-left text-[13px] hover:bg-brand-light">
                <div>
                  <span className="font-semibold text-ink">{c.name}</span>
                  <span className="num ml-2 text-[12px] text-ink-2">{c.mobile}</span>
                </div>
                <span className="num text-[11px] font-semibold text-brand">{c.regNumber}</span>
              </button>
            ))}
          </div>
        )}
        {companyMatches.length > 0 && (
          <div className="space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-3">Corporate Accounts</div>
            {companyMatches.map((c) => (
              <button key={c.id} onClick={() => { onNavigate('company_profiles'); onClose() }} className="flex w-full items-center justify-between rounded-[10px] border border-line-soft px-3 py-2 text-left text-[13px] hover:bg-brand-light">
                <span className="font-semibold text-ink">{c.name}</span>
                <span className="num text-[11px] text-ink-2">GSTIN {c.gstin}</span>
              </button>
            ))}
          </div>
        )}
        {roomMatches.length > 0 && (
          <div className="space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-3">Rooms</div>
            {roomMatches.map((r) => (
              <button key={r.id} onClick={() => { onNavigate('room_board'); onClose() }} className="flex w-full items-center justify-between rounded-[10px] border border-line-soft px-3 py-2 text-left text-[13px] hover:bg-canvas">
                <span>Room <strong className="num">{r.number}</strong> · {r.occupancyStatus}</span>
                <span className="text-[12px] text-ink-3">{r.housekeepingStatus}</span>
              </button>
            ))}
          </div>
        )}
        <div className="grid gap-1 sm:grid-cols-2">
          {navItems.map((i) => {
            const Icon = getIcon(i.iconName)
            return (
              <button key={i.key} onClick={() => { onNavigate(i.key); onClose() }} className="flex h-10 items-center gap-2 rounded-[10px] px-3 text-left text-[13px] font-medium text-ink hover:bg-brand-light hover:text-brand">
                <Icon className="size-4 shrink-0" />
                <span className="truncate">{i.label}</span>
              </button>
            )
          })}
        </div>
      </div>
    </Modal>
  )
}

function QuickCalculatorModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [tab, setTab] = useState<'tariff' | 'standard'>('tariff')
  const [rate, setRate] = useState(2800)
  const [nights, setNights] = useState(2)
  const [extras, setExtras] = useState(400)
  const [discount, setDiscount] = useState(0)
  const [gstPct, setGstPct] = useState(12)
  const [advance, setAdvance] = useState(2000)

  const [expr, setExpr] = useState('0')

  const taxable = Math.max(0, rate * nights + extras - discount)
  const gstAmt = Math.round(taxable * (gstPct / 100))
  const total = taxable + gstAmt
  const balance = total - advance

  const pressKey = (k: string) => {
    if (k === 'C') { setExpr('0'); return }
    if (k === 'BS') { setExpr((p) => (p.length <= 1 ? '0' : p.slice(0, -1))); return }
    if (k === '=') {
      try {
        const sanitized = expr.replace(/[^0-9+\-*/.()]/g, '')
        // eslint-disable-next-line no-new-func
        const res = Function(`"use strict"; return (${sanitized || '0'})`)()
        setExpr(Number.isFinite(res) ? String(Math.round(res * 100) / 100) : '0')
      } catch {
        setExpr('Error')
      }
      return
    }
    setExpr((p) => (p === '0' || p === 'Error' ? k : `${p}${k}`))
  }

  return (
    <Modal open={open} onClose={onClose} title="Front-Desk Quick Calculator" subtitle="Tariff + GST estimator & quick numeric keypad" maxWidth="max-w-md">
      <div className="space-y-4">
        <div className="flex rounded-[10px] border border-line bg-canvas p-1">
          {([['tariff', 'Room & GST Estimator'], ['standard', 'Quick Keypad']] as const).map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={cx('h-8 flex-1 rounded-[8px] text-[12.5px] font-semibold transition-colors', tab === k ? 'bg-surface text-brand shadow-xs' : 'text-ink-2')}
            >
              {lbl}
            </button>
          ))}
        </div>

        {tab === 'tariff' ? (
          <div className="space-y-3 text-[13px]">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-[11px] font-medium text-ink-2">Nightly Rate (₹)</label><input type="number" value={rate} onChange={(e) => setRate(Number(e.target.value))} className="num mt-1 h-9 w-full rounded-[8px] border border-line bg-canvas px-2.5" /></div>
              <div><label className="text-[11px] font-medium text-ink-2">Nights / Days</label><input type="number" min={1} value={nights} onChange={(e) => setNights(Math.max(1, Number(e.target.value)))} className="num mt-1 h-9 w-full rounded-[8px] border border-line bg-canvas px-2.5" /></div>
              <div><label className="text-[11px] font-medium text-ink-2">Canteen / Extras (₹)</label><input type="number" value={extras} onChange={(e) => setExtras(Number(e.target.value))} className="num mt-1 h-9 w-full rounded-[8px] border border-line bg-canvas px-2.5" /></div>
              <div><label className="text-[11px] font-medium text-ink-2">Discount (₹)</label><input type="number" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} className="num mt-1 h-9 w-full rounded-[8px] border border-line bg-canvas px-2.5" /></div>
              <div>
                <label className="text-[11px] font-medium text-ink-2">GST Slab (%)</label>
                <select value={gstPct} onChange={(e) => setGstPct(Number(e.target.value))} className="num mt-1 h-9 w-full rounded-[8px] border border-line bg-canvas px-2">
                  <option value={0}>0% (Non-GST)</option>
                  <option value={5}>5% GST</option>
                  <option value={12}>12% GST</option>
                  <option value={18}>18% GST</option>
                </select>
              </div>
              <div><label className="text-[11px] font-medium text-ink-2">Advance Paid (₹)</label><input type="number" value={advance} onChange={(e) => setAdvance(Number(e.target.value))} className="num mt-1 h-9 w-full rounded-[8px] border border-line bg-canvas px-2.5" /></div>
            </div>

            <div className="space-y-1.5 rounded-[12px] border border-brand-line bg-brand-light/60 p-3.5">
              <div className="flex justify-between text-ink-2"><span>Taxable Total</span><span className="num font-semibold">₹{taxable.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between text-ink-2"><span>CGST + SGST ({gstPct}%)</span><span className="num font-semibold">₹{gstAmt.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between border-t border-brand-line pt-1.5 text-[15px] font-bold text-ink"><span>Estimated Gross Bill</span><span className="num">₹{total.toLocaleString('en-IN')}</span></div>
              <div className={cx('flex justify-between text-[14px] font-bold', balance > 0 ? 'text-warn' : 'text-ok')}>
                <span>{balance >= 0 ? 'Balance Payable' : 'Refund / Change'}</span>
                <span className="num">₹{Math.abs(balance).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="num rounded-[12px] border border-line bg-canvas px-4 py-3 text-right text-[24px] font-bold tracking-tight text-ink">
              {expr}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', 'C', '+'].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => pressKey(k)}
                  className={cx(
                    'num h-11 rounded-[10px] border text-[15px] font-semibold',
                    ['/', '*', '-', '+'].includes(k) ? 'border-brand-line bg-brand-light text-brand' : 'border-line bg-surface text-ink hover:bg-canvas',
                  )}
                >
                  {k}
                </button>
              ))}
              <button type="button" onClick={() => pressKey('BS')} className="col-span-2 flex h-11 items-center justify-center gap-1.5 rounded-[10px] border border-line bg-canvas text-[13px] font-semibold text-ink-2">
                <Delete className="size-4" /> Back
              </button>
              <button type="button" onClick={() => pressKey('=')} className="col-span-2 h-11 rounded-[10px] bg-brand text-[16px] font-bold text-white hover:bg-brand-hover">
                =
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}
