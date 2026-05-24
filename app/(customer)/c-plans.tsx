import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, RefreshControl, Modal, ScrollView, Image } from 'react-native';
import { Calendar, Clock, MapPin, ChevronRight, Package, Menu, ShieldCheck, Printer, X, Car, Ticket, QrCode, User, CreditCard, History } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import QRCode from 'react-native-qrcode-svg';
import api from '../../services/api';
import { useRouter } from 'expo-router';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { HeaderNotificationIcon } from '../../components/HeaderNotificationIcon';

export default function MySubscriptions() {
  const { user } = useSelector((state: any) => state.auth);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'active' | 'completed'>('active');
  const navigation = useNavigation();
  const router = useRouter();

  const fetchPlans = async () => {
    try {
      const response = await api.get('/plans/customer/my-plans');
      if (response.data.success) {
        setPlans(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch subscriptions:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPlans();
  };

  const StatusBadge = ({ status }: { status: string }) => {
    let bg = 'bg-slate-100', text = 'text-slate-600';
    if (status === 'Active') { bg = 'bg-emerald-50'; text = 'text-emerald-600'; }
    if (status === 'Completed') { bg = 'bg-blue-50'; text = 'text-blue-600'; }
    if (status === 'Expired') { bg = 'bg-rose-50'; text = 'text-rose-600'; }
    if (status === 'PendingPayment') { bg = 'bg-amber-50'; text = 'text-amber-600'; }

    return (
      <View className={`${bg} px-3 py-1 rounded-full border border-transparent`}>
        <Text className={`${text} text-[9px] font-black uppercase tracking-widest`}>{status}</Text>
      </View>
    );
  };

  const renderPlan = ({ item }: { item: any }) => {
    const servicePlan = item.servicePlan || {};
    const vendor = item.vendor || {};
    
    return (
      <TouchableOpacity 
        activeOpacity={0.8}
        onPress={() => setSelectedPlan(item)}
        className="bg-white mx-5 mb-5 p-6 rounded-3xl border border-slate-100 shadow-sm shadow-slate-200/50"
      >
        <View className="flex-row justify-between items-start mb-5">
          <View className="flex-1 pr-4">
            <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Prepaid Pass</Text>
            <Text className="text-xl font-black text-slate-900 tracking-tighter" numberOfLines={1}>
              {servicePlan.title || 'Service Plan'}
            </Text>
            <Text className="text-[10px] font-black text-blue-600 mt-1" numberOfLines={1}>
              At {vendor.companyName || vendor.fullName || 'Service Center'}
            </Text>
          </View>
          <StatusBadge status={item.status} />
        </View>

        <View className="bg-slate-50 rounded-3xl p-5 mb-5 border border-slate-100">
          <View className="flex-row items-center justify-between mb-4 pb-4 border-b border-slate-100/50">
            <View className="flex-row items-center gap-3">
              <View className="w-8 h-8 bg-white rounded-lg items-center justify-center shadow-sm">
                <Ticket size={16} color="#2563eb" />
              </View>
              <View>
                <Text className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Prepaid washes</Text>
                <Text className="text-xs font-black text-slate-700">
                  {item.remainingServices} left of {item.totalServices}
                </Text>
              </View>
            </View>
            <View className="bg-blue-50 px-2 py-0.5 rounded">
              <Text className="text-[8px] font-black text-blue-600 uppercase tracking-wider">
                {Math.round((item.remainingServices / item.totalServices) * 100)}% Available
              </Text>
            </View>
          </View>

          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-row items-center gap-3">
              <View className="w-8 h-8 bg-white rounded-lg items-center justify-center shadow-sm">
                <Car size={16} color="#2563eb" />
              </View>
              <View>
                <Text className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Registered vehicle</Text>
                <Text className="text-xs font-black text-slate-700">
                  {item.vehicle?.make} {item.vehicle?.model}
                </Text>
              </View>
            </View>
            <View className="bg-slate-100 px-2 py-0.5 rounded">
              <Text className="text-[8px] font-black text-slate-500 uppercase tracking-widest">
                {item.vehicle?.plateNumber}
              </Text>
            </View>
          </View>

          <View className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm">
            <View className="flex-row items-center gap-1.5 mb-2">
              <History size={12} color="#94a3b8" />
              <Text className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Usage History</Text>
            </View>
            {!item.serviceHistory || item.serviceHistory.length === 0 ? (
              <Text className="text-[11px] font-semibold text-slate-400 italic">No services used yet.</Text>
            ) : (
              <View className="gap-1.5">
                {item.serviceHistory.map((history: any, idx: number) => (
                  <View key={idx} className="flex-row justify-between items-center border-b border-slate-50 pb-1.5">
                    <Text className="text-slate-500 font-semibold text-[11px]">{new Date(history.usedAt).toLocaleDateString()}</Text>
                    <Text className="text-slate-700 font-black text-[11px]">Service Consumed</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        <View className="flex-row justify-between items-center pt-4 border-t border-slate-50">
          <View className="flex-row items-center gap-1.5">
            <Calendar size={12} color="#94a3b8" />
            <Text className="text-[10px] font-bold text-slate-400">
              Expires: {new Date(item.expiresAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
            </Text>
          </View>

          {item.status === 'Active' ? (
            <View className="flex-row items-center gap-2">
              <View className="bg-slate-900 px-3.5 py-2 rounded-xl flex-row items-center gap-1.5">
                <QrCode size={12} color="white" />
                <Text className="text-[9px] font-black text-white uppercase tracking-widest">Show QR</Text>
              </View>
            </View>
          ) : (
            <Text className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
              QR Unavailable
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const activePlans = plans.filter((p: any) => p.status === 'Active');
  const completedPlans = plans.filter((p: any) => p.status !== 'Active');
  const displayedPlans = activeTab === 'active' ? activePlans : completedPlans;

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
          <Text className="text-lg font-black text-white tracking-tighter">My Plans</Text>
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
             <Text className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-4">Retrieving Subscriptions...</Text>
          </View>
        ) : (
          <FlatList 
            data={displayedPlans}
            renderItem={renderPlan}
            keyExtractor={(item: any) => item._id}
            contentContainerStyle={{ paddingBottom: 40 }}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListHeaderComponent={
              <View className="px-6 pt-8 pb-6">
                <View className="flex-row items-center gap-2 mb-1.5">
                  <CreditCard size={20} color="#2563eb" />
                  <Text className="text-2xl font-black text-slate-900 tracking-tighter">My Subscription Plans</Text>
                </View>
                <Text className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-6">Manage your active and past vehicle service plans</Text>

                {/* Premium Tab Selector */}
                <View className="flex-row gap-1 bg-slate-100 p-1 rounded-xl">
                  <TouchableOpacity
                    onPress={() => setActiveTab('active')}
                    className={`flex-1 py-2 rounded-lg items-center justify-center transition-all ${
                      activeTab === 'active' 
                        ? 'bg-white shadow-sm' 
                        : ''
                    }`}
                  >
                    <Text className={`text-[9px] font-black uppercase tracking-wider ${activeTab === 'active' ? 'text-slate-900' : 'text-slate-500'}`}>
                      Running Plans ({activePlans.length})
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setActiveTab('completed')}
                    className={`flex-1 py-2 rounded-lg items-center justify-center transition-all ${
                      activeTab === 'completed' 
                        ? 'bg-white shadow-sm' 
                        : ''
                    }`}
                  >
                    <Text className={`text-[9px] font-black uppercase tracking-wider ${activeTab === 'completed' ? 'text-slate-900' : 'text-slate-500'}`}>
                      Past Plans ({completedPlans.length})
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            }
            ListEmptyComponent={
              <View className="flex-1 items-center justify-center pt-10 px-10">
                 <View className="w-20 h-20 bg-blue-50 rounded-3xl items-center justify-center mb-6">
                    <CreditCard size={32} color="#2563eb" />
                 </View>
                 <Text className="text-slate-900 font-black text-lg text-center mb-2">
                    {activeTab === 'active' ? 'No Active Subscriptions' : 'No Past Subscriptions'}
                 </Text>
                 <Text className="text-slate-500 text-xs font-semibold text-center leading-5 mb-8">
                    {activeTab === 'active' 
                      ? "You don't have any running subscription plans. Explore vendors to find great prepaid wash deals!" 
                      : "No completed or expired subscription plans found in your transaction history."}
                 </Text>
                 <TouchableOpacity 
                   onPress={() => router.replace('/(customer)/search')}
                   className="bg-blue-600 px-6 py-3.5 rounded-2xl shadow-lg shadow-blue-200"
                 >
                    <Text className="text-white font-black text-[10px] uppercase tracking-widest">Explore Plans</Text>
                 </TouchableOpacity>
              </View>
            }
          />
        )}
      </View>

      {/* QR Code Pass Modal */}
      {selectedPlan && (
        <Modal visible={selectedPlan !== null} animationType="slide" transparent>
          <View className="flex-1 bg-black/60 justify-end">
            <View className="bg-white rounded-t-[40px] px-8 pt-10 pb-12 shadow-2xl h-[85%]">
              <View className="flex-row justify-between items-center mb-6">
                <View>
                  <Text className="text-2xl font-black text-slate-900">Prepaid Pass</Text>
                  <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                    {selectedPlan.servicePlan?.title}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setSelectedPlan(null)} className="p-3 bg-slate-50 rounded-2xl">
                  <X size={20} color="#0f172a" />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false} className="flex-1 mb-6">
                {/* QR Code Graphic container */}
                <View className="items-center bg-slate-50 border border-slate-100 rounded-[36px] py-10 px-6 mb-6">
                  {selectedPlan.status === 'Active' ? (
                    <>
                      <View className="p-4 bg-white rounded-3xl shadow-sm mb-4">
                        <QRCode value={JSON.stringify({ token: selectedPlan.qrToken })} size={180} />
                      </View>
                      <Text className="text-[9px] font-black text-blue-600 uppercase tracking-widest">
                        Scan QR Code at Outlet
                      </Text>
                    </>
                  ) : (
                    <View className="py-8 px-6 items-center">
                      <Text className="text-slate-400 font-black text-sm uppercase mb-1">
                        Pass {selectedPlan.status}
                      </Text>
                      <Text className="text-[10px] font-bold text-slate-400 text-center">
                        This subscription pass is no longer active for redemption.
                      </Text>
                    </View>
                  )}
                </View>

                {/* Subscriptions Metrics */}
                <View className="bg-slate-50 border border-slate-100 rounded-[28px] p-6 mb-6">
                  <View className="flex-row justify-between items-center pb-4 border-b border-slate-100 mb-4">
                    <Text className="text-xs font-bold text-slate-500 uppercase tracking-wider">Washes remaining</Text>
                    <Text className="text-base font-black text-slate-900">
                      {selectedPlan.remainingServices} / {selectedPlan.totalServices} Remaining
                    </Text>
                  </View>

                  <View className="flex-row justify-between items-center pb-4 border-b border-slate-100 mb-4">
                    <Text className="text-xs font-bold text-slate-500 uppercase tracking-wider">Applicable Vehicle</Text>
                    <Text className="text-xs font-black text-slate-900">
                      {selectedPlan.vehicle?.make} {selectedPlan.vehicle?.model} ({selectedPlan.vehicle?.plateNumber})
                    </Text>
                  </View>

                  <View className="flex-row justify-between items-center">
                    <Text className="text-xs font-bold text-slate-500 uppercase tracking-wider">Redemption Center</Text>
                    <Text className="text-xs font-black text-slate-900">
                      {selectedPlan.vendor?.companyName || selectedPlan.vendor?.fullName}
                    </Text>
                  </View>
                </View>

                {/* Redemptions History timeline */}
                <View className="mb-6">
                  <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">
                    Redemption Logs
                  </Text>

                  {selectedPlan.serviceHistory && selectedPlan.serviceHistory.length > 0 ? (
                    <View className="space-y-4">
                      {selectedPlan.serviceHistory.map((log: any, idx: number) => (
                        <View key={idx} className="flex-row gap-4 items-start pl-1">
                          <View className="items-center">
                            <View className="w-6 h-6 rounded-full bg-blue-50 border border-blue-100 items-center justify-center">
                              <Text className="text-[8px] font-black text-blue-600">{idx + 1}</Text>
                            </View>
                            {idx < selectedPlan.serviceHistory.length - 1 && (
                              <View className="w-[1.5px] h-8 bg-slate-100 mt-1" />
                            )}
                          </View>
                          <View className="flex-1 bg-slate-50 border border-slate-100 rounded-2xl p-4">
                            <View className="flex-row justify-between items-center mb-1">
                              <Text className="text-[10px] font-black text-slate-900 uppercase">Wash Redeemed</Text>
                              <Text className="text-[8px] font-bold text-slate-400">
                                {new Date(log.usedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </Text>
                            </View>
                            <Text className="text-[10px] font-semibold text-slate-500">{log.notes || 'Consumed via QR scan.'}</Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  ) : (
                    <Text className="text-slate-400 font-bold italic text-[11px] pl-1 py-1">
                      No washes redeemed yet. Scan QR code to consume services.
                    </Text>
                  )}
                </View>
              </ScrollView>

              <View className="flex-row gap-4 border-t border-slate-100 pt-6">
                <TouchableOpacity
                  onPress={() => {
                    setSelectedPlan(null);
                    router.push(`/invoice/${selectedPlan._id}` as any);
                  }}
                  className="flex-1 bg-blue-50 py-4.5 rounded-[20px] flex-row justify-center items-center gap-2 border border-blue-100"
                >
                  <Printer size={16} color="#2563eb" />
                  <Text className="text-blue-600 text-xs font-black uppercase tracking-widest">Tax Invoice</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setSelectedPlan(null)}
                  className="flex-1 bg-slate-900 py-4.5 rounded-[20px] items-center justify-center"
                >
                  <Text className="text-white text-xs font-black uppercase tracking-widest">Done</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}
