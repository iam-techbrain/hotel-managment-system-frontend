import React, { useMemo, useEffect, useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { subscribeRealtimeUpdates } from '@/lib/socket';
import {
  useHotelStore,
  isAdminUser,
  isDeveloperUser,
  getAllowedTabs,
} from '@/store/useHotelStore';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import AppSidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import DashboardOverview from '@/components/DashboardOverview';
import RoomGrid from '@/components/RoomGrid';
import RoomDetailDrawer from '@/components/RoomDetailDrawer';
import BookingsTable from '@/components/BookingsTable';
import AnalyticsReports from '@/components/AnalyticsReports';
import ReportsView from '@/components/ReportsView';
import DriverDispatchView from '@/components/DriverDispatchView';
import CafeteriaDiningView from '@/components/CafeteriaDiningView';
import StoreRoomView from '@/components/StoreRoomView';
import StaffAttendanceView from '@/components/StaffAttendanceView';
import ComplaintsView from '@/components/ComplaintsView';
import GuestFeedbackView from '@/components/GuestFeedbackView';
import DataFlowView from '@/components/DataFlowView';
import UsersManagementView from '@/components/UsersManagementView';
import SettingsView from '@/components/SettingsView';
import LegalPageView from '@/components/LegalPageView';
import RoomBookingModal from '@/components/RoomBookingModal';
import HallBookingModal from '@/components/HallBookingModal';
import BulkBookingModal from '@/components/BulkBookingModal';
import GroupBillModal from '@/components/GroupBillModal';
import RoomInvoiceModal from '@/components/RoomInvoiceModal';
import AdminEditDialog from '@/components/AdminEditDialog';
import ConfirmDeleteDialog from '@/components/ConfirmDeleteDialog';
import Footer from '@/components/Footer';
import LoginScreen from '@/components/LoginScreen';
import DeveloperLoginScreen from '@/components/DeveloperLoginScreen';
import DeveloperConsoleView from '@/components/DeveloperConsoleView';
import LandingPage from '@/components/LandingPage';
import {
  ProfileDialog,
  SettingsDialog,
} from '@/components/UserAccountDialogs';

export default function App() {
  const {
    isAuthenticated,
    currentUser,
    pmsSettings,
    activeTab,
    dateFilter,
    isInitialLoading,
    apiError,
    isProfileOpen,
    isSettingsOpen,
    selectedRoomNumber,
    isNewBookingOpen,
    bookingModalMode,
    preselectedRoomForBooking,
    invoiceBookingId,
    publicAvailability,
    rooms,
    customFloors,
    bookings,
    staff,
    monthlyAttendance,
    driverTrips,
    menuItems,
    diningOrders,
    complaints,
    feedbacks,
    channels,
    setDateFilter,
    setIsProfileOpen,
    setIsSettingsOpen,
    setSelectedRoomNumber,
    setInvoiceBookingId,
    setIsNewBookingOpen,
    setPreselectedRoomForBooking,
    setBookingModalMode,
    navigateToTab,
    syncTabFromUrl,
    hydrateFromBackend,
    login,
    developerLogin,
    logout,
    saveProfile,
    saveSettings,
    addChannel,
    updateChannel,
    toggleChannel,
    deleteChannel,
    checkIn,
    checkOut,
    cancelBooking,
    markRoomAvailable,
    markRoomCleaning,
    togglePaymentStatus,
    createWalkInBooking,
    createHallBooking,
    addFloor,
    createRoom,
    openBookFromDrawer,
    openHallBooking,
    addStaff,
    updateStaffAttendance,
    createDriverTrip,
    updateDriverTripStatus,
    addMenuItem,
    toggleMenuItem,
    createDiningOrder,
    updateDiningOrderStatus,
    createComplaint,
    updateComplaintStatus,
    createFeedback,
    updateFeedbackStatus,
    updateRoom,
    updateBooking,
    updateStaff,
    updateDriverTrip,
    updateMenuItem,
    updateDiningOrder,
    updateComplaint,
    updateFeedback,
    deleteRoom,
    deleteBooking,
    deleteStaff,
    deleteDriverTrip,
    deleteMenuItem,
    deleteDiningOrder,
    storeItems,
    addStoreItem,
    updateStoreItem,
    adjustStoreStock,
    deleteStoreItem,
    groupPayments,
    createBulkBooking,
    addGroupPayment,
    updateGroupStatus,
  } = useHotelStore();

  const [editTarget, setEditTarget] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [isBulkBookingOpen, setIsBulkBookingOpen] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState('');

  const handleConfirmDelete = async () => {
    if (!deleteConfirm) return;
    const { type, item } = deleteConfirm;
    setDeleteConfirm(null);
    if (type === 'room') await deleteRoom(item);
    else if (type === 'booking') await deleteBooking(item.id);
    else if (type === 'trip') await deleteDriverTrip(item.id);
    else if (type === 'menu') await deleteMenuItem(item.id);
    else if (type === 'order') await deleteDiningOrder(item.id);
    else if (type === 'user') await deleteStaff(item.id);
    else if (type === 'store') await deleteStoreItem(item);
  };

  const handleSaveAdminEdit = (type, originalItem, payload) => {
    if (type === 'room') updateRoom(originalItem.number, payload);
    else if (type === 'booking') updateBooking(originalItem.id, payload);
    else if (type === 'staff') updateStaff(originalItem.id, payload);
    else if (type === 'trip') updateDriverTrip(originalItem.id, payload);
    else if (type === 'menu') updateMenuItem(originalItem.id, payload);
    else if (type === 'order') updateDiningOrder(originalItem.id, payload);
    else if (type === 'complaint') updateComplaint(originalItem.id, payload);
    else if (type === 'feedback') updateFeedback(originalItem.id, payload);
  };

  const isAdmin = isAdminUser(currentUser);
  const roleLower = String(currentUser?.role || '').toLowerCase();
  const isDriverOnly = !isAdmin && roleLower === 'driver';
  const isChefOnly = !isAdmin && roleLower === 'chef';
  const isWaiterOnly = !isAdmin && roleLower === 'waiter';
  const isRestrictedStaff = isDriverOnly || isChefOnly || isWaiterOnly;
  const allowedTabs = useMemo(() => getAllowedTabs(currentUser), [currentUser]);

  useEffect(() => {
    hydrateFromBackend();
  }, [hydrateFromBackend]);

  useEffect(() => {
    if (!isAuthenticated) return;
    return subscribeRealtimeUpdates(() => {
      hydrateFromBackend({ silent: true });
    }, currentUser?.role);
  }, [isAuthenticated, currentUser?.role, hydrateFromBackend]);

  useEffect(() => {
    window.addEventListener('popstate', syncTabFromUrl);
    return () => window.removeEventListener('popstate', syncTabFromUrl);
  }, [syncTabFromUrl]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const isLegalOrLanding = activeTab === 'landing';
    if (
      activeTab === 'login' ||
      (!isLegalOrLanding && !allowedTabs.includes(activeTab))
    ) {
      const nextAllowed = allowedTabs.filter(
        (t) => t !== 'landing' && t !== 'login'
      );
      navigateToTab(nextAllowed[0] || 'dashboard');
    }
  }, [isAuthenticated, activeTab, allowedTabs, navigateToTab]);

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

  const activeTripsCount = useMemo(
    () =>
      driverTrips.filter(
        (t) => t.status === 'Scheduled' || t.status === 'En Route'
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
    () =>
      complaints.filter(
        (c) => c.status === 'Open' || c.status === 'In Progress'
      ).length,
    [complaints]
  );

  if (!isAuthenticated) {
    if (activeTab === 'landing') {
      return (
        <LandingPage
          pmsSettings={pmsSettings}
          rooms={rooms}
          publicAvailability={publicAvailability}
          isAuthenticated={false}
          onGoLogin={() => navigateToTab('login')}
          onNavigateLegal={(tab) => navigateToTab(tab)}
        />
      );
    }
    if (
      activeTab === 'privacy-policy' ||
      activeTab === 'terms-and-conditions' ||
      activeTab === 'disclaimer' ||
      activeTab === 'refund-policy'
    ) {
      const legalType =
        activeTab === 'privacy-policy'
          ? 'privacy'
          : activeTab === 'disclaimer'
            ? 'disclaimer'
            : activeTab === 'refund-policy'
              ? 'refund'
              : 'terms';
      return (
        <div className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-8">
          <LegalPageView
            type={legalType}
            pmsSettings={pmsSettings}
            onBack={() => navigateToTab('landing')}
          />
        </div>
      );
    }
    if (activeTab === 'developer') {
      return (
        <DeveloperLoginScreen
          onDeveloperLogin={developerLogin}
          onGoLanding={() => navigateToTab('landing')}
        />
      );
    }
    return (
      <LoginScreen
        onLogin={login}
        staffList={staff}
        pmsSettings={pmsSettings}
        onGoLanding={() => navigateToTab('landing')}
      />
    );
  }

  if (isDeveloperUser(currentUser)) {
    return (
      <DeveloperConsoleView
        user={currentUser}
        pmsSettings={pmsSettings}
        onLogout={logout}
      />
    );
  }

  if (activeTab === 'landing') {
    return (
      <LandingPage
        pmsSettings={pmsSettings}
        rooms={rooms}
        publicAvailability={publicAvailability}
        isAuthenticated={true}
        onGoLogin={() => {
          const nextAllowed = allowedTabs.filter(
            (t) => t !== 'landing' && t !== 'login'
          );
          navigateToTab(nextAllowed[0] || 'dashboard');
        }}
        onNavigateLegal={(tab) => navigateToTab(tab)}
      />
    );
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <AppSidebar
        isAdmin={isAdmin}
        allowedTabs={allowedTabs}
        activeTab={activeTab}
        pmsSettings={pmsSettings}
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
        onLogout={logout}
      />

      <SidebarInset className="min-h-svh min-w-0">
        <Header
          isAdmin={isAdmin}
          activeTab={activeTab}
          pmsSettings={pmsSettings}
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
          onLogout={logout}
          canCreateBooking={!isDriverOnly && !isChefOnly}
        />

        <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {apiError && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              <div className="flex items-center gap-2">
                <AlertCircle className="size-4 shrink-0" />
                <span>
                  Unable to load data from the backend API ({apiError}). Please check the server status and{' '}
                  <code className="rounded bg-background/60 px-1 py-0.5 font-mono text-xs">
                    VITE_API_BASE_URL
                  </code>
                  .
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

          {!allowedTabs.includes(activeTab) ? (
            <div className="rounded-xl border bg-card p-8 text-center shadow-xs">
              <h2 className="text-lg font-semibold">Access Restricted</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                You do not have permission to view this section. Redirecting...
              </p>
            </div>
          ) : null}

          {allowedTabs.includes(activeTab) && activeTab === 'dashboard' && (
            <DashboardOverview
              rooms={rooms}
              bookings={bookings}
              channels={channels}
              dateFilter={dateFilter}
              isLoading={isInitialLoading}
              onCheckIn={checkIn}
              onCheckOut={checkOut}
              onNavigateTab={navigateToTab}
              onSelectRoomByNumber={(roomNum) =>
                setSelectedRoomNumber(roomNum)
              }
              onOpenRoomBooking={
                !isDriverOnly && !isChefOnly
                  ? () => {
                      setBookingModalMode('room');
                      setPreselectedRoomForBooking('');
                      setIsNewBookingOpen(true);
                    }
                  : undefined
              }
              onOpenHallBooking={
                !isDriverOnly && !isChefOnly
                  ? () => openHallBooking()
                  : undefined
              }
            />
          )}

          {activeTab === 'rooms' && (
            <RoomGrid
              rooms={rooms}
              bookings={bookings}
              customFloors={customFloors}
              availableAmenities={pmsSettings?.roomAmenities}
              onSelectRoom={(room) => setSelectedRoomNumber(room.number)}
              onOpenHallBooking={openHallBooking}
              onOpenRoomBooking={
                !isRestrictedStaff
                  ? () => {
                      setBookingModalMode('room');
                      setPreselectedRoomForBooking('');
                      setIsNewBookingOpen(true);
                    }
                  : undefined
              }
              onOpenBulkBooking={
                !isRestrictedStaff
                  ? () => setIsBulkBookingOpen(true)
                  : undefined
              }
              onAddRoom={isAdmin ? createRoom : undefined}
              onAddFloor={isAdmin ? addFloor : undefined}
              onEditRoom={
                isAdmin ? (room) => setEditTarget({ type: 'room', item: room }) : undefined
              }
              onDeleteRoom={
                isAdmin
                  ? (roomNum) =>
                      setDeleteConfirm({
                        type: 'room',
                        item: roomNum,
                        title: `Delete Room ${roomNum}?`,
                        description:
                          'Are you sure you want to delete this room? Rooms with bookings or cafeteria orders cannot be deleted.',
                      })
                  : undefined
              }
            />
          )}

          {activeTab === 'bookings' && (
            <BookingsTable
              bookings={bookings}
              onCheckIn={checkIn}
              onCheckOut={checkOut}
              onCancelBooking={cancelBooking}
              onMarkRoomPaid={togglePaymentStatus}
              onSelectRoomByNumber={(roomNum) =>
                setSelectedRoomNumber(roomNum)
              }
              onGenerateBill={(bookingId) => setInvoiceBookingId(bookingId)}
              onOpenHallBooking={openHallBooking}
              onOpenBulkBooking={
                !isRestrictedStaff
                  ? () => setIsBulkBookingOpen(true)
                  : undefined
              }
              onOpenGroupBill={(gid) => setSelectedGroupId(gid)}
              onEditBooking={
                isAdmin
                  ? (booking) => setEditTarget({ type: 'booking', item: booking })
                  : undefined
              }
              onDeleteBooking={
                isAdmin
                  ? (booking) =>
                      setDeleteConfirm({
                        type: 'booking',
                        item: booking,
                        title: `Delete Booking #${booking.id}?`,
                        description: `Are you sure you want to delete booking for ${booking.guestName}? Bookings with linked driver trips or cafeteria orders cannot be deleted.`,
                      })
                  : undefined
              }
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsReports
              rooms={rooms}
              bookings={bookings}
              channels={channels}
              diningOrders={diningOrders}
              menuItems={menuItems}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsView
              bookings={bookings}
              driverTrips={driverTrips}
              diningOrders={diningOrders}
              pmsSettings={pmsSettings}
            />
          )}

          {activeTab === 'driver-allocation' && (
            <DriverDispatchView
              viewMode="allocation"
              trips={driverTrips}
              staff={staff}
              rooms={rooms}
              bookings={bookings}
              pmsSettings={pmsSettings}
              isDriverView={false}
              onCreateTrip={createDriverTrip}
              onUpdateTripStatus={updateDriverTripStatus}
            />
          )}

          {activeTab === 'drivers' && (
            <DriverDispatchView
              viewMode="trips"
              trips={
                isDriverOnly
                  ? driverTrips.filter(
                      (t) =>
                        t.driverId === currentUser?.staffId ||
                        t.driverName === currentUser?.name
                    )
                  : driverTrips
              }
              staff={staff}
              rooms={rooms}
              bookings={bookings}
              pmsSettings={pmsSettings}
              isDriverView={isDriverOnly}
              onCreateTrip={createDriverTrip}
              onUpdateTripStatus={updateDriverTripStatus}
              onEditTrip={
                isAdmin
                  ? (trip) => setEditTarget({ type: 'trip', item: trip })
                  : undefined
              }
              onDeleteTrip={
                isAdmin
                  ? (trip) =>
                      setDeleteConfirm({
                        type: 'trip',
                        item: trip,
                        title: 'Delete Driver Dispatch?',
                        description: `Are you sure you want to delete the trip for ${trip.guestName} (Room ${trip.roomNumber})?`,
                      })
                  : undefined
              }
            />
          )}

          {(activeTab === 'dining' || activeTab === 'dining-menu') && (
            <CafeteriaDiningView
              viewMode={activeTab === 'dining-menu' ? 'menu' : 'orders'}
              isAdmin={isAdmin}
              pmsSettings={pmsSettings}
              menuItems={menuItems}
              orders={diningOrders}
              rooms={rooms}
              bookings={bookings}
              onAddMenuItem={addMenuItem}
              onToggleMenuItem={toggleMenuItem}
              onCreateOrder={createDiningOrder}
              onUpdateOrderStatus={updateDiningOrderStatus}
              onEditMenuItem={
                isAdmin
                  ? (item) => setEditTarget({ type: 'menu', item })
                  : undefined
              }
              onDeleteMenuItem={
                isAdmin
                  ? (item) =>
                      setDeleteConfirm({
                        type: 'menu',
                        item,
                        title: `Delete "${item.name}"?`,
                        description:
                          'Are you sure you want to remove this item from the cafeteria menu?',
                      })
                  : undefined
              }
              onDeleteOrder={
                isAdmin
                  ? (ord) =>
                      setDeleteConfirm({
                        type: 'order',
                        item: ord,
                        title: `Delete Cafeteria Order #${ord.id}?`,
                        description: `Are you sure you want to delete this order for ${ord.guestName}?`,
                      })
                  : undefined
              }
              onEditOrder={
                isAdmin
                  ? (order) => setEditTarget({ type: 'order', item: order })
                  : undefined
              }
            />
          )}

          {activeTab === 'store-room' && (
            <StoreRoomView
              items={storeItems}
              onAddItem={addStoreItem}
              onUpdateItem={updateStoreItem}
              onAdjustStock={adjustStoreStock}
              onDeleteItem={(item) =>
                setDeleteConfirm({
                  type: 'store',
                  item,
                  title: `Delete "${item.name}" from Store Room?`,
                  description:
                    'Are you sure you want to remove this item from the store inventory?',
                })
              }
            />
          )}

          {activeTab === 'staff' && (
            <StaffAttendanceView
              isAdmin={isAdmin}
              readOnly={isRestrictedStaff}
              staff={
                isRestrictedStaff
                  ? staff.filter(
                      (s) =>
                        s.id === currentUser?.staffId ||
                        s.name === currentUser?.name
                    )
                  : staff
              }
              monthlyAttendance={monthlyAttendance}
              onAddStaff={addStaff}
              onUpdateAttendance={updateStaffAttendance}
              onEditStaff={
                isAdmin
                  ? (member) => setEditTarget({ type: 'staff', item: member })
                  : undefined
              }
            />
          )}

          {activeTab === 'complaints' && (
            <ComplaintsView
              readOnly={isRestrictedStaff}
              complaints={
                isRestrictedStaff
                  ? complaints.filter(
                      (c) => c.assignedTo === currentUser?.name
                    )
                  : complaints
              }
              rooms={rooms}
              bookings={bookings}
              staff={staff}
              onCreateComplaint={createComplaint}
              onUpdateComplaintStatus={updateComplaintStatus}
              onEditComplaint={
                isAdmin
                  ? (item) => setEditTarget({ type: 'complaint', item })
                  : undefined
              }
            />
          )}

          {activeTab === 'feedback' && (
            <GuestFeedbackView
              feedbacks={feedbacks}
              rooms={rooms}
              bookings={bookings}
              onCreateFeedback={
                isAdmin || roleLower === 'front-desk' || roleLower === 'front desk'
                  ? createFeedback
                  : undefined
              }
              onUpdateFeedbackStatus={
                isAdmin ? updateFeedbackStatus : undefined
              }
              onEditFeedback={
                isAdmin
                  ? (item) => setEditTarget({ type: 'feedback', item })
                  : undefined
              }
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

          {activeTab === 'users' &&
            (isAdmin ? (
              <UsersManagementView
                users={staff}
                onAddUser={addStaff}
                onUpdateUser={updateStaff}
                onDeleteUser={(u) =>
                  setDeleteConfirm({
                    type: 'user',
                    item: u,
                    title: `Delete User "${u.name}"?`,
                    description:
                      'Are you sure you want to permanently delete this user and their attendance records?',
                  })
                }
              />
            ) : (
              <div className="rounded-xl border bg-card p-8 text-center shadow-xs">
                <h2 className="text-lg font-semibold">Admin Access Required</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  User accounts, roles, and password management are restricted to Admin login.
                </p>
              </div>
            ))}

          {activeTab === 'settings' &&
            (isAdmin ? (
              <SettingsView
                channels={channels}
                onAddChannel={addChannel}
                onUpdateChannel={updateChannel}
                onToggleChannel={toggleChannel}
                onDeleteChannel={deleteChannel}
                pmsSettings={pmsSettings}
                onSaveSettings={saveSettings}
              />
            ) : (
              <div className="rounded-xl border bg-card p-8 text-center shadow-xs">
                <h2 className="text-lg font-semibold">Admin Access Required</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Channel Distributors, API settings, and PMS configuration are restricted to Admin login.
                </p>
              </div>
            ))}
          {activeTab === 'privacy-policy' && (
            <LegalPageView
              type="privacy"
              pmsSettings={pmsSettings}
              onBack={() => navigateToTab('dashboard')}
            />
          )}

          {activeTab === 'terms-and-conditions' && (
            <LegalPageView
              type="terms"
              pmsSettings={pmsSettings}
              onBack={() => navigateToTab('dashboard')}
            />
          )}

          {activeTab === 'disclaimer' && (
            <LegalPageView
              type="disclaimer"
              pmsSettings={pmsSettings}
              onBack={() => navigateToTab('dashboard')}
            />
          )}

          {activeTab === 'refund-policy' && (
            <LegalPageView
              type="refund"
              pmsSettings={pmsSettings}
              onBack={() => navigateToTab('dashboard')}
            />
          )}
        </div>

        <Footer onNavigateTab={navigateToTab} pmsSettings={pmsSettings} />
      </SidebarInset>

      {/* Room Detail Slide-over Sheet */}
      <RoomDetailDrawer
        room={selectedRoom}
        booking={selectedRoomBooking}
        onClose={() => setSelectedRoomNumber(null)}
        onMarkAvailable={markRoomAvailable}
        onMarkCleaning={markRoomCleaning}
        onCheckIn={checkIn}
        onCheckOut={checkOut}
        onBookRoom={openBookFromDrawer}
        onTogglePaymentStatus={togglePaymentStatus}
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
        pmsSettings={pmsSettings}
        driverTrips={driverTrips}
        diningOrders={diningOrders}
        onClose={() => setInvoiceBookingId(null)}
        onMarkPaid={togglePaymentStatus}
      />

      {/* Dedicated Room Booking Dialog */}
      <RoomBookingModal
        isOpen={isNewBookingOpen && bookingModalMode !== 'hall'}
        onClose={() => {
          setIsNewBookingOpen(false);
          setPreselectedRoomForBooking('');
        }}
        availableRooms={availableRooms}
        rooms={rooms}
        bookings={bookings}
        preselectedRoomNumber={preselectedRoomForBooking}
        channels={channels}
        onCreateBooking={createWalkInBooking}
      />

      {/* Dedicated Marriage / Birthday Hall Booking Dialog */}
      <HallBookingModal
        isOpen={isNewBookingOpen && bookingModalMode === 'hall'}
        onClose={() => {
          setIsNewBookingOpen(false);
          setPreselectedRoomForBooking('');
        }}
        hallRooms={hallRooms}
        preselectedRoomNumber={preselectedRoomForBooking}
        onCreateHallBooking={createHallBooking}
      />

      <BulkBookingModal
        isOpen={isBulkBookingOpen}
        onClose={() => setIsBulkBookingOpen(false)}
        rooms={rooms}
        bookings={bookings}
        channels={channels}
        onCreateBulkBooking={createBulkBooking}
      />

      <GroupBillModal
        groupId={selectedGroupId}
        bookings={bookings}
        driverTrips={driverTrips}
        diningOrders={diningOrders}
        groupPayments={groupPayments}
        pmsSettings={pmsSettings}
        onClose={() => setSelectedGroupId('')}
        onAddGroupPayment={addGroupPayment}
        onUpdateGroupStatus={updateGroupStatus}
      />

      {/* Staff Profile & PMS Settings Dialogs */}
      <ProfileDialog
        open={isProfileOpen}
        onOpenChange={setIsProfileOpen}
        user={currentUser}
        onSaveProfile={saveProfile}
      />

      <SettingsDialog
        open={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
        settings={pmsSettings}
        onSaveSettings={saveSettings}
      />

      {/* Admin Universal Edit Dialog */}
      <AdminEditDialog
        target={editTarget}
        availableAmenities={pmsSettings?.roomAmenities}
        channels={channels}
        onClose={() => setEditTarget(null)}
        onSave={handleSaveAdminEdit}
      />

      {/* Shared Centered Delete Confirmation Modal */}
      <ConfirmDeleteDialog
        open={Boolean(deleteConfirm)}
        title={deleteConfirm?.title}
        description={deleteConfirm?.description}
        onCancel={() => setDeleteConfirm(null)}
        onConfirm={handleConfirmDelete}
      />
    </SidebarProvider>
  );
}
