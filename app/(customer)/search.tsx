import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, Image, ActivityIndicator, RefreshControl, Dimensions } from 'react-native';
import { Search, MapPin, Star, ChevronRight, Waves, Clock, Ticket, User, ShieldCheck } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../../services/api';
import { useRouter } from 'expo-router';
import { HeaderNotificationIcon } from '../../components/HeaderNotificationIcon';
import { useSelector } from 'react-redux';

const { width } = Dimensions.get('window');

export default function VendorSearch() {
  const { user } = useSelector((state: any) => state.auth);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const router = useRouter();

  const fetchVendors = async () => {
    try {
      const response = await api.get('/customer/search');
      if (response.data.success) {
        setVendors(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch vendors:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchVendors();
  };

  const filteredVendors = vendors.filter((v: any) => 
    (v.companyName || '').toLowerCase().includes(search.toLowerCase()) ||
    (v.businessLocation || '').toLowerCase().includes(search.toLowerCase()) ||
    (v.activeServices && v.activeServices.some((s: string) => s.toLowerCase().includes(search.toLowerCase())))
  );

  const renderVendor = ({ item }: { item: any }) => (
    <View className="bg-white mx-5 mb-6 rounded-[32px] border border-slate-100 overflow-hidden shadow-sm shadow-slate-200">
      {/* Premium Cover Image placeholder (using gradient/color if no banner) */}
      <View className="h-24 bg-slate-900 w-full relative">
        <View className="absolute inset-0 opacity-20 bg-blue-500" />
        <View className="absolute top-4 right-4 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 flex-row items-center gap-1.5">
          <Star size={12} color="#fbbf24" fill="#fbbf24" />
          <Text className="text-xs font-black text-white">4.8</Text>
        </View>
      </View>

      <View className="px-6 pb-6 pt-0 relative">
        {/* Floating Avatar */}
        <View className="flex-row justify-between items-end mb-4 -mt-8">
          <View className="w-16 h-16 bg-white rounded-[20px] p-1 shadow-sm">
            <View className="w-full h-full bg-slate-100 rounded-[16px] items-center justify-center overflow-hidden">
              {item.avatar ? (
                <Image source={{ uri: item.avatar }} className="w-full h-full object-cover" />
              ) : (
                <Waves size={24} color="#3b82f6" />
              )}
            </View>
          </View>
          <View className="bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100 flex-row items-center gap-1.5">
            <ShieldCheck size={14} color="#10b981" />
            <Text className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Verified</Text>
          </View>
        </View>

        {/* Info */}
        <View className="mb-5">
          <Text className="text-xl font-black text-slate-900 tracking-tight mb-1" numberOfLines={1}>
            {item.companyName}
          </Text>
          <View className="flex-row items-center gap-1.5">
            <MapPin size={14} color="#94a3b8" />
            <Text className="text-xs font-semibold text-slate-500" numberOfLines={1}>
              {item.businessLocation || 'Location not specified'}
            </Text>
          </View>
        </View>

        {/* Metrics Grid */}
        <View className="flex-row gap-3 mb-5">
          <View className="flex-1 bg-slate-50 rounded-2xl p-4">
            <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Starting At</Text>
            <Text className="text-base font-black text-blue-600">₹{item.startingPrice || 399}</Text>
          </View>
          <View className="flex-1 bg-slate-50 rounded-2xl p-4">
            <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Availability</Text>
            <View className="flex-row items-center gap-1.5">
              <Clock size={14} color="#64748b" />
              <Text className="text-base font-black text-slate-700">{item.availableSlotsCount || 0} Slots</Text>
            </View>
          </View>
        </View>

        {/* Services Badges */}
        <View className="flex-row flex-wrap gap-2 mb-6">
          {item.activeServices && item.activeServices.length > 0 ? (
            item.activeServices.slice(0, 3).map((srv: string, idx: number) => (
              <View key={idx} className="bg-blue-50/50 border border-blue-100/50 px-3 py-1.5 rounded-xl">
                <Text className="text-xs font-bold text-blue-600">{srv}</Text>
              </View>
            ))
          ) : (
            <View className="bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-xl">
              <Text className="text-xs font-bold text-slate-600">Standard Wash</Text>
            </View>
          )}
          {item.activeServices && item.activeServices.length > 3 && (
            <View className="bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-xl">
              <Text className="text-xs font-bold text-slate-600">+{item.activeServices.length - 3}</Text>
            </View>
          )}
        </View>

        {/* Actions */}
        <View className="flex-row gap-3">
          <TouchableOpacity 
            onPress={() => router.push(`/(customer)/vendor/${item._id}` as any)}
            className="flex-1 bg-slate-900 rounded-2xl py-4 flex-row items-center justify-center gap-2 shadow-md shadow-slate-900/20"
            activeOpacity={0.8}
          >
            <Text className="text-sm font-black text-white">Book Service</Text>
            <ChevronRight size={16} color="white" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-slate-900" edges={['top']}>
      {/* Premium Midnight Header */}
      <View className="bg-slate-900 pt-4 pb-8 px-6 z-10 rounded-b-[40px] shadow-xl shadow-slate-900/50">
        <View className="flex-row items-center justify-between mb-8">
          <View>
            <Text className="text-white text-2xl font-black tracking-tighter mb-1">Explore</Text>
            <Text className="text-blue-400 text-[11px] font-black uppercase tracking-widest">Premium Wash Centers</Text>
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

        {/* Search Bar */}
        <View className="flex-row items-center bg-white/10 border border-white/20 rounded-2xl px-4 h-14">
          <Search size={20} color="#94a3b8" />
          <TextInput 
            placeholder="Search location or service..."
            placeholderTextColor="#64748b"
            className="flex-1 ml-3 text-base font-semibold text-white py-0"
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
        </View>
      </View>

      {/* Main Content Area */}
      <View className="flex-1 bg-[#f8fafc] -mt-10 pt-16">
        <FlatList 
          data={filteredVendors}
          renderItem={renderVendor}
          keyExtractor={(item: any) => item._id}
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            !loading && !refreshing ? (
              <View className="flex-1 items-center justify-center pt-20 px-10">
                 <View className="w-24 h-24 bg-white rounded-[32px] items-center justify-center mb-6 shadow-sm border border-slate-100">
                    <Search size={36} color="#cbd5e1" />
                 </View>
                 <Text className="text-slate-900 font-black text-xl text-center mb-2">No Centers Found</Text>
                 <Text className="text-slate-400 text-sm font-semibold text-center">
                    Try adjusting your search criteria
                 </Text>
              </View>
            ) : null
          }
        />

        {loading && !refreshing && (
          <View className="absolute inset-0 bg-[#f8fafc] items-center justify-center z-10 pt-10">
             <ActivityIndicator color="#3b82f6" size="large" />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
