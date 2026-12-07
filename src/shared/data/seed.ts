import { DEFAULT_ROLES } from '../lib/permissions'
import type {
  Booking, CompanyProfile, CustomerProfile, CustomerRegisterEntry, DailyClosingRecord,
  ExpenseRecord, FolioCharge, HmsState, IncomeRecord, Invoice, KotOrder, MenuItem,
  NotificationItem, PaymentRecord, Room, RoomCategory, UserAccount, WifiCredential,
} from '../types/pms'

const CATEGORIES: RoomCategory[] = [
  {
    id: 'cat-std-nac',
    name: 'Standard Non-AC',
    code: 'STD-N',
    acType: 'Non-AC',
    description: 'Comfortable economy room with ceiling fan, work desk and attached bath',
    includedCapacity: 2,
    maxPermittedCapacity: 3,
    maxAdults: 2,
    maxChildren: 1,
    baseRate: 1800,
    hourlyRate: 700,
    extraPersonCharge: 400,
    extraBedCharge: 600,
    checkoutPolicy: 'Fixed Daily',
    taxPct: 12,
    amenities: ['Double Bed', 'TV', 'Wi-Fi', '24h Hot Water'],
    active: true,
  },
  {
    id: 'cat-std-ac',
    name: 'Standard AC',
    code: 'STD-AC',
    acType: 'AC',
    description: 'Air-conditioned standard room ideal for business & short stays',
    includedCapacity: 2,
    maxPermittedCapacity: 3,
    maxAdults: 2,
    maxChildren: 1,
    baseRate: 2800,
    hourlyRate: 1000,
    extraPersonCharge: 550,
    extraBedCharge: 800,
    checkoutPolicy: 'Fixed Daily',
    taxPct: 12,
    amenities: ['Queen Bed', 'Split AC', 'LED TV', 'Wi-Fi', 'Kettle'],
    active: true,
  },
  {
    id: 'cat-dlx-ac',
    name: 'Deluxe AC',
    code: 'DLX-AC',
    acType: 'AC',
    description: 'Spacious corner room with seating lounge, minibar & ergonomic desk',
    includedCapacity: 2,
    maxPermittedCapacity: 4,
    maxAdults: 3,
    maxChildren: 1,
    baseRate: 4200,
    hourlyRate: 1400,
    extraPersonCharge: 750,
    extraBedCharge: 1000,
    checkoutPolicy: '24-Hour Rolling',
    taxPct: 12,
    amenities: ['King Bed', 'Split AC', 'Work Desk', 'Minibar', 'Wi-Fi', 'Breakfast'],
    active: true,
  },
  {
    id: 'cat-ste-ac',
    name: 'Executive Suite',
    code: 'STE-AC',
    acType: 'AC',
    description: 'Two-bay suite with private balcony, living area & bathtub',
    includedCapacity: 3,
    maxPermittedCapacity: 5,
    maxAdults: 4,
    maxChildren: 2,
    baseRate: 7800,
    hourlyRate: 2500,
    extraPersonCharge: 1100,
    extraBedCharge: 1500,
    checkoutPolicy: '24-Hour Rolling',
    taxPct: 18,
    amenities: ['King Bed', 'Living Lounge', 'Balcony', 'Bathtub', 'Espresso', 'Wi-Fi'],
    active: true,
  },
]

const USERS: UserAccount[] = [
  { id: 'u-owner', name: 'Arjun Kapoor', initials: 'AK', email: 'arjun@meridian.in', phone: '+91 98200 10001', password: 'demo', roleId: 'role-owner', status: 'Active', otpRequired: true, lastActive: 'Online now' },
  { id: 'u-manager', name: 'Kiran Deshmukh', initials: 'KD', email: 'kiran@meridian.in', phone: '+91 98200 10002', password: 'demo', roleId: 'role-manager', status: 'Active', otpRequired: true, lastActive: '10m ago' },
  { id: 'u-reception', name: 'Pallavi Joshi', initials: 'PJ', email: 'pallavi@meridian.in', phone: '+91 98200 10003', password: 'demo', roleId: 'role-receptionist', status: 'Active', otpRequired: false, lastActive: 'Online now' },
  { id: 'u-canteen', name: 'Sameer Kulkarni', initials: 'SK', email: 'sameer@meridian.in', phone: '+91 98200 10004', password: 'demo', roleId: 'role-canteen', status: 'Active', otpRequired: false, lastActive: '5m ago' },
  { id: 'u-kitchen', name: 'Devendra Rao', initials: 'DR', email: 'devendra@meridian.in', phone: '+91 98200 10005', password: 'demo', roleId: 'role-kitchen', status: 'Active', otpRequired: false, lastActive: 'Online now' },
  { id: 'u-accountant', name: 'Meenakshi Iyer', initials: 'MI', email: 'meenakshi@meridian.in', phone: '+91 98200 10006', password: 'demo', roleId: 'role-accountant', status: 'Active', otpRequired: true, lastActive: '18m ago' },
  { id: 'u-hk', name: 'Sunita Pawar', initials: 'SP', email: 'sunita@meridian.in', phone: '+91 98200 10007', password: 'demo', roleId: 'role-housekeeping', status: 'Active', otpRequired: false, lastActive: '12m ago' },
  { id: 'u-inactive', name: 'Former Staff (Test)', initials: 'FS', email: 'inactive@meridian.in', phone: '+91 98200 10099', password: 'demo', roleId: 'role-receptionist', status: 'Inactive', otpRequired: false, lastActive: '01 Nov 2026' },
]

