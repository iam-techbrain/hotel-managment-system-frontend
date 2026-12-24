import { create } from 'zustand';
import { toast } from 'sonner';
import { hotelApi, clearAuthToken } from '@/lib/api';

export const VALID_TABS = [
  'landing',
  'login',
  'dashboard',
  'rooms',
  'bookings',
  'analytics',
  'reports',
  'driver-allocation',
  'drivers',
  'dining',
  'dining-menu',
  'store-room',
  'staff',
  'complaints',
  'feedback',
  'dataflow',
  'users',
  'settings',
  'developer',
  'privacy-policy',
  'terms-and-conditions',
  'disclaimer',
  'refund-policy',
];

export function getTabFromPath() {
  try {
    const slug = window.location.pathname
      .replace(/^\/+|\/+$/g, '')
      .toLowerCase();
    if (!slug || slug === 'home') return 'landing';
    if (slug === 'admin' || slug === 'staff-login') return 'login';
    return VALID_TABS.includes(slug) ? slug : 'landing';
  } catch {
    return 'landing';
  }
}

export function isAdminUser(user) {
  return (
    user?.accountType === 'admin' ||
    /admin|owner/i.test(user?.role || '')
  );
}

export function isDeveloperUser(user) {
  return (
    user?.accountType === 'developer' ||
    String(user?.role || '').toLowerCase() === 'developer'
  );
}

function rememberTestPassword(id, email, password) {
  if (!password) return;
  try {
    const raw = localStorage.getItem('hotel_pms_test_passwords');
    const map = raw ? JSON.parse(raw) : {};
    if (id) map[id] = password;
    if (email) map[String(email).trim().toLowerCase()] = password;
    localStorage.setItem('hotel_pms_test_passwords', JSON.stringify(map));
  } catch {
    // Ignore storage error
  }
}

export function getStoredTestPassword(user) {
  if (!user) return '';
  try {
    const raw = localStorage.getItem('hotel_pms_test_passwords');
    const map = raw ? JSON.parse(raw) : {};
    const byId = user.id ? map[user.id] : '';
    const byEmail = user.email ? map[String(user.email).trim().toLowerCase()] : '';
    if (byId) return byId;
    if (byEmail) return byEmail;
  } catch {
    // Ignore storage error
  }
  const isAdm =
    user.accountType === 'admin' || /admin|owner/i.test(user.role || '');
  if (isAdm) return 'admin123';
  if (String(user.role || '').toLowerCase() === 'chef') return 'chef123';
  return '123456';
}

