import React, { useEffect, useState } from 'react';
import { 
  View, Text, ScrollView, ActivityIndicator, 
  RefreshControl, TouchableOpacity, Dimensions 
} from 'react-native';
import { 
  ShoppingBag, Users, TrendingUp, Clock, 
  CheckCircle2, AlertCircle, Crown, UserCheck,
  ChevronRight, BarChart3, Star, Menu, Info, AlertTriangle, XCircle, MoreVertical, Check, Trash2, ArrowRight, X, FileText, Home
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../../services/api';
import { useRouter, useNavigation } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { HeaderNotificationIcon } from '../../components/HeaderNotificationIcon';

const { width } = Dimensions.get('window');

export default function VendorDashboard() {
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
    { label: 'Revenue', val: `₹${stats?.revenue || 0}`, icon: <TrendingUp size={16} color="#059669" />, bg: 'bg-emerald-50', trend: '+12%' },
    { label: 'Orders', val: stats?.totalBookings || 0, icon: <ShoppingBag size={16} color="#2563eb" />, bg: 'bg-blue-50', trend: '+12%' },
    { label: 'Completed', val: stats?.completedBookings || 0, icon: <CheckCircle2 size={16} color="#4f46e5" />, bg: 'bg-indigo-50', trend: '+12%' },
    { label: 'Staff', val: stats?.totalWorkers || 0, icon: <Users size={16} color="#9333ea" />, bg: 'bg-purple-50', trend: '+12%' },
    { label: 'Popular Slot', val: stats?.popularSlot || 'N/A', icon: <Clock size={16} color="#ea580c" />, bg: 'bg-orange-50', trend: '+12%' },
    { label: 'Pending', val: stats?.pendingBookings || 0, icon: <AlertCircle size={16} color="#d97706" />, bg: 'bg-amber-50', trend: '+12%' },
  ];

  return (
    <SafeAreaView className="flex-1 bg-blue-600" edges={['top']}>
      {/* Custom Premium Header */}
      <View className="pt-3 pb-4 px-6 bg-blue-600 shadow-sm shadow-blue-900/20 flex-row justify-between items-center z-10">
        <View className="flex-row items-center gap-4">
          <TouchableOpacity 
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
            className="w-10 h-10 bg-white/10 items-center justify-center rounded-xl"
          >
            <Menu size={22} color="#ffffff" />
          </TouchableOpacity>
          <View>
            <Text className="text-xl font-black text-white tracking-tighter">Performance Overview</Text>
            <Text className="text-blue-200 text-[9px] font-bold uppercase tracking-widest mt-0.5">Real-time business intelligence</Text>
          </View>
        </View>
        <View className="bg-white/10 border border-white/20 px-3 py-1.5 rounded-xl shadow-sm flex-row items-center gap-2">
          <View className="w-2 h-2 bg-emerald-400 rounded-full" />
          <Text className="text-[9px] font-bold text-white uppercase tracking-widest">System Live</Text>
        </View>
      </View>

      <ScrollView 
        className="flex-1 bg-slate-50"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >

        {/* Stats Grid */}
        <View className="px-6 py-6">
          <View className="flex-row flex-wrap justify-between gap-y-3">
            {statCards.map((stat, i) => (
              <TouchableOpacity 
                key={i} 
                activeOpacity={0.7}
                className="w-[48.5%] bg-white border border-slate-100 rounded-3xl p-4 shadow-sm"
              >
                <View className="flex-row items-center justify-between mb-3">
                  <View className={`${stat.bg} p-2 rounded-2xl`}>
                    {stat.icon}
                  </View>
                  <View className="bg-white px-1.5 py-0.5 rounded-lg flex-row items-center gap-0.5">
                    <TrendingUp size={10} color="#10b981" />
                    <Text className="text-[9px] font-bold text-emerald-600">{stat.trend}</Text>
                  </View>
                </View>
                <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1" numberOfLines={1}>{stat.label}</Text>
                <Text className="text-xl font-black text-slate-900" numberOfLines={1}>{stat.val}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Transactions Section */}
        <View className="px-6 mb-6">
          <View className="bg-white border border-slate-100 rounded-[32px] p-6 shadow-sm">
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-[14px] font-bold text-slate-900 tracking-tight">Recent Transactions</Text>
              <TouchableOpacity onPress={() => router.push('/(vendor)/transactions')}>
                <Text className="text-blue-600 text-[10px] font-bold uppercase tracking-widest bg-blue-50 px-3 py-1.5 rounded-xl">Full Report</Text>
              </TouchableOpacity>
            </View>
            
            <View className="flex-row pb-3 border-b border-slate-100 mb-2">
              <Text className="flex-1 text-[10px] font-medium text-slate-600">Invoice ID</Text>
              <Text className="flex-[1.5] text-[10px] font-medium text-slate-600">Customer</Text>
              <Text className="w-16 text-[10px] font-medium text-slate-600 text-right">Amount</Text>
              <Text className="w-20 text-[10px] font-medium text-slate-600 text-right">Date</Text>
            </View>
            
            {transactions.slice(0, 5).map((tx, i) => (
              <TouchableOpacity key={i} activeOpacity={0.6} className="flex-row items-center py-3 border-b border-slate-50 last:border-b-0">
                <Text className="flex-1 text-[11px] font-medium text-blue-600" numberOfLines={1}>{tx.id}</Text>
                <Text className="flex-[1.5] text-[11px] text-slate-800" numberOfLines={1}>{tx.cust}</Text>
                <Text className="w-16 text-[11px] font-bold text-emerald-600 text-right">{tx.amt}</Text>
                <Text className="w-20 text-[11px] text-slate-600 text-right" numberOfLines={1}>{tx.date}</Text>
              </TouchableOpacity>
            ))}
            {transactions.length === 0 && (
              <Text className="text-center py-4 text-slate-400 text-[11px]">No transactions found.</Text>
            )}
          </View>
        </View>

        {/* Recent Activity Section */}
        <View className="px-6 mb-6">
          <View className="bg-white border border-slate-100 rounded-[32px] p-6 shadow-sm">
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-[14px] font-bold text-slate-900 tracking-tight">Recent Activity</Text>
              <TouchableOpacity onPress={() => setShowAllActivities(!showAllActivities)}>
                <Text className="text-blue-600 text-[10px] font-bold uppercase tracking-widest bg-blue-50 px-3 py-1.5 rounded-xl">{showAllActivities ? 'Show Less' : 'Full Report'}</Text>
              </TouchableOpacity>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="min-w-[500px]">
                <View className="flex-row pb-3 border-b border-slate-100 mb-2">
                  <Text className="w-24 text-[10px] font-medium text-slate-600">Type</Text>
                  <Text className="w-20 text-[10px] font-medium text-slate-600">Role</Text>
                  <Text className="w-24 text-[10px] font-medium text-slate-600">Name</Text>
                  <Text className="flex-1 text-[10px] font-medium text-slate-600 min-w-[120px]">Details</Text>
                  <Text className="w-24 text-[10px] font-medium text-slate-600">Date & Time</Text>
                </View>

                {(recentActivities || []).slice(0, showAllActivities ? recentActivities.length : 8).map((act, idx) => {
                  let actColor = 'bg-blue-50';
                  let actTextColor = 'text-blue-600';
                  if (act.activityType === 'Payment') { actColor = 'bg-emerald-50'; actTextColor = 'text-emerald-600'; }
                  else if (act.activityType === 'Cancelled') { actColor = 'bg-red-50'; actTextColor = 'text-red-600'; }
                  else if (act.activityType === 'Staff Added') { actColor = 'bg-purple-50'; actTextColor = 'text-purple-600'; }
                  else if (act.activityType === 'Staff Removed') { actColor = 'bg-orange-50'; actTextColor = 'text-orange-600'; }
                  else if (act.activityType === 'Staff Updated') { actColor = 'bg-amber-50'; actTextColor = 'text-amber-600'; }
                  else if (act.activityType === 'Service Done') { actColor = 'bg-indigo-50'; actTextColor = 'text-indigo-600'; }
                  else if (act.activityType === 'Feedback') { actColor = 'bg-pink-50'; actTextColor = 'text-pink-600'; }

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
                      <Text className="w-24 text-[11px] text-slate-500">{new Date(act.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</Text>
                    </View>
                  );
                })}
                {recentActivities.length === 0 && (
                  <Text className="p-4 text-center text-slate-400 text-[11px]">No recent activity.</Text>
                )}
              </View>
            </ScrollView>
            {!showAllActivities && recentActivities.length > 8 && (
              <View className="text-center pt-3 pb-1">
                <Text className="text-[10px] text-slate-400 text-center">Showing 8 of {recentActivities.length} activities</Text>
              </View>
            )}
          </View>
        </View>

        {/* Top Customers Leaderboard */}
        <View className="px-6 mb-10">
          <View className="bg-slate-900 rounded-[32px] p-6 shadow-xl shadow-slate-200 overflow-hidden flex flex-col mt-2">
            <View className="flex-row items-center gap-3 mb-8">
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
                  <View key={i} className="flex-row items-center justify-between py-2 group">
                    <View className="flex-row items-center gap-3">
                      <View className="w-9 h-9 bg-white/5 rounded-lg items-center justify-center">
                        <Text className="text-slate-400 font-bold text-[11px]">{i + 1}</Text>
                      </View>
                      <View className="min-w-[150px]">
                        <Text className="text-white font-bold text-[11px]" numberOfLines={1}>
                          {customer.name || customer.customerDetails?.fullName || 'Customer'}
                        </Text>
                        <Text className="text-slate-400 font-medium text-[9px] mt-0.5" numberOfLines={1}>
                          {customer.email || customer.customerDetails?.email || 'No email provided'}
                        </Text>
                        <View className="flex-row gap-2 mt-1 items-center">
                          <Text className="text-emerald-400 font-bold text-[9px] uppercase tracking-widest">
                            ₹{(customer.totalSpent || customer.spent || 0).toLocaleString()}
                          </Text>
                          <Text className="text-slate-600 font-bold text-[9px]">•</Text>
                          <Text className="text-amber-400 font-bold text-[9px] uppercase tracking-widest">
                            {customer.bookingsCount || customer.count || 0} Bookings
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                ))
              ) : (
                <View className="items-center py-10 opacity-40">
                  <Star size={32} color="#475569" className="mb-3" />
                  <Text className="text-[10px] font-bold uppercase tracking-widest text-white">Initializing Leaderboard</Text>
                </View>
              )}
            </View>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