const COMPANIES: CompanyProfile[] = [
  { id: 'comp-1', name: 'Infosys Ltd', address: 'Phase 2, Hinjewadi IT Park, Pune 411057', gstin: '27AAACI4798L1Z5', contactPerson: 'Rohan Nair', contactNumber: '+91 98220 44110', email: 'travel.pune@infosys.com', paymentTerms: 'Net 15', negotiatedDiscountPct: 10, creditLimit: 250000, negotiatedCategoryRates: { 'cat-std-nac': 1620, 'cat-std-ac': 2500, 'cat-dlx-ac': 3780 }, active: true },
  { id: 'comp-2', name: 'Tata Consultancy Services', address: 'Sahyadri Park, Plot 2, Pune 411057', gstin: '27AAACT2727Q1ZW', contactPerson: 'Ananya Deshpande', contactNumber: '+91 98220 55220', email: 'corp.stays@tcs.com', paymentTerms: 'Net 30', negotiatedDiscountPct: 12, creditLimit: 400000, negotiatedCategoryRates: { 'cat-std-nac': 1600, 'cat-std-ac': 2450, 'cat-dlx-ac': 3700 }, active: true },
  { id: 'comp-3', name: 'Bajaj Auto Ltd', address: 'Mumbai-Pune Road, Akurdi, Pune 411035', gstin: '27AAACB2901E1Z1', contactPerson: 'Vikram Patwardhan', contactNumber: '+91 98220 66330', email: 'hospitality@bajajauto.in', paymentTerms: 'Immediate', negotiatedDiscountPct: 8, creditLimit: 120000, negotiatedCategoryRates: { 'cat-dlx-ac': 3864, 'cat-ste-ac': 7100 }, active: true },
]

const CUSTOMERS: CustomerProfile[] = [
  { id: 'cust-1', regNumber: 'REG-26-0891', name: 'Aarav Mehta', mobile: '+91 98230 11223', phoneNumber: '080 2521 4410', email: 'aarav.mehta@infosys.com', address: '18 Indiranagar', city: 'Bengaluru', state: 'Karnataka', nationality: 'Indian', idProofType: 'Aadhaar Card', idProofNumber: '482977104102', idVerified: true, vehicleNumber: 'KA 01 MJ 4820', purposeOfVisit: 'Business', companyId: 'comp-1', companyName: 'Infosys Ltd', gstin: '27AAACI4798L1Z5', remarks: 'Prefers quiet room away from elevator', createdAt: '2026-11-30 14:15' },
  { id: 'cust-2', regNumber: 'REG-26-0892', name: 'Riya Mehta', mobile: '+91 98230 11223', email: 'riya.mehta@gmail.com', address: '18 Indiranagar', city: 'Bengaluru', state: 'Karnataka', nationality: 'Indian', idProofType: 'Passport', idProofNumber: 'Z4829104', idVerified: true, purposeOfVisit: 'Leisure', remarks: 'Shared family mobile number with Aarav Mehta', createdAt: '2026-11-20 11:00' },
  { id: 'cust-3', regNumber: 'REG-26-0893', name: 'Siddharth Rao', mobile: '+91 98230 22334', email: 'siddharth.rao@tcs.com', address: '42 Jubilee Hills', city: 'Hyderabad', state: 'Telangana', nationality: 'Indian', idProofType: 'Driving Licence', idProofNumber: 'TS0920190044123', idVerified: true, companyId: 'comp-2', companyName: 'Tata Consultancy Services', gstin: '27AAACT2727Q1ZW', purposeOfVisit: 'Business', createdAt: '2026-12-01 10:20' },
  { id: 'cust-4', regNumber: 'REG-26-0894', name: 'Priya Sharma', mobile: '+91 98230 33445', email: 'priya.sharma@mail.in', address: '714 Bandra West', city: 'Mumbai', state: 'Maharashtra', nationality: 'Indian', idProofType: 'Aadhaar Card', idProofNumber: '629144108821', idVerified: true, vehicleNumber: 'MH 02 DN 9012', purposeOfVisit: 'Family Event', createdAt: '2026-12-01 16:40' },
  { id: 'cust-5', regNumber: 'REG-26-0895', name: 'Vikram Malhotra', mobile: '+91 98230 44556', email: 'vikram.m@bajajauto.in', address: '88 Model Town', city: 'Delhi', state: 'Delhi', nationality: 'Indian', idProofType: 'Passport', idProofNumber: 'M9201442', idVerified: true, companyId: 'comp-3', companyName: 'Bajaj Auto Ltd', gstin: '27AAACB2901E1Z1', purposeOfVisit: 'Business', createdAt: '2026-12-02 09:10' },
  { id: 'cust-6', regNumber: 'REG-26-0896', name: 'Anjali Deshpande', mobile: '+91 98230 55667', email: 'anjali.d@gmail.com', address: '12 Shivaji Nagar', city: 'Nagpur', state: 'Maharashtra', nationality: 'Indian', idProofType: 'Voter ID', idProofNumber: 'MHX5190334', idVerified: false, purposeOfVisit: 'Leisure', createdAt: '2026-12-02 10:30' },
  { id: 'cust-7', regNumber: 'REG-26-0897', name: 'Farhan Qureshi', mobile: '+91 98230 66778', email: 'farhan.q@mail.in', address: '22 Camp Road', city: 'Ahmedabad', state: 'Gujarat', nationality: 'Indian', idProofType: 'Aadhaar Card', idProofNumber: '908166123304', idVerified: true, purposeOfVisit: 'Business', createdAt: '2026-12-01 18:20' },
  { id: 'cust-8', regNumber: 'REG-26-0898', name: 'Meera Nair', mobile: '+91 98230 77889', email: 'meera.nair@mail.in', address: '54 Marine Drive', city: 'Kochi', state: 'Kerala', nationality: 'Indian', idProofType: 'Passport', idProofNumber: 'P4402819', idVerified: true, purposeOfVisit: 'Leisure', createdAt: '2026-12-01 12:00' },
]

