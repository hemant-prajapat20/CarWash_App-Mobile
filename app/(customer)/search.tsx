import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, Image, ActivityIndicator, RefreshControl } from 'react-native';
import { Search, MapPin, Star, ChevronRight, Waves, Menu, Clock, Ticket, User } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../../services/api';
import { useRouter } from 'expo-router';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { HeaderNotificationIcon } from '../../components/HeaderNotificationIcon';
import { useSelector } from 'react-redux';

export default function VendorSearch() {
  const { user } = useSelector((state: any) => state.auth);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const router = useRouter();
  const navigation = useNavigation();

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
    <View className="bg-white mx-5 mb-5 rounded-3xl border border-slate-100 overflow-hidden shadow-sm shadow-slate-200/50">
      <View className="p-6">
        {/* Header: Avatar & Info */}
        <View className="flex-row items-start gap-4 mb-6">
          <View className="w-14 h-14 bg-[#f8fafc] rounded-2xl flex items-center justify-center shrink-0">
            {item.avatar ? (
              <Image source={{ uri: item.avatar }} className="w-full h-full rounded-2xl object-cover" />
            ) : (
              <Waves size={24} color="#2563eb" />
            )}
          </View>
          <View className="flex-1 min-w-0 pt-0.5">
            <View className="flex-row justify-between items-start mb-0.5">
              <Text className="text-[17px] font-black text-slate-900 tracking-tight pr-2 flex-1" numberOfLines={1}>
                {item.companyName}
              </Text>
              <View className="bg-amber-50 px-2 py-1 rounded-lg flex-row items-center gap-1">
                <Star size={10} color="#f59e0b" fill="#f59e0b" />
                <Text className="text-[11px] font-black text-amber-700">4.8</Text>
              </View>
            </View>
            <Text className="text-[13px] text-slate-500 mb-1 font-medium">{item.fullName}</Text>
            <View className="flex-row items-center gap-1.5">
              <MapPin size={12} color="#94a3b8" />
              <Text className="text-[11px] font-medium text-slate-400 truncate" numberOfLines={1}>
                {item.businessLocation}
              </Text>
            </View>
          </View>
        </View>

        {/* Metrics Grid */}
        <View className="flex-row gap-3 mb-4">
          <View className="flex-1 bg-slate-50 rounded-2xl p-4 border border-slate-100/50">
            <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Starting At</Text>
            <Text className="text-base font-black text-emerald-500">₹{item.startingPrice || 399}</Text>
          </View>
          <View className="flex-1 bg-blue-50/50 rounded-2xl p-4 border border-blue-50/50">
            <Text className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-1.5">Availability</Text>
            <View className="flex-row items-center gap-1.5">
              <Clock size={12} color="#2563eb" />
              <Text className="text-base font-black text-blue-600">{item.availableSlotsCount || 0} Slots</Text>
            </View>
          </View>
        </View>

        {/* Subscription Banner */}
        <View className="bg-[#faf5ff] rounded-2xl p-3.5 border border-[#f3e8ff] flex-row items-center gap-2 mb-6">
          <Ticket size={16} color="#9333ea" />
          <Text className="text-xs font-bold text-[#7e22ce]">Subscription Plans Available</Text>
        </View>

        {/* Services */}
        <View className="mb-8">
          <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Available Services</Text>
          <View className="flex-row flex-wrap gap-2.5">
            {item.activeServices && item.activeServices.length > 0 ? (
              item.activeServices.slice(0, 3).map((srv: string, idx: number) => (
                <View key={idx} className="bg-slate-50 border border-slate-100 px-3.5 py-1.5 rounded-xl">
                  <Text className="text-xs font-bold text-slate-600">{srv}</Text>
                </View>
              ))
            ) : (
              <View className="bg-slate-50 border border-slate-100 px-3.5 py-1.5 rounded-xl">
                <Text className="text-xs font-bold text-slate-600">Standard Wash</Text>
              </View>
            )}
            {item.activeServices && item.activeServices.length > 3 && (
              <View className="bg-slate-50 border border-slate-100 px-3.5 py-1.5 rounded-xl">
                <Text className="text-xs font-bold text-slate-600">+{item.activeServices.length - 3} more</Text>
              </View>
            )}
          </View>
        </View>

        {/* Actions */}
        <View className="flex-row gap-3">
          <TouchableOpacity 
            onPress={() => router.push(`/(customer)/vendor/${item._id}` as any)}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl py-4 items-center justify-center"
            activeOpacity={0.7}
          >
            <Text className="text-xs font-black text-slate-700">View Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => router.push(`/(customer)/book?vendor=${item._id}` as any)}
            className="flex-1 bg-blue-600 rounded-2xl py-4 flex-row items-center justify-center gap-1 shadow-md shadow-blue-200"
            activeOpacity={0.8}
          >
            <Text className="text-xs font-black text-white">Book Now</Text>
            <ChevronRight size={16} color="white" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-blue-600" edges={['top']}>
      {/* Top Navbar Matching Web */}
      <View className="bg-blue-600 pt-2 pb-3 px-4 flex-row items-center z-10 gap-3 shadow-sm shadow-blue-900/20">
        <TouchableOpacity 
          onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
          className="w-10 h-10 items-center justify-center rounded-xl bg-white/10"
        >
          <Menu size={20} color="#ffffff" />
        </TouchableOpacity>

        {/* Search Bar inside Navbar */}
        <View className="flex-1 flex-row items-center bg-white/15 border border-white/20 rounded-full px-3 h-10 mx-1">
          <Search size={16} color="#f8fafc" />
          <TextInput 
            placeholder="Search..."
            placeholderTextColor="#cbd5e1"
            className="flex-1 ml-2 text-[13px] font-semibold text-white py-0"
            value={search}
            onChangeText={setSearch}
            numberOfLines={1}
            returnKeyType="search"
          />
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

      {/* Main Content Area */}
      <View className="flex-1 bg-white">
        <FlatList 
          data={filteredVendors}
          renderItem={renderVendor}
          keyExtractor={(item: any) => item._id}
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListHeaderComponent={
            <View className="px-6 pt-8 pb-6">
              <Text className="text-2xl font-black text-slate-900 tracking-tighter mb-1.5">Explore Verified Centers</Text>
              <Text className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Discover top-rated car wash vendors in your area</Text>
            </View>
          }
          ListEmptyComponent={
            !loading && !refreshing ? (
              <View className="flex-1 items-center justify-center pt-10 px-10">
                 <View className="w-20 h-20 bg-white rounded-3xl items-center justify-center mb-6 shadow-sm border border-slate-100">
                    <Search size={32} color="#cbd5e1" />
                 </View>
                 <Text className="text-slate-900 font-black text-lg text-center">No Centers Found</Text>
                 <Text className="text-slate-400 text-xs font-semibold text-center mt-2">
                    Try adjusting your search criteria
                 </Text>
              </View>
            ) : null
          }
        />

        {loading && !refreshing && (
          <View className="absolute inset-0 bg-[#f8fafc] items-center justify-center z-10">
             <ActivityIndicator color="#2563eb" size="large" />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
