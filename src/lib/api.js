const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';
const API_KEY = import.meta.env.VITE_API_KEY || 'delta-dream-api-2026';
const TOKEN_STORAGE_KEY = 'hotel_pms_token';

export function getAuthToken() {
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
  } catch {
    // Ignore storage restriction
  }
}

export function clearAuthToken() {
  try {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage restriction
  }
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    'x-api-key': API_KEY,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.error || `Request failed (${res.status})`);
  }

  return res.json();
}

export const hotelApi = {
  getHealth: () => request('/health'),

  getRooms: () => request('/rooms'),
  createRoom: (payload) =>
    request('/rooms', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateRoomStatus: (number, status, housekeepingNote) =>
    request(`/rooms/${encodeURIComponent(number)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, housekeepingNote }),
    }),
  updateRoom: (number, payload) =>
    request(`/rooms/${encodeURIComponent(number)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteRoom: (number) =>
    request(`/rooms/${encodeURIComponent(number)}`, {
      method: 'DELETE',
    }),

  getBookings: () => request('/bookings'),
  createBooking: (payload) =>
    request('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  createBulkBooking: (payload) =>
    request('/bookings/bulk', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getGroupPayments: (groupId = '') =>
    request(
      groupId
        ? `/bookings/group-payments?groupId=${encodeURIComponent(groupId)}`
        : '/bookings/group-payments'
    ),
  addGroupPayment: (payload) =>
    request('/bookings/group-payments', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateGroupStatus: (groupId, payload) =>
    request(`/bookings/group/${encodeURIComponent(groupId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  checkInBooking: (id) =>
    request(`/bookings/${encodeURIComponent(id)}/check-in`, {
      method: 'PATCH',
    }),
  checkOutBooking: (id) =>
    request(`/bookings/${encodeURIComponent(id)}/check-out`, {
      method: 'PATCH',
    }),
  cancelBooking: (id) =>
    request(`/bookings/${encodeURIComponent(id)}/cancel`, {
      method: 'PATCH',
    }),
  payBooking: (id, paymentDetails = {}) =>
    request(`/bookings/${encodeURIComponent(id)}/pay`, {
      method: 'PATCH',
      body: JSON.stringify(paymentDetails),
    }),
  updateBooking: (id, payload) =>
    request(`/bookings/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteBooking: (id) =>
    request(`/bookings/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getStaff: () => request('/staff'),
  getMonthlyAttendance: (month) =>
    request(
      month
        ? `/staff/attendance?month=${encodeURIComponent(month)}`
        : '/staff/attendance'
    ),
  createStaff: (payload) =>
    request('/staff', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateStaffAttendance: (id, attendanceStatus, checkInTime, date) =>
    request(`/staff/${encodeURIComponent(id)}/attendance`, {
      method: 'PATCH',
      body: JSON.stringify({ attendanceStatus, checkInTime, date }),
    }),
  updateStaff: (id, payload) =>
    request(`/staff/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteStaff: (id) =>
    request(`/staff/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getDriverTrips: () => request('/drivers/trips'),
  createDriverTrip: (payload) =>
    request('/drivers/trips', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateDriverTripStatus: (id, status) =>
    request(`/drivers/trips/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  updateDriverTrip: (id, payload) =>
    request(`/drivers/trips/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteDriverTrip: (id) =>
    request(`/drivers/trips/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getMenuItems: () => request('/dining/menu'),
  createMenuItem: (payload) =>
    request('/dining/menu', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  toggleMenuItem: (id) =>
    request(`/dining/menu/${encodeURIComponent(id)}/toggle`, {
      method: 'PATCH',
    }),
  updateMenuItem: (id, payload) =>
    request(`/dining/menu/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteMenuItem: (id) =>
    request(`/dining/menu/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  getOrders: () => request('/dining/orders'),
  createOrder: (payload) =>
    request('/dining/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateOrderStatus: (id, status, paymentStatus, paymentMode, transactionId) =>
    request(`/dining/orders/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({
        status,
        paymentStatus,
        paymentMode,
        transactionId,
      }),
    }),
  updateOrder: (id, payload) =>
    request(`/dining/orders/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteOrder: (id) =>
    request(`/dining/orders/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getComplaints: () => request('/complaints'),
  createComplaint: (payload) =>
    request('/complaints', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateComplaintStatus: (id, status, resolutionNote, assignedTo) =>
    request(`/complaints/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, resolutionNote, assignedTo }),
    }),
  updateComplaint: (id, payload) =>
    request(`/complaints/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getFeedbacks: () => request('/feedback'),
  createFeedback: (payload) =>
    request('/feedback', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateFeedbackStatus: (id, status) =>
    request(`/feedback/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  updateFeedback: (id, payload) =>
    request(`/feedback/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getChannels: () => request('/channels'),
  createChannel: (payload) =>
    request('/channels', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateChannel: (id, payload) =>
    request(`/channels/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  toggleChannel: (id) =>
    request(`/channels/${encodeURIComponent(id)}/toggle`, {
      method: 'PATCH',
    }),
  deleteChannel: (id) =>
    request(`/channels/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getPublicAvailability: () => request('/public/availability'),
  getSettings: () => request('/settings'),
  saveSettings: (payload) =>
    request('/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getStoreItems: () => request('/store-items'),
  createStoreItem: (payload) =>
    request('/store-items', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateStoreItem: (id, payload) =>
    request(`/store-items/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  adjustStoreStock: (id, delta) =>
    request(`/store-items/${encodeURIComponent(id)}/adjust`, {
      method: 'PATCH',
      body: JSON.stringify({ delta }),
    }),
  deleteStoreItem: (id) =>
    request(`/store-items/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  login: async (credentials) => {
    const data = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    if (data?.token) {
      setAuthToken(data.token);
    }
    return data;
  },

  developerLogin: async (credentials) => {
    const data = await request('/developer/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    if (data?.token) {
      setAuthToken(data.token);
    }
    return data;
  },

  getDeveloperOverview: () => request('/developer/overview'),
  getDeveloperRedis: () => request('/developer/redis'),
  deleteDeveloperRedisKey: (key) =>
    request(`/developer/redis/${encodeURIComponent(key)}`, {
      method: 'DELETE',
    }),
  flushDeveloperRedis: () =>
    request('/developer/redis/flush', {
      method: 'POST',
    }),
  getDeveloperTable: (table) =>
    request(`/developer/tables/${encodeURIComponent(table)}`),
  updateDeveloperRow: (table, rowid, payload) =>
    request(`/developer/tables/${encodeURIComponent(table)}/${rowid}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteDeveloperRow: (table, rowid) =>
    request(`/developer/tables/${encodeURIComponent(table)}/${rowid}`, {
      method: 'DELETE',
    }),
  setDeveloperTableLock: (table, locked) =>
    request(`/developer/tables/${encodeURIComponent(table)}/lock`, {
      method: 'POST',
      body: JSON.stringify({ locked }),
    }),
  formatDeveloperTable: (table) =>
    request(`/developer/tables/${encodeURIComponent(table)}/format`, {
      method: 'POST',
    }),

  getVapidPublicKey: () => request('/push/vapid-public-key'),
  subscribePush: (subscription) =>
    request('/push/subscribe', {
      method: 'POST',
      body: JSON.stringify({ subscription }),
    }),
  unsubscribePush: (endpoint) =>
    request('/push/unsubscribe', {
      method: 'POST',
      body: JSON.stringify({ endpoint }),
    }),
  sendTestPush: () =>
    request('/push/test', {
      method: 'POST',
    }),
};
