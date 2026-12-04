/**
 * Demo environment — "The Meridian Residency, Pune".
 * Every total shown in the product is computed from these records,
 * so the dashboard, room board and Daily Business Report always agree.
 */

export const HOTEL = {
  name: 'The Meridian Residency',
  city: 'Pune',
  businessDate: 'Thu, 14 Nov 2024',
  businessDateShort: '14 Nov',
  previousDate: '13 Nov',
}

export const PROPERTIES = [
  { id: 'pune', name: 'The Meridian Residency', city: 'Pune' },
  { id: 'nashik', name: 'Meridian Lakeside', city: 'Nashik' },
]

export type Category = 'Standard' | 'Deluxe' | 'Suite'
export type Housekeeping = 'clean' | 'dirty' | 'cleaning' | 'inspected'

export type Room = {
  number: string
  floor: number
  category: Category
  rate: number
  occupied: boolean
  reservedToday: boolean
  housekeeping: Housekeeping
  outOfService: boolean
  dnd: boolean
  guest?: string
  departsToday?: boolean
  checkout?: string
  arrivalGuest?: string
}

export const RATES: Record<Category, number> = { Standard: 3200, Deluxe: 4800, Suite: 8500 }

const OOS = ['207', '412']
const VACANT = ['103', '108', '204', '210', '305', '309', '404', '409', '505', '510']
const ARRIVALS: Record<string, string> = {
  '103': 'Rohan Kulkarni',
  '204': 'Sneha Iyer',
  '305': 'Vikram Malhotra',
  '404': 'Anjali Deshpande',
  '409': 'Farhan Qureshi',
  '510': 'Meera & Karthik Nair',
}
const DEPARTURES = ['101', '202', '306', '401', '503']
const VACANT_HK: Record<string, Housekeeping> = {
  '103': 'inspected',
  '108': 'inspected',
  '204': 'inspected',
  '210': 'dirty',
  '305': 'clean',
  '309': 'clean',
  '404': 'cleaning',
  '409': 'dirty',
  '505': 'inspected',
  '510': 'inspected',
}
const OCC_DIRTY = ['102', '304', '502', '208']
const DND = ['206', '403']

const GUESTS = [
  'Aarav Mehta', 'Priya Sharma', 'Rahul Verma', 'Kavya Reddy', 'Arjun Patil', 'Neha Joshi',
  'Siddharth Rao', 'Pooja Bhatt', 'Aditya Singh', 'Ishita Gupta', 'Manish Agarwal', 'Ritu Saxena',
  'Karan Khanna', 'Divya Menon', 'Nikhil Jain', 'Swati Pillai', 'Varun Chopra', 'Ananya Das',
  'Harsh Vardhan', 'Tanvi Shah', 'Gaurav Bansal', 'Shreya Ghosh', 'Amit Tiwari', 'Lakshmi Narayan',
  'Yash Thakur', 'Bhavna Kapoor', 'Suresh Pandey', 'Nandini Rajan', 'Abhishek Mishra', 'Rekha Nambiar',
  'Deepak Choudhary', 'Sunita Hegde', 'Mohit Arora', 'Aishwarya Kumar', 'Prakash Shetty', 'Zoya Siddiqui',
  'Kunal Bhosale', 'Radhika Murthy',
]

function categoryFor(floor: number, idx: number): Category {
  if (floor <= 3) return 'Standard'
  if (floor === 4) return 'Deluxe'
  return idx <= 5 ? 'Deluxe' : 'Suite'
}

export const ROOMS: Room[] = (() => {
  const rooms: Room[] = []
  let g = 0
  for (let floor = 1; floor <= 5; floor++) {
    for (let i = 1; i <= 10; i++) {
      const number = `${floor}${String(i).padStart(2, '0')}`
      const category = categoryFor(floor, i)
      const oos = OOS.includes(number)
      const vacant = oos || VACANT.includes(number)
      const room: Room = {
        number,
        floor,
        category,
        rate: RATES[category],
        occupied: !vacant,
        reservedToday: !!ARRIVALS[number],
        arrivalGuest: ARRIVALS[number],
        housekeeping: oos ? 'dirty' : vacant ? VACANT_HK[number] : OCC_DIRTY.includes(number) ? 'dirty' : 'clean',
        outOfService: oos,
        dnd: DND.includes(number),
      }
      if (!vacant) {
        room.guest = GUESTS[g++]
        room.departsToday = DEPARTURES.includes(number)
        room.checkout = room.departsToday ? 'Today, 11:00' : ['15 Nov', '16 Nov', '17 Nov', '18 Nov'][g % 4]
      }
      rooms.push(room)
    }
  }
  return rooms
})()