export function formatRoleLabel(role) {
  const raw = String(role || '').trim();
  if (!raw) return 'Staff';
  return raw
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

export function getAllowedTabs(user) {
  const legalTabs = [
    'privacy-policy',
    'terms-and-conditions',
    'disclaimer',
    'refund-policy',
  ];
  if (isDeveloperUser(user)) return ['developer'];
  if (isAdminUser(user)) return VALID_TABS.filter((t) => t !== 'developer');
  const role = (user?.role || '').toLowerCase();
  if (role === 'driver') {
    return ['drivers', 'staff', 'complaints', 'feedback', ...legalTabs];
  }
  if (role === 'chef') {
    return ['dining', 'dining-menu', 'store-room', 'staff', 'complaints', 'feedback', ...legalTabs];
  }
  if (role === 'waiter') {
    return ['dining', 'staff', 'complaints', 'feedback', ...legalTabs];
  }
  if (role === 'security') {
    return ['rooms', 'store-room', 'complaints', 'staff', 'feedback', ...legalTabs];
  }
  return VALID_TABS.filter(
    (t) => t !== 'settings' && t !== 'users' && t !== 'developer'
  );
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

function loadStoredUser() {
  try {
    const raw = sessionStorage.getItem('hotel_pms_user');
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore storage error
  }
  return DEFAULT_ADMIN_USER;
}

function loadStoredAuth() {
  try {
    return sessionStorage.getItem('hotel_pms_auth') === 'true';
  } catch {
    // Ignore storage error
  }
  return false;
}

const DEFAULT_PMS_SETTINGS = {
  autoOtaSync: true,
  defaultGst: true,
  notifications: true,
  checkoutTime: '11:00 AM',
  hotelName: 'Hotel Delta Dream',
  hotelCode: 'BLR-DD-042',
  hotelAddress: '120 Feet Road, Indiranagar, Bengaluru 560038',
  copyrightYear: '2026',
  copyrightText: 'All rights reserved.',
  developedBy: 'Digi Ritual',
  developedByUrl: '',
  roomAmenities: ['AC', 'TV', 'Fridge', 'Kettle', 'Locker', 'Wardrobe'],
};

function loadStoredSettings() {
  try {
    const raw = localStorage.getItem('hotel_pms_settings');
    if (raw) {
      return { ...DEFAULT_PMS_SETTINGS, ...JSON.parse(raw) };
    }
  } catch {
    // Ignore storage error
  }
  return DEFAULT_PMS_SETTINGS;
}

export const useHotelStore = create((set, get) => ({
  // Auth & User
  isAuthenticated: loadStoredAuth(),
  currentUser: loadStoredUser(),
  pmsSettings: loadStoredSettings(),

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
  publicAvailability: null,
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
  channels: [],
  storeItems: [],
  groupPayments: [],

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
    let nextTab = VALID_TABS.includes(tab) ? tab : 'landing';
    const { isAuthenticated, currentUser } = get();
    if (isAuthenticated && nextTab !== 'landing' && nextTab !== 'login') {
      const allowed = getAllowedTabs(currentUser);
      if (!allowed.includes(nextTab)) {
        nextTab =
          allowed.find((t) => t !== 'landing' && t !== 'login') || 'dashboard';
      }
    }
    set({ activeTab: nextTab });
    try {
      const targetPath = nextTab === 'landing' ? '/' : `/${nextTab}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    } catch {
      // Ignore history restriction
    }
  },

  syncTabFromUrl: () => {
    get().navigateToTab(getTabFromPath());
  },

  // Backend Hydration
  hydrateFromBackend: async ({ silent = false } = {}) => {
    if (!silent) {
      set({ isInitialLoading: true, apiError: '' });
    } else {
      set({ apiError: '' });
    }
    try {
      const authed = get().isAuthenticated;
      const [apiPublicAvailability, apiSettings, apiStaff] = await Promise.all([
        hotelApi.getPublicAvailability().catch(() => null),
        hotelApi.getSettings().catch(() => null),
        hotelApi.getStaff().catch(() => []),
      ]);

      const mergedSettings = apiSettings
        ? { ...DEFAULT_PMS_SETTINGS, ...apiSettings }
        : get().pmsSettings;
      if (apiSettings) {
        try {
          localStorage.setItem(
            'hotel_pms_settings',
            JSON.stringify(mergedSettings)
          );
        } catch {
          // Ignore storage error
        }
      }

      if (!authed) {
        set({
          publicAvailability: apiPublicAvailability,
          staff: Array.isArray(apiStaff) ? apiStaff : [],
          pmsSettings: mergedSettings,
        });
        return;
      }

      const [
        apiRooms,
        apiBookings,
        apiMonthlyAttendance,
        apiTrips,
        apiMenu,
        apiOrders,
        apiComplaints,
        apiFeedbacks,
        apiChannels,
        apiStoreItems,
        apiGroupPayments,
      ] = await Promise.all([
        hotelApi.getRooms(),
        hotelApi.getBookings(),
        hotelApi.getMonthlyAttendance(),
        hotelApi.getDriverTrips(),
        hotelApi.getMenuItems(),
        hotelApi.getOrders(),
        hotelApi.getComplaints(),
        hotelApi.getFeedbacks(),
        hotelApi.getChannels(),
        hotelApi.getStoreItems().catch(() => []),
        hotelApi.getGroupPayments().catch(() => []),
      ]);

      set({
        publicAvailability: apiPublicAvailability,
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
        channels: Array.isArray(apiChannels) ? apiChannels : [],
        storeItems: Array.isArray(apiStoreItems) ? apiStoreItems : [],
        groupPayments: Array.isArray(apiGroupPayments) ? apiGroupPayments : [],
        pmsSettings: mergedSettings,
      });
    } catch (err) {
      const msg =
        err?.message ||
        'Unable to connect to backend API. Check server & VITE_API_BASE_URL.';
      set({ apiError: msg });
      toast.error(`Backend API error: ${msg}`);
    } finally {
      if (!silent) {
        set({ isInitialLoading: false });
      }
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
    } catch (err) {
      const msg = err?.message || 'Invalid login credentials';
      const isNetworkError = /failed to fetch|networkerror|load failed/i.test(msg);
      if (!isNetworkError) {
        toast.error(msg);
        return { ok: false, error: msg };
      }
      // Allow local session fallback only when backend is unreachable
    }
    try {
      sessionStorage.setItem('hotel_pms_user', JSON.stringify(finalUser));
      sessionStorage.setItem('hotel_pms_auth', 'true');
    } catch {
      // Ignore storage error
    }
    const { activeTab } = get();
    const nextAllowed = getAllowedTabs(finalUser).filter(
      (t) => t !== 'landing' && t !== 'login'
    );
    const shouldRedirect =
      activeTab === 'landing' ||
      activeTab === 'login' ||
      !nextAllowed.includes(activeTab);
    const targetTab = shouldRedirect ? nextAllowed[0] || 'dashboard' : activeTab;

    set({
      currentUser: finalUser,
      isAuthenticated: true,
      activeTab: targetTab,
    });
    get().hydrateFromBackend();
    try {
      const targetPath = targetTab === 'landing' ? '/' : `/${targetTab}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    } catch {
      // Ignore history restriction
    }
    toast.success(`Signed in as ${finalUser.name} (${finalUser.role})`);
  },

  developerLogin: async ({ email, password }) => {
    try {
      const res = await hotelApi.developerLogin({ email, password });
      const devUser = res?.user || {
        id: 'DEV-01',
        name: 'Developer Console',
        email: email || 'dev@hoteldeltadream.in',
        role: 'developer',
        accountType: 'developer',
      };
      try {
        sessionStorage.setItem('hotel_pms_user', JSON.stringify(devUser));
        sessionStorage.setItem('hotel_pms_auth', 'true');
      } catch {
        // Ignore storage error
      }
      set({
        currentUser: devUser,
        isAuthenticated: true,
        activeTab: 'developer',
      });
      try {
        if (window.location.pathname !== '/developer') {
          window.history.pushState({}, '', '/developer');
        }
      } catch {
        // Ignore history restriction
      }
      toast.success('Signed in to Developer Console');
      return { ok: true };
    } catch (err) {
      const msg = err?.message || 'Invalid developer credentials';
      toast.error(msg);
      return { ok: false, error: msg };
    }
  },

  logout: () => {
    const wasDev = isDeveloperUser(get().currentUser);
    clearAuthToken();
    try {
      sessionStorage.removeItem('hotel_pms_user');
      sessionStorage.setItem('hotel_pms_auth', 'false');
    } catch {
      // Ignore storage error
    }
    get().navigateToTab(wasDev ? 'developer' : 'login');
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

  saveSettings: async (updatedSettings) => {
    const next = { ...DEFAULT_PMS_SETTINGS, ...updatedSettings };
    set({ pmsSettings: next });
    try {
      localStorage.setItem('hotel_pms_settings', JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
    try {
      await hotelApi.saveSettings(next);
    } catch {
      // Keep local update if offline
    }
    toast.success('Settings saved');
  },

  addStoreItem: async (payload) => {
    try {
      const created = await hotelApi.createStoreItem(payload);
      set((state) => ({
        storeItems: [created, ...state.storeItems],
      }));
      toast.success(`Added "${created.name}" to Store Room`);
    } catch (err) {
      toast.error(err?.message || 'Failed to add store item');
    }
  },

  updateStoreItem: async (id, updates) => {
    try {
      const updated = await hotelApi.updateStoreItem(id, updates);
      set((state) => ({
        storeItems: state.storeItems.map((it) =>
          it.id === id ? updated : it
        ),
      }));
      toast.success('Store item updated');
    } catch (err) {
      toast.error(err?.message || 'Failed to update store item');
    }
  },

  adjustStoreStock: async (id, delta) => {
    try {
      const updated = await hotelApi.adjustStoreStock(id, delta);
      set((state) => ({
        storeItems: state.storeItems.map((it) =>
          it.id === id ? updated : it
        ),
      }));
    } catch (err) {
      toast.error(err?.message || 'Failed to adjust stock');
    }
  },

  deleteStoreItem: async (item) => {
    try {
      await hotelApi.deleteStoreItem(item.id);
      set((state) => ({
        storeItems: state.storeItems.filter((it) => it.id !== item.id),
      }));
      toast.success(`Removed "${item.name}" from Store Room`);
    } catch (err) {
      toast.error(err?.message || 'Failed to remove store item');
    }
  },

  // Channel Distributor Actions (persisted in SQLite via /api/channels)
  addChannel: async ({
    name,
    commissionRate,
    color,
    apiBaseUrl = '',
    apiKey = '',
    webhookUrl = '',
    notes = '',
  }) => {
    const id =
      name
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, '_')
        .replace(/^_|_$/g, '') || `CH_${Date.now()}`;
    const payload = {
      id,
      label: name,
      commissionRate,
      color,
      apiBaseUrl,
      apiKey,
      webhookUrl,
      notes,
      active: true,
      isCustom: true,
    };
    let created = payload;
    try {
      created = await hotelApi.createChannel(payload);
    } catch (err) {
      toast.error(err?.message || 'Failed to save channel to database');
      return;
    }
    set((state) => ({ channels: [...state.channels, created] }));
  },

  updateChannel: async (id, patch) => {
    set((state) => ({
      channels: state.channels.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
    }));
    try {
      const updated = await hotelApi.updateChannel(id, patch);
      set((state) => ({
        channels: state.channels.map((c) => (c.id === id ? updated : c)),
      }));
    } catch (err) {
      toast.error(err?.message || 'Failed to update channel');
    }
  },

  toggleChannel: async (id) => {
    set((state) => ({
      channels: state.channels.map((c) =>
        c.id === id ? { ...c, active: c.active === false } : c
      ),
    }));
    try {
      const updated = await hotelApi.toggleChannel(id);
      set((state) => ({
        channels: state.channels.map((c) => (c.id === id ? updated : c)),
      }));
    } catch (err) {
      toast.error(err?.message || 'Failed to toggle channel');
    }
  },

  deleteChannel: async (id) => {
    set((state) => ({
      channels: state.channels.filter((c) => c.id !== id),
    }));
    try {
      await hotelApi.deleteChannel(id);
      toast.info('Channel removed.');
    } catch (err) {
      toast.error(err?.message || 'Failed to delete channel');
    }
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

  togglePaymentStatus: (bookingId, paymentDetails = {}) => {
    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              paymentStatus: 'Paid',
              paymentMode: paymentDetails.paymentMode || b.paymentMode || 'Cash',
              transactionId:
                paymentDetails.transactionId !== undefined
                  ? paymentDetails.transactionId
                  : b.transactionId || '',
            }
          : b
      ),
    }));
    hotelApi.payBooking(bookingId, paymentDetails).catch(() => {});
    toast.success(`Payment settled for booking #${bookingId}.`);
  },

  createBulkBooking: async (payload) => {
    const res = await hotelApi.createBulkBooking(payload);
    const createdBookings = Array.isArray(res?.bookings) ? res.bookings : [];
    const bookedNums = new Set(createdBookings.map((b) => b.roomNumber));

    set((state) => ({
      bookings: [...createdBookings, ...state.bookings],
      groupPayments: res?.initialPayment
        ? [res.initialPayment, ...state.groupPayments]
        : state.groupPayments,
      rooms: state.rooms.map((r) => {
        if (!bookedNums.has(r.number)) return r;
        const match = createdBookings.find((b) => b.roomNumber === r.number);
        return {
          ...r,
          status: match?.status === 'Confirmed' ? 'Reserved' : 'Occupied',
          housekeepingNote: `${res.groupName} (${res.groupId})`,
        };
      }),
    }));

    toast.success(
      `Bulk booking created: ${createdBookings.length} rooms (${res.groupId})`
    );
    return res;
  },

  addGroupPayment: async (payload) => {
    const created = await hotelApi.addGroupPayment(payload);
    set((state) => ({
      groupPayments: [created, ...state.groupPayments],
    }));
    toast.success(`Group payment ₹${created.amount} recorded (${created.paymentMode})`);
    return created;
  },

  updateGroupStatus: async (groupId, payload) => {
    const updatedRows = await hotelApi.updateGroupStatus(groupId, payload);
    const byId = new Map(updatedRows.map((b) => [b.id, b]));
    const byRoom = new Map(updatedRows.map((b) => [b.roomNumber, b]));

    set((state) => ({
      bookings: state.bookings.map((b) => byId.get(b.id) || b),
      rooms: state.rooms.map((r) => {
        const match = byRoom.get(r.number);
        if (!match) return r;
        if (payload.status === 'Checked-In') {
          return { ...r, status: 'Occupied', housekeepingNote: `Group Checked-In: ${match.groupName || match.guestName}` };
        }
        if (payload.status === 'Checked-Out') {
          return { ...r, status: 'Cleaning/Maintenance', housekeepingNote: 'Group checkout complete — housekeeping queued' };
        }
        return r;
      }),
    }));

    toast.success(`Group ${groupId} updated`);
    return updatedRows;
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
    const targetStatus = payload.status || 'Checked-In';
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
      paymentMode: payload.paymentMode || 'Cash',
      transactionId: payload.transactionId || '',
      companyName: payload.companyName || '',
      companyGstin: payload.companyGstin || '',
      status: targetStatus,
      notes:
        payload.notes || `Created via Front Desk (${payload.sourceLabel})`,
    };

    let createdBooking = localBooking;
    try {
      createdBooking = await hotelApi.createBooking(localBooking);
    } catch {
      // Keep optimistic local booking when running offline
    }

    const shouldUpdateLiveRoomStatus =
      targetStatus === 'Checked-In' ||
      (targetStatus === 'Confirmed' && payload.checkIn <= TODAY_ISO);

    set((state) => ({
      bookings: [createdBooking, ...state.bookings],
      rooms: shouldUpdateLiveRoomStatus
        ? state.rooms.map((r) =>
            r.number === payload.roomNumber
              ? {
                  ...r,
                  status: targetStatus === 'Confirmed' ? 'Reserved' : 'Occupied',
                  housekeepingNote:
                    targetStatus === 'Confirmed'
                      ? `Reserved for ${payload.guestName}`
                      : `Occupied by ${payload.guestName}`,
                }
              : r
          )
        : state.rooms,
      preselectedRoomForBooking: '',
    }));
    toast.success(
      targetStatus === 'Confirmed'
        ? `Reservation confirmed! Room ${payload.roomNumber} is Reserved for ${payload.guestName}.`
        : `Walk-in confirmed! Room ${payload.roomNumber} is now Occupied by ${payload.guestName}.`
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
    const isHall = targetRoom?.type === 'Hall';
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
    if (payload?.password) {
      rememberTestPassword(memberOnly.id, memberOnly.email, payload.password);
    }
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

  updateDiningOrderStatus: async (
    orderId,
    status,
    paymentStatus,
    paymentMode,
    transactionId
  ) => {
    set((state) => ({
      diningOrders: state.diningOrders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: status || o.status,
              paymentStatus: paymentStatus || o.paymentStatus,
              paymentMode:
                paymentMode !== undefined ? paymentMode : o.paymentMode || 'Cash',
              transactionId:
                transactionId !== undefined
                  ? transactionId
                  : o.transactionId || '',
            }
          : o
      ),
    }));
    hotelApi
      .updateOrderStatus(
        orderId,
        status,
        paymentStatus,
        paymentMode,
        transactionId
      )
      .catch(() => {});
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

  // Admin Full-Edit Actions
  updateRoom: async (number, patch) => {
    set((state) => ({
      rooms: state.rooms.map((r) =>
        r.number === number ? { ...r, ...patch } : r
      ),
    }));
    try {
      const updated = await hotelApi.updateRoom(number, patch);
      set((state) => ({
        rooms: state.rooms.map((r) => (r.number === number ? updated : r)),
      }));
    } catch {
      // Keep optimistic update
    }
    toast.success(`Room / Hall ${number} updated.`);
  },

  updateBooking: async (id, patch) => {
    const existing = get().bookings.find((b) => b.id === id);
    const nextCheckIn = patch.checkIn ?? existing?.checkIn;
    const nextCheckOut = patch.checkOut ?? existing?.checkOut;
    let nextNights = patch.nights ?? existing?.nights ?? 1;
    if (nextCheckIn && nextCheckOut) {
      const diff = Math.round(
        (new Date(`${nextCheckOut}T00:00:00`) -
          new Date(`${nextCheckIn}T00:00:00`)) /
          (1000 * 60 * 60 * 24)
      );
      nextNights = diff > 0 ? diff : 1;
    }
    const finalPatch = { ...patch, nights: nextNights };

    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === id ? { ...b, ...finalPatch } : b
      ),
    }));
    try {
      const updated = await hotelApi.updateBooking(id, finalPatch);
      set((state) => ({
        bookings: state.bookings.map((b) => (b.id === id ? updated : b)),
      }));
    } catch {
      // Keep optimistic update
    }
    toast.success(`Booking #${id} updated.`);
  },

  updateStaff: async (id, patch) => {
    set((state) => ({
      staff: state.staff.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
    if (patch?.password) {
      const targetUser = get().staff.find((s) => s.id === id);
      rememberTestPassword(id, patch.email || targetUser?.email, patch.password);
    }
    try {
      const updated = await hotelApi.updateStaff(id, patch);
      set((state) => ({
        staff: state.staff.map((s) => (s.id === id ? updated : s)),
      }));
    } catch {
      // Keep optimistic update
    }
    toast.success('Staff member updated.');
  },

  updateDriverTrip: async (id, patch) => {
    set((state) => ({
      driverTrips: state.driverTrips.map((t) =>
        t.id === id ? { ...t, ...patch } : t
      ),
    }));
    try {
      const updated = await hotelApi.updateDriverTrip(id, patch);
      set((state) => ({
        driverTrips: state.driverTrips.map((t) => (t.id === id ? updated : t)),
      }));
    } catch {
      // Keep optimistic update
    }
    toast.success(`Trip ${id} updated.`);
  },

  updateMenuItem: async (id, patch) => {
    set((state) => ({
      menuItems: state.menuItems.map((m) =>
        m.id === id ? { ...m, ...patch } : m
      ),
    }));
    try {
      const updated = await hotelApi.updateMenuItem(id, patch);
      set((state) => ({
        menuItems: state.menuItems.map((m) => (m.id === id ? updated : m)),
      }));
    } catch {
      // Keep optimistic update
    }
    toast.success('Menu item updated.');
  },

  updateDiningOrder: async (id, patch) => {
    set((state) => ({
      diningOrders: state.diningOrders.map((o) =>
        o.id === id ? { ...o, ...patch } : o
      ),
    }));
    try {
      const updated = await hotelApi.updateOrder(id, patch);
      set((state) => ({
        diningOrders: state.diningOrders.map((o) => (o.id === id ? updated : o)),
      }));
    } catch {
      // Keep optimistic update
    }
    toast.success(`Order ${id} updated.`);
  },

  updateComplaint: async (id, patch) => {
    set((state) => ({
      complaints: state.complaints.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
    }));
    try {
      const updated = await hotelApi.updateComplaint(id, patch);
      set((state) => ({
        complaints: state.complaints.map((c) => (c.id === id ? updated : c)),
      }));
    } catch {
      // Keep optimistic update
    }
    toast.success(`Complaint ${id} updated.`);
  },

  updateFeedback: async (id, patch) => {
    set((state) => ({
      feedbacks: state.feedbacks.map((f) =>
        f.id === id ? { ...f, ...patch } : f
      ),
    }));
    try {
      const updated = await hotelApi.updateFeedback(id, patch);
      set((state) => ({
        feedbacks: state.feedbacks.map((f) => (f.id === id ? updated : f)),
      }));
    } catch {
      // Keep optimistic update
    }
    toast.success(`Feedback ${id} updated.`);
  },

  deleteRoom: async (number) => {
    const { bookings, diningOrders } = get();
    const hasBooking = bookings.some((b) => b.roomNumber === number);
    const hasOrder = diningOrders.some((o) => o.roomNumber === number);
    if (hasBooking || hasOrder) {
      toast.error(
        `Cannot delete Room ${number}: it has existing bookings or cafeteria orders.`
      );
      return false;
    }
    try {
      await hotelApi.deleteRoom(number);
      set((state) => ({
        rooms: state.rooms.filter((r) => r.number !== number),
      }));
      toast.success(`Room ${number} deleted.`);
      return true;
    } catch (err) {
      toast.error(err?.message || `Failed to delete Room ${number}.`);
      return false;
    }
  },

  deleteBooking: async (id) => {
    const { bookings, driverTrips, diningOrders } = get();
    const existing = bookings.find((b) => b.id === id);
    const hasLinkedTrip = driverTrips.some((t) => t.bookingId === id);
    const hasLinkedOrder = diningOrders.some((o) => o.bookingId === id);
    if (
      existing?.hasDriver ||
      existing?.hasCanteen ||
      hasLinkedTrip ||
      hasLinkedOrder
    ) {
      toast.error(
        `Cannot delete Booking #${id}: it has linked driver trips or cafeteria orders. Delete them first.`
      );
      return false;
    }
    try {
      await hotelApi.deleteBooking(id);
    } catch (err) {
      if (!/failed to fetch|networkerror/i.test(err?.message || '')) {
        toast.error(err?.message || 'Failed to delete booking.');
        return false;
      }
    }
    set((state) => {
      const nextBookings = state.bookings.filter((b) => b.id !== id);
      const stillActive =
        existing &&
        nextBookings.some(
          (b) =>
            b.roomNumber === existing.roomNumber &&
            (b.status === 'Checked-In' || b.status === 'Confirmed')
        );
      return {
        bookings: nextBookings,
        rooms:
          existing && !stillActive
            ? state.rooms.map((r) =>
                r.number === existing.roomNumber
                  ? {
                      ...r,
                      status: 'Available',
                      housekeepingNote: 'Released after booking deletion',
                    }
                  : r
              )
            : state.rooms,
      };
    });
    toast.success(`Booking #${id} deleted.`);
    return true;
  },

  deleteStaff: async (id) => {
    try {
      await hotelApi.deleteStaff(id);
    } catch (err) {
      if (!/failed to fetch|networkerror/i.test(err?.message || '')) {
        toast.error(err?.message || 'Cannot delete this user.');
        return false;
      }
    }
    set((state) => ({
      staff: state.staff.filter((s) => s.id !== id),
      monthlyAttendance: state.monthlyAttendance.filter(
        (m) => m.staffId !== id
      ),
    }));
    toast.success('User deleted.');
    return true;
  },

  deleteDriverTrip: async (id) => {
    try {
      await hotelApi.deleteDriverTrip(id);
    } catch {
      // Keep optimistic delete when offline
    }
    set((state) => ({
      driverTrips: state.driverTrips.filter((t) => t.id !== id),
    }));
    toast.success('Driver dispatch deleted.');
    return true;
  },

  deleteMenuItem: async (id) => {
    try {
      await hotelApi.deleteMenuItem(id);
    } catch {
      // Keep optimistic delete when offline
    }
    set((state) => ({
      menuItems: state.menuItems.filter((m) => m.id !== id),
    }));
    toast.success('Menu item deleted.');
    return true;
  },

  deleteDiningOrder: async (id) => {
    try {
      await hotelApi.deleteOrder(id);
    } catch {
      // Keep optimistic delete when offline
    }
    set((state) => ({
      diningOrders: state.diningOrders.filter((o) => o.id !== id),
    }));
    toast.success('Cafeteria order deleted.');
    return true;
  },
}));