function buildRooms(): Room[] {
  const occupiedMap: Record<string, { bookingId: string; customerId: string }> = {
    '101': { bookingId: 'bkg-1', customerId: 'cust-1' },
    '104': { bookingId: 'bkg-2', customerId: 'cust-3' },
    '201': { bookingId: 'bkg-3', customerId: 'cust-4' },
    '205': { bookingId: 'bkg-4', customerId: 'cust-7' },
    '301': { bookingId: 'bkg-5', customerId: 'cust-8' },
  }
  const cleaningRooms = ['102', '203', '208']
  const dirtyRooms = ['106', '303']
  const maintMap: Record<string, string> = {
    '109': 'AC compressor valve replacement in progress',
    '207': 'Bathroom concealed pipe leak repair',
  }
  const blockedRooms = ['309']

  const rooms: Room[] = []
  for (let floor = 1; floor <= 3; floor++) {
    for (let i = 1; i <= 10; i++) {
      const number = `${floor}${String(i).padStart(2, '0')}`
      const categoryId =
        floor === 1
          ? i <= 4 ? 'cat-std-nac' : 'cat-std-ac'
          : floor === 2
            ? i <= 5 ? 'cat-std-ac' : 'cat-dlx-ac'
            : i <= 6 ? 'cat-dlx-ac' : 'cat-ste-ac'
      const cat = CATEGORIES.find((c) => c.id === categoryId)!
      const occ = occupiedMap[number]
      const maint = maintMap[number]
      const blocked = blockedRooms.includes(number)
      rooms.push({
        id: `rm-${number}`,
        number,
        floor,
        categoryId,
        defaultRate: cat.baseRate,
        capacity: cat.maxAdults,
        amenities: cat.amenities,
        occupancyStatus: occ ? 'Occupied' : 'Available',
        housekeepingStatus: occ
          ? 'Clean'
          : cleaningRooms.includes(number)
            ? 'Cleaning'
            : dirtyRooms.includes(number)
              ? 'Dirty'
              : 'Ready',
        maintenanceStatus: maint ? 'Under Maintenance' : blocked ? 'Blocked' : 'Operational',
        maintenanceNote: maint ?? (blocked ? 'Reserved for VIP inspection / owner hold' : undefined),
        activeBookingId: occ?.bookingId,
        activeCustomerId: occ?.customerId,
      })
    }
  }
  return rooms
}

const BOOKINGS: Booking[] = [
  {
    id: 'bkg-1', bookingNumber: 'BKG-26-4101', bookingType: 'Company', customerId: 'cust-1', customerName: 'Aarav Mehta',
    customerMobile: '+91 98230 11223', roomCategoryId: 'cat-std-nac', roomNumber: '101', arrivalDate: '2026-11-30',
    arrivalTime: '14:00', departureDate: '2026-12-02', departureTime: '11:00', checkoutPolicy: 'Fixed Daily', nights: 2, adults: 1, children: 0,
    roomRate: 1620, discountAmount: 0, taxPct: 12, advancePaid: 2000, paymentMethod: 'UPI', source: 'Company',
    companyId: 'comp-1', status: 'Checked-in', createdAt: '2026-11-29 18:00',
  },
  {
    id: 'bkg-2', bookingNumber: 'BKG-26-4102', bookingType: 'Company', customerId: 'cust-3', customerName: 'Siddharth Rao',
    customerMobile: '+91 98230 22334', roomCategoryId: 'cat-std-nac', roomNumber: '104', arrivalDate: '2026-12-01',
    arrivalTime: '12:30', departureDate: '2026-12-03', departureTime: '12:30', checkoutPolicy: '24-Hour Rolling', nights: 2, adults: 1, children: 0,
    roomRate: 1800, discountAmount: 200, taxPct: 12, advancePaid: 1800, paymentMethod: 'Credit Card', source: 'Company',
    companyId: 'comp-2', status: 'Checked-in', createdAt: '2026-11-30 10:15',
  },
  {
    id: 'bkg-3', bookingNumber: 'BKG-26-4103', bookingType: 'Advance', customerId: 'cust-4', customerName: 'Priya Sharma',
    customerMobile: '+91 98230 33445', roomCategoryId: 'cat-std-ac', roomNumber: '201', arrivalDate: '2026-12-01',
    arrivalTime: '16:40', departureDate: '2026-12-02', departureTime: '16:40', checkoutPolicy: '24-Hour Rolling', nights: 1, adults: 2, children: 1,
    roomRate: 2800, discountAmount: 0, taxPct: 12, advancePaid: 2800, paymentMethod: 'UPI', source: 'Direct',
    status: 'Checked-in', createdAt: '2026-11-30 21:00',
  },
  {
    id: 'bkg-4', bookingNumber: 'BKG-26-4104', bookingType: 'Walk-in', customerId: 'cust-7', customerName: 'Farhan Qureshi',
    customerMobile: '+91 98230 66778', roomCategoryId: 'cat-std-ac', roomNumber: '205', arrivalDate: '2026-12-01',
    arrivalTime: '18:20', departureDate: '2026-12-04', departureTime: '11:00', nights: 3, adults: 1, children: 0,
    roomRate: 2800, discountAmount: 0, taxPct: 12, advancePaid: 3000, paymentMethod: 'Cash', source: 'Walk-in',
    status: 'Checked-in', createdAt: '2026-12-01 18:20',
  },
  {
    id: 'bkg-5', bookingNumber: 'BKG-26-4105', bookingType: 'Advance', customerId: 'cust-8', customerName: 'Meera Nair',
    customerMobile: '+91 98230 77889', roomCategoryId: 'cat-dlx-ac', roomNumber: '301', arrivalDate: '2026-12-01',
    arrivalTime: '12:00', departureDate: '2026-12-03', departureTime: '11:00', nights: 2, adults: 2, children: 0,
    roomRate: 4200, discountAmount: 0, taxPct: 12, advancePaid: 5000, paymentMethod: 'Bank Transfer', source: 'Direct',
    status: 'Checked-in', createdAt: '2026-11-28 09:30',
  },
  {
    id: 'bkg-6', bookingNumber: 'BKG-26-4106', bookingType: 'Company', customerId: 'cust-5', customerName: 'Vikram Malhotra',
    customerMobile: '+91 98230 44556', roomCategoryId: 'cat-dlx-ac', roomNumber: '302', arrivalDate: '2026-12-02',
    arrivalTime: '14:00', departureDate: '2026-12-04', departureTime: '11:00', nights: 2, adults: 2, children: 0,
    roomRate: 3864, discountAmount: 0, taxPct: 12, advancePaid: 3864, paymentMethod: 'UPI', source: 'Company',
    companyId: 'comp-3', status: 'Confirmed', createdAt: '2026-12-01 11:00',
  },
  {
    id: 'bkg-7', bookingNumber: 'BKG-26-4107', bookingType: 'Advance', customerId: 'cust-6', customerName: 'Anjali Deshpande',
    customerMobile: '+91 98230 55667', roomCategoryId: 'cat-ste-ac', roomNumber: '308', arrivalDate: '2026-12-02',
    arrivalTime: '15:30', departureDate: '2026-12-05', departureTime: '11:00', nights: 3, adults: 2, children: 1,
    roomRate: 7800, discountAmount: 0, taxPct: 18, advancePaid: 0, paymentMethod: 'UPI', source: 'Phone',
    status: 'Pending', createdAt: '2026-12-02 10:30',
  },
  {
    id: 'bkg-8', bookingNumber: 'BKG-26-4098', bookingType: 'Advance', customerId: 'cust-2', customerName: 'Riya Mehta',
    customerMobile: '+91 98230 11223', roomCategoryId: 'cat-dlx-ac', roomNumber: '206', arrivalDate: '2026-11-20',
    arrivalTime: '13:00', departureDate: '2026-11-22', departureTime: '11:00', nights: 2, adults: 2, children: 0,
    roomRate: 4200, discountAmount: 0, taxPct: 12, advancePaid: 4200, paymentMethod: 'Debit Card', source: 'Direct',
    status: 'Completed', createdAt: '2026-11-18 15:00',
  },
]