export const ARRIVAL_LIST = [
  { id: 'RSV-24-1182', guest: 'Rohan Kulkarni', room: '103', category: 'Standard', eta: '12:30', nights: 2, source: 'Direct', paid: 3200, total: 7168 },
  { id: 'RSV-24-1185', guest: 'Sneha Iyer', room: '204', category: 'Standard', eta: '13:00', nights: 1, source: 'Corporate · Infosys', paid: 0, total: 3584 },
  { id: 'RSV-24-1190', guest: 'Vikram Malhotra', room: '305', category: 'Standard', eta: '14:00', nights: 3, source: 'Booking.com', paid: 10752, total: 10752 },
  { id: 'RSV-24-1193', guest: 'Anjali Deshpande', room: '404', category: 'Deluxe', eta: '15:30', nights: 2, source: 'Direct', paid: 5000, total: 10752 },
  { id: 'RSV-24-1196', guest: 'Farhan Qureshi', room: '409', category: 'Deluxe', eta: '18:00', nights: 1, source: 'Walk-in hold', paid: 0, total: 5376 },
  { id: 'RSV-24-1201', guest: 'Meera & Karthik Nair', room: '510', category: 'Suite', eta: '19:45', nights: 4, source: 'Direct', paid: 15000, total: 38080 },
]

export const DEPARTURE_LIST = [
  { id: 'FOL-8841', guest: 'Aarav Mehta', room: '101', balance: 0, status: 'Settled' },
  { id: 'FOL-8846', guest: 'Siddharth Rao', room: '202', balance: 2140, status: 'Balance due' },
  { id: 'FOL-8850', guest: 'Ananya Das', room: '306', balance: 0, status: 'Settled' },
  { id: 'FOL-8853', guest: 'Shreya Ghosh', room: '401', balance: 6380, status: 'Balance due' },
  { id: 'FOL-8858', guest: 'Rekha Nambiar', room: '503', balance: 11290, status: 'Balance due' },
]

/** Revenue earned today (posted to folios / restaurant bills), before tax. */
export const REVENUE = {
  food: 48650,
  services: [
    { label: 'Laundry', amount: 3480 },
    { label: 'Airport transfer', amount: 4200 },
    { label: 'Minibar', amount: 1960 },
  ],
  other: [{ label: 'Cancellation charge · RSV-24-1170', amount: 3200 }],
  discounts: 6400,
}

export const PREVIOUS_DAY = {
  occupied: 35,
  sellable: 48,
  roomRevenue: 129600,
  food: 41320,
  services: 8150,
  other: 0,
  discounts: 4800,
  collected: 162400,
  expenses: 38900,
}

/** Money actually received today. Advances are collections, not revenue. */
export const PAYMENTS = [
  { method: 'Cash', amount: 38450 },
  { method: 'UPI', amount: 71230 },
  { method: 'Card', amount: 46800 },
  { method: 'Bank transfer', amount: 18000 },
]
export const ADVANCES_TODAY = 23200
export const REFUNDS_TODAY = [{ ref: 'RFD-0217 against PAY-55921', amount: 2500, method: 'UPI' }]

export const EXPENSES = [
  { id: 'EXP-3301', category: 'Food purchases', vendor: 'Shree Ganesh Traders', amount: 14820, method: 'Bank transfer', status: 'approved' as const },
  { id: 'EXP-3302', category: 'Kitchen gas', vendor: 'Bharat Gas Agency', amount: 4350, method: 'Cash', status: 'approved' as const },
  { id: 'EXP-3303', category: 'Cleaning materials', vendor: 'CleanPro Supplies', amount: 3260, method: 'UPI', status: 'approved' as const },
  { id: 'EXP-3304', category: 'Maintenance', vendor: 'Sai Electricals', amount: 6800, method: 'Cash', status: 'pending' as const },
  { id: 'EXP-3305', category: 'Transportation', vendor: 'City Cabs', amount: 1450, method: 'Cash', status: 'approved' as const },
  { id: 'EXP-3306', category: 'Marketing', vendor: 'Pune Print House', amount: 9500, method: 'Bank transfer', status: 'pending' as const },
]

