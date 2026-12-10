import { create } from 'zustand';
import { toast } from 'sonner';
import { CHANNELS } from '@/data/mockHotelData';
import { hotelApi, clearAuthToken } from '@/lib/api';

export const VALID_TABS = [
  'dashboard',
  'rooms',
  'bookings',
  'analytics',
  'drivers',
  'dining',
  'staff',
  'complaints',
  'feedback',
  'dataflow',
  'settings',
];

export function getTabFromPath() {
  try {
    const slug = window.location.pathname
      .replace(/^\/+|\/+$/g, '')
      .toLowerCase();
    return VALID_TABS.includes(slug) ? slug : 'dashboard';
  } catch {
    return 'dashboard';
  }
}

export function isAdminUser(user) {
  return (
    user?.accountType === 'admin' ||
    /admin|owner/i.test(user?.role || '')
  );
}

export function getAllowedTabs(user) {
  if (isAdminUser(user)) return VALID_TABS;
  const role = (user?.role || '').toLowerCase();
  if (role === 'driver') {
    return ['drivers', 'staff', 'complaints'];
  }
  if (role === 'chef' || role === 'waiter') {
    return ['dining', 'staff', 'complaints'];
  }
  if (
    role === 'housekeeping' ||
    role === 'maintenance' ||
    role === 'security'
  ) {
    return ['rooms', 'complaints', 'staff'];
  }
  return VALID_TABS.filter((t) => t !== 'settings');
}

const DEFAULT_ADMIN_USER = {
  name: 'Hotel Admin',
  role: 'Hotel Owner / Admin',
  accountType: 'admin',
  shift: 'Full Day',
  staffId: 'ADMIN-01',
  email: 'admin@deltadream.in',
  phone: '+91 98450 00112',
};

const DEFAULT_CHANNEL_LIST = Object.values(CHANNELS).map((ch) => ({
  id: ch.id,
  label: ch.name,
  commissionRate: ch.commissionRate,
  color: ch.accentColor,
  active: true,
  isCustom: false,
}));

function loadStoredUser() {
  try {
    const raw = sessionStorage.getItem('hotel_pms_user');
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore storage error
  }
  return DEFAULT_ADMIN_USER;
}

function loadStoredChannels() {
  try {
    const raw = localStorage.getItem('hotel_pms_channels');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore storage error
  }
  return DEFAULT_CHANNEL_LIST;
}

function persistChannels(channels) {
  try {
    localStorage.setItem('hotel_pms_channels', JSON.stringify(channels));
  } catch {
    // Ignore storage error
  }
}