const REGISTER_ENTRIES: CustomerRegisterEntry[] = [
  { id: 'reg-1', regNumber: 'REG-26-0891', customerId: 'cust-1', customerName: 'Aarav Mehta', mobile: '+91 98230 11223', roomCategoryName: 'Standard Non-AC', roomNumber: '101', roomRate: 1620, adults: 1, children: 0, checkInDateTime: '2026-11-30 14:15', expectedCheckOutDateTime: '2026-12-02 11:00', advanceAmount: 2000, paymentMethod: 'UPI', companyName: 'Infosys Ltd', gstin: '27AAACI4798L1Z5', wifiCode: 'MRD-8421-AK', bookingId: 'bkg-1' },
  { id: 'reg-2', regNumber: 'REG-26-0893', customerId: 'cust-3', customerName: 'Siddharth Rao', mobile: '+91 98230 22334', roomCategoryName: 'Standard Non-AC', roomNumber: '104', roomRate: 1800, adults: 1, children: 0, checkInDateTime: '2026-12-01 12:35', expectedCheckOutDateTime: '2026-12-03 11:00', advanceAmount: 1800, paymentMethod: 'Credit Card', companyName: 'Tata Consultancy Services', gstin: '27AAACT2727Q1ZW', wifiCode: 'MRD-3910-SR', bookingId: 'bkg-2' },
  { id: 'reg-3', regNumber: 'REG-26-0894', customerId: 'cust-4', customerName: 'Priya Sharma', mobile: '+91 98230 33445', roomCategoryName: 'Standard AC', roomNumber: '201', roomRate: 2800, adults: 2, children: 1, additionalGuests: 'Karan Sharma, Aarush Sharma', checkInDateTime: '2026-12-01 16:45', expectedCheckOutDateTime: '2026-12-02 11:00', advanceAmount: 2800, paymentMethod: 'UPI', wifiCode: 'MRD-5192-PS', bookingId: 'bkg-3' },
  { id: 'reg-4', regNumber: 'REG-26-0897', customerId: 'cust-7', customerName: 'Farhan Qureshi', mobile: '+91 98230 66778', roomCategoryName: 'Standard AC', roomNumber: '205', roomRate: 2800, adults: 1, children: 0, checkInDateTime: '2026-12-01 18:20', expectedCheckOutDateTime: '2026-12-04 11:00', advanceAmount: 3000, paymentMethod: 'Cash', wifiCode: 'MRD-7743-FQ', bookingId: 'bkg-4' },
  { id: 'reg-5', regNumber: 'REG-26-0898', customerId: 'cust-8', customerName: 'Meera Nair', mobile: '+91 98230 77889', roomCategoryName: 'Deluxe AC', roomNumber: '301', roomRate: 4200, adults: 2, children: 0, additionalGuests: 'Karthik Nair', checkInDateTime: '2026-12-01 12:10', expectedCheckOutDateTime: '2026-12-03 11:00', advanceAmount: 5000, paymentMethod: 'Bank Transfer', wifiCode: 'MRD-6601-MN', bookingId: 'bkg-5' },
]

