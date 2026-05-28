import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl , Image } from 'react-native';
import { 
  BarChart3, TrendingUp, Download, PieChart, Activity, 
  Menu, Users, Scale, DollarSign, CheckCircle2, Crown, ShoppingBag, 
  ChevronRight, Award, Clock, Calendar, CheckSquare, User, Bell
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useNavigation } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import api from '../../services/api';
import { useSelector } from 'react-redux';
import { HeaderNotificationIcon } from '../../components/HeaderNotificationIcon';

type TabType = 'all' | 'revenue' | 'gst' | 'packages' | 'customers' | 'subscriptions';

export default function VendorReports() {
  const { user } = useSelector((state: any) => state.auth);
  const { unreadCount } = useSelector((state: any) => state.notifications || { unreadCount: 0 });
  const router = useRouter();
  const navigation = useNavigation();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('all');

  const fetchReports = async () => {
    try {
      const response = await api.get('/vendor/reports');
      if (response.data.success) {
        setData(response.data.data);
      }
    } catch (err) {
      console.error('Failed to load reports:', err);
    }
  };

  const loadData = async () => {
    setLoading(true);
    await fetchReports();
    setLoading(false);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchReports();
    setRefreshing(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#2563eb" />
        <Text className="mt-4 text-slate-400 font-bold uppercase tracking-widest text-[10px]">Aggregating Business Intelligence...</Text>
      </SafeAreaView>
    );
  }

  if (!data) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center px-8">
        <Text className="text-lg font-black text-slate-900 tracking-tighter mb-2">Reports Unavailable</Text>
        <Text className="text-xs font-semibold text-slate-400 text-center mb-6">Failed to retrieve sales reports. Please check your network connection.</Text>
        <TouchableOpacity onPress={loadData} className="bg-blue-600 px-6 py-3 rounded-xl">
          <Text className="text-white text-xs font-black uppercase tracking-widest">Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const { 
    summary, 
    monthlyTrend, 
    topServices, 
    topCustomers, 
    planDetails, 
    recentTxns, 
    paymentModeBreakdown, 
    serviceTypeBreakdown 
  } = data;
  
  const maxRevenue = monthlyTrend && monthlyTrend.length > 0 
    ? Math.max(...monthlyTrend.map((d: any) => d.bookingRevenue + d.planRevenue))
    : 1000;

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
              <Text className="text-[22px] font-bold text-white tracking-tighter leading-tight">Analytics</Text>
              <Text className="text-blue-100 text-[12px] mt-0.5">Performance Reports</Text>
            </View>
          </View>
          <View className="flex-row items-center gap-2">
            <TouchableOpacity onPress={() => router.push('/(vendor)/notifications' as any)} className="w-10 h-10 items-center justify-center rounded-full bg-white/10 relative mr-1">
              <Bell size={20} color="#ffffff" />
              {unreadCount > 0 && (
                <View className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-blue-600" />
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/(vendor)/profile')} className="w-10 h-10 bg-white/10 rounded-full items-center justify-center border border-white/20 overflow-hidden">
               {user?.avatar ? (
                 <Image source={{ uri: user.avatar }} className="w-full h-full" />
               ) : (
                 <User size={16} color="#ffffff" />
               )}
            </TouchableOpacity>
          </View>
        </View>

      <ScrollView 
        className="flex-1" 
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#ffffff" />}
      >

        {/* Tab Bar Selector */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          contentContainerStyle={{ paddingHorizontal: 24, gap: 8, paddingVertical: 14 }}
          className="bg-transparent"
        >
          {[
            { id: 'all', label: 'Overview' },
            { id: 'revenue', label: 'Revenue trends' },
            { id: 'gst', label: 'GST Compliance' },
            { id: 'packages', label: 'Services' },
            { id: 'customers', label: 'Patrons' },
            { id: 'subscriptions', label: 'Subscriptions' }
          ].map(tab => (
            <TouchableOpacity
              key={tab.id}
              onPress={() => setActiveTab(tab.id as TabType)}
              className={`px-4 py-2.5 rounded-full border ${
                activeTab === tab.id 
                  ? 'bg-white border-white shadow-sm' 
                  : 'bg-white/10 border-white/20'
              }`}
            >
              <Text 
                className={`text-[10px] font-bold uppercase tracking-widest ${
                  activeTab === tab.id ? 'text-blue-600' : 'text-white'
                }`}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View className="pt-6 pb-20">
          {/* Scrollable KPI Cards Row */}
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            contentContainerStyle={{ paddingHorizontal: 24, gap: 20, paddingBottom: 20 }}
          >
            {[
              { label: 'Total Revenue', value: `₹${(summary.totalRevenue || 0).toLocaleString()}`, sub: 'Gross earnings', icon: DollarSign, color: '#10b981', bg: 'bg-emerald-50' },
              { label: 'Standard Washes', value: `₹${(summary.bookingRevenue || 0).toLocaleString()}`, sub: 'Direct bookings', icon: ShoppingBag, color: '#3b82f6', bg: 'bg-blue-50' },
              { label: 'Subscriptions', value: `₹${(summary.planRevenue || 0).toLocaleString()}`, sub: 'Prepaid service plans', icon: Crown, color: '#f59e0b', bg: 'bg-amber-50' },
              { label: 'Washes Completed', value: summary.completedBookings || 0, sub: `Out of ${summary.totalBookings || 0} washes`, icon: CheckCircle2, color: '#6366f1', bg: 'bg-indigo-50' },
              { label: 'GST Liability', value: `₹${(summary.totalGst || 0).toLocaleString()}`, sub: 'Inclusive 18%', icon: Scale, color: '#ef4444', bg: 'bg-rose-50' },
              { label: 'Total Patrons', value: summary.totalCustomers || 0, sub: 'Unique customers', icon: Users, color: '#06b6d4', bg: 'bg-cyan-50' },
            ].map((kpi, i) => (
              <View key={i} className="w-[150px] bg-white border border-slate-100 rounded-[28px] p-5 shadow-sm">
                <View className="flex-row justify-between items-start mb-4">
                  <View className={`w-10 h-10 rounded-2xl items-center justify-center ${kpi.bg}`}>
                    <kpi.icon size={18} color={kpi.color} />
                  </View>
                </View>
                <Text className="text-[8px] font-black text-slate-400 uppercase tracking-wider mb-1" numberOfLines={1}>{kpi.label}</Text>
                <Text className="text-base font-black text-slate-900 tracking-tight" numberOfLines={1}>{kpi.value}</Text>
                <Text className="text-[7px] font-bold text-slate-400 uppercase tracking-widest mt-1" numberOfLines={1}>{kpi.sub}</Text>
              </View>
            ))}
          </ScrollView>

          {/* ========================================================
              TAB CONTENT 1: OVERVIEW
             ======================================================== */}
          <View className="space-y-6">
            {(activeTab === 'all' || activeTab === 'revenue') && (
              <React.Fragment>
              {/* Revenue Growth chart */}
              <View className="mx-6 mb-6 bg-white border border-slate-100 rounded-[40px] p-6 shadow-sm">
                <View className="flex-row justify-between items-center mb-10">
                  <View className="flex-row items-center gap-3">
                    <View className="w-14 h-14 bg-blue-50 rounded-[20px] items-center justify-center">
                      <BarChart3 size={28} color="#2563eb" />
                    </View>
                    <View>
                      <Text className="text-sm font-black text-slate-900 uppercase tracking-tight">Revenue Stream</Text>
                      <Text className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">Monthly Growth Trend</Text>
                    </View>
                  </View>
                  <View className="flex-row items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-xl border border-blue-100">
                    <TrendingUp size={14} color="#2563eb" />
                    <Text className="text-[11px] font-black text-blue-600">Active</Text>
                  </View>
                </View>

                {monthlyTrend && monthlyTrend.length > 0 ? (
                  <View className="h-56 flex-row items-end justify-between gap-3 px-2">
                    {monthlyTrend.map((stat: any, i: number) => {
                      const total = stat.bookingRevenue + stat.planRevenue;
                      return (
                        <View key={i} className="flex-1 items-center justify-end h-full">
                          <View 
                            className="w-full bg-slate-50 rounded-2xl mb-4 relative overflow-hidden"
                            style={{ height: `${Math.max(12, ((total / (maxRevenue || 1)) * 100))}%` }}
                          >
                            <View className="absolute top-0 bottom-0 left-0 right-0 bg-blue-600 rounded-2xl opacity-80" />
                            <View className="absolute top-0 left-0 right-0 bg-amber-500 rounded-t-2xl" style={{ height: `${(stat.planRevenue / (total || 1)) * 100}%` }} />
                          </View>
                          <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</Text>
                        </View>
                      );
                    })}
                  </View>
                ) : (
                  <View className="h-56 items-center justify-center">
                    <Text className="text-xs font-black text-slate-300 uppercase tracking-widest">No Trend Data Available</Text>
                  </View>
                )}
                
                <View className="flex-row justify-center gap-6 mt-6 border-t border-slate-50 pt-5">
                  <View className="flex-row items-center gap-2">
                    <View className="w-3 h-3 bg-blue-600 rounded" />
                    <Text className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Direct Bookings</Text>
                  </View>
                  <View className="flex-row items-center gap-2">
                    <View className="w-3 h-3 bg-amber-500 rounded" />
                    <Text className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Prepaid Plans</Text>
                  </View>
                </View>
              </View>
              </React.Fragment>
            )}

            {activeTab === 'all' && (
              <React.Fragment>
              {/* Channel Split Card (Online vs Cash) */}
              <View className="mx-6 mb-6 bg-white border border-slate-100 rounded-[36px] p-6 shadow-sm">
                <View className="flex-row justify-between items-center mb-6">
                  <View>
                    <Text className="text-sm font-black text-slate-900 uppercase">Channel Payments</Text>
                    <Text className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Split between Cash and Online</Text>
                  </View>
                  <Activity size={20} color="#2563eb" />
                </View>

                <View className="space-y-4">
                  {paymentModeBreakdown && paymentModeBreakdown.map((pm: any, index: number) => {
                    const percentage = ((pm.revenue / (summary.bookingRevenue || 1)) * 100).toFixed(0);
                    return (
                      <View key={index} className="space-y-2">
                        <View className="flex-row justify-between items-baseline">
                          <Text className="text-xs font-black text-slate-700 uppercase tracking-wide">{pm._id}</Text>
                          <Text className="text-xs font-bold text-slate-900">₹{pm.revenue.toLocaleString()} ({percentage}%)</Text>
                        </View>
                        <View className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                          <View 
                            className={`h-full rounded-full ${pm._id === 'Online' ? 'bg-blue-600' : 'bg-emerald-500'}`} 
                            style={{ width: `${percentage}%` as any }}
                          />
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>

              {/* Service delivery mode Split (Shop vs Home) */}
              <View className="mx-6 mb-6 bg-white border border-slate-100 rounded-[36px] p-6 shadow-sm">
                <View className="flex-row justify-between items-center mb-6">
                  <View>
                    <Text className="text-sm font-black text-slate-900 uppercase">Delivery Mode Split</Text>
                    <Text className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Shop vs Home bookings volume</Text>
                  </View>
                  <Crown size={20} color="#f59e0b" />
                </View>

                <View className="flex-row gap-4">
                  {serviceTypeBreakdown && serviceTypeBreakdown.map((st: any, index: number) => (
                    <View key={index} className="flex-1 bg-slate-50 border border-slate-100 p-4 rounded-3xl items-center">
                      <Text className="text-[8px] font-black text-slate-400 uppercase tracking-wider">{st._id}</Text>
                      <Text className="text-xl font-black text-slate-900 mt-2">{st.count} Washes</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* Recent Transactions list */}
              <View className="mx-6 mb-6 bg-white border border-slate-100 rounded-[40px] p-6 shadow-sm">
                <View className="flex-row justify-between items-center mb-6">
                  <View>
                    <Text className="text-sm font-black text-slate-900 uppercase">Recent Activity</Text>
                    <Text className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Latest transaction updates</Text>
                  </View>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="max-w-full">
                  <View className="min-w-[420px] divide-y divide-slate-100">
                    <View className="flex-row pb-3 text-[8px] font-black text-slate-400 uppercase tracking-widest">
                      <Text className="w-24">Customer</Text>
                      <Text className="w-24">Service</Text>
                      <Text className="w-16 text-right">Value</Text>
                      <Text className="w-24 text-right">Payment</Text>
                    </View>
                    
                    {recentTxns && recentTxns.length > 0 ? (
                      recentTxns.slice(0, 5).map((tx: any, idx: number) => (
                        <View key={idx} className="flex-row py-3.5 items-center">
                          <Text className="w-24 text-[10px] font-bold text-slate-800" numberOfLines={1}>
                            {tx.customer?.fullName || 'Walk-in'}
                          </Text>
                          <Text className="w-24 text-[10px] font-bold text-slate-500" numberOfLines={1}>
                            {tx.service?.name || 'Prepaid Plan'}
                          </Text>
                          <Text className="w-16 text-right text-[10px] font-black text-slate-900">
                            ₹{tx.totalAmount}
                          </Text>
                          <View className="w-24 items-end">
                            <View className={`px-2 py-0.5 rounded ${
                              tx.paymentStatus === 'Success' ? 'bg-emerald-50' : 'bg-amber-50'
                            }`}>
                              <Text className={`text-[8px] font-black uppercase tracking-wider ${
                                tx.paymentStatus === 'Success' ? 'text-emerald-600' : 'text-amber-600'
                              }`}>{tx.paymentStatus}</Text>
                            </View>
                          </View>
                        </View>
                      ))
                    ) : (
                      <Text className="py-6 text-center text-slate-400 text-[10px] font-bold uppercase tracking-wider">No Transaction Activity</Text>
                    )}
                  </View>
                </ScrollView>
              </View>
              </React.Fragment>
            )}

          {/* ========================================================
              TAB CONTENT 2: REVENUE TRENDS (LEDGER)
             ======================================================== */}
          {(activeTab === 'all' || activeTab === 'revenue') && (
            <View className="mx-6 mb-6 bg-white border border-slate-100 rounded-[40px] p-6 shadow-sm">
              <View className="mb-6">
                <Text className="text-sm font-black text-slate-900 uppercase">Monthly Growth Ledger</Text>
                <Text className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Financial Ledgers Breakdown</Text>
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="min-w-[540px]">
                  <View className="flex-row pb-3 border-b border-slate-100 text-[8px] font-black text-slate-400 uppercase tracking-widest">
                    <Text className="w-16">Month</Text>
                    <Text className="w-24 text-right">Washes Sold</Text>
                    <Text className="w-24 text-right">Washes Rev</Text>
                    <Text className="w-24 text-right">Plans Sold</Text>
                    <Text className="w-24 text-right">Plans Rev</Text>
                    <Text className="w-28 text-right font-black">Gross Total</Text>
                  </View>

                  <View className="divide-y divide-slate-50">
                    {monthlyTrend && monthlyTrend.map((row: any, idx: number) => {
                      const total = row.bookingRevenue + row.planRevenue;
                      return (
                        <View key={idx} className="flex-row py-3.5 items-center">
                          <Text className="w-16 text-[10px] font-black text-slate-900">{row.label}</Text>
                          <Text className="w-24 text-right text-[10px] font-bold text-slate-600">{row.bookings} sold</Text>
                          <Text className="w-24 text-right text-[10px] font-bold text-blue-600">₹{row.bookingRevenue.toLocaleString()}</Text>
                          <Text className="w-24 text-right text-[10px] font-bold text-slate-600">{row.plans} sold</Text>
                          <Text className="w-24 text-right text-[10px] font-bold text-amber-500">₹{row.planRevenue.toLocaleString()}</Text>
                          <Text className="w-28 text-right text-[11px] font-black text-slate-950">₹{total.toLocaleString()}</Text>
                        </View>
                      );
                    })}
                  </View>
                </View>
              </ScrollView>
            </View>
          )}

          {/* ========================================================
              TAB CONTENT 3: GST COMPLIANCE
             ======================================================== */}
          {(activeTab === 'all' || activeTab === 'gst') && (
            <View className="space-y-6">
              {/* Base split stats boxes */}
              <View className="mx-6 mb-6 bg-white border border-slate-100 rounded-[36px] p-6 shadow-sm space-y-4">
                <View className="flex-row justify-between items-center mb-2">
                  <View>
                    <Text className="text-sm font-black text-slate-900 uppercase">GST Tax Aggregates</Text>
                    <Text className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Aggregated 18% inclusive GST split</Text>
                  </View>
                  <Scale size={22} color="#f43f5e" />
                </View>

                <View className="bg-slate-50 p-4 border border-slate-100 rounded-2xl flex-row justify-between items-center">
                  <View>
                    <Text className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Washes Tax Liability</Text>
                    <Text className="text-sm font-black text-slate-800 mt-1">₹{(summary.gstOnBookings || 0).toLocaleString()}</Text>
                  </View>
                  <Text className="text-[8px] font-bold text-slate-400">On ₹{(summary.bookingRevenue || 0).toLocaleString()}</Text>
                </View>

                <View className="bg-slate-50 p-4 border border-slate-100 rounded-2xl flex-row justify-between items-center">
                  <View>
                    <Text className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Plans Tax Liability</Text>
                    <Text className="text-sm font-black text-slate-800 mt-1">₹{(summary.gstOnPlans || 0).toLocaleString()}</Text>
                  </View>
                  <Text className="text-[8px] font-bold text-slate-400">On ₹{(summary.planRevenue || 0).toLocaleString()}</Text>
                </View>

                <View className="bg-blue-600 p-4 rounded-2xl flex-row justify-between items-center">
                  <View>
                    <Text className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Accumulated GST Liability</Text>
                    <Text className="text-sm font-black text-amber-400 mt-1">₹{(summary.totalGst || 0).toLocaleString()}</Text>
                  </View>
                  <View className="items-end">
                    <Text className="text-[8px] font-black text-slate-400 uppercase tracking-wider">CGST (9%): ₹{(summary.cgst || 0).toLocaleString()}</Text>
                    <Text className="text-[8px] font-black text-slate-400 uppercase tracking-wider mt-0.5">SGST (9%): ₹{(summary.sgst || 0).toLocaleString()}</Text>
                  </View>
                </View>
              </View>

              {/* GST compliance detailed breakdown ledger */}
              <View className="mx-6 mb-6 bg-white border border-slate-100 rounded-[40px] p-6 shadow-sm">
                <View className="mb-6">
                  <Text className="text-sm font-black text-slate-900 uppercase">Compliance Log Ledger</Text>
                  <Text className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Legally compliant GST report splits</Text>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View className="min-w-[560px]">
                    <View className="flex-row pb-3 border-b border-slate-100 text-[8px] font-black text-slate-400 uppercase tracking-widest">
                      <Text className="w-24">Class</Text>
                      <Text className="w-20 text-right">Gross Turnout</Text>
                      <Text className="w-20 text-right">Taxable Net</Text>
                      <Text className="w-16 text-right">CGST (9%)</Text>
                      <Text className="w-16 text-right">SGST (9%)</Text>
                      <Text className="w-20 text-right font-black">GST Total</Text>
                    </View>

                    <View className="divide-y divide-slate-100">
                      {/* Row 1 */}
                      <View className="flex-row py-3.5 items-center">
                        <Text className="w-24 text-[10px] font-bold text-slate-900">Standard Washes</Text>
                        <Text className="w-20 text-right text-[10px] font-semibold text-slate-600">₹{(summary.bookingRevenue || 0).toLocaleString()}</Text>
                        <Text className="w-20 text-right text-[10px] font-semibold text-slate-600">₹{(summary.bookingRevenue - summary.gstOnBookings).toLocaleString()}</Text>
                        <Text className="w-16 text-right text-[10px] font-bold text-rose-500">₹{(summary.gstOnBookings / 2).toLocaleString()}</Text>
                        <Text className="w-16 text-right text-[10px] font-bold text-rose-500">₹{(summary.gstOnBookings / 2).toLocaleString()}</Text>
                        <Text className="w-20 text-right text-[10px] font-black text-slate-900">₹{(summary.gstOnBookings).toLocaleString()}</Text>
                      </View>

                      {/* Row 2 */}
                      <View className="flex-row py-3.5 items-center">
                        <Text className="w-24 text-[10px] font-bold text-slate-900">Prepaid Plans</Text>
                        <Text className="w-20 text-right text-[10px] font-semibold text-slate-600">₹{(summary.planRevenue || 0).toLocaleString()}</Text>
                        <Text className="w-20 text-right text-[10px] font-semibold text-slate-600">₹{(summary.planRevenue - summary.gstOnPlans).toLocaleString()}</Text>
                        <Text className="w-16 text-right text-[10px] font-bold text-rose-500">₹{(summary.gstOnPlans / 2).toLocaleString()}</Text>
                        <Text className="w-16 text-right text-[10px] font-bold text-rose-500">₹{(summary.gstOnPlans / 2).toLocaleString()}</Text>
                        <Text className="w-20 text-right text-[10px] font-black text-slate-900">₹{(summary.gstOnPlans).toLocaleString()}</Text>
                      </View>

                      {/* Totals */}
                      <View className="flex-row py-3.5 items-center bg-slate-50 rounded-2xl">
                        <Text className="w-24 text-[9px] font-black text-slate-900 uppercase pl-2">Total</Text>
                        <Text className="w-20 text-right text-[10px] font-black text-slate-900">₹{(summary.totalRevenue || 0).toLocaleString()}</Text>
                        <Text className="w-20 text-right text-[10px] font-black text-slate-900">₹{(summary.totalRevenue - summary.totalGst).toLocaleString()}</Text>
                        <Text className="w-16 text-right text-[10px] font-black text-rose-600">₹{(summary.cgst || 0).toLocaleString()}</Text>
                        <Text className="w-16 text-right text-[10px] font-black text-rose-600">₹{(summary.sgst || 0).toLocaleString()}</Text>
                        <Text className="w-20 text-right text-[11px] font-black text-rose-700 pr-2">₹{(summary.totalGst || 0).toLocaleString()}</Text>
                      </View>
                    </View>
                  </View>
                </ScrollView>
              </View>
            </View>
          )}

          {/* ========================================================
              TAB CONTENT 4: PACKAGES & SERVICES
             ======================================================== */}
          {(activeTab === 'all' || activeTab === 'packages') && (
            <View className="space-y-6">
              {/* Popular Package Info Card */}
              <View className="mx-6 mb-6 bg-white border border-slate-100 rounded-[36px] p-6 shadow-sm flex-row items-center gap-4">
                <View className="w-14 h-14 bg-amber-50 rounded-[20px] items-center justify-center">
                  <Award size={26} color="#d97706" />
                </View>
                <View className="flex-1">
                  <Text className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Most Popular Wash Package</Text>
                  <Text className="text-base font-black text-slate-900">
                    {topServices && topServices[0] ? topServices[0]._id : 'Express Wash'}
                  </Text>
                  <Text className="text-[10px] font-bold text-slate-400 mt-1">
                    {topServices && topServices[0] ? `${topServices[0].count} bookings redeem events` : 'Standard Volume'}
                  </Text>
                </View>
              </View>

              {/* Service performance list */}
              <View className="mx-6 mb-6 bg-white border border-slate-100 rounded-[40px] p-6 shadow-sm">
                <View className="mb-6">
                  <Text className="text-sm font-black text-slate-900 uppercase">Service Split Ledger</Text>
                  <Text className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Sales volume & gross revenue breakdown</Text>
                </View>

                <View className="space-y-4">
                  {topServices && topServices.length > 0 ? (
                    topServices.map((service: any, index: number) => (
                      <View key={index} className="flex-row justify-between items-center py-2 border-b border-slate-50 last:border-0">
                        <View className="flex-row items-center gap-3">
                          <View className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex-items justify-center items-center font-bold text-[10px]">
                            <Text className="text-blue-600 font-black">#{index + 1}</Text>
                          </View>
                          <Text className="font-bold text-slate-900 text-xs">{service._id}</Text>
                        </View>
                        <View className="items-end">
                          <Text className="font-black text-slate-900 text-xs">₹{service.revenue.toLocaleString()}</Text>
                          <Text className="text-[8px] font-bold text-slate-400 uppercase mt-0.5">{service.count} sales</Text>
                        </View>
                      </View>
                    ))
                  ) : (
                    <Text className="text-slate-400 font-bold italic text-center py-6 text-xs uppercase">No service sales logged</Text>
                  )}
                </View>
              </View>
            </View>
          )}

          {/* ========================================================
              TAB CONTENT 5: PATRONS (CUSTOMERS)
             ======================================================== */}
          {(activeTab === 'all' || activeTab === 'customers') && (
            <View className="mx-6 mb-6 bg-white border border-slate-100 rounded-[40px] p-6 shadow-sm">
              <View className="mb-6">
                <Text className="text-sm font-black text-slate-900 uppercase">Top Patrons Leaderboard</Text>
                <Text className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Unique customer revenue spend logs</Text>
              </View>

              <View className="divide-y divide-slate-100">
                {topCustomers && topCustomers.length > 0 ? (
                  topCustomers.map((cust: any, index: number) => (
                    <View key={index} className="flex-row justify-between items-center py-4 first:pt-0 last:pb-0">
                      <View className="flex-row items-center gap-4 flex-1">
                        <View className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold text-xs shrink-0">
                          <Text className="text-amber-600 font-black">{index + 1}</Text>
                        </View>
                        <View className="flex-1">
                          <Text className="font-black text-slate-900 text-xs" numberOfLines={1}>{cust.name || 'Anonymous'}</Text>
                          <Text className="text-[9px] font-bold text-slate-400 mt-0.5" numberOfLines={1}>{cust.email}</Text>
                        </View>
                      </View>
                      <View className="items-end shrink-0">
                        <Text className="font-black text-slate-950 text-xs">₹{cust.spent.toLocaleString()}</Text>
                        <Text className="text-[8px] font-bold text-slate-400 uppercase mt-0.5">{cust.count} visits</Text>
                      </View>
                    </View>
                  ))
                ) : (
                  <Text className="text-center py-6 text-slate-400 text-[10px] font-bold uppercase tracking-wider">No Patron Activity</Text>
                )}
              </View>
            </View>
          )}

          {/* ========================================================
              TAB CONTENT 6: SUBSCRIPTIONS
             ======================================================== */}
          {(activeTab === 'all' || activeTab === 'subscriptions') && (
            <View className="mx-6 mb-6 bg-white border border-slate-100 rounded-[40px] p-6 shadow-sm">
              <View className="mb-6">
                <Text className="text-sm font-black text-slate-900 uppercase">Active Plans Ledger</Text>
                <Text className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Log of customer active subscriptions</Text>
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="min-w-[560px]">
                  <View className="flex-row pb-3 border-b border-slate-100 text-[8px] font-black text-slate-400 uppercase tracking-widest">
                    <Text className="w-32">Customer</Text>
                    <Text className="w-24">Plan</Text>
                    <Text className="w-28">Vehicle</Text>
                    <Text className="w-24 text-right">Services Remaining</Text>
                    <Text className="w-20 text-center">Status</Text>
                  </View>

                  <View className="divide-y divide-slate-50">
                    {planDetails && planDetails.length > 0 ? (
                      planDetails.map((plan: any, idx: number) => (
                        <View key={idx} className="flex-row py-4 items-center">
                          <View className="w-32">
                            <Text className="text-[10px] font-black text-slate-900" numberOfLines={1}>
                              {plan.customer?.fullName || 'Active User'}
                            </Text>
                            <Text className="text-[8px] font-semibold text-slate-400 mt-0.5" numberOfLines={1}>
                              {plan.customer?.email}
                            </Text>
                          </View>
                          <Text className="w-24 text-[10px] font-bold text-slate-800" numberOfLines={1}>
                            {plan.servicePlan?.title || 'Standard Plan'}
                          </Text>
                          <Text className="w-28 text-[9px] font-bold text-slate-500 uppercase tracking-wide" numberOfLines={1}>
                            {plan.vehicle?.make} {plan.vehicle?.model} ({plan.vehicle?.plateNumber})
                          </Text>
                          <Text className="w-24 text-right text-[10px] font-black text-amber-700">
                            {plan.remainingServices} / {plan.totalServices} Left
                          </Text>
                          <View className="w-20 items-center">
                            <View className={`px-2 py-0.5 rounded ${
                              plan.status === 'Active' ? 'bg-emerald-50' : 'bg-blue-50'
                            }`}>
                              <Text className={`text-[8px] font-black uppercase tracking-wider ${
                                plan.status === 'Active' ? 'text-emerald-600' : 'text-blue-600'
                              }`}>{plan.status}</Text>
                            </View>
                          </View>
                        </View>
                      ))
                    ) : (
                      <Text className="py-6 text-center text-slate-400 text-[10px] font-bold uppercase tracking-wider">No Active Subscription Plans</Text>
                    )}
                  </View>
                </View>
              </ScrollView>
            </View>
          )}
          </View>

        </View>
      </ScrollView>
      </SafeAreaView>
    </View>
  );
}
