import React, { useEffect, useState } from 'react';
import { 
  View, Text, ScrollView, TouchableOpacity, 
  ActivityIndicator, RefreshControl, Alert, Modal, Image
} from 'react-native';
import { 
  Calendar, CheckCircle2, XCircle, PlayCircle, 
  Clock, Menu, MapPin, Home, X, AlertCircle, Bell, User
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../../services/api';
import { useNavigation, useRouter } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { HeaderNotificationIcon } from '../../components/HeaderNotificationIcon';
import { useSelector } from 'react-redux';

export default function VendorBookings() {
  const { user } = useSelector((state: any) => state.auth);
  const { unreadCount } = useSelector((state: any) => state.notifications || { unreadCount: 0 });
  const navigation = useNavigation();
  const router = useRouter();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);

  const fetchBookings = async () => {
    try {
      const res = await api.get('/vendor/dashboard');
      if (res.data.success) {
        const raw = res.data.data.rawBookings || res.data.data.recentBookings || [];
        const sorted = raw.sort(
          (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setBookings(sorted);
      }
    } catch (err) {
      console.error('Error fetching bookings:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchBookings();
  };

  const handleStatusUpdate = async (bookingId: string, newStatus: string) => {
    setActionLoading(bookingId);
    try {
      const response = await api.patch(`/vendor/bookings/${bookingId}/status`, { status: newStatus });
      if (response.data.success) {
        setBookings(prev => prev.map(bk => bk._id === bookingId ? { ...bk, status: newStatus } : bk));
        if (selectedBooking && selectedBooking._id === bookingId) {
          setSelectedBooking({ ...selectedBooking, status: newStatus });
        }
      }
    } catch (err: any) {
      Alert.alert('Update Failed', err.response?.data?.message || 'Failed to update booking status');
    } finally {
      setActionLoading(null);
    }
  };

  const StatusBadge = ({ status, isExpired, isPlan, remainingServices }: { status: string, isExpired?: boolean, isPlan?: boolean, remainingServices?: number }) => {
    if (isPlan) {
      return (
        <View className={`px-2 py-0.5 rounded ${remainingServices === 0 ? 'bg-slate-100' : 'bg-amber-50'}`}>
          <Text className={`text-[9px] font-black uppercase tracking-widest ${remainingServices === 0 ? 'text-slate-500' : 'text-amber-700'}`}>
            {remainingServices === 0 ? 'Completed' : 'Active'}
          </Text>
        </View>
      );
    }
    if (isExpired) {
      return (
        <View className="px-2 py-0.5 rounded bg-slate-100">
          <Text className="text-[9px] font-black uppercase tracking-widest text-slate-500">Expired</Text>
        </View>
      );
    }

    let bg = 'bg-slate-50', text = 'text-slate-600';
    if (status === 'Pending') { bg = 'bg-amber-50'; text = 'text-amber-600'; }
    if (status === 'Confirmed') { bg = 'bg-blue-50'; text = 'text-blue-600'; }
    if (status === 'In Progress') { bg = 'bg-indigo-50'; text = 'text-indigo-600'; }
    if (status === 'Completed') { bg = 'bg-emerald-50'; text = 'text-emerald-600'; }
    if (status === 'Cancelled') { bg = 'bg-rose-50'; text = 'text-rose-600'; }

    return (
      <View className={`${bg} px-2 py-0.5 rounded-lg border border-transparent`}>
        <Text className={`${text} text-[9px] font-black uppercase tracking-widest`}>{status}</Text>
      </View>
    );
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#2563eb" />
        <Text className="mt-4 text-slate-400 font-bold uppercase tracking-widest text-[10px]">Accessing Queue...</Text>
      </View>
    );
  }

  // Calculate IST Date
  const nowIST = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const currentISTDateStr = nowIST.getFullYear() + '-' + String(nowIST.getMonth() + 1).padStart(2, '0') + '-' + String(nowIST.getDate()).padStart(2, '0');
  const currentISTTotalMins = nowIST.getHours() * 60 + nowIST.getMinutes();

  let expiredCount = 0;
  let pendingCount = 0;
  let startingSoonCount = 0;

  bookings.forEach(booking => {
    const isPlan = booking.isPlanPurchase;
    let bookingDateStr = '';
    let bookingTotalMins = 0;
    if (booking.slot?.date) {
      bookingDateStr = new Date(booking.slot.date).toISOString().split('T')[0];
    }
    if (booking.slot?.time) {
      const timeMatch = booking.slot.time.match(/(\d+):(\d+)\s*(AM|PM)/i);
      if (timeMatch) {
        let [_, h, m, period] = timeMatch;
        let hour = parseInt(h);
        if (period.toUpperCase() === 'PM' && hour !== 12) hour += 12;
        if (period.toUpperCase() === 'AM' && hour === 12) hour = 0;
        bookingTotalMins = hour * 60 + parseInt(m);
      }
    }
    const isExpired = Boolean(!isPlan && bookingDateStr && bookingDateStr < currentISTDateStr && ['Pending', 'Confirmed'].includes(booking.status));
    const isToday = !isPlan && bookingDateStr === currentISTDateStr;
    const isStartingSoon = isToday && booking.status === 'Confirmed' && (bookingTotalMins - currentISTTotalMins > 0) && (bookingTotalMins - currentISTTotalMins <= 60);

    if (isExpired) expiredCount++;
    if (booking.status === 'Pending' && !isExpired) pendingCount++;
    if (isStartingSoon) startingSoonCount++;
  });

  return (
    <View className="flex-1 bg-[#F8FAFC]">
      {/* Blue Header Background */}
      <View className="absolute top-0 left-0 right-0 h-[200px] bg-blue-600 rounded-b-[40px]" />

      <SafeAreaView className="flex-1" edges={['top']}>
        {/* Custom Premium Header */}
        <View className="pt-2 pb-6 px-6 flex-row justify-between items-center z-10">
          <View className="flex-row items-center gap-4">
            <TouchableOpacity 
              onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
              className="w-10 h-10 items-center justify-center rounded-full bg-white/10"
            >
              <Menu size={22} color="#ffffff" />
            </TouchableOpacity>
            <View>
              <Text className="text-[22px] font-bold text-white tracking-tighter leading-tight">Booking Queue</Text>
              <Text className="text-blue-100 text-[12px] mt-0.5">Manage live service requests</Text>
            </View>
          </View>
          <View className="flex-row items-center gap-2">
            <TouchableOpacity onPress={() => router.push('/(vendor)/notifications' as any)} className="w-10 h-10 items-center justify-center rounded-full bg-white/10 relative">
              <Bell size={20} color="#ffffff" />
              {unreadCount > 0 && (
                <View className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-blue-600" />
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/(vendor)/profile')} className="w-10 h-10 rounded-full border border-white/20 overflow-hidden">
               {user?.avatar ? (
                 <Image source={{ uri: user.avatar }} className="w-full h-full" />
               ) : (
                 <View className="w-full h-full bg-white/10 items-center justify-center"><User size={20} color="#ffffff" /></View>
               )}
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView 
          className="flex-1"
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#ffffff" />}
          contentContainerStyle={{ paddingBottom: 40 }}
        >

        <View className="px-6 py-6 pb-20">
          
          {/* Real-time Dashboard Alerts */}
          {(expiredCount > 0 || pendingCount > 0 || startingSoonCount > 0) && (
            <View className="mb-6 space-y-2">
              {startingSoonCount > 0 && (
                <View className="bg-indigo-50 border border-indigo-100 p-3 rounded-xl flex-row items-center gap-3 shadow-sm">
                  <View className="w-8 h-8 bg-indigo-100 rounded-lg items-center justify-center">
                    <Clock size={16} color="#4f46e5" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-indigo-900 font-bold text-xs uppercase tracking-widest">Starting Soon</Text>
                    <Text className="text-indigo-700 text-[10px]">{startingSoonCount} service{startingSoonCount > 1 ? 's' : ''} starting within the next hour.</Text>
                  </View>
                </View>
              )}
              {pendingCount > 0 && (
                <View className="bg-amber-50 border border-amber-100 p-3 rounded-xl flex-row items-center gap-3 shadow-sm mt-2">
                  <View className="w-8 h-8 bg-amber-100 rounded-lg items-center justify-center">
                    <AlertCircle size={16} color="#d97706" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-amber-900 font-bold text-xs uppercase tracking-widest">Pending Requests</Text>
                    <Text className="text-amber-700 text-[10px]">{pendingCount} booking{pendingCount > 1 ? 's require' : ' requires'} your approval.</Text>
                  </View>
                </View>
              )}
              {expiredCount > 0 && (
                <View className="bg-rose-50 border border-rose-100 p-3 rounded-xl flex-row items-center gap-3 shadow-sm mt-2">
                  <View className="w-8 h-8 bg-rose-100 rounded-lg items-center justify-center">
                    <XCircle size={16} color="#e11d48" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-rose-900 font-bold text-xs uppercase tracking-widest">Expired Bookings</Text>
                    <Text className="text-rose-700 text-[10px]">{expiredCount} booking{expiredCount > 1 ? 's have' : ' has'} expired and can no longer be serviced.</Text>
                  </View>
                </View>
              )}
            </View>
          )}
          {bookings.length === 0 ? (
            <View className="items-center py-20 bg-white rounded-[40px] border border-dashed border-slate-200">
              <Calendar size={48} color="#cbd5e1" className="mb-4 opacity-50" />
              <Text className="text-slate-900 font-bold text-base mb-1">Queue Empty</Text>
              <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center px-8 leading-4">
                No active bookings found. Check back later for new requests.
              </Text>
            </View>
          ) : (
            bookings.map((booking) => {
              const isPlan = booking.isPlanPurchase;

              let bookingDateStr = '';
              let bookingTotalMins = 0;
              if (booking.slot?.date) {
                bookingDateStr = new Date(booking.slot.date).toISOString().split('T')[0];
              }
              if (booking.slot?.time) {
                const timeMatch = booking.slot.time.match(/(\d+):(\d+)\s*(AM|PM)/i);
                if (timeMatch) {
                  let [_, h, m, period] = timeMatch;
                  let hour = parseInt(h);
                  if (period.toUpperCase() === 'PM' && hour !== 12) hour += 12;
                  if (period.toUpperCase() === 'AM' && hour === 12) hour = 0;
                  bookingTotalMins = hour * 60 + parseInt(m);
                }
              }

              const isExpired = Boolean(!isPlan && bookingDateStr && bookingDateStr < currentISTDateStr && ['Pending', 'Confirmed'].includes(booking.status));
              const isFutureDate = !isPlan && bookingDateStr && bookingDateStr > currentISTDateStr;
              const isFutureTimeToday = !isPlan && bookingDateStr === currentISTDateStr && currentISTTotalMins < bookingTotalMins;
              const cannotStartYet = isFutureDate || isFutureTimeToday;

              return (
                <TouchableOpacity 
                  key={booking._id} 
                  activeOpacity={0.9}
                  onPress={() => setSelectedBooking(booking)}
                  className={`bg-white border ${isPlan ? 'border-amber-200 bg-amber-50/10' : 'border-slate-100'} rounded-[24px] p-5 shadow-sm mb-4`}
                >
                  <View className="flex-row items-start justify-between mb-5">
                    <View className="flex-1 pr-4">
                      <View className="flex-row items-center gap-2 mb-1 flex-wrap">
                        <Text className="text-[15px] font-bold text-slate-900 leading-tight" numberOfLines={1}>{booking.customer?.fullName}</Text>
                        {isPlan ? (
                          <View className="bg-amber-100 px-1.5 py-0.5 rounded flex-row items-center gap-1">
                            <Text className="text-[8px] font-black uppercase tracking-widest text-amber-800">👑 Plan</Text>
                          </View>
                        ) : booking.totalAmount === 0 && booking.service?.name?.includes('Wash #') ? (
                          <View className="bg-amber-50 px-1.5 py-0.5 rounded flex-row items-center gap-1">
                            <Text className="text-[8px] font-bold uppercase tracking-widest text-amber-700">👑 Plan Wash</Text>
                          </View>
                        ) : booking.serviceType === 'Home' ? (
                          <View className="bg-purple-100 px-1.5 py-0.5 rounded flex-row items-center gap-1">
                            <Home size={10} color="#7e22ce" />
                            <Text className="text-[9px] font-bold uppercase tracking-widest text-purple-700">Home</Text>
                          </View>
                        ) : null}
                      </View>
                      <Text className="text-[11px] font-medium text-slate-400 tracking-tight" numberOfLines={1}>{booking.service?.name}</Text>
                    </View>
                    <View className="items-end shrink-0">
                      <StatusBadge status={booking.status} isExpired={isExpired} isPlan={isPlan} remainingServices={booking.remainingServices} />
                      <Text className="text-[14px] font-black text-slate-900 mt-2">₹{booking.totalAmount || booking.service?.price}</Text>
                    </View>
                  </View>

                  <View className="space-y-3 mb-6 pt-4 border-t border-slate-50">
                    {isPlan ? (
                      <>
                        <View className="flex-row items-center gap-3">
                          <View className="w-7 h-7 bg-amber-50 rounded-lg items-center justify-center">
                            <Calendar size={14} color="#d97706" />
                          </View>
                          <Text className="text-[11px] font-bold text-amber-700">Prepaid Active Plan</Text>
                        </View>
                        <View className="flex-row items-center gap-3">
                          <View className="w-7 h-7 bg-amber-50 rounded-lg items-center justify-center">
                            <Clock size={14} color="#d97706" />
                          </View>
                          <Text className="text-[11px] font-bold text-slate-600">
                            Washes: {booking.remainingServices} / {booking.totalServices} Left
                          </Text>
                        </View>
                      </>
                    ) : (
                      <>
                        <View className="flex-row items-center gap-3">
                          <View className="w-7 h-7 bg-blue-50 rounded-lg items-center justify-center">
                            <Calendar size={14} color="#3b82f6" />
                          </View>
                          <Text className="text-[11px] font-bold text-slate-600">
                            Scheduled: {new Date(booking.slot?.date || new Date()).toLocaleDateString('en-US', { month: 'short', day: '2-digit' })} at {booking.slot?.time || 'N/A'}
                          </Text>
                        </View>
                      </>
                    )}

                    <View className="flex-row items-center gap-3">
                      <View className="w-7 h-7 bg-emerald-50 rounded-lg items-center justify-center">
                        <CheckCircle2 size={14} color="#10b981" />
                      </View>
                      <Text className="text-[11px] font-bold text-slate-600" numberOfLines={1}>
                        {booking.vehicle?.make} {booking.vehicle?.model} • {booking.vehicle?.plateNumber}
                      </Text>
                    </View>
                  </View>

                  <View className="flex-row gap-3">
                    {isPlan ? (
                      <View className="w-full py-3 bg-amber-50 border border-amber-200/50 rounded-xl items-center justify-center">
                        <Text className="text-amber-700 text-[10px] font-black uppercase tracking-widest">Subscription Active</Text>
                      </View>
                    ) : isExpired ? (
                      <View className="w-full py-3 bg-slate-50 border border-slate-100 rounded-xl items-center justify-center">
                        <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Request Expired</Text>
                      </View>
                    ) : booking.status === 'Pending' ? (
                      <>
                        <TouchableOpacity 
                          activeOpacity={0.8}
                          disabled={!!actionLoading}
                          onPress={() => handleStatusUpdate(booking._id, 'Confirmed')}
                          className="flex-1 py-3.5 bg-blue-600 rounded-2xl items-center justify-center flex-row gap-2 shadow-sm shadow-blue-200"
                        >
                          {actionLoading === booking._id ? (
                            <ActivityIndicator color="white" size="small" />
                          ) : (
                            <>
                              <PlayCircle size={16} color="white" />
                              <Text className="text-white text-[11px] font-black uppercase tracking-widest">Accept</Text>
                            </>
                          )}
                        </TouchableOpacity>
                        <TouchableOpacity 
                          activeOpacity={0.8}
                          disabled={!!actionLoading}
                          onPress={() => handleStatusUpdate(booking._id, 'Cancelled')}
                          className="py-3.5 px-4 bg-rose-50 rounded-2xl items-center justify-center border border-rose-100"
                        >
                          <XCircle size={20} color="#e11d48" />
                        </TouchableOpacity>
                      </>
                    ) : booking.status === 'Confirmed' ? (
                      <TouchableOpacity 
                        activeOpacity={0.8}
                        disabled={!!actionLoading || cannotStartYet}
                        onPress={() => handleStatusUpdate(booking._id, 'In Progress')}
                        className={`flex-1 py-3.5 rounded-2xl items-center justify-center ${cannotStartYet ? 'bg-slate-100' : 'bg-indigo-600 shadow-sm shadow-indigo-200'}`}
                      >
                        {actionLoading === booking._id ? (
                          <ActivityIndicator color="white" size="small" />
                        ) : (
                          <Text className={`text-[10px] font-black uppercase tracking-widest ${cannotStartYet ? 'text-slate-400' : 'text-white'}`}>
                            {cannotStartYet ? `Starts at ${booking.slot.time}` : 'Start Service'}
                          </Text>
                        )}
                      </TouchableOpacity>
                    ) : booking.status === 'In Progress' ? (
                      <TouchableOpacity 
                        activeOpacity={0.8}
                        disabled={!!actionLoading}
                        onPress={() => handleStatusUpdate(booking._id, 'Completed')}
                        className="flex-1 py-3.5 bg-emerald-600 rounded-2xl items-center justify-center shadow-sm shadow-emerald-200"
                      >
                        {actionLoading === booking._id ? (
                          <ActivityIndicator color="white" size="small" />
                        ) : (
                          <Text className="text-white text-[11px] font-black uppercase tracking-widest">Mark Completed</Text>
                        )}
                      </TouchableOpacity>
                    ) : (booking.status === 'Completed' || booking.status === 'Cancelled') ? (
                      <View className="flex-1 py-3 bg-slate-50 rounded-2xl items-center justify-center border border-slate-100">
                        <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                          {booking.status === 'Completed' ? 'Closed Request' : 'Cancelled'}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* Booking Details Modal */}
      <Modal visible={!!selectedBooking} transparent animationType="slide">
        <View className="flex-1 bg-slate-900/60 justify-end">
          <View className={`bg-white rounded-t-[32px] overflow-hidden max-h-[90%] border-t-2 ${selectedBooking?.isPlanPurchase ? 'border-t-amber-400' : 'border-t-blue-500'}`}>
            <View className="flex-row items-center justify-between p-6 border-b border-slate-100">
              <View>
                <View className="flex-row items-center gap-2 mb-1">
                  <Text className="text-lg font-black text-slate-900">
                    {selectedBooking?.isPlanPurchase 
                      ? "Plan Details" 
                      : selectedBooking?.totalAmount === 0 && selectedBooking?.service?.name?.includes('Wash #')
                        ? "Plan Wash"
                        : "Booking Details"}
                  </Text>
                  {selectedBooking?.isPlanPurchase && (
                    <View className="bg-amber-100 px-1.5 py-0.5 rounded">
                      <Text className="text-[9px] font-black uppercase tracking-widest text-amber-800">👑 Plan</Text>
                    </View>
                  )}
                  {selectedBooking?.serviceType === 'Home' && !selectedBooking?.isPlanPurchase && (
                    <View className="bg-purple-100 px-1.5 py-0.5 rounded flex-row items-center gap-1">
                      <Home size={10} color="#7e22ce" />
                      <Text className="text-[9px] font-bold uppercase tracking-widest text-purple-700">Home</Text>
                    </View>
                  )}
                </View>
                <Text className="text-[10px] font-medium text-slate-400 uppercase tracking-widest mt-1">ID: {selectedBooking?.bookingId || selectedBooking?._id}</Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedBooking(null)} className="w-10 h-10 bg-slate-50 items-center justify-center rounded-full">
                <X size={20} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView className="px-6 py-6" showsVerticalScrollIndicator={false}>
              
              <View className={`flex-row justify-between p-5 rounded-2xl mb-6 ${selectedBooking?.isPlanPurchase ? 'bg-amber-50 border border-amber-100/50' : 'bg-slate-50'}`}>
                <View>
                  <Text className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Current Status</Text>
                  <StatusBadge 
                    status={selectedBooking?.status} 
                    isPlan={selectedBooking?.isPlanPurchase}
                    remainingServices={selectedBooking?.remainingServices}
                    isExpired={
                      !selectedBooking?.isPlanPurchase && 
                      selectedBooking?.slot?.date && 
                      new Date(selectedBooking.slot.date).toISOString().split('T')[0] < currentISTDateStr && 
                      ['Pending', 'Confirmed'].includes(selectedBooking?.status)
                    }
                  />
                </View>
                <View className="items-end">
                  <Text className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Paid</Text>
                  <Text className="text-xl font-black text-slate-900">₹{selectedBooking?.totalAmount || selectedBooking?.service?.price}</Text>
                </View>
              </View>

              <View className="mb-6">
                <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3 border-b border-slate-100 pb-2">Customer Info</Text>
                <View className="flex-row">
                  <View className="flex-1">
                    <Text className="text-[10px] font-medium text-slate-500 mb-1">Name</Text>
                    <Text className="text-sm font-bold text-slate-900">{selectedBooking?.customer?.fullName || 'N/A'}</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-[10px] font-medium text-slate-500 mb-1">Phone</Text>
                    <Text className="text-sm font-bold text-slate-900">{selectedBooking?.customer?.phone || 'N/A'}</Text>
                  </View>
                </View>
              </View>

              <View className="mb-6">
                <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3 border-b border-slate-100 pb-2">
                  {selectedBooking?.isPlanPurchase ? 'Plan Information' : 'Service Details'}
                </Text>
                <View className="flex-row justify-between items-center mb-3">
                  <Text className="text-sm font-bold text-slate-700">{selectedBooking?.service?.name}</Text>
                  <Text className="text-sm font-black text-slate-900">₹{selectedBooking?.service?.price}</Text>
                </View>
                
                {selectedBooking?.isPlanPurchase ? (
                  <View className="bg-amber-50/50 p-4 rounded-xl border border-amber-100">
                    <View className="flex-row justify-between mb-2">
                      <Text className="text-[11px] font-bold text-amber-700">Services Included:</Text>
                      <Text className="text-[11px] font-black text-amber-800">{selectedBooking.totalServices} Services</Text>
                    </View>
                    <View className="flex-row justify-between">
                      <Text className="text-[11px] font-bold text-amber-700">Services Remaining:</Text>
                      <Text className="text-[11px] font-black text-amber-800">{selectedBooking.remainingServices} Left</Text>
                    </View>
                  </View>
                ) : (
                  <>
                    <View className="flex-row items-center gap-2 mb-2">
                      <Calendar size={14} color="#3b82f6" />
                      <Text className="text-xs font-bold text-slate-600">
                        Date: {new Date(selectedBooking?.slot?.date || new Date()).toLocaleDateString()}
                      </Text>
                    </View>
                    <View className="flex-row items-center gap-2">
                      <Clock size={14} color="#6366f1" />
                      <Text className="text-xs font-bold text-slate-600">
                        Time: {selectedBooking?.slot?.time}
                      </Text>
                    </View>
                  </>
                )}
              </View>

              <View className="mb-6">
                <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3 border-b border-slate-100 pb-2">Vehicle Details</Text>
                <View className="bg-slate-50 p-4 rounded-xl flex-row items-center gap-4">
                  <View className="w-10 h-10 bg-white rounded-xl items-center justify-center shadow-sm">
                    <CheckCircle2 size={18} color={selectedBooking?.isPlanPurchase ? '#f59e0b' : '#10b981'} />
                  </View>
                  <View>
                    <Text className="text-sm font-bold text-slate-900">{selectedBooking?.vehicle?.make} {selectedBooking?.vehicle?.model}</Text>
                    <Text className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mt-1">{selectedBooking?.vehicle?.plateNumber}</Text>
                  </View>
                </View>
              </View>

              {!selectedBooking?.isPlanPurchase && selectedBooking?.serviceType === 'Home' && selectedBooking?.homeAddress && (
                <View className="mb-8">
                  <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3 border-b border-slate-100 pb-2 flex-row items-center gap-2">
                    <MapPin size={12} color="#94a3b8" /> Service Address
                  </Text>
                  <View className="bg-purple-50 p-4 rounded-xl">
                    <Text className="text-sm font-medium text-slate-900">{selectedBooking.homeAddress.address}</Text>
                    <Text className="text-xs font-bold text-slate-600 uppercase tracking-widest mt-2">{selectedBooking.homeAddress.city}</Text>
                  </View>
                </View>
              )}

              <View className="h-10" />
            </ScrollView>
          </View>
        </View>
      </Modal>

      </SafeAreaView>
    </View>
  );
}