const WIFI_CREDS: WifiCredential[] = [
  { id: 'wf-1', ssid: 'Meridian_Guest_5G', roomNumber: '101', customerId: 'cust-1', customerName: 'Aarav Mehta', customerMobile: '+91 98230 11223', bookingId: 'bkg-1', accessCode: 'MRD-8421-AK', activatedAt: '2026-11-30 14:15', expiresAt: '2026-12-02 12:00', status: 'Active', mode: 'Manual Voucher' },
  { id: 'wf-2', ssid: 'Meridian_Guest_5G', roomNumber: '104', customerId: 'cust-3', customerName: 'Siddharth Rao', customerMobile: '+91 98230 22334', bookingId: 'bkg-2', accessCode: 'MRD-3910-SR', activatedAt: '2026-12-01 12:35', expiresAt: '2026-12-03 12:00', status: 'Active', mode: 'Manual Voucher' },
  { id: 'wf-3', ssid: 'Meridian_Guest_5G', roomNumber: '201', customerId: 'cust-4', customerName: 'Priya Sharma', customerMobile: '+91 98230 33445', bookingId: 'bkg-3', accessCode: 'MRD-5192-PS', activatedAt: '2026-12-01 16:45', expiresAt: '2026-12-02 12:00', status: 'Active', mode: 'Manual Voucher' },
  { id: 'wf-4', ssid: 'Meridian_Guest_5G', roomNumber: '205', customerId: 'cust-7', customerName: 'Farhan Qureshi', customerMobile: '+91 98230 66778', bookingId: 'bkg-4', accessCode: 'MRD-7743-FQ', activatedAt: '2026-12-01 18:20', expiresAt: '2026-12-04 12:00', status: 'Active', mode: 'Manual Voucher' },
  { id: 'wf-5', ssid: 'Meridian_Guest_5G', roomNumber: '301', customerId: 'cust-8', customerName: 'Meera Nair', customerMobile: '+91 98230 77889', bookingId: 'bkg-5', accessCode: 'MRD-6601-MN', activatedAt: '2026-12-01 12:10', expiresAt: '2026-12-03 12:00', status: 'Active', mode: 'Manual Voucher' },
]

const MENU: MenuItem[] = [
  { id: 'mn-1', code: 'TC-01', name: 'Masala Chai', category: 'Tea & Coffee', price: 45, taxPct: 5, unit: 'Cup', description: 'Fresh brewed ginger cardamom tea', veg: true, available: true },
  { id: 'mn-2', code: 'TC-02', name: 'South Indian Filter Coffee', category: 'Tea & Coffee', price: 70, taxPct: 5, unit: 'Cup', description: 'Traditional brass-filter decoction coffee', veg: true, available: true },
  { id: 'mn-3', code: 'BF-01', name: 'Kanda Poha & Sev', category: 'Breakfast', price: 120, taxPct: 5, unit: 'Plate', description: 'Pune style flattened rice with peanuts & lemon', veg: true, available: true },
  { id: 'mn-4', code: 'BF-02', name: 'Aloo Paratha (2 pcs) with Curd', category: 'Breakfast', price: 160, taxPct: 5, unit: 'Plate', description: 'Served with butter & mango pickle', veg: true, available: true },
  { id: 'mn-5', code: 'SN-01', name: 'Veg Club Sandwich', category: 'Snacks', price: 190, taxPct: 5, unit: 'Plate', description: 'Triple-layered toasted sandwich with fries', veg: true, available: true },
  { id: 'mn-6', code: 'SN-02', name: 'Paneer Pakora', category: 'Snacks', price: 210, taxPct: 5, unit: 'Plate', description: 'Crisp cottage cheese fritters with mint chutney', veg: true, available: true },
  { id: 'mn-7', code: 'BV-01', name: 'Fresh Lime Soda', category: 'Beverages', price: 90, taxPct: 5, unit: 'Glass', description: 'Sweet, salted or mixed', veg: true, available: true },
  { id: 'mn-8', code: 'BV-02', name: 'Mango Lassi', category: 'Beverages', price: 130, taxPct: 5, unit: 'Glass', description: 'Alphonso mango churned yogurt drink', veg: true, available: false },
  { id: 'mn-9', code: 'LN-01', name: 'Executive Veg Thali', category: 'Lunch', price: 320, taxPct: 5, unit: 'Thali', description: '2 Sabzi, Dal, Rice, 3 Roti, Salad, Sweet', veg: true, available: true },
  { id: 'mn-10', code: 'DN-01', name: 'Paneer Butter Masala + 2 Naan', category: 'Dinner', price: 380, taxPct: 5, unit: 'Combo', description: 'Rich tomato makhani gravy with butter naan', veg: true, available: true },
  { id: 'mn-11', code: 'DN-02', name: 'Butter Chicken + Jeera Rice', category: 'Dinner', price: 460, taxPct: 5, unit: 'Combo', description: 'Tandoori chicken simmered in spiced makhani', veg: false, available: true },
  { id: 'mn-12', code: 'WT-01', name: 'Packaged Drinking Water (1L)', category: 'Water', price: 30, taxPct: 5, unit: 'Bottle', description: 'Sealed 1 litre mineral water', veg: true, available: true },
  { id: 'mn-13', code: 'OT-01', name: 'Cut Fruit Platter', category: 'Other Items', price: 180, taxPct: 5, unit: 'Bowl', description: 'Assorted seasonal fresh fruits', veg: true, available: true },
]

