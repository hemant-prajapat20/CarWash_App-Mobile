import React, { useCallback } from 'react';
import { View, Text, FlatList, Pressable, RefreshControl, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { fetchNotifications, markRead, removeNotification, setRefreshing } from '../store/notificationSlice';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { Bell, Trash2, Check, AlertTriangle, CheckCircle2, Info, XCircle, FileText } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export const NotificationList: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { notifications, loading, refreshing } = useSelector((state: RootState) => state.notifications);

  const onRefresh = useCallback(() => {
    dispatch(setRefreshing(true));
    dispatch(fetchNotifications());
  }, [dispatch]);

  const getIcon = (status: string) => {
    switch (status) {
      case 'success': return { icon: <CheckCircle2 size={24} color="#10b981" />, bg: 'bg-emerald-50 border-emerald-100' };
      case 'warning': return { icon: <AlertTriangle size={24} color="#f59e0b" />, bg: 'bg-amber-50 border-amber-100' };
      case 'error': return { icon: <XCircle size={24} color="#f43f5e" />, bg: 'bg-rose-50 border-rose-100' };
      default: return { icon: <Info size={24} color="#3b82f6" />, bg: 'bg-blue-50 border-blue-100' };
    }
  };

  const renderItem = ({ item }: { item: any }) => {
    const { icon, bg } = getIcon(item.status);
    
    return (
      <Pressable 
        onPress={() => !item.isRead && dispatch(markRead(item._id))}
        className={`bg-white border rounded-[32px] p-6 mb-4 shadow-sm shadow-slate-200 flex-row gap-5 ${
          !item.isRead ? 'border-slate-900 bg-white shadow-md' : 'border-slate-100 opacity-90'
        }`}
      >
        <View className={`w-14 h-14 rounded-[20px] items-center justify-center border shadow-sm ${bg} shrink-0`}>
          {icon}
        </View>
        
        <View className="flex-1 min-w-0">
          <View className="flex-row items-center gap-2 mb-1.5">
            <Text className={`flex-1 text-[15px] tracking-tight ${!item.isRead ? 'font-black text-slate-900' : 'font-black text-slate-600'}`} numberOfLines={1}>
              {item.title}
            </Text>
            {!item.isRead && <View className="w-2.5 h-2.5 bg-blue-600 rounded-full shrink-0 shadow-sm shadow-blue-200" />}
          </View>
          
          <Text className={`text-[12px] leading-5 ${!item.isRead ? 'font-bold text-slate-600' : 'font-medium text-slate-500'}`} numberOfLines={3}>
            {item.message}
          </Text>

          <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2 mb-4">
            {format(new Date(item.createdAt), 'MMM dd, yyyy • hh:mm a')}
          </Text>
          
          <View className="flex-row items-center flex-wrap gap-2.5 border-t border-slate-50 pt-4">
            {item.bookingId && (
              <TouchableOpacity 
                onPress={() => router.push(`/invoice/${item.bookingId}` as any)}
                className="flex-row items-center gap-1.5 bg-slate-900 px-4 py-2 rounded-xl shadow-sm shadow-slate-900/20"
              >
                <FileText size={12} color="#ffffff" />
                <Text className="text-[10px] font-black text-white uppercase tracking-widest">Invoice</Text>
              </TouchableOpacity>
            )}
            {!item.isRead && (
              <TouchableOpacity 
                onPress={() => dispatch(markRead(item._id))}
                className="flex-row items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl shadow-sm"
              >
                <Check size={12} color="#0f172a" />
                <Text className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Mark Read</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity 
              onPress={() => dispatch(removeNotification(item._id))}
              className="flex-row items-center gap-1.5 bg-rose-50 border border-rose-100 px-3 py-2 rounded-xl"
            >
              <Trash2 size={12} color="#e11d48" />
              <Text className="text-[10px] font-black text-rose-600 uppercase tracking-widest">Clear</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Pressable>
    );
  };

  if (loading && notifications.length === 0) {
    return (
      <View className="flex-1 items-center justify-center py-20">
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text className="mt-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Fetching Alerts...</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={notifications}
      renderItem={renderItem}
      keyExtractor={(item) => item._id}
      contentContainerStyle={{ paddingHorizontal: 24, paddingVertical: 16, paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0f172a']} />
      }
      ListEmptyComponent={
        <View className="items-center justify-center py-20 bg-white rounded-[40px] border border-dashed border-slate-200 mt-4 shadow-sm">
          <View className="w-24 h-24 bg-slate-50 rounded-[32px] items-center justify-center mb-6 border border-slate-100">
            <Bell size={36} color="#cbd5e1" />
          </View>
          <Text className="text-xl font-black text-slate-900 tracking-tight">Inbox Clear</Text>
          <Text className="text-[11px] font-bold text-slate-400 mt-2 text-center px-10 uppercase tracking-widest leading-5">
            You're all caught up! New alerts will appear here.
          </Text>
        </View>
      }
    />
  );
};
