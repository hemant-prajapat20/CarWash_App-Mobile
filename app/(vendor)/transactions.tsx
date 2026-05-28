import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, 
  ActivityIndicator, RefreshControl, Image, TextInput } from 'react-native';
import { Receipt, Menu, User, Search, Filter, Bell } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../../services/api';
import { useNavigation, useRouter } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { useSelector } from 'react-redux';

export default function VendorTransactions() {
  const { user } = useSelector((state: any) => state.auth);
  const { unreadCount } = useSelector((state: any) => state.notifications || { unreadCount: 0 });
  const router = useRouter();
  const navigation = useNavigation();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchTransactions = async () => {
    try {
      const response = await api.get('/vendor/transactions');
      if (response.data.success) {
        setTransactions(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch transactions', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTransactions();
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#2563eb" />
        <Text className="mt-4 text-slate-400 font-bold uppercase tracking-widest text-[10px]">Accessing Ledger...</Text>
      </View>
    );
  }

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
              <Text className="text-[22px] font-bold text-white tracking-tighter leading-tight">Transactions</Text>
              <Text className="text-blue-100 text-[12px] mt-0.5">View your financial history</Text>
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
          {/* Search Card Overlapping */}
          <View className="px-6 mb-6">
            <View className="bg-white rounded-[20px] p-2 flex-row justify-between items-center shadow-sm border border-slate-100">
              <View className="flex-row items-center gap-3 px-3 flex-1">
                <Search size={18} color="#94a3b8" />
                <TextInput
                  placeholder="Search transactions..."
                  placeholderTextColor="#94a3b8"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  className="flex-1 text-[13px] font-medium text-slate-800 h-10"
                />
              </View>
            </View>
          </View>

          <View className="px-6 pb-20">
            {transactions.length === 0 ? (
              <View className="items-center py-20 bg-white rounded-[32px] border border-dashed border-slate-200">
                <Receipt size={48} color="#cbd5e1" className="mb-4 opacity-50" />
                <Text className="text-slate-900 font-bold text-base mb-1">No Transactions</Text>
                <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center px-8 leading-4">
                  When customers pay, their history will appear here.
                </Text>
              </View>
            ) : (
              <View className="bg-white rounded-[24px] p-5 shadow-sm border border-slate-100">
                <Text className="text-[14px] font-bold text-slate-900 tracking-tight mb-4">All Transactions</Text>
                {transactions
                  .filter((tx) => 
                    (tx.cust || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                    (tx.id || '').toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map((tx, idx) => (
                  <TouchableOpacity 
                    key={tx.id || idx} 
                    activeOpacity={0.6} 
                    onPress={() => router.push(`/invoice/${tx.bookingId || tx.id}` as any)}
                    className="flex-row items-center py-3 border-b border-slate-50 last:border-b-0"
                  >
                    <View className="w-12 h-12 bg-blue-50 rounded-2xl items-center justify-center mr-4">
                      <Receipt size={20} color="#3b82f6" />
                    </View>
                    
                    <View className="flex-1">
                      <Text className="text-[14px] font-bold text-slate-900 mb-1" numberOfLines={1}>
                        {tx.cust || 'Customer'}
                      </Text>
                      <View className="flex-row items-center gap-2">
                        <Text className="text-[11px] font-medium text-slate-500">{tx.date}</Text>
                        <View className="w-1 h-1 bg-slate-300 rounded-full" />
                        <Text className="text-[11px] font-medium text-slate-500">{tx.time}</Text>
                      </View>
                    </View>

                    <View className="items-end">
                      <Text className={`text-[15px] font-black mb-1.5 ${tx.amt.startsWith('-') ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {tx.amt.startsWith('-') ? tx.amt : `+₹${tx.amt.replace(/[^0-9.]/g, '')}`}
                      </Text>
                      <View className={`px-2 py-0.5 rounded-md ${
                        tx.status === 'Success' ? 'bg-emerald-50' : 
                        tx.status === 'Refund' ? 'bg-amber-50' : 
                        'bg-rose-50'
                      }`}>
                        <Text className={`text-[9px] font-bold uppercase tracking-widest ${
                          tx.status === 'Success' ? 'text-emerald-600' : 
                          tx.status === 'Refund' ? 'text-amber-600' : 
                          'text-rose-600'
                        }`}>
                          {tx.status || 'Completed'}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