const KOT_ORDERS: KotOrder[] = [
  {
    id: 'ord-1', kotNumber: 'KOT-1041', orderNumber: 'ORD-512', orderType: 'Room Service',
    roomNumber: '101', bookingId: 'bkg-1', customerName: 'Aarav Mehta', counterRef: 'Room 101',
    orderedBy: 'Pallavi Joshi', createdAt: '19:45', minsElapsed: 14, status: 'Preparing',
    notes: 'Less spicy, deliver before 20:15', discountAmount: 0, postedToFolio: true, reprintCount: 0, paidDirectly: false,
    items: [
      { id: 'ki-1', menuItemId: 'mn-10', name: 'Paneer Butter Masala + 2 Naan', qty: 1, unitPrice: 380, taxPct: 5 },
      { id: 'ki-2', menuItemId: 'mn-12', name: 'Packaged Drinking Water (1L)', qty: 2, unitPrice: 30, taxPct: 5 },
    ],
  },
  {
    id: 'ord-2', kotNumber: 'KOT-1042', orderNumber: 'ORD-513', orderType: 'Room Service',
    roomNumber: '301', bookingId: 'bkg-5', customerName: 'Meera Nair', counterRef: 'Room 301',
    orderedBy: 'Sameer Kulkarni', createdAt: '19:52', minsElapsed: 6, status: 'New',
    discountAmount: 0, postedToFolio: true, reprintCount: 0, paidDirectly: false,
    items: [
      { id: 'ki-3', menuItemId: 'mn-2', name: 'South Indian Filter Coffee', qty: 2, unitPrice: 70, taxPct: 5 },
      { id: 'ki-4', menuItemId: 'mn-5', name: 'Veg Club Sandwich', qty: 1, unitPrice: 190, taxPct: 5 },
    ],
  },
  {
    id: 'ord-3', kotNumber: 'KOT-1040', orderNumber: 'ORD-511', orderType: 'Direct Sale',
    counterRef: 'Counter #2', orderedBy: 'Sameer Kulkarni', createdAt: '19:20', minsElapsed: 24, status: 'Ready',
    discountAmount: 0, postedToFolio: false, reprintCount: 1, paidDirectly: true,
    items: [
      { id: 'ki-5', menuItemId: 'mn-1', name: 'Masala Chai', qty: 3, unitPrice: 45, taxPct: 5 },
      { id: 'ki-6', menuItemId: 'mn-6', name: 'Paneer Pakora', qty: 1, unitPrice: 210, taxPct: 5 },
    ],
  },
]

const FOLIO_CHARGES: FolioCharge[] = [
  { id: 'fc-1', bookingId: 'bkg-1', date: '2026-11-30', type: 'Room', description: 'Room 101 (Standard Non-AC) · 2 nights', amount: 3240, taxPct: 12 },
  { id: 'fc-2', bookingId: 'bkg-1', date: '2026-12-02', type: 'Canteen', description: 'Room Service · KOT-1041', amount: 440, taxPct: 5, sourceRef: 'ord-1' },
  { id: 'fc-3', bookingId: 'bkg-2', date: '2026-12-01', type: 'Room', description: 'Room 104 (Standard Non-AC) · 2 nights', amount: 3600, taxPct: 12 },
  { id: 'fc-4', bookingId: 'bkg-2', date: '2026-12-01', type: 'Discount', description: 'Corporate negotiated discount', amount: -200, taxPct: 0 },
  { id: 'fc-5', bookingId: 'bkg-3', date: '2026-12-01', type: 'Room', description: 'Room 201 (Standard AC) · 1 night', amount: 2800, taxPct: 12 },
  { id: 'fc-6', bookingId: 'bkg-3', date: '2026-12-02', type: 'Extra Person', description: 'Extra person charge (1 child/adult)', amount: 650, taxPct: 12 },
  { id: 'fc-7', bookingId: 'bkg-4', date: '2026-12-01', type: 'Room', description: 'Room 205 (Standard AC) · 3 nights', amount: 8400, taxPct: 12 },
  { id: 'fc-8', bookingId: 'bkg-5', date: '2026-12-01', type: 'Room', description: 'Room 301 (Deluxe AC) · 2 nights', amount: 8400, taxPct: 12 },
  { id: 'fc-9', bookingId: 'bkg-5', date: '2026-12-02', type: 'Canteen', description: 'Room Service · KOT-1042', amount: 330, taxPct: 5, sourceRef: 'ord-2' },
]

const INVOICES: Invoice[] = [
  {
    id: 'inv-1', invoiceNumber: 'INV-PNQ-26-0412', bookingId: 'bkg-8', billingType: 'Individual Bill', isGstInvoice: true,
    regNumber: 'REG-26-0892', customerName: 'Riya Mehta', customerMobile: '+91 98230 11223', customerAddress: '18 Indiranagar, Bengaluru, Karnataka',
    roomNumber: '206', roomCategoryName: 'Deluxe AC', checkInDateTime: '2026-11-20 13:00', checkOutDateTime: '2026-11-22 10:50',
    totalPersons: 2, extraPersons: 0, extraPersonTotal: 0,
    roomRentTotal: 8400, nights: 2, extraChargesTotal: 0, canteenTotal: 640,
    itemizedCanteen: [{ name: 'Masala Chai x4', qty: 4, amount: 180 }, { name: 'Kanda Poha & Veg Sandwich', qty: 2, amount: 460 }],
    discountTotal: 0, taxableAmount: 9040, taxAmount: 1040, totalAmount: 10080, advanceApplied: 4200, paymentsApplied: 5880,
    paymentMethodSummary: 'Debit Card + UPI', balanceDue: 0, status: 'Finalized', creditNotes: [], reprintCount: 0, reprintHistory: [], createdAt: '2026-11-22 10:50',
  },
]