export const CASH = {
  opening: 25000,
  actualClosing: 52650,
}

export const OUTSTANDING = 19810 + 41200 // in-house open folios due + corporate receivables

export const WEEK = [
  { day: 'Fri', revenue: 168200, expenses: 41200 },
  { day: 'Sat', revenue: 201400, expenses: 52300 },
  { day: 'Sun', revenue: 189900, expenses: 36800 },
  { day: 'Mon', revenue: 151300, expenses: 44100 },
  { day: 'Tue', revenue: 158700, expenses: 39600 },
  { day: 'Wed', revenue: 174270, expenses: 38900 },
  { day: 'Thu', revenue: 0, expenses: 0 },
]

export const ACTIVE_ORDERS = [
  { kot: 'KOT-412', where: 'Table 4', items: 5, mins: 6, stage: 'Preparing' },
  { kot: 'KOT-413', where: 'Room 302', items: 2, mins: 11, stage: 'Preparing' },
  { kot: 'KOT-414', where: 'Table 9', items: 3, mins: 2, stage: 'New' },
  { kot: 'KOT-409', where: 'Takeaway · Ravi', items: 4, mins: 18, stage: 'Ready' },
]

export const APPROVALS = [
  { what: 'Expense · Sai Electricals', amount: 6800, by: 'Ramesh (Maintenance)' },
  { what: 'Expense · Pune Print House', amount: 9500, by: 'Kiran (Manager)' },
  { what: 'Discount 15% · Room 401 folio', amount: 2880, by: 'Pallavi (Reception)' },
]

export const LOW_STOCK = [
  { item: 'Basmati rice', left: '6 kg', min: '20 kg' },
  { item: 'Bath towels', left: '18 pcs', min: '40 pcs' },
  { item: 'Toilet rolls', left: '42 rolls', min: '100 rolls' },
]

/* ---------- Derived figures (single source of truth) ---------- */

export function summary() {
  const total = ROOMS.length
  const oos = ROOMS.filter((r) => r.outOfService).length
  const sellable = total - oos
  const occupied = ROOMS.filter((r) => r.occupied).length
  const vacant = sellable - occupied
  const ready = ROOMS.filter((r) => !r.occupied && !r.outOfService && r.housekeeping === 'inspected').length
  const roomRevenue = ROOMS.filter((r) => r.occupied).reduce((s, r) => s + r.rate, 0)
  const services = REVENUE.services.reduce((s, x) => s + x.amount, 0)
  const other = REVENUE.other.reduce((s, x) => s + x.amount, 0)
  const gross = roomRevenue + REVENUE.food + services + other
  const net = gross - REVENUE.discounts
  const collected = PAYMENTS.reduce((s, p) => s + p.amount, 0)
  const refunds = REFUNDS_TODAY.reduce((s, r) => s + r.amount, 0)
  const expApproved = EXPENSES.filter((e) => e.status === 'approved').reduce((s, e) => s + e.amount, 0)
  const expPending = EXPENSES.filter((e) => e.status === 'pending').reduce((s, e) => s + e.amount, 0)
  const cashIn = PAYMENTS.find((p) => p.method === 'Cash')!.amount
  const cashOut = EXPENSES.filter((e) => e.method === 'Cash' && e.status === 'approved').reduce((s, e) => s + e.amount, 0)
  const expectedClosing = CASH.opening + cashIn - cashOut
  return {
    total,
    oos,
    sellable,
    occupied,
    vacant,
    ready,
    arrivals: ARRIVAL_LIST.length,
    departures: DEPARTURE_LIST.length,
    occupancy: sellable ? (occupied / sellable) * 100 : null,
    adr: occupied ? roomRevenue / occupied : null,
    revpar: sellable ? roomRevenue / sellable : null,
    roomRevenue,
    food: REVENUE.food,
    services,
    other,
    discounts: REVENUE.discounts,
    gross,
    net,
    collected,
    refunds,
    expApproved,
    expPending,
    cashIn,
    cashOut,
    expectedClosing,
    actualClosing: CASH.actualClosing,
    variance: CASH.actualClosing - expectedClosing,
  }
}
