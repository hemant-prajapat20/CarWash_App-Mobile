import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, RefreshControl, Image } from 'react-native';
import { Calendar, Clock, MapPin, ChevronRight, Package, Menu, Search, AlertCircle, Printer, User } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import api from '../../services/api';
import { useRouter } from 'expo-router';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { HeaderNotificationIcon } from '../../components/HeaderNotificationIcon';

export default function MyBookings() {
  const { user } = useSelector((state: any) => state.auth);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();
  const router = useRouter();

  const fetchBookings = async () => {
    try {
      const response = await api.get('/customer/my-bookings');
      if (response.data.success) {
        setBookings(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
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

  const StatusBadge = ({ status }: { status: string }) => {
    let bg = 'bg-slate-100', text = 'text-slate-600', icon = AlertCircle;
    if (status === 'Completed') { bg = 'bg-emerald-50'; text = 'text-emerald-600'; }
    if (status === 'Pending') { bg = 'bg-amber-50'; text = 'text-amber-600'; }
    if (status === 'In Progress') { bg = 'bg-blue-50'; text = 'text-blue-600'; }
    if (status === 'Confirmed') { bg = 'bg-indigo-50'; text = 'text-indigo-600'; }
    if (status === 'Cancelled') { bg = 'bg-rose-50'; text = 'text-rose-600'; }

    return (
      <View className={`${bg} px-3 py-1 rounded-full border border-transparent`}>
        <Text className={`${text} text-[9px] font-black uppercase tracking-widest`}>{status}</Text>
      </View>
    );
  };

  const renderBooking = ({ item }: { item: any }) => (
    <TouchableOpacity 
      activeOpacity={0.8}
      className="bg-white mx-5 mb-5 p-6 rounded-3xl border border-slate-100 shadow-sm shadow-slate-200/50"
    >
      <View className="flex-row justify-between items-start mb-5">
        <View className="flex-1 pr-4">
          <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Active Order</Text>
          <Text className="text-xl font-black text-slate-900 tracking-tighter" numberOfLines={1}>{item.service?.name || 'General Wash'}</Text>
        </View>
        <StatusBadge status={item.status} />
      </View>

      <View className="bg-slate-50 rounded-3xl p-5 mb-6 border border-slate-100">
        <View className="flex-row items-center gap-4 mb-4">
          <View className="w-10 h-10 bg-white rounded-xl items-center justify-center shadow-sm">
             <Calendar size={18} color="#2563eb" />
          </View>
          <View>
            <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Scheduled For</Text>
            <Text className="text-sm font-bold text-slate-700">
              {new Date(item.slot?.date || new Date()).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-4 mb-4">
          <View className="w-10 h-10 bg-white rounded-xl items-center justify-center shadow-sm">
             <Clock size={18} color="#2563eb" />
          </View>
          <View>
            <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Time Slot</Text>
            <Text className="text-sm font-bold text-slate-700">{item.slot?.time || 'Flexible'}</Text>
          </View>
        </View>

        {item.serviceType === 'Home' && item.homeAddress && (
          <View className="flex-row items-start gap-4 mt-2 mb-2 p-3 bg-amber-50 rounded-2xl border border-amber-100">
            <View className="w-8 h-8 bg-amber-100/50 rounded-lg items-center justify-center shadow-sm shrink-0">
               <MapPin size={14} color="#d97706" />
            </View>
            <View className="flex-1">
              <Text className="text-[8px] font-black text-amber-600/60 uppercase tracking-widest">Home Service Address</Text>
              <Text className="text-xs font-bold text-amber-900 mt-0.5">{item.homeAddress.address}, {item.homeAddress.city}</Text>
            </View>
          </View>
        )}
      </View>

      <View className="flex-row justify-between items-center pt-5 border-t border-slate-50">
        <View className="flex-1 flex-row items-center gap-3">
           <View className="w-10 h-10 bg-slate-900 rounded-xl items-center justify-center shadow-sm">
              <Package size={18} color="white" />
           </View>
           <View>
             <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total Pay</Text>
             <View className="flex-row items-baseline gap-2">
               <Text className="text-lg font-black text-slate-900 tracking-tighter">₹{item.totalAmount || '0'}</Text>
               <View className={`px-2 py-0.5 rounded ${item.paymentMode === 'Cash' ? 'bg-amber-100' : 'bg-emerald-100'}`}>
                 <Text className={`text-[8px] font-black uppercase tracking-wider ${item.paymentMode === 'Cash' ? 'text-amber-700' : 'text-emerald-700'}`}>
                   {item.paymentMode || 'Online'}
                 </Text>
               </View>
             </View>
           </View>
        </View>
        
        {item.paymentStatus === 'Success' && (
          <TouchableOpacity 
            onPress={() => router.push(`/invoice/${item._id}` as any)}
            className="bg-blue-50 px-4 py-2 rounded-xl flex-row items-center gap-2"
          >
            <Printer size={14} color="#2563eb" />
            <Text className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Receipt</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-blue-600" edges={['top']}>
      {/* Top Navbar Matching Web */}
      <View className="bg-blue-600 pt-2 pb-3 px-4 flex-row justify-between items-center z-10 shadow-sm shadow-blue-900/20">
        <View className="flex-row items-center gap-3">
          <TouchableOpacity 
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
            className="w-10 h-10 items-center justify-center rounded-xl bg-white/10"
          >
            <Menu size={20} color="#ffffff" />
          </TouchableOpacity>
          <Text className="text-lg font-black text-white tracking-tighter">My Bookings</Text>
        </View>

        <View className="flex-row items-center gap-3">
          <HeaderNotificationIcon role="customer" theme="dark" />
          <TouchableOpacity onPress={() => router.push('/(customer)/c-profile')} className="flex-row items-center gap-2">
            <View className="w-9 h-9 bg-white/10 rounded-full items-center justify-center border border-white/20 overflow-hidden">
               {user?.avatar ? (
                 <Image source={{ uri: user.avatar }} className="w-full h-full" />
               ) : (
                 <User size={16} color="#ffffff" />
               )}
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <View className="bg-slate-50 flex-1">
        {loading && !refreshing ? (
          <View className="flex-1 items-center justify-center">
             <ActivityIndicator color="#2563eb" size="large" />
             <Text className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-4">Retrieving Orders...</Text>
          </View>
        ) : (
          <FlatList 
            data={bookings}
            renderItem={renderBooking}
            keyExtractor={(item: any) => item._id}
            contentContainerStyle={{ paddingBottom: 40 }}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListHeaderComponent={
              <View className="px-6 pt-8 pb-6">
                <Text className="text-2xl font-black text-slate-900 tracking-tighter mb-1.5">Active Bookings</Text>
                <Text className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Track your scheduled car washes</Text>
              </View>
            }
            ListEmptyComponent={
              <View className="flex-1 items-center justify-center pt-10 px-10">
                 <View className="w-24 h-24 bg-white rounded-[40px] items-center justify-center mb-6 shadow-sm">
                    <Calendar size={40} color="#cbd5e1" />
                 </View>
                 <Text className="text-slate-900 font-black text-xl text-center">No Bookings Yet</Text>
                 <Text className="text-slate-400 text-[11px] font-bold uppercase tracking-widest mt-2 text-center leading-4">
                    Your scheduled car care services will appear here once you place an order.
                 </Text>
                 <TouchableOpacity 
                   onPress={() => router.replace('/(customer)/search')}
                   className="mt-8 bg-blue-600 px-6 py-3 rounded-2xl shadow-lg shadow-blue-200"
                 >
                    <Text className="text-white font-black text-[10px] uppercase tracking-widest">Find Centers</Text>
                 </TouchableOpacity>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}