const PAYMENTS: PaymentRecord[] = [
  { id: 'pay-1', txNumber: 'TXN-88201', bookingId: 'bkg-1', customerName: 'Aarav Mehta', roomNumber: '101', amount: 2000, method: 'UPI', txReference: 'UPI-431982019', isAdvance: true, verifiedOnline: true, status: 'Completed', receivedBy: 'Pallavi Joshi', createdAt: '2026-11-30 14:15' },
  { id: 'pay-2', txNumber: 'TXN-88202', bookingId: 'bkg-2', customerName: 'Siddharth Rao', roomNumber: '104', amount: 1800, method: 'Credit Card', txReference: 'VISA-9921', isAdvance: true, verifiedOnline: true, status: 'Completed', receivedBy: 'Pallavi Joshi', createdAt: '2026-12-01 12:35' },
  { id: 'pay-3', txNumber: 'TXN-88203', bookingId: 'bkg-3', customerName: 'Priya Sharma', roomNumber: '201', amount: 2800, method: 'UPI', txReference: 'UPI-5529018', isAdvance: true, verifiedOnline: true, status: 'Completed', receivedBy: 'Pallavi Joshi', createdAt: '2026-12-01 16:45' },
  { id: 'pay-4', txNumber: 'TXN-88204', bookingId: 'bkg-4', customerName: 'Farhan Qureshi', roomNumber: '205', amount: 3000, method: 'Cash', txReference: 'CASH-RCPT-41', isAdvance: true, verifiedOnline: false, status: 'Completed', receivedBy: 'Pallavi Joshi', createdAt: '2026-12-01 18:20' },
  { id: 'pay-5', txNumber: 'TXN-88205', bookingId: 'bkg-5', customerName: 'Meera Nair', roomNumber: '301', amount: 5000, method: 'Bank Transfer', txReference: 'NEFT-8829103', isAdvance: true, verifiedOnline: true, status: 'Completed', receivedBy: 'Kiran Deshmukh', createdAt: '2026-12-02 09:40' },
  { id: 'pay-6', txNumber: 'TXN-88206', bookingId: 'bkg-6', customerName: 'Vikram Malhotra', roomNumber: '302', amount: 3864, method: 'UPI', txReference: 'UPI-6610924', isAdvance: true, verifiedOnline: true, status: 'Completed', receivedBy: 'Pallavi Joshi', createdAt: '2026-12-02 11:20' },
  { id: 'pay-7', txNumber: 'TXN-88207', orderId: 'ord-3', customerName: 'Counter Direct Sale', amount: 362, method: 'Cash', txReference: 'CNT-511', isAdvance: false, verifiedOnline: false, status: 'Completed', receivedBy: 'Sameer Kulkarni', createdAt: '2026-12-02 19:22' },
]

const INCOMES: IncomeRecord[] = [
  { id: 'inc-1', category: 'Room Revenue', date: '2026-12-02', amount: 13220, paymentMethod: 'UPI', referenceNumber: 'AUTO-NIGHT-101-301', description: 'In-house room night revenue earned (5 active stays)', recordedBy: 'System', isAutomatic: true },
  { id: 'inc-2', category: 'Canteen Revenue', date: '2026-12-02', amount: 1115, paymentMethod: 'Cash', referenceNumber: 'AUTO-KOT-1040-42', description: 'Canteen orders KOT-1040, KOT-1041, KOT-1042', recordedBy: 'System', isAutomatic: true },
  { id: 'inc-3', category: 'Other Income', date: '2026-12-02', amount: 2500, paymentMethod: 'Bank Transfer', referenceNumber: 'CONF-2026-12', description: 'Half-day meeting lounge rental', recordedBy: 'Kiran Deshmukh', isAutomatic: false },
]

const EXPENSES: ExpenseRecord[] = [
  { id: 'exp-1', date: '2026-12-02', category: 'Milk', amount: 640, paymentMethod: 'Cash', paidTo: 'Chitale Dairy Booth', referenceNumber: 'CH-221', description: '12L full cream milk for canteen tea & coffee', enteredBy: 'Sameer Kulkarni', approvalStatus: 'Approved', approvedBy: 'Kiran Deshmukh' },
  { id: 'exp-2', date: '2026-12-02', category: 'Grocery', amount: 2850, paymentMethod: 'UPI', paidTo: 'Shree Ganesh Kirana', referenceNumber: 'SGK-990', description: 'Rice, paneer, butter & spices', enteredBy: 'Sameer Kulkarni', approvalStatus: 'Approved', approvedBy: 'Kiran Deshmukh' },
  { id: 'exp-3', date: '2026-12-02', category: 'Room Maintenance', amount: 1950, paymentMethod: 'Cash', paidTo: 'Sai Electricals', referenceNumber: 'SE-441', description: 'AC capacitor & valve spares for Room 109', enteredBy: 'Kiran Deshmukh', approvalStatus: 'Pending' },
  { id: 'exp-4', date: '2026-12-02', category: 'Cleaning Materials', amount: 1200, paymentMethod: 'Cash', paidTo: 'CleanPro Distributors', referenceNumber: 'CP-118', description: 'Floor disinfectant, phenyl & bath soap refills', enteredBy: 'Sunita Pawar', approvalStatus: 'Pending' },
]

