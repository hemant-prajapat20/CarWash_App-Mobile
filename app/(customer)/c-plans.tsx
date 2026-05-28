import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, RefreshControl, Modal, ScrollView, Image } from 'react-native';
import { Calendar, MapPin, ChevronRight, Package, ShieldCheck, Printer, X, Car, Ticket, QrCode, User, CreditCard, History, Zap, Clock } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import QRCode from 'react-native-qrcode-svg';
import api from '../../services/api';
import { useRouter } from 'expo-router';
import { HeaderNotificationIcon } from '../../components/HeaderNotificationIcon';

export default function MySubscriptions() {
  const { user } = useSelector((state: any) => state.auth);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'active' | 'completed'>('active');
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

  const renderDigitalPass = ({ item }: { item: any }) => {
    const servicePlan = item.servicePlan || {};
    const vendor = item.vendor || {};
    const progress = Math.round((item.remainingServices / item.totalServices) * 100);
    const isActive = item.status === 'Active';
    
    return (
      <TouchableOpacity 
        activeOpacity={0.9}
        onPress={() => setSelectedPlan(item)}
        className="bg-white mx-5 mb-6 rounded-[32px] border border-slate-100 overflow-hidden shadow-sm shadow-slate-200"
      >
        {/* Premium Cover Header */}
        <View className={`pt-6 pb-8 px-6 w-full relative ${isActive ? 'bg-slate-900' : 'bg-slate-600'}`}>
          <View className="absolute inset-0 opacity-20 bg-blue-500" />
          <View className="flex-row justify-between items-start">
            <View className="flex-1 pr-4">
              <Text className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1.5">
                Digital Membership
              </Text>
              <Text className="text-xl font-black text-white tracking-tight" numberOfLines={1}>
                {servicePlan.title || 'Service Plan'}
              </Text>
            </View>
            <View className="bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 flex-row items-center gap-1.5">
              <View className={`w-1.5 h-1.5 rounded-full ${
                isActive ? 'bg-emerald-400' 
                : item.status === 'Completed' ? 'bg-blue-300' 
                : 'bg-rose-400'
              }`} />
              <Text className="text-[10px] font-black text-white uppercase tracking-widest">{item.status}</Text>
            </View>
          </View>
        </View>

        <View className="px-6 pb-6 pt-0 relative">
          {/* Floating Avatar / Icon */}
          <View className="flex-row justify-between items-end mb-4 -mt-8">
            <View className="w-16 h-16 bg-white rounded-[20px] p-1 shadow-sm border border-slate-50">
              <View className={`w-full h-full rounded-[16px] items-center justify-center overflow-hidden ${isActive ? 'bg-blue-50' : 'bg-slate-100'}`}>
                <ShieldCheck size={24} color={isActive ? '#3b82f6' : '#94a3b8'} />
              </View>
            </View>
            <View className={`px-3 py-1.5 rounded-xl border flex-row items-center gap-1.5 mb-1 shadow-sm ${isActive ? 'bg-indigo-50 border-indigo-100 shadow-indigo-100' : 'bg-slate-50 border-slate-200'}`}>
              <Clock size={12} color={isActive ? '#6366f1' : '#64748b'} />
              <Text className={`text-[10px] font-black uppercase tracking-widest ${isActive ? 'text-indigo-600' : 'text-slate-500'}`}>
                Exp: {new Date(item.expiresAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
              </Text>
            </View>
          </View>

          {/* Info */}
          <View className="mb-5">
            <View className="flex-row items-center gap-1.5">
              <MapPin size={14} color="#94a3b8" />
              <Text className="text-sm font-semibold text-slate-500" numberOfLines={1}>
                {vendor.companyName || vendor.fullName || 'Service Center'}
              </Text>
            </View>
          </View>

          {/* Metrics Grid */}
          <View className="flex-row gap-3 mb-6">
            <View className="flex-1 bg-slate-50 rounded-2xl p-4 border border-slate-100 justify-center">
              <Text className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Washes Left</Text>
              <Text className="text-base font-black text-blue-600">{item.remainingServices} / {item.totalServices}</Text>
            </View>
            <View className="flex-1 bg-slate-50 rounded-2xl p-4 border border-slate-100 justify-center">
              <Text className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Vehicle</Text>
              <View className="flex-row items-start gap-1.5">
                <Car size={14} color="#64748b" className="mt-0.5" />
                <View className="flex-1">
                  <Text className="text-xs font-black text-slate-700 leading-tight" numberOfLines={1}>
                    {item.vehicle?.make} {item.vehicle?.model}
                  </Text>
                  <Text className="text-[10px] font-bold text-slate-400 mt-0.5">
                    {item.vehicle?.plateNumber}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Action Button */}
          {isActive ? (
            <View className="flex-row gap-3">
              <View className="flex-1 bg-slate-900 rounded-2xl py-4 flex-row items-center justify-center gap-2 shadow-md shadow-slate-900/20">
                <QrCode size={16} color="white" />
                <Text className="text-[11px] font-black text-white uppercase tracking-widest">Tap to View QR</Text>
              </View>
            </View>
          ) : (
            <View className="flex-row gap-3">
              <View className="flex-1 bg-slate-100 rounded-2xl py-4 flex-row items-center justify-center gap-2">
                <History size={16} color="#64748b" />
                <Text className="text-[11px] font-black text-slate-500 uppercase tracking-widest">View Details</Text>
              </View>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const activePlans = plans.filter((p: any) => p.status === 'Active');
  const completedPlans = plans.filter((p: any) => p.status !== 'Active');
  const displayedPlans = activeTab === 'active' ? activePlans : completedPlans;

  return (
    <SafeAreaView className="flex-1 bg-slate-900" edges={['top']}>
      {/* Premium Midnight Header */}
      <View className="bg-slate-900 pt-4 pb-8 px-6 z-10 rounded-b-[40px] shadow-xl shadow-slate-900/50">
        <View className="flex-row items-center justify-between mb-2">
          <View>
            <Text className="text-white text-2xl font-black tracking-tighter mb-1">My Plans</Text>
            <Text className="text-blue-400 text-[11px] font-black uppercase tracking-widest">Digital Memberships</Text>
          </View>
          <View className="flex-row items-center gap-3">
            <HeaderNotificationIcon role="customer" theme="dark" />
            <TouchableOpacity onPress={() => router.push('/(customer)/c-profile')} className="w-11 h-11 bg-white/10 rounded-full border border-white/20 overflow-hidden items-center justify-center">
               {user?.avatar ? (
                 <Image source={{ uri: user.avatar }} className="w-full h-full" />
               ) : (
                 <User size={20} color="#ffffff" />
               )}
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View className="flex-1 bg-[#f8fafc] -mt-10 pt-16">
        {loading && !refreshing ? (
          <View className="flex-1 items-center justify-center">
             <ActivityIndicator color="#3b82f6" size="large" />
          </View>
        ) : (
          <FlatList 
            data={displayedPlans}
            renderItem={renderDigitalPass}
            keyExtractor={(item: any) => item._id}
            contentContainerStyle={{ paddingBottom: 40 }}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListHeaderComponent={
              <View className="px-6 mb-8">
                <View className="flex-row gap-1 bg-white p-1.5 rounded-[20px] shadow-sm border border-slate-100">
                  <TouchableOpacity
                    onPress={() => setActiveTab('active')}
                    className={activeTab === 'active' 
                      ? 'flex-1 py-3.5 rounded-2xl items-center justify-center bg-slate-900 shadow-lg'
                      : 'flex-1 py-3.5 rounded-2xl items-center justify-center'
                    }
                  >
                    <Text className={activeTab === 'active' 
                      ? 'text-[11px] font-black uppercase tracking-widest text-white' 
                      : 'text-[11px] font-black uppercase tracking-widest text-slate-500'
                    }>
                      Active Passes
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setActiveTab('completed')}
                    className={activeTab === 'completed'
                      ? 'flex-1 py-3.5 rounded-2xl items-center justify-center bg-slate-900 shadow-lg'
                      : 'flex-1 py-3.5 rounded-2xl items-center justify-center'
                    }
                  >
                    <Text className={activeTab === 'completed'
                      ? 'text-[11px] font-black uppercase tracking-widest text-white'
                      : 'text-[11px] font-black uppercase tracking-widest text-slate-500'
                    }>
                      History
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            }
            ListEmptyComponent={
              <View className="flex-1 items-center justify-center pt-10 px-10">
                 <View className="w-24 h-24 bg-white rounded-[32px] items-center justify-center mb-6 shadow-sm border border-slate-100">
                    <CreditCard size={36} color="#cbd5e1" />
                 </View>
                 <Text className="text-slate-900 font-black text-xl text-center mb-2">
                    {activeTab === 'active' ? 'No Active Passes' : 'No Past Passes'}
                 </Text>
                 <Text className="text-slate-500 text-sm font-semibold text-center leading-5 mb-8">
                    {activeTab === 'active' 
                      ? "You don't have any running subscription passes. Explore vendors to find great prepaid wash deals!" 
                      : "No completed or expired subscription passes found in your history."}
                 </Text>
                 <TouchableOpacity 
                   onPress={() => router.replace('/(customer)/search')}
                   className="bg-slate-900 px-8 py-4 rounded-2xl shadow-lg shadow-slate-900/30"
                 >
                    <Text className="text-white font-black text-xs uppercase tracking-widest">Explore Plans</Text>
                 </TouchableOpacity>
              </View>
            }
          />
        )}
      </View>

      {/* QR Code Pass Modal - Redesigned as Digital Pass Overlay */}
      {selectedPlan && (
        <Modal visible={selectedPlan !== null} animationType="slide" transparent>
          <View className="flex-1 bg-slate-900/80 justify-end">
            <View className="bg-slate-50 rounded-t-[40px] shadow-2xl h-[90%] overflow-hidden">
              
              {/* Clean Light Header for Modal */}
              <View className="items-center mb-6 pt-6 px-6">
                <View className="w-14 h-1.5 bg-slate-300 rounded-full mb-6" />
                <View className="w-full flex-row justify-between items-start">
                  <View className="flex-1 pr-4">
                    <Text className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Pass Details</Text>
                    <Text className="text-2xl font-black text-slate-900" numberOfLines={2}>
                      {selectedPlan.servicePlan?.title}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => setSelectedPlan(null)} className="w-10 h-10 bg-white rounded-full items-center justify-center shadow-sm border border-slate-100">
                    <X size={18} color="#0f172a" />
                  </TouchableOpacity>
                </View>
              </View>

              <ScrollView showsVerticalScrollIndicator={false} className="flex-1 px-6">
                {/* Glowing QR Card */}
                <View className="items-center bg-white border border-slate-100 shadow-xl shadow-blue-900/5 rounded-[40px] py-10 px-6 mb-6 relative overflow-hidden">
                  {/* Subtle decorative glow */}
                  <View className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -mr-10 -mt-10" />
                  
                  {selectedPlan.status === 'Active' ? (
                    <>
                      <View className="p-4 bg-white rounded-[24px] shadow-sm border border-slate-50 mb-6">
                        <QRCode value={JSON.stringify({ token: selectedPlan.qrToken })} size={200} />
                      </View>
                      <View className="bg-blue-50 px-4 py-2 rounded-xl flex-row items-center gap-2">
                        <Zap size={14} color="#3b82f6" />
                        <Text className="text-[11px] font-black text-blue-600 uppercase tracking-widest">
                          Scan to Redeem Wash
                        </Text>
                      </View>
                    </>
                  ) : (
                    <View className="py-12 px-6 items-center">
                      <ShieldCheck size={48} color="#94a3b8" className="mb-4" />
                      <Text className="text-slate-400 font-black text-sm uppercase mb-2">
                        Pass {selectedPlan.status}
                      </Text>
                      <Text className="text-[11px] font-bold text-slate-400 text-center">
                        This digital pass is no longer active for redemption.
                      </Text>
                    </View>
                  )}
                </View>

                {/* Subscriptions Metrics */}
                <View className="bg-white border border-slate-100 shadow-sm rounded-[32px] p-6 mb-6">
                  <View className="flex-row justify-between items-center pb-4 border-b border-slate-50 mb-4 gap-4">
                    <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Washes Left</Text>
                    <Text className="text-sm font-black text-slate-900 flex-1 text-right">
                      {selectedPlan.remainingServices} / {selectedPlan.totalServices}
                    </Text>
                  </View>

                  <View className="flex-row justify-between items-start pb-4 border-b border-slate-50 mb-4 gap-4">
                    <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Applicable Vehicle</Text>
                    <Text className="text-sm font-black text-slate-900 flex-1 text-right">
                      {selectedPlan.vehicle?.make} ({selectedPlan.vehicle?.plateNumber})
                    </Text>
                  </View>

                  <View className="flex-row justify-between items-start gap-4">
                    <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Redemption Center</Text>
                    <Text className="text-sm font-black text-slate-900 flex-1 text-right">
                      {selectedPlan.vendor?.companyName || selectedPlan.vendor?.fullName}
                    </Text>
                  </View>
                </View>

                {/* Usage History */}
                <View className="mb-8 bg-white border border-slate-100 shadow-sm rounded-[32px] p-6">
                  <View className="flex-row items-center gap-2 mb-5">
                    <History size={16} color="#94a3b8" />
                    <Text className="text-xs font-black text-slate-900 uppercase tracking-widest">
                      Redemption History
                    </Text>
                  </View>

                  {selectedPlan.serviceHistory && selectedPlan.serviceHistory.length > 0 ? (
                    <View className="space-y-4">
                      {selectedPlan.serviceHistory.map((log: any, idx: number) => (
                        <View key={idx} className="flex-row gap-4 items-start">
                          <View className="items-center mt-1">
                            <View className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-sm" />
                            {idx < selectedPlan.serviceHistory.length - 1 && (
                              <View className="w-[1.5px] h-10 bg-slate-100 mt-1" />
                            )}
                          </View>
                          <View className="flex-1 pb-1">
                            <View className="flex-row justify-between items-center mb-1">
                              <Text className="text-[12px] font-black text-slate-700">Wash Redeemed</Text>
                              <Text className="text-[10px] font-bold text-slate-400">
                                {new Date(log.usedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </Text>
                            </View>
                            <Text className="text-[11px] font-medium text-slate-500">{log.notes || 'Consumed via QR scan.'}</Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  ) : (
                    <Text className="text-slate-400 font-bold italic text-[11px]">
                      No washes redeemed yet. Scan your pass to start!
                    </Text>
                  )}
                </View>
              </ScrollView>

              <View className="pt-5 pb-8 px-6 border-t border-slate-200 flex-row gap-3 bg-white">
                <TouchableOpacity
                  onPress={() => {
                    setSelectedPlan(null);
                    router.push(`/invoice/${selectedPlan._id}` as any);
                  }}
                  className="bg-white border border-slate-200 py-4 px-6 rounded-[20px] flex-row justify-center items-center gap-2 shadow-sm"
                >
                  <Printer size={16} color="#64748b" />
                  <Text className="text-slate-700 text-[11px] font-black uppercase tracking-widest">Invoice</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setSelectedPlan(null)}
                  className="flex-1 bg-slate-900 py-4 rounded-[20px] items-center justify-center shadow-lg shadow-slate-900/30"
                >
                  <Text className="text-white text-xs font-black uppercase tracking-widest">Close Pass</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}
