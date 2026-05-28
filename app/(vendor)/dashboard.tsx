import React, { useEffect, useState } from 'react';
import { 
  View, Text, ScrollView, ActivityIndicator, 
  RefreshControl, TouchableOpacity, Dimensions, Image
} from 'react-native';
import { 
  ShoppingBag, Users, TrendingUp, Clock, 
  CheckCircle2, AlertCircle, Crown, UserCheck,
  ChevronRight, BarChart3, Star, Menu, Info, AlertTriangle, XCircle, MoreVertical, Check, Trash2, ArrowRight, X, FileText, Home, Bell, User
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../../services/api';
import { useRouter, useNavigation } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { HeaderNotificationIcon } from '../../components/HeaderNotificationIcon';
import { useSelector } from 'react-redux';

const { width } = Dimensions.get('window');

export default function VendorDashboard() {
  const { user } = useSelector((state: any) => state.auth);
  const { unreadCount } = useSelector((state: any) => state.notifications || { unreadCount: 0 });
  const router = useRouter();
  const navigation = useNavigation();
  const [stats, setStats] = useState<any>(null);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [topCustomers, setTopCustomers] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAllActivities, setShowAllActivities] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const dashboardRes = await api.get('/vendor/dashboard');
      if (dashboardRes.data.success) {
        setStats(dashboardRes.data.data.stats);
        setRecentActivities(dashboardRes.data.data.recentBookings || []);
        setTopCustomers(dashboardRes.data.data.topCustomers || []);
      }
      const transactionsRes = await api.get('/vendor/transactions');
      if (transactionsRes.data.success) {
        setTransactions(transactionsRes.data.data || []);
      }
    } catch (err) {
      console.error('Error fetching vendor dashboard stats:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <View className="relative">
          <ActivityIndicator size="large" color="#2563eb" />
          <View className="absolute inset-0 items-center justify-center">
             <BarChart3 size={12} color="#2563eb" />
          </View>
        </View>
        <Text className="mt-4 text-slate-400 font-bold uppercase tracking-widest text-[10px]">Analyzing Performance...</Text>
      </View>
    );
  }

  const statCards = [
    { label: 'Revenue', val: `₹${stats?.revenue || 0}`, icon: <TrendingUp size={16} color="#059669" />, bg: 'bg-emerald-50' },
    { label: 'Orders', val: stats?.totalBookings || 0, icon: <ShoppingBag size={16} color="#2563eb" />, bg: 'bg-blue-50' },
    { label: 'Completed', val: stats?.completedBookings || 0, icon: <CheckCircle2 size={16} color="#4f46e5" />, bg: 'bg-indigo-50' },
    { label: 'Staff', val: stats?.totalWorkers || 0, icon: <Users size={16} color="#9333ea" />, bg: 'bg-purple-50' },
    { label: 'Popular Slot', val: stats?.popularSlot || 'N/A', icon: <Clock size={16} color="#ea580c" />, bg: 'bg-orange-50' },
    { label: 'Pending', val: stats?.pendingBookings || 0, icon: <AlertCircle size={16} color="#d97706" />, bg: 'bg-amber-50' },
  ];

  return (
    <View className="flex-1 bg-[#F8FAFC]">
      {/* Blue Header Background */}
      <View className="absolute top-0 left-0 right-0 h-[220px] bg-blue-600 rounded-b-[40px]" />
      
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
              <Text className="text-[22px] font-bold text-white tracking-tighter leading-tight">Dashboard</Text>
              <Text className="text-blue-100 text-[12px] mt-0.5">Welcome back, Vendor 👋</Text>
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
          contentContainerStyle={{ paddingBottom: 120 }}
        >

          {/* Stats Grid */}
          <View className="px-6 mb-6 mt-4">
            <View className="flex-row justify-between mb-4">
              {/* Total Revenue */}
              <View className="w-[48%] bg-white border border-slate-100 rounded-[20px] p-4 shadow-sm">
                <Text className="text-[11px] font-medium text-slate-500 mb-1">Total Revenue</Text>
                <Text className="text-[20px] font-bold text-slate-900 mb-2">₹ {(stats?.revenue || 0).toLocaleString('en-IN')}</Text>
                <View className="flex-row items-center justify-between mt-2">
                  <Text className="text-[10px] font-bold text-emerald-500">Gross</Text>
                </View>
              </View>

              {/* Total Bookings */}
              <TouchableOpacity onPress={() => router.push('/(vendor)/bookings')} className="w-[48%] bg-white border border-slate-100 rounded-[20px] p-4 shadow-sm">
                <Text className="text-[11px] font-medium text-slate-500 mb-1">Total Bookings</Text>
                <Text className="text-[20px] font-bold text-slate-900 mb-2">{stats?.totalBookings || 0}</Text>
                <View className="flex-row items-center justify-between mt-2">
                  <Text className="text-[10px] font-bold text-emerald-500">All Time</Text>
                </View>
              </TouchableOpacity>
            </View>

            <View className="flex-row justify-between">
              {/* Pending Bookings */}
              <TouchableOpacity onPress={() => router.push('/(vendor)/bookings')} className="w-[48%] bg-white border border-slate-100 rounded-[20px] p-4 shadow-sm flex-row justify-between items-center">
                <View>
                  <Text className="text-[11px] font-medium text-slate-500 mb-1">Pending</Text>
                  <Text className="text-[20px] font-bold text-slate-900">{stats?.pendingBookings || 0}</Text>
                  <Text className="text-[10px] font-bold text-amber-500 mt-2">View all</Text>
                </View>
                <ChevronRight size={16} color="#f59e0b" />
              </TouchableOpacity>

              {/* Completed Bookings */}
              <TouchableOpacity onPress={() => router.push('/(vendor)/bookings')} className="w-[48%] bg-white border border-slate-100 rounded-[20px] p-4 shadow-sm flex-row justify-between items-center">
                <View>
                  <Text className="text-[11px] font-medium text-slate-500 mb-1">Completed</Text>
                  <Text className="text-[20px] font-bold text-slate-900">{stats?.completedBookings || 0}</Text>
                  <Text className="text-[10px] font-bold text-emerald-500 mt-2">View all</Text>
                </View>
                <ChevronRight size={16} color="#10b981" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Revenue Overview */}
          <View className="px-6 mb-6">
            <View className="bg-white rounded-[24px] p-5 shadow-sm border border-slate-100">
              <View className="flex-row justify-between items-center mb-6">
                <Text className="text-[14px] font-bold text-slate-900">Revenue Overview</Text>
              </View>
              
              <View className="h-40 flex-row items-end justify-between pt-4 pb-6 relative">
                <View className="absolute left-0 right-0 top-4 h-[1px] bg-slate-50" />
                <View className="absolute left-0 right-0 top-[40%] h-[1px] bg-slate-50" />
                <View className="absolute left-0 right-0 top-[75%] h-[1px] bg-slate-50" />

                {[20, 40, 30, 80, 50, 70, 90].map((height, idx) => {
                  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
                  const isToday = idx === new Date().getDay();
                  return (
                    <View key={idx} className="items-center w-[12%]">
                      <View 
                        className={`w-full rounded-t-sm ${isToday ? 'bg-blue-600' : 'bg-blue-100'}`} 
                        style={{ height: `${height}%` }} 
                      />
                      <Text className={`text-[10px] mt-2 ${isToday ? 'text-blue-600 font-bold' : 'text-slate-400'}`}>
                        {days[idx]}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>

          {/* Recent Transactions Section */}
          <View className="px-6 mb-6">
            <View className="bg-white rounded-[24px] p-5 shadow-sm border border-slate-100">
              <View className="flex-row items-center justify-between mb-4">
                <Text className="text-[14px] font-bold text-slate-900 tracking-tight">Recent Transactions</Text>
                <TouchableOpacity onPress={() => router.push('/(vendor)/transactions')}>
                  <Text className="text-blue-600 text-[11px] font-bold bg-blue-50 px-2 py-1 rounded-lg">Full Report</Text>
                </TouchableOpacity>
              </View>
              
              {transactions.slice(0, 3).map((tx, i) => (
                <TouchableOpacity 
                  key={i} 
                  activeOpacity={0.6} 
                  onPress={() => router.push(`/invoice/${tx.bookingId || tx.id}` as any)}
                  className="flex-row items-center py-3 border-b border-slate-50 last:border-b-0"
                >
                  <View className="w-10 h-10 bg-blue-500 rounded-full items-center justify-center mr-3">
                    <Text className="text-white font-bold text-[12px]">{tx.cust?.substring(0,2).toUpperCase() || 'TX'}</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-[13px] font-bold text-slate-900 mb-0.5" numberOfLines={1}>{tx.cust || 'Customer'}</Text>
                    <Text className="text-[11px] text-slate-500" numberOfLines={1}>{tx.details || tx.id}</Text>
                    <Text className="text-[10px] text-slate-400 mt-0.5">{tx.date}</Text>
                  </View>
                  <View className="items-end">
                    <Text className="text-[14px] font-black text-emerald-500 mb-1">₹{tx.amt}</Text>
                  </View>
                </TouchableOpacity>
              ))}
              {transactions.length === 0 && (
                <Text className="text-center py-4 text-slate-400 text-[11px]">No recent transactions.</Text>
              )}
            </View>
          </View>

          {/* Recent Activity Section */}
          <View className="px-6 mb-6">
            <View className="bg-white border border-slate-100 rounded-[24px] p-5 shadow-sm">
              <View className="flex-row items-center justify-between mb-4">
                <Text className="text-[14px] font-bold text-slate-900 tracking-tight">Recent Activity</Text>
                <TouchableOpacity onPress={() => setShowAllActivities(!showAllActivities)}>
                  <Text className="text-blue-600 text-[11px] font-bold bg-blue-50 px-2 py-1 rounded-lg">{showAllActivities ? 'Show Less' : 'View All'}</Text>
                </TouchableOpacity>
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="min-w-[500px]">
                  <View className="flex-row pb-3 border-b border-slate-100 mb-2">
                    <Text className="w-24 text-[10px] font-medium text-slate-600">Type</Text>
                    <Text className="w-20 text-[10px] font-medium text-slate-600">Role</Text>
                    <Text className="w-24 text-[10px] font-medium text-slate-600">Name</Text>
                    <Text className="flex-1 text-[10px] font-medium text-slate-600 min-w-[120px]">Details</Text>
                    <Text className="w-24 text-[10px] font-medium text-slate-600">Time</Text>
                  </View>

                  {(recentActivities || []).slice(0, showAllActivities ? recentActivities.length : 5).map((act, idx) => {
                    let actColor = 'bg-blue-50';
                    let actTextColor = 'text-blue-600';
                    if (act.activityType === 'Payment') { actColor = 'bg-emerald-50'; actTextColor = 'text-emerald-600'; }
                    else if (act.activityType === 'Cancelled') { actColor = 'bg-red-50'; actTextColor = 'text-red-600'; }
                    else if (act.activityType === 'Staff Added') { actColor = 'bg-purple-50'; actTextColor = 'text-purple-600'; }

                    return (
                      <View key={idx} className="flex-row items-center py-3 border-b border-slate-50 last:border-b-0">
                        <View className="w-24">
                          <View className={`self-start px-2 py-0.5 rounded-md ${actColor}`}>
                            <Text className={`text-[9px] font-bold uppercase tracking-wider ${actTextColor}`}>{act.activityType}</Text>
                          </View>
                        </View>
                        <View className="w-20">
                          <View className={`self-start px-1.5 py-0.5 rounded ${act.role === 'Staff' ? 'bg-purple-50' : 'bg-sky-50'}`}>
                            <Text className={`text-[9px] font-bold uppercase tracking-wider ${act.role === 'Staff' ? 'text-purple-500' : 'text-sky-500'}`}>{act.role || 'Customer'}</Text>
                          </View>
                        </View>
                        <Text className="w-24 text-[11px] font-medium text-slate-800" numberOfLines={1}>{act.name || 'Unknown'}</Text>
                        <Text className="flex-1 text-[11px] text-slate-700 min-w-[120px]" numberOfLines={1}>{act.details || ''}</Text>
                        <Text className="w-24 text-[10px] text-slate-500">{new Date(act.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</Text>
                      </View>
                    );
                  })}
                  {recentActivities.length === 0 && (
                    <Text className="p-4 text-center text-slate-400 text-[11px]">No recent activity.</Text>
                  )}
                </View>
              </ScrollView>
            </View>
          </View>

          {/* Top Customers Leaderboard */}
          <View className="px-6 mb-10">
            <View className="bg-blue-600 rounded-[24px] p-5 shadow-xl shadow-slate-200 overflow-hidden flex flex-col">
              <View className="flex-row items-center gap-3 mb-6">
                <View className="w-10 h-10 bg-amber-400/10 rounded-xl items-center justify-center">
                  <Crown size={20} color="#fbbf24" />
                </View>
                <View>
                  <Text className="text-white font-bold text-[14px] tracking-tight">Top Customers</Text>
                  <Text className="text-slate-500 text-[9px] font-bold uppercase tracking-widest mt-0.5">High-Value Leaders</Text>
                </View>
              </View>

              <View className="space-y-4">
                {topCustomers.length > 0 ? (
                  topCustomers.slice(0, 3).map((customer, i) => (
                    <View key={i} className="flex-row items-center justify-between py-2">
                      <View className="flex-row items-center gap-3">
                        <View className="w-9 h-9 bg-white/10 rounded-lg items-center justify-center">
                          <Text className="text-slate-300 font-bold text-[11px]">{i + 1}</Text>
                        </View>
                        <View className="min-w-[150px]">
                          <Text className="text-white font-bold text-[12px]" numberOfLines={1}>
                            {customer.name || customer.customerDetails?.fullName || 'Customer'}
                          </Text>
                          <Text className="text-slate-400 font-medium text-[10px] mt-0.5" numberOfLines={1}>
                            {customer.email || customer.customerDetails?.email || 'No email provided'}
                          </Text>
                        </View>
                      </View>
                      <View className="items-end">
                        <Text className="text-emerald-400 font-bold text-[11px] mb-0.5">
                          ₹{(customer.totalSpent || customer.spent || 0).toLocaleString('en-IN')}
                        </Text>
                        <Text className="text-amber-400 font-bold text-[9px] uppercase tracking-widest">
                          {customer.bookingsCount || customer.count || 0} Bookings
                        </Text>
                      </View>
                    </View>
                  ))
                ) : (
                  <View className="items-center py-6 opacity-50">
                    <Star size={24} color="#475569" className="mb-2" />
                    <Text className="text-[10px] font-bold uppercase tracking-widest text-white">Initializing Leaderboard</Text>
                  </View>
                )}
              </View>
            </View>
          </View>

        </ScrollView>
      </SafeAreaView>

      {/* Fake Bottom Tab Navigation */}
      <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-100 flex-row justify-between items-center pt-3 pb-8 px-8 shadow-2xl shadow-blue-900">
        <TouchableOpacity className="items-center" onPress={() => {}}>
          <Home size={22} color="#2563eb" />
          <Text className="text-[10px] font-bold text-blue-600 mt-1">Home</Text>
        </TouchableOpacity>
        <TouchableOpacity className="items-center" onPress={() => router.push('/(vendor)/bookings')}>
          <ShoppingBag size={22} color="#94a3b8" />
          <Text className="text-[10px] font-medium text-slate-400 mt-1">Bookings</Text>
        </TouchableOpacity>
        <TouchableOpacity className="items-center" onPress={() => router.push('/(vendor)/workers')}>
          <Users size={22} color="#94a3b8" />
          <Text className="text-[10px] font-medium text-slate-400 mt-1">Workers</Text>
        </TouchableOpacity>
        <TouchableOpacity className="items-center" onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
          <MoreVertical size={22} color="#94a3b8" />
          <Text className="text-[10px] font-medium text-slate-400 mt-1">More</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
