import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { CHANNELS } from '@/data/mockHotelData';
import { hotelApi, clearAuthToken } from '@/lib/api';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import AppSidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import DashboardOverview from '@/components/DashboardOverview';
import RoomGrid from '@/components/RoomGrid';
import RoomDetailDrawer from '@/components/RoomDetailDrawer';
import BookingsTable from '@/components/BookingsTable';
import AnalyticsReports from '@/components/AnalyticsReports';
import DriverDispatchView from '@/components/DriverDispatchView';
import CafeteriaDiningView from '@/components/CafeteriaDiningView';
import StaffAttendanceView from '@/components/StaffAttendanceView';
import ComplaintsView from '@/components/ComplaintsView';
import GuestFeedbackView from '@/components/GuestFeedbackView';
import DataFlowView from '@/components/DataFlowView';
import SettingsView from '@/components/SettingsView';
import NewBookingModal from '@/components/NewBookingModal';
import RoomInvoiceModal from '@/components/RoomInvoiceModal';
import Footer from '@/components/Footer';
import LoginScreen from '@/components/LoginScreen';
import {
  ProfileDialog,
  SettingsDialog,
} from '@/components/UserAccountDialogs';

const VALID_TABS = [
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

function getTabFromPath() {
  try {
    const slug = window.location.pathname
      .replace(/^\/+|\/+$/g, '')
      .toLowerCase();
    return VALID_TABS.includes(slug) ? slug : 'dashboard';
  } catch {
    return 'dashboard';
  }
}

const DEFAULT_CHANNEL_LIST = Object.values(CHANNELS).map((ch) => ({
  id: ch.id,
  label: ch.name,
  commissionRate: ch.commissionRate,
  color: ch.accentColor,
  active: true,
  isCustom: false,
}));

function loadStoredChannels() {
  try {
    const raw = localStorage.getItem('hotel_pms_channels');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_CHANNEL_LIST;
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

function getAllowedTabs(user, isAdmin) {
  if (isAdmin) return VALID_TABS;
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
  // Front Desk / Manager / general staff
  return VALID_TABS.filter((t) => t !== 'settings');
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [currentUser, setCurrentUser] = useState(loadStoredUser);
  const isAdmin =
    currentUser?.accountType === 'admin' ||
    /admin|owner/i.test(currentUser?.role || '');
  const allowedTabs = useMemo(
    () => getAllowedTabs(currentUser, isAdmin),
    [currentUser, isAdmin]
  );
  const [pmsSettings, setPmsSettings] = useState({
    autoOtaSync: true,
    defaultGst: true,
    notifications: true,
    checkoutTime: '11:00 AM',
  });
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(getTabFromPath);
  const [channels, setChannels] = useState(loadStoredChannels);

  const navigateToTab = useCallback((tab) => {
    const nextTab = VALID_TABS.includes(tab) ? tab : 'dashboard';
    setActiveTab(nextTab);
    try {
      const targetPath = nextTab === 'dashboard' ? '/' : `/${nextTab}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    } catch {
      // Ignore history restriction
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setActiveTab(getTabFromPath());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('hotel_pms_channels', JSON.stringify(channels));
    } catch {
      // Ignore storage errors
    }
  }, [channels]);

  const handleAddChannel = ({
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
    setChannels((prev) => [
      ...prev,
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
    ]);
  };

  const handleUpdateChannel = (id, patch) => {
    setChannels((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...patch } : c))
    );
  };

  const handleToggleChannel = (id) => {
    setChannels((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, active: c.active === false } : c
      )
    );
  };

  const handleDeleteChannel = (id) => {
    setChannels((prev) => prev.filter((c) => c.id !== id));
  };
  const [dateFilter, setDateFilter] = useState('today');
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  const [rooms, setRooms] = useState([]);
  const [customFloors, setCustomFloors] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [staff, setStaff] = useState([]);
  const [monthlyAttendance, setMonthlyAttendance] = useState([]);
  const [driverTrips, setDriverTrips] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [diningOrders, setDiningOrders] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);

  const [selectedRoomNumber, setSelectedRoomNumber] = useState(null);
  const [isNewBookingOpen, setIsNewBookingOpen] = useState(false);
  const [bookingModalMode, setBookingModalMode] = useState('room');
  const [preselectedRoomForBooking, setPreselectedRoomForBooking] =
    useState('');
  const [invoiceBookingId, setInvoiceBookingId] = useState(null);

  const hydrateFromBackend = useCallback(async () => {
    setIsInitialLoading(true);
    setApiError('');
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

      setRooms(Array.isArray(apiRooms) ? apiRooms : []);
      setBookings(Array.isArray(apiBookings) ? apiBookings : []);
      setStaff(Array.isArray(apiStaff) ? apiStaff : []);
      setMonthlyAttendance(
        Array.isArray(apiMonthlyAttendance) ? apiMonthlyAttendance : []
      );
      setDriverTrips(Array.isArray(apiTrips) ? apiTrips : []);
      setMenuItems(Array.isArray(apiMenu) ? apiMenu : []);
      setDiningOrders(Array.isArray(apiOrders) ? apiOrders : []);
      setComplaints(Array.isArray(apiComplaints) ? apiComplaints : []);
      setFeedbacks(Array.isArray(apiFeedbacks) ? apiFeedbacks : []);
    } catch (err) {
      const msg =
        err?.message || 'Unable to connect to backend API. Check server & VITE_API_BASE_URL.';
      setApiError(msg);
      toast.error(`Backend API error: ${msg}`);
    } finally {
      setIsInitialLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrateFromBackend();
  }, [hydrateFromBackend]);

  const availableRooms = useMemo(
    () => rooms.filter((r) => r.status === 'Available' && r.type !== 'Hall'),
    [rooms]
  );

  const hallRooms = useMemo(
    () => rooms.filter((r) => r.type === 'Hall'),
    [rooms]
  );

  const activeBookingsCount = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.status === 'Confirmed' ||
          b.status === 'Checked-In' ||
          b.status === 'Booked'
      ).length,
    [bookings]
  );

  const selectedRoom = useMemo(
    () => rooms.find((r) => r.number === selectedRoomNumber) || null,
    [rooms, selectedRoomNumber]
  );

  const selectedRoomBooking = useMemo(() => {
    if (!selectedRoomNumber) return null;
    const matches = bookings.filter(
      (b) =>
        b.roomNumber === selectedRoomNumber &&
        (b.status === 'Checked-In' ||
          b.status === 'Confirmed' ||
          b.status === 'Booked')
    );
    return (
      matches.find((b) => b.status === 'Checked-In' || b.status === 'Booked') ||
      matches[0] ||
      null
    );
  }, [bookings, selectedRoomNumber]);

  const invoiceBooking = useMemo(
    () => bookings.find((b) => b.id === invoiceBookingId) || null,
    [bookings, invoiceBookingId]
  );

  const invoiceRoom = useMemo(
    () =>
      invoiceBooking
        ? rooms.find((r) => r.number === invoiceBooking.roomNumber) || null
        : null,
    [rooms, invoiceBooking]
  );

  const handleCheckIn = (bookingId) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, status: 'Checked-In' } : b
      )
    );
    setRooms((prev) =>
      prev.map((r) =>
        r.number === target.roomNumber
          ? {
              ...r,
              status: 'Occupied',
              housekeepingNote: `Checked in: ${target.guestName}`,
            }
          : r
      )
    );
    hotelApi.checkInBooking(bookingId).catch(() => {});
    toast.success(
      `Checked in ${target.guestName} to Room ${target.roomNumber}. OTA inventory updated.`
    );
  };

  const handleCheckOut = (bookingId) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? { ...b, status: 'Checked-Out', paymentStatus: 'Paid' }
          : b
      )
    );
    setRooms((prev) =>
      prev.map((r) =>
        r.number === target.roomNumber
          ? {
              ...r,
              status: 'Cleaning/Maintenance',
              housekeepingNote: 'Checkout complete — housekeeping queued',
            }
          : r
      )
    );
    hotelApi.checkOutBooking(bookingId).catch(() => {});
    toast.success(
      `Room ${target.roomNumber} checked out (${target.guestName}) & marked for Cleaning.`
    );
  };

  const handleCancelBooking = (bookingId) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, status: 'Cancelled' } : b
      )
    );
    setRooms((prev) =>
      prev.map((r) =>
        r.number === target.roomNumber && r.status === 'Reserved'
          ? {
              ...r,
              status: 'Available',
              housekeepingNote: 'Released from cancelled reservation',
            }
          : r
      )
    );
    hotelApi.cancelBooking(bookingId).catch(() => {});
    toast.info(
      `Booking #${target.id} cancelled. Room ${target.roomNumber} released.`
    );
  };

  const handleMarkAvailable = (roomNumber) => {
    setRooms((prev) =>
      prev.map((r) =>
        r.number === roomNumber
          ? {
              ...r,
              status: 'Available',
              housekeepingNote: 'Inspected & ready for check-in',
            }
          : r
      )
    );
    hotelApi
      .updateRoomStatus(roomNumber, 'Available', 'Inspected & ready for check-in')
      .catch(() => {});
    toast.success(
      `Room ${roomNumber} is now Available and synced across all OTA channels.`
    );
  };

  const handleMarkCleaning = (roomNumber) => {
    setRooms((prev) =>
      prev.map((r) =>
        r.number === roomNumber
          ? {
              ...r,
              status: 'Cleaning/Maintenance',
              housekeepingNote: 'Scheduled maintenance / housekeeping',
            }
          : r
      )
    );
    setSelectedRoomNumber(null);
    hotelApi
      .updateRoomStatus(
        roomNumber,
        'Cleaning/Maintenance',
        'Scheduled maintenance / housekeeping'
      )
      .catch(() => {});
    toast.info(`Room ${roomNumber} moved to Cleaning / Maintenance.`);
  };

  const handleTogglePaymentStatus = (bookingId) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, paymentStatus: 'Paid' } : b
      )
    );
    hotelApi.payBooking(bookingId).catch(() => {});
    toast.success(`Payment settled for booking #${bookingId}.`);
  };

  const handleCreateWalkInBooking = async (payload) => {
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

    setBookings((prev) => [createdBooking, ...prev]);
    setRooms((prev) =>
      prev.map((r) =>
        r.number === payload.roomNumber
          ? {
              ...r,
              status: 'Occupied',
              housekeepingNote: `Occupied by ${payload.guestName}`,
            }
          : r
      )
    );
    setPreselectedRoomForBooking('');
    toast.success(
      `Walk-in confirmed! Room ${payload.roomNumber} is now Occupied by ${payload.guestName}.`
    );
  };

  const handleCreateHallBooking = async (payload) => {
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

    setBookings((prev) => [createdBooking, ...prev]);
    setRooms((prev) =>
      prev.map((r) =>
        r.number === targetHallNum
          ? {
              ...r,
              status: payload.eventDate === '2026-12-04' ? 'Occupied' : 'Reserved',
              housekeepingNote: `${payload.eventName} (${payload.timeSlot})`,
            }
          : r
      )
    );
    toast.success(
      `Hall (Room ${targetHallNum}) booked for "${payload.eventName}" (${payload.eventType})!`
    );
  };

  const handleAddFloor = (floorName) => {
    const trimmed = String(floorName || '').trim();
    if (!trimmed) return;
    setCustomFloors((prev) =>
      prev.includes(trimmed) ? prev : [...prev, trimmed]
    );
    toast.success(`Floor "${trimmed}" added to filter & room options.`);
  };

  const handleCreateRoom = async (payload) => {
    const cleanNum = String(payload.number || '').trim();
    if (rooms.some((r) => r.number === cleanNum)) {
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
      // Keep optimistic local room when offline
    }

    setRooms((prev) =>
      [...prev, created].sort((a, b) => a.number.localeCompare(b.number))
    );
    setCustomFloors((prev) =>
      prev.includes(created.floor) ? prev : [...prev, created.floor]
    );
    toast.success(
      `${created.type === 'Hall' ? 'Banquet Hall' : 'Room'} ${created.number} added on ${created.floor}.`
    );
    return true;
  };

  const handleOpenBookFromDrawer = (roomNumber) => {
    setSelectedRoomNumber(null);
    const targetRoom = rooms.find((r) => r.number === roomNumber);
    const isHall = targetRoom?.type === 'Hall' || roomNumber === '101';
    setBookingModalMode(isHall ? 'hall' : 'room');
    setPreselectedRoomForBooking(roomNumber);
    setIsNewBookingOpen(true);
  };

  const handleOpenHallBooking = (hallRoomNumber = '') => {
    setBookingModalMode('hall');
    setPreselectedRoomForBooking(
      typeof hallRoomNumber === 'string' ? hallRoomNumber : ''
    );
    setIsNewBookingOpen(true);
  };

  const handleLogout = () => {
    clearAuthToken();
    try {
      sessionStorage.removeItem('hotel_pms_user');
    } catch {
      // Ignore storage error
    }
    setSelectedRoomNumber(null);
    setIsNewBookingOpen(false);
    setInvoiceBookingId(null);
    setIsProfileOpen(false);
    setIsSettingsOpen(false);
    setIsAuthenticated(false);
  };

  const handleLogin = async (user) => {
    let finalUser = user;
    try {
      const res = await hotelApi.login(user);
      if (res?.user) {
        finalUser = { ...user, ...res.user };
      }
    } catch {
      // Allow local session fallback when backend is unreachable
    }
    setCurrentUser(finalUser);
    try {
      sessionStorage.setItem('hotel_pms_user', JSON.stringify(finalUser));
    } catch {
      // Ignore storage error
    }
    const loggedInAsAdmin =
      finalUser?.accountType === 'admin' ||
      /admin|owner/i.test(finalUser?.role || '');
    const nextAllowed = getAllowedTabs(finalUser, loggedInAsAdmin);
    if (!nextAllowed.includes(activeTab)) {
      navigateToTab(nextAllowed[0] || 'dashboard');
    }
    setIsAuthenticated(true);
    toast.success(`Signed in as ${finalUser.name} (${finalUser.role})`);
  };

  const handleSaveProfile = (updatedUser) => {
    setCurrentUser(updatedUser);
    toast.success(`Profile updated for ${updatedUser.name}`);
  };

  const handleSaveSettings = (updatedSettings) => {
    setPmsSettings(updatedSettings);
    toast.success('PMS settings saved');
  };

  // --- Staff & Attendance Handlers ---
  const handleAddStaff = async (payload) => {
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
    setStaff((prev) => [...prev, memberOnly]);
    if (monthlyRecord) {
      setMonthlyAttendance((prev) => [...prev, monthlyRecord]);
    } else {
      const dateStr = memberOnly.attendanceDate || '2026-12-04';
      const month = dateStr.slice(0, 7);
      const day = dateStr.slice(8, 10);
      const st = memberOnly.attendanceStatus || 'Present';
      setMonthlyAttendance((prev) => [
        ...prev,
        {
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
        },
      ]);
    }
    toast.success(`Added ${created.name} (${created.role}) to staff directory.`);
  };

  const handleUpdateStaffAttendance = async (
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

    if (dateStr === '2026-12-04') {
      setStaff((prev) =>
        prev.map((m) =>
          m.id === staffId
            ? {
                ...m,
                attendanceStatus,
                attendanceDate: dateStr,
                checkInTime: timeStr || '',
              }
            : m
        )
      );
    }

    setMonthlyAttendance((prev) => {
      const existingIdx = prev.findIndex(
        (r) => r.staffId === staffId && r.month === month
      );
      const nextRecords = {
        ...(existingIdx >= 0 ? prev[existingIdx].records : {}),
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
      if (existingIdx >= 0) {
        return prev.map((row, idx) => (idx === existingIdx ? updatedRow : row));
      }
      return [...prev, updatedRow];
    });

    hotelApi
      .updateStaffAttendance(staffId, attendanceStatus, timeStr, dateStr)
      .catch(() => {});
    toast.success(`Marked ${attendanceStatus} for ${dateStr}.`);
  };

  // --- Driver Dispatch Handlers ---
  const handleCreateDriverTrip = async (payload) => {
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
    setDriverTrips((prev) => [created, ...prev]);
    toast.success(
      `Dispatched ${created.driverName} for Room ${created.roomNumber} (${created.guestName}).`
    );
  };

  const handleUpdateDriverTripStatus = async (tripId, status) => {
    setDriverTrips((prev) =>
      prev.map((t) => (t.id === tripId ? { ...t, status } : t))
    );
    hotelApi.updateDriverTripStatus(tripId, status).catch(() => {});
    toast.success(`Trip ${tripId} marked ${status}.`);
  };

  // --- Cafeteria & Dining Handlers ---
  const handleAddMenuItem = async (payload) => {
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
    setMenuItems((prev) => [...prev, created]);
    toast.success(`Added "${created.name}" to restaurant menu.`);
  };

  const handleToggleMenuItem = async (menuId) => {
    setMenuItems((prev) =>
      prev.map((m) => (m.id === menuId ? { ...m, available: !m.available } : m))
    );
    hotelApi.toggleMenuItem(menuId).catch(() => {});
    toast.info('Menu availability updated.');
  };

  const handleCreateDiningOrder = async (payload) => {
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
    setDiningOrders((prev) => [created, ...prev]);
    toast.success(`Order ${created.id} sent to kitchen (${created.orderFor}).`);
  };

  const handleUpdateDiningOrderStatus = async (orderId, status, paymentStatus) => {
    setDiningOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: status || o.status,
              paymentStatus: paymentStatus || o.paymentStatus,
            }
          : o
      )
    );
    hotelApi.updateOrderStatus(orderId, status, paymentStatus).catch(() => {});
    toast.success(`Order ${orderId} updated.`);
  };

  // --- Complaints & Issues Handlers ---
  const handleCreateComplaint = async (payload) => {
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
    setComplaints((prev) => [created, ...prev]);
    toast.success(`Logged issue ${created.id} for ${created.roomNumber}.`);
  };

  const handleUpdateComplaintStatus = async (
    complaintId,
    status,
    resolutionNote,
    assignedTo
  ) => {
    setComplaints((prev) =>
      prev.map((c) =>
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
      )
    );
    hotelApi
      .updateComplaintStatus(complaintId, status, resolutionNote, assignedTo)
      .catch(() => {});
    toast.success(`Complaint ${complaintId} marked ${status}.`);
  };

  // --- Guest Feedback Handlers ---
  const handleCreateFeedback = async (payload) => {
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
    setFeedbacks((prev) => [created, ...prev]);
    toast.success(`Saved guest feedback from ${created.guestName}.`);
  };

  const handleUpdateFeedbackStatus = async (feedbackId, status) => {
    setFeedbacks((prev) =>
      prev.map((f) => (f.id === feedbackId ? { ...f, status } : f))
    );
    hotelApi.updateFeedbackStatus(feedbackId, status).catch(() => {});
    toast.success(`Feedback ${feedbackId} marked ${status}.`);
  };

  const activeTripsCount = useMemo(
    () =>
      driverTrips.filter(
        (t) => t.status === 'En Route' || t.status === 'Picked Up'
      ).length,
    [driverTrips]
  );

  const activeOrdersCount = useMemo(
    () =>
      diningOrders.filter(
        (o) => o.status === 'Pending' || o.status === 'Preparing'
      ).length,
    [diningOrders]
  );

  const presentStaffCount = useMemo(
    () => staff.filter((s) => s.attendanceStatus === 'Present').length,
    [staff]
  );

  const openComplaintsCount = useMemo(
    () => complaints.filter((c) => c.status !== 'Resolved').length,
    [complaints]
  );

  if (!isAuthenticated) {
    return <LoginScreen onLogin={handleLogin} staffList={staff} />;
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <AppSidebar
        isAdmin={isAdmin}
        allowedTabs={allowedTabs}
        activeTab={activeTab}
        onSelectTab={navigateToTab}
        availableRoomsCount={availableRooms.length}
        activeBookingsCount={activeBookingsCount}
        activeTripsCount={activeTripsCount}
        activeOrdersCount={activeOrdersCount}
        presentStaffCount={presentStaffCount}
        openComplaintsCount={openComplaintsCount}
        currentUser={currentUser}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenSettings={() => navigateToTab('settings')}
        onLogout={handleLogout}
      />

      <SidebarInset className="min-h-svh min-w-0">
        <Header
          isAdmin={isAdmin}
          activeTab={activeTab}
          dateFilter={dateFilter}
          onChangeDateFilter={setDateFilter}
          onOpenNewBooking={() => {
            setBookingModalMode('room');
            setPreselectedRoomForBooking('');
            setIsNewBookingOpen(true);
          }}
          currentUser={currentUser}
          onOpenProfile={() => setIsProfileOpen(true)}
          onOpenSettings={() => navigateToTab('settings')}
          onLogout={handleLogout}
        />

        <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {apiError && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              <div className="flex items-center gap-2">
                <AlertCircle className="size-4 shrink-0" />
                <span>
                  Backend API se data load nahi ho paya ({apiError}). Contabo server aur{' '}
                  <code className="rounded bg-background/60 px-1 py-0.5 font-mono text-xs">
                    VITE_API_BASE_URL
                  </code>{' '}
                  check karein.
                </span>
              </div>
              <button
                type="button"
                onClick={hydrateFromBackend}
                className="inline-flex items-center gap-1.5 rounded-md border border-destructive/40 bg-background px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted"
              >
                <RefreshCw className="size-3" />
                Retry
              </button>
            </div>
          )}

          {activeTab === 'dashboard' && (
            <DashboardOverview
              rooms={rooms}
              bookings={bookings}
              dateFilter={dateFilter}
              isLoading={isInitialLoading}
              onCheckIn={handleCheckIn}
              onCheckOut={handleCheckOut}
              onNavigateTab={navigateToTab}
              onSelectRoomByNumber={(roomNum) =>
                setSelectedRoomNumber(roomNum)
              }
            />
          )}

          {activeTab === 'rooms' && (
            <RoomGrid
              rooms={rooms}
              bookings={bookings}
              customFloors={customFloors}
              onSelectRoom={(room) => setSelectedRoomNumber(room.number)}
              onOpenHallBooking={handleOpenHallBooking}
              onAddRoom={isAdmin ? handleCreateRoom : undefined}
              onAddFloor={isAdmin ? handleAddFloor : undefined}
            />
          )}

          {activeTab === 'bookings' && (
            <BookingsTable
              bookings={bookings}
              onCheckIn={handleCheckIn}
              onCheckOut={handleCheckOut}
              onCancelBooking={handleCancelBooking}
              onMarkRoomPaid={handleTogglePaymentStatus}
              onSelectRoomByNumber={(roomNum) =>
                setSelectedRoomNumber(roomNum)
              }
              onGenerateBill={(bookingId) => setInvoiceBookingId(bookingId)}
              onOpenHallBooking={handleOpenHallBooking}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsReports rooms={rooms} bookings={bookings} />
          )}

          {activeTab === 'drivers' && (
            <DriverDispatchView
              trips={driverTrips}
              staff={staff}
              rooms={rooms}
              bookings={bookings}
              onCreateTrip={handleCreateDriverTrip}
              onUpdateTripStatus={handleUpdateDriverTripStatus}
            />
          )}

          {activeTab === 'dining' && (
            <CafeteriaDiningView
              isAdmin={isAdmin}
              menuItems={menuItems}
              orders={diningOrders}
              rooms={rooms}
              bookings={bookings}
              onAddMenuItem={handleAddMenuItem}
              onToggleMenuItem={handleToggleMenuItem}
              onCreateOrder={handleCreateDiningOrder}
              onUpdateOrderStatus={handleUpdateDiningOrderStatus}
            />
          )}

          {activeTab === 'staff' && (
            <StaffAttendanceView
              isAdmin={isAdmin}
              staff={staff}
              monthlyAttendance={monthlyAttendance}
              onAddStaff={handleAddStaff}
              onUpdateAttendance={handleUpdateStaffAttendance}
            />
          )}

          {activeTab === 'complaints' && (
            <ComplaintsView
              complaints={complaints}
              rooms={rooms}
              bookings={bookings}
              staff={staff}
              onCreateComplaint={handleCreateComplaint}
              onUpdateComplaintStatus={handleUpdateComplaintStatus}
            />
          )}

          {activeTab === 'feedback' && (
            <GuestFeedbackView
              feedbacks={feedbacks}
              rooms={rooms}
              bookings={bookings}
              onCreateFeedback={handleCreateFeedback}
              onUpdateFeedbackStatus={handleUpdateFeedbackStatus}
            />
          )}

          {activeTab === 'dataflow' && (
            <DataFlowView
              rooms={rooms}
              bookings={bookings}
              staff={staff}
              monthlyAttendance={monthlyAttendance}
              driverTrips={driverTrips}
              menuItems={menuItems}
              diningOrders={diningOrders}
              complaints={complaints}
              feedbacks={feedbacks}
            />
          )}

          {activeTab === 'settings' &&
            (isAdmin ? (
              <SettingsView
                channels={channels}
                onAddChannel={handleAddChannel}
                onUpdateChannel={handleUpdateChannel}
                onToggleChannel={handleToggleChannel}
                onDeleteChannel={handleDeleteChannel}
                pmsSettings={pmsSettings}
                onSaveSettings={handleSaveSettings}
              />
            ) : (
              <div className="rounded-xl border bg-card p-8 text-center shadow-xs">
                <h2 className="text-lg font-semibold">Admin Access Required</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Channel Distributors, API settings, and PMS configuration are restricted to Admin login.
                </p>
              </div>
            ))}
        </div>

        <Footer onNavigateTab={navigateToTab} onLogout={handleLogout} />
      </SidebarInset>

      {/* Room Detail Slide-over Sheet */}
      <RoomDetailDrawer
        room={selectedRoom}
        booking={selectedRoomBooking}
        onClose={() => setSelectedRoomNumber(null)}
        onMarkAvailable={handleMarkAvailable}
        onMarkCleaning={handleMarkCleaning}
        onCheckIn={handleCheckIn}
        onCheckOut={handleCheckOut}
        onBookRoom={handleOpenBookFromDrawer}
        onTogglePaymentStatus={handleTogglePaymentStatus}
        onGenerateBill={(bookingId) => {
          setSelectedRoomNumber(null);
          setInvoiceBookingId(bookingId);
        }}
      />

      {/* Room Tax Invoice / Bill Dialog */}
      <RoomInvoiceModal
        booking={invoiceBooking}
        room={invoiceRoom}
        defaultGst={pmsSettings.defaultGst}
        onClose={() => setInvoiceBookingId(null)}
        onMarkPaid={handleTogglePaymentStatus}
      />

      {/* New Walk-in & Hall Booking Dialog */}
      <NewBookingModal
        isOpen={isNewBookingOpen}
        onClose={() => {
          setIsNewBookingOpen(false);
          setPreselectedRoomForBooking('');
        }}
        availableRooms={availableRooms}
        hallRooms={hallRooms}
        preselectedRoomNumber={preselectedRoomForBooking}
        initialMode={bookingModalMode}
        channels={channels}
        onCreateBooking={handleCreateWalkInBooking}
        onCreateHallBooking={handleCreateHallBooking}
      />

      {/* Staff Profile & PMS Settings Dialogs */}
      <ProfileDialog
        open={isProfileOpen}
        onOpenChange={setIsProfileOpen}
        user={currentUser}
        onSaveProfile={handleSaveProfile}
      />

      <SettingsDialog
        open={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
        settings={pmsSettings}
        onSaveSettings={handleSaveSettings}
      />
    </SidebarProvider>
  );
}