export const useHotelStore = create((set, get) => ({
  // Auth & User
  isAuthenticated: true,
  currentUser: loadStoredUser(),
  pmsSettings: {
    autoOtaSync: true,
    defaultGst: true,
    notifications: true,
    checkoutTime: '11:00 AM',
  },

  // Navigation & UI
  activeTab: getTabFromPath(),
  dateFilter: 'today',
  isInitialLoading: true,
  apiError: '',
  isProfileOpen: false,
  isSettingsOpen: false,
  selectedRoomNumber: null,
  isNewBookingOpen: false,
  bookingModalMode: 'room',
  preselectedRoomForBooking: '',
  invoiceBookingId: null,

  // Core Datasets (hydrated from backend API)
  rooms: [],
  customFloors: [],
  bookings: [],
  staff: [],
  monthlyAttendance: [],
  driverTrips: [],
  menuItems: [],
  diningOrders: [],
  complaints: [],
  feedbacks: [],
  channels: loadStoredChannels(),

  // UI Setters
  setDateFilter: (dateFilter) => set({ dateFilter }),
  setIsProfileOpen: (isProfileOpen) => set({ isProfileOpen }),
  setIsSettingsOpen: (isSettingsOpen) => set({ isSettingsOpen }),
  setSelectedRoomNumber: (selectedRoomNumber) => set({ selectedRoomNumber }),
  setInvoiceBookingId: (invoiceBookingId) => set({ invoiceBookingId }),
  setIsNewBookingOpen: (isNewBookingOpen) => set({ isNewBookingOpen }),
  setPreselectedRoomForBooking: (preselectedRoomForBooking) =>
    set({ preselectedRoomForBooking }),
  setBookingModalMode: (bookingModalMode) => set({ bookingModalMode }),

  navigateToTab: (tab) => {
    const nextTab = VALID_TABS.includes(tab) ? tab : 'dashboard';
    set({ activeTab: nextTab });
    try {
      const targetPath = nextTab === 'dashboard' ? '/' : `/${nextTab}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    } catch {
      // Ignore history restriction
    }
  },

  syncTabFromUrl: () => {
    set({ activeTab: getTabFromPath() });
  },

  // Backend Hydration
  hydrateFromBackend: async () => {
    set({ isInitialLoading: true, apiError: '' });
    try {
      const [
        apiRooms,
        apiBookings,
        apiStaff,
        apiMonthlyAttendance,
        apiTrips,
        apiMenu,
        apiOrders,
        apiComplaints,
        apiFeedbacks,
      ] = await Promise.all([
        hotelApi.getRooms(),
        hotelApi.getBookings(),
        hotelApi.getStaff(),
        hotelApi.getMonthlyAttendance(),
        hotelApi.getDriverTrips(),
        hotelApi.getMenuItems(),
        hotelApi.getOrders(),
        hotelApi.getComplaints(),
        hotelApi.getFeedbacks(),
      ]);

      set({
        rooms: Array.isArray(apiRooms) ? apiRooms : [],
        bookings: Array.isArray(apiBookings) ? apiBookings : [],
        staff: Array.isArray(apiStaff) ? apiStaff : [],
        monthlyAttendance: Array.isArray(apiMonthlyAttendance)
          ? apiMonthlyAttendance
          : [],
        driverTrips: Array.isArray(apiTrips) ? apiTrips : [],
        menuItems: Array.isArray(apiMenu) ? apiMenu : [],
        diningOrders: Array.isArray(apiOrders) ? apiOrders : [],
        complaints: Array.isArray(apiComplaints) ? apiComplaints : [],
        feedbacks: Array.isArray(apiFeedbacks) ? apiFeedbacks : [],
      });
    } catch (err) {
      const msg =
        err?.message ||
        'Unable to connect to backend API. Check server & VITE_API_BASE_URL.';
      set({ apiError: msg });
      toast.error(`Backend API error: ${msg}`);
    } finally {
      set({ isInitialLoading: false });
    }
  },

  // Auth Actions
  login: async (user) => {
    let finalUser = user;
    try {
      const res = await hotelApi.login(user);
      if (res?.user) {
        finalUser = { ...user, ...res.user };
      }
    } catch {
      // Allow local session fallback when backend is unreachable
    }
    try {
      sessionStorage.setItem('hotel_pms_user', JSON.stringify(finalUser));
    } catch {
      // Ignore storage error
    }
    const { activeTab, navigateToTab } = get();
    const nextAllowed = getAllowedTabs(finalUser);
    if (!nextAllowed.includes(activeTab)) {
      navigateToTab(nextAllowed[0] || 'dashboard');
    }
    set({ currentUser: finalUser, isAuthenticated: true });
    toast.success(`Signed in as ${finalUser.name} (${finalUser.role})`);
  },

  logout: () => {
    clearAuthToken();
    try {
      sessionStorage.removeItem('hotel_pms_user');
    } catch {
      // Ignore storage error
    }
    set({
      selectedRoomNumber: null,
      isNewBookingOpen: false,
      invoiceBookingId: null,
      isProfileOpen: false,
      isSettingsOpen: false,
      isAuthenticated: false,
    });
  },

  saveProfile: (updatedUser) => {
    try {
      sessionStorage.setItem('hotel_pms_user', JSON.stringify(updatedUser));
    } catch {
      // Ignore storage error
    }
    set({ currentUser: updatedUser });
    toast.success(`Profile updated for ${updatedUser.name}`);
  },

  saveSettings: (updatedSettings) => {
    set({ pmsSettings: updatedSettings });
    toast.success('PMS settings saved');
  },

  // Channel Distributor Actions
  addChannel: ({
    name,
    commissionRate,
    color,
    apiBaseUrl = '',
    apiKey = '',
    webhookUrl = '',
    notes = '',
  }) => {
    const id = name
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    const next = [
      ...get().channels,
      {
        id: id || `CH_${Date.now()}`,
        label: name,
        commissionRate,
        color,
        apiBaseUrl,
        apiKey,
        webhookUrl,
        notes,
        active: true,
        isCustom: true,
      },
    ];
    persistChannels(next);
    set({ channels: next });
  },

  updateChannel: (id, patch) => {
    const next = get().channels.map((c) =>
      c.id === id ? { ...c, ...patch } : c
    );
    persistChannels(next);
    set({ channels: next });
  },

  toggleChannel: (id) => {
    const next = get().channels.map((c) =>
      c.id === id ? { ...c, active: c.active === false } : c
    );
    persistChannels(next);
    set({ channels: next });
  },

  deleteChannel: (id) => {
    const next = get().channels.filter((c) => c.id !== id);
    persistChannels(next);
    set({ channels: next });
  },

  // Booking & Room Actions
  checkIn: (bookingId) => {
    const target = get().bookings.find((b) => b.id === bookingId);
    if (!target) return;

    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === bookingId ? { ...b, status: 'Checked-In' } : b
      ),
      rooms: state.rooms.map((r) =>
        r.number === target.roomNumber
          ? {
              ...r,
              status: 'Occupied',
              housekeepingNote: `Checked in: ${target.guestName}`,
            }
          : r
      ),
    }));
    hotelApi.checkInBooking(bookingId).catch(() => {});
    toast.success(
      `Checked in ${target.guestName} to Room ${target.roomNumber}. OTA inventory updated.`
    );
  },

  checkOut: (bookingId) => {
    const target = get().bookings.find((b) => b.id === bookingId);
    if (!target) return;

    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === bookingId
          ? { ...b, status: 'Checked-Out', paymentStatus: 'Paid' }
          : b
      ),
      rooms: state.rooms.map((r) =>
        r.number === target.roomNumber
          ? {
              ...r,
              status: 'Cleaning/Maintenance',
              housekeepingNote: 'Checkout complete — housekeeping queued',
            }
          : r
      ),
    }));
    hotelApi.checkOutBooking(bookingId).catch(() => {});
    toast.success(
      `Room ${target.roomNumber} checked out (${target.guestName}) & marked for Cleaning.`
    );
  },

  cancelBooking: (bookingId) => {
    const target = get().bookings.find((b) => b.id === bookingId);
    if (!target) return;

    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === bookingId ? { ...b, status: 'Cancelled' } : b
      ),
      rooms: state.rooms.map((r) =>
        r.number === target.roomNumber && r.status === 'Reserved'
          ? {
              ...r,
              status: 'Available',
              housekeepingNote: 'Released from cancelled reservation',
            }
          : r
      ),
    }));
    hotelApi.cancelBooking(bookingId).catch(() => {});
    toast.info(
      `Booking #${target.id} cancelled. Room ${target.roomNumber} released.`
    );
  },

  markRoomAvailable: (roomNumber) => {
    set((state) => ({
      rooms: state.rooms.map((r) =>
        r.number === roomNumber
          ? {
              ...r,
              status: 'Available',
              housekeepingNote: 'Inspected & ready for check-in',
            }
          : r
      ),
    }));
    hotelApi
      .updateRoomStatus(
        roomNumber,
        'Available',
        'Inspected & ready for check-in'
      )
      .catch(() => {});
    toast.success(
      `Room ${roomNumber} is now Available and synced across all OTA channels.`
    );
  },

  markRoomCleaning: (roomNumber) => {
    set((state) => ({
      selectedRoomNumber: null,
      rooms: state.rooms.map((r) =>
        r.number === roomNumber
          ? {
              ...r,
              status: 'Cleaning/Maintenance',
              housekeepingNote: 'Scheduled maintenance / housekeeping',
            }
          : r
      ),
    }));
    hotelApi
      .updateRoomStatus(
        roomNumber,
        'Cleaning/Maintenance',
        'Scheduled maintenance / housekeeping'
      )
      .catch(() => {});
    toast.info(`Room ${roomNumber} moved to Cleaning / Maintenance.`);
  },

  togglePaymentStatus: (bookingId) => {
    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === bookingId ? { ...b, paymentStatus: 'Paid' } : b
      ),
    }));
    hotelApi.payBooking(bookingId).catch(() => {});
    toast.success(`Payment settled for booking #${bookingId}.`);
  },

  createWalkInBooking: async (payload) => {
    const randomNum = Math.floor(1100 + Math.random() * 8800);
    const channelMap = {
      MakeMyTrip: 'MMT',
      Agoda: 'AGODA',
      Goibibo: 'GOIBIBO',
      'Booking.com': 'BOOKING',
    };
    const channel = channelMap[payload.sourceLabel] || 'DIRECT';
    const localBooking = {
      id: `${channel === 'DIRECT' ? 'WLK' : channel}-${randomNum}`,
      guestName: payload.guestName,
      phone: payload.phone,
      email: '',
      channel,
      sourceLabel: payload.sourceLabel,
      roomNumber: payload.roomNumber,
      roomType: payload.roomType,
      checkIn: payload.checkIn,
      checkOut: payload.checkOut,
      checkInTime: payload.checkInTime || '12:00 PM',
      checkOutTime: payload.checkOutTime || '11:00 AM',
      nights: payload.nights,
      guestsCount: payload.guestsCount,
      guestDetails: payload.guestDetails || [],
      baseAmount: payload.baseAmount || payload.amount,
      concession: payload.concession || 0,
      amount: payload.amount,
      paymentStatus: payload.paymentStatus,
      status: 'Checked-In',
      notes:
        payload.notes || `Created via Front Desk (${payload.sourceLabel})`,
    };

    let createdBooking = localBooking;
    try {
      createdBooking = await hotelApi.createBooking(localBooking);
    } catch {
      // Keep optimistic local booking when running offline
    }

    set((state) => ({
      bookings: [createdBooking, ...state.bookings],
      rooms: state.rooms.map((r) =>
        r.number === payload.roomNumber
          ? {
              ...r,
              status: 'Occupied',
              housekeepingNote: `Occupied by ${payload.guestName}`,
            }
          : r
      ),
      preselectedRoomForBooking: '',
    }));
    toast.success(
      `Walk-in confirmed! Room ${payload.roomNumber} is now Occupied by ${payload.guestName}.`
    );
  },

  createHallBooking: async (payload) => {
    const randomNum = Math.floor(2100 + Math.random() * 7800);
    const targetHallNum = payload.roomNumber || '101';
    const localEvent = {
      id: `HALL-${randomNum}`,
      guestName: payload.organizerName,
      phone: payload.phone,
      email: '',
      channel: 'DIRECT',
      sourceLabel: payload.sourceLabel || 'Walk-in',
      roomNumber: targetHallNum,
      roomType: 'Hall',
      bookingKind: 'hall',
      eventName: payload.eventName,
      eventType: payload.eventType,
      timeSlot: payload.timeSlot,
      checkIn: payload.eventDate,
      checkOut: payload.eventEndDate || payload.eventDate,
      checkInTime:
        payload.checkInTime ||
        payload.timeSlot.split('(')[1]?.split('–')[0]?.trim() ||
        '06:00 PM',
      checkOutTime:
        payload.checkOutTime ||
        payload.timeSlot.split('–')[1]?.replace(')', '').trim() ||
        '11:30 PM',
      nights:
        payload.eventEndDate && payload.eventEndDate > payload.eventDate
          ? Math.max(
              1,
              Math.round(
                (new Date(`${payload.eventEndDate}T00:00:00`) -
                  new Date(`${payload.eventDate}T00:00:00`)) /
                  (1000 * 60 * 60 * 24)
              ) + 1
            )
          : 1,
      guestsCount: payload.expectedGuests || 100,
      guestDetails: payload.hostDetails || [],
      baseAmount: payload.baseAmount || payload.amount,
      concession: payload.concession || 0,
      amount: payload.amount,
      paymentStatus: payload.paymentStatus,
      status: 'Confirmed',
      notes: payload.notes || '',
    };

    let createdBooking = localEvent;
    try {
      createdBooking = await hotelApi.createBooking(localEvent);
    } catch {
      // Keep optimistic local event when running offline
    }

    set((state) => ({
      bookings: [createdBooking, ...state.bookings],
      rooms: state.rooms.map((r) =>
        r.number === targetHallNum
          ? {
              ...r,
              status:
                payload.eventDate === '2026-12-04' ? 'Occupied' : 'Reserved',
              housekeepingNote: `${payload.eventName} (${payload.timeSlot})`,
            }
          : r
      ),
    }));
    toast.success(
      `Hall (Room ${targetHallNum}) booked for "${payload.eventName}" (${payload.eventType})!`
    );
  },

  addFloor: (floorName) => {
    const trimmed = String(floorName || '').trim();
    if (!trimmed) return;
    set((state) => ({
      customFloors: state.customFloors.includes(trimmed)
        ? state.customFloors
        : [...state.customFloors, trimmed],
    }));
    toast.success(`Floor "${trimmed}" added to filter & room options.`);
  },

  createRoom: async (payload) => {
    const cleanNum = String(payload.number || '').trim();
    if (get().rooms.some((r) => r.number === cleanNum)) {
      toast.error(`Room ${cleanNum} already exists.`);
      return false;
    }
    const localRoom = {
      id: cleanNum,
      number: cleanNum,
      floor: payload.floor.trim(),
      type: payload.type,
      pricePerNight: Number(payload.pricePerNight) || 1000,
      status: payload.status || 'Available',
      housekeepingNote: payload.housekeepingNote?.trim() || '',
    };

    let created = localRoom;
    try {
      created = await hotelApi.createRoom(localRoom);
    } catch (err) {
      if (String(err.message || '').includes('already exists')) {
        toast.error(err.message);
        return false;
      }
    }

    set((state) => ({
      rooms: [...state.rooms, created].sort((a, b) =>
        a.number.localeCompare(b.number)
      ),
      customFloors: state.customFloors.includes(created.floor)
        ? state.customFloors
        : [...state.customFloors, created.floor],
    }));
    toast.success(
      `${created.type === 'Hall' ? 'Banquet Hall' : 'Room'} ${created.number} added on ${created.floor}.`
    );
    return true;
  },

  openBookFromDrawer: (roomNumber) => {
    const targetRoom = get().rooms.find((r) => r.number === roomNumber);
    const isHall = targetRoom?.type === 'Hall' || roomNumber === '101';
    set({
      selectedRoomNumber: null,
      bookingModalMode: isHall ? 'hall' : 'room',
      preselectedRoomForBooking: roomNumber,
      isNewBookingOpen: true,
    });
  },

  openHallBooking: (hallRoomNumber = '') => {
    set({
      bookingModalMode: 'hall',
      preselectedRoomForBooking:
        typeof hallRoomNumber === 'string' ? hallRoomNumber : '',
      isNewBookingOpen: true,
    });
  },

  // Staff & Attendance Actions
  addStaff: async (payload) => {
    const localMember = {
      id: `STF-${Math.floor(110 + Math.random() * 880)}`,
      ...payload,
    };
    let created = localMember;
    try {
      created = await hotelApi.createStaff(localMember);
    } catch {
      // Keep local fallback
    }
    const { monthlyRecord, ...memberOnly } = created;
    const dateStr = memberOnly.attendanceDate || '2026-12-04';
    const month = dateStr.slice(0, 7);
    const day = dateStr.slice(8, 10);
    const st = memberOnly.attendanceStatus || 'Present';
    const fallbackMonthly = {
      id: `ATT-${memberOnly.id}-${month}`,
      staffId: memberOnly.id,
      month,
      presentCount: st === 'Present' ? 1 : 0,
      halfDayCount: st === 'Half-Day' ? 1 : 0,
      absentCount: st === 'Absent' ? 1 : 0,
      onLeaveCount: st === 'On Leave' ? 1 : 0,
      records: {
        [day]: { status: st, checkInTime: memberOnly.checkInTime || '' },
      },
    };

    set((state) => ({
      staff: [...state.staff, memberOnly],
      monthlyAttendance: [
        ...state.monthlyAttendance,
        monthlyRecord || fallbackMonthly,
      ],
    }));
    toast.success(`Added ${created.name} (${created.role}) to staff directory.`);
  },

  updateStaffAttendance: async (
    staffId,
    attendanceStatus,
    dateStr = '2026-12-04'
  ) => {
    const timeStr =
      attendanceStatus === 'Absent' || attendanceStatus === 'On Leave'
        ? ''
        : new Date().toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
          });
    const month = dateStr.slice(0, 7);
    const day = dateStr.slice(8, 10);

    set((state) => {
      const nextStaff =
        dateStr === '2026-12-04'
          ? state.staff.map((m) =>
              m.id === staffId
                ? {
                    ...m,
                    attendanceStatus,
                    attendanceDate: dateStr,
                    checkInTime: timeStr || '',
                  }
                : m
            )
          : state.staff;

      const existingIdx = state.monthlyAttendance.findIndex(
        (r) => r.staffId === staffId && r.month === month
      );
      const nextRecords = {
        ...(existingIdx >= 0 ? state.monthlyAttendance[existingIdx].records : {}),
        [day]: { status: attendanceStatus, checkInTime: timeStr },
      };
      let presentCount = 0;
      let halfDayCount = 0;
      let absentCount = 0;
      let onLeaveCount = 0;
      Object.values(nextRecords).forEach((entry) => {
        if (entry.status === 'Present') presentCount += 1;
        else if (entry.status === 'Half-Day') halfDayCount += 1;
        else if (entry.status === 'Absent') absentCount += 1;
        else if (entry.status === 'On Leave') onLeaveCount += 1;
      });
      const updatedRow = {
        id: `ATT-${staffId}-${month}`,
        staffId,
        month,
        presentCount,
        halfDayCount,
        absentCount,
        onLeaveCount,
        records: nextRecords,
      };
      const nextMonthly =
        existingIdx >= 0
          ? state.monthlyAttendance.map((row, idx) =>
              idx === existingIdx ? updatedRow : row
            )
          : [...state.monthlyAttendance, updatedRow];

      return { staff: nextStaff, monthlyAttendance: nextMonthly };
    });

    hotelApi
      .updateStaffAttendance(staffId, attendanceStatus, timeStr, dateStr)
      .catch(() => {});
    toast.success(`Marked ${attendanceStatus} for ${dateStr}.`);
  },

  // Driver Dispatch Actions
  createDriverTrip: async (payload) => {
    const localTrip = {
      id: `TRP-${Math.floor(310 + Math.random() * 680)}`,
      ...payload,
    };
    let created = localTrip;
    try {
      created = await hotelApi.createDriverTrip(localTrip);
    } catch {
      // Keep local fallback
    }
    set((state) => ({ driverTrips: [created, ...state.driverTrips] }));
    toast.success(
      `Dispatched ${created.driverName} for Room ${created.roomNumber} (${created.guestName}).`
    );
  },

  updateDriverTripStatus: async (tripId, status) => {
    set((state) => ({
      driverTrips: state.driverTrips.map((t) =>
        t.id === tripId ? { ...t, status } : t
      ),
    }));
    hotelApi.updateDriverTripStatus(tripId, status).catch(() => {});
    toast.success(`Trip ${tripId} marked ${status}.`);
  },

  // Cafeteria & Dining Actions
  addMenuItem: async (payload) => {
    const localItem = {
      id: `MENU-${Math.floor(110 + Math.random() * 880)}`,
      ...payload,
    };
    let created = localItem;
    try {
      created = await hotelApi.createMenuItem(localItem);
    } catch {
      // Keep local fallback
    }
    set((state) => ({ menuItems: [...state.menuItems, created] }));
    toast.success(`Added "${created.name}" to restaurant menu.`);
  },

  toggleMenuItem: async (menuId) => {
    set((state) => ({
      menuItems: state.menuItems.map((m) =>
        m.id === menuId ? { ...m, available: !m.available } : m
      ),
    }));
    hotelApi.toggleMenuItem(menuId).catch(() => {});
    toast.info('Menu availability updated.');
  },

  createDiningOrder: async (payload) => {
    const localOrder = {
      id: `ORD-${Math.floor(510 + Math.random() * 480)}`,
      ...payload,
    };
    let created = localOrder;
    try {
      created = await hotelApi.createOrder(localOrder);
    } catch {
      // Keep local fallback
    }
    set((state) => ({ diningOrders: [created, ...state.diningOrders] }));
    toast.success(`Order ${created.id} sent to kitchen (${created.orderFor}).`);
  },

  updateDiningOrderStatus: async (orderId, status, paymentStatus) => {
    set((state) => ({
      diningOrders: state.diningOrders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: status || o.status,
              paymentStatus: paymentStatus || o.paymentStatus,
            }
          : o
      ),
    }));
    hotelApi.updateOrderStatus(orderId, status, paymentStatus).catch(() => {});
    toast.success(`Order ${orderId} updated.`);
  },

  // Complaints Actions
  createComplaint: async (payload) => {
    const localComplaint = {
      id: `CMP-${Math.floor(410 + Math.random() * 580)}`,
      ...payload,
    };
    let created = localComplaint;
    try {
      created = await hotelApi.createComplaint(localComplaint);
    } catch {
      // Keep local fallback
    }
    set((state) => ({ complaints: [created, ...state.complaints] }));
    toast.success(`Logged issue ${created.id} for ${created.roomNumber}.`);
  },

  updateComplaintStatus: async (
    complaintId,
    status,
    resolutionNote,
    assignedTo
  ) => {
    set((state) => ({
      complaints: state.complaints.map((c) =>
        c.id === complaintId
          ? {
              ...c,
              status: status || c.status,
              resolutionNote:
                typeof resolutionNote === 'string'
                  ? resolutionNote
                  : c.resolutionNote,
              assignedTo:
                typeof assignedTo === 'string' ? assignedTo : c.assignedTo,
            }
          : c
      ),
    }));
    hotelApi
      .updateComplaintStatus(complaintId, status, resolutionNote, assignedTo)
      .catch(() => {});
    toast.success(`Complaint ${complaintId} marked ${status}.`);
  },

  // Feedback Actions
  createFeedback: async (payload) => {
    const localFeedback = {
      id: `FDB-${Math.floor(610 + Math.random() * 380)}`,
      ...payload,
    };
    let created = localFeedback;
    try {
      created = await hotelApi.createFeedback(localFeedback);
    } catch {
      // Keep local fallback
    }
    set((state) => ({ feedbacks: [created, ...state.feedbacks] }));
    toast.success(`Saved guest feedback from ${created.guestName}.`);
  },

  updateFeedbackStatus: async (feedbackId, status) => {
    set((state) => ({
      feedbacks: state.feedbacks.map((f) =>
        f.id === feedbackId ? { ...f, status } : f
      ),
    }));
    hotelApi.updateFeedbackStatus(feedbackId, status).catch(() => {});
    toast.success(`Feedback ${feedbackId} marked ${status}.`);
  },
}));