const CLOSINGS: DailyClosingRecord[] = [
  {
    id: 'cls-1', businessDate: '2026-12-01', openingCash: 15000, cashReceived: 8400, upiReceived: 14200, cardReceived: 6500,
    bankReceived: 5000, cashExpenses: 2450, cashRefunds: 0, cashTransfers: 0, expectedClosingCash: 20950,
    actualClosingCash: 20950, difference: 0, pendingPaymentsTotal: 4200, dailyRevenue: 34100, dailyExpenses: 8900,
    closedBy: 'Meenakshi Iyer', closedAt: '2026-12-01 23:45', locked: true,
  },
]

const NOTIFICATIONS: NotificationItem[] = [
  { id: 'not-1', type: 'Check-out', title: '2 check-outs expected today', detail: 'Rooms 101 (Aarav Mehta) & 201 (Priya Sharma) due at 11:00', targetScreen: 'checkout', time: '10m ago', read: false },
  { id: 'not-2', type: 'KOT', title: 'KOT-1040 Ready at Kitchen', detail: 'Counter #2 order ready for serving', targetScreen: 'kitchen_kot', time: '4m ago', read: false },
  { id: 'not-3', type: 'Expense', title: '2 expenses awaiting approval', detail: 'Room Maintenance (₹1,950) & Cleaning Materials (₹1,200)', targetScreen: 'expenses', time: '22m ago', read: false },
  { id: 'not-4', type: 'Housekeeping', title: '5 rooms require cleaning/ready check', detail: 'Rooms 102, 106, 203, 208, 303', targetScreen: 'room_board', time: '35m ago', read: false },
]

export function createInitialHmsState(): HmsState {
  return {
    currentUserId: null,
    pendingOtpUserId: null,
    sessionExpired: false,
    offlineMode: false,
    hotel: {
      setupCompleted: true,
      hotelName: 'The Meridian Residency',
      logoText: 'MR',
      address: '14 Koregaon Park Road, Pune 411001',
      city: 'Pune',
      contactNumber: '+91 20 2612 8800',
      email: 'desk@meridianpune.in',
      gstin: '27AABCM4521K1Z8',
      currency: 'INR',
      timezone: 'Asia/Kolkata',
      checkInTime: '14:00',
      checkOutTime: '11:00',
      checkoutPolicyMode: 'Fixed Daily',
      gracePeriodMinutes: 60,
      lateCheckoutHourlyFee: 300,
      lateCheckoutHalfDayThresholdHours: 4,
      allowHourlyShortStay: true,
      billingPolicy: 'Post Canteen to Room Folio',
      invoicePrefix: 'INV-PNQ-26',
      nextInvoiceSeq: 413,
      gstRoomStdPct: 12,
      gstRoomLuxPct: 18,
      gstCanteenPct: 5,
      openingCashBalance: 20950,
      businessDate: '2026-12-02',
      businessDateLabel: 'Wed, 02 Dec 2026',
      currentBusinessTime: '13:30',
      dayClosed: false,
      activeFinancialYear: 'FY 2026-27',
      financialYears: [
        { id: 'fy-25-26', label: 'FY 2025-26', startDate: '2025-04-01', endDate: '2026-03-31', status: 'Closed', closedAt: '2026-04-02 18:00', closedBy: 'Arjun Kapoor' },
        { id: 'fy-26-27', label: 'FY 2026-27', startDate: '2026-04-01', endDate: '2027-03-31', status: 'Active' },
      ],
      lastNightAuditDate: '2026-12-01',
      wifiSsid: 'Meridian_Guest_5G',
      wifiIntegrationMode: 'Manual Voucher',
      wifiAutoRevokeOnCheckout: true,
      kotPrinterName: 'Kitchen Thermal EPSON-TM88',
      kotPrinterOnline: true,
      enabledPaymentMethods: ['Cash', 'UPI', 'Debit Card', 'Credit Card', 'Bank Transfer', 'Credit / Pay Later'],
    },
    roles: DEFAULT_ROLES,
    users: USERS,
    categories: CATEGORIES,
    rooms: buildRooms(),
    companies: COMPANIES,
    customers: CUSTOMERS,
    registerEntries: REGISTER_ENTRIES,
    wifiCredentials: WIFI_CREDS,
    bookings: BOOKINGS,
    menu: MENU,
    kotOrders: KOT_ORDERS,
    folioCharges: FOLIO_CHARGES,
    invoices: INVOICES,
    payments: PAYMENTS,
    incomes: INCOMES,
    expenses: EXPENSES,
    closings: CLOSINGS,
    notifications: NOTIFICATIONS,
    auditLogs: [
      { id: 'aud-1', timestamp: '02 Dec 19:45', actor: 'Pallavi Joshi', roleName: 'Receptionist', action: 'KOT_GENERATED', module: 'Canteen', entity: 'KOT-1041', details: 'Generated Room Service KOT for Room 101', severity: 'info' },
      { id: 'aud-2', timestamp: '02 Dec 11:20', actor: 'Pallavi Joshi', roleName: 'Receptionist', action: 'BOOKING_CONFIRMED', module: 'Bookings', entity: 'BKG-26-4106', details: 'Confirmed Company booking for Vikram Malhotra (Bajaj Auto)', severity: 'info' },
      { id: 'aud-3', timestamp: '01 Dec 23:45', actor: 'Meenakshi Iyer', roleName: 'Accountant', action: 'DAILY_CLOSING', module: 'Finance', entity: '2026-12-01', details: 'Closed business day with ₹0 cash variance', severity: 'critical' },
    ],
  }
}
