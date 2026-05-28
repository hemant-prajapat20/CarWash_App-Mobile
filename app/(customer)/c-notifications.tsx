import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { NotificationList } from '../../components/NotificationList';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { fetchNotifications, markAllRead } from '../../store/notificationSlice';
import { Check, ChevronLeft } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';

export default function NotificationsScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const navigation = useNavigation();
  const { unreadCount, loading } = useSelector((state: RootState) => state.notifications);

  useEffect(() => {
    dispatch(fetchNotifications(1));
  }, [dispatch]);

  const handleMarkAllRead = () => {
    if (unreadCount === 0) return;
    dispatch(markAllRead());
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-900" edges={['top']}>
      {/* Premium Midnight Header */}
      <View className="bg-slate-900 pt-2 pb-8 px-6 z-10 rounded-b-[40px] shadow-xl shadow-slate-900/50 flex-row justify-between items-center">
        <View className="flex-row items-center gap-4">
          {navigation.canGoBack() ? (
            <TouchableOpacity 
              onPress={() => navigation.goBack()}
              className="w-10 h-10 bg-white/10 items-center justify-center rounded-2xl border border-white/20"
            >
              <ChevronLeft size={20} color="#ffffff" />
            </TouchableOpacity>
          ) : (
            <View className="w-10 h-10" />
          )}
        </View>

        <View className="flex-1 px-4 items-center">
          <Text className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-0.5">Stay Updated</Text>
          <Text className="text-lg font-black text-white tracking-tight">Notifications</Text>
        </View>
        
        <TouchableOpacity 
          onPress={handleMarkAllRead}
          activeOpacity={0.6}
          className={`px-4 py-2.5 rounded-xl flex-row items-center gap-2 shadow-sm ${unreadCount > 0 ? 'bg-blue-600 shadow-blue-500/50' : 'bg-white/5 opacity-50 shadow-none'}`}
          disabled={unreadCount === 0}
        >
          <Check size={14} color={unreadCount > 0 ? "#ffffff" : "#94a3b8"} />
          <Text className={`text-[10px] font-black uppercase tracking-widest ${unreadCount > 0 ? 'text-white' : 'text-slate-300'}`}>
            Read All
          </Text>
        </TouchableOpacity>
      </View>

      <View className="flex-1 bg-[#f8fafc] -mt-10 pt-16">
        <View className="px-6 pb-2 flex-row items-center justify-between">
          <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Your Inbox</Text>
          {unreadCount > 0 && (
            <View className="bg-blue-600 px-3 py-1.5 rounded-full shadow-sm shadow-blue-200">
               <Text className="text-[9px] font-black text-white uppercase tracking-widest">{unreadCount} New Alerts</Text>
            </View>
          )}
        </View>

        {loading ? (
          <View className="flex-1 items-center justify-center">
             <ActivityIndicator color="#3b82f6" size="large" />
             <Text className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-4">Fetching Alerts...</Text>
          </View>
        ) : (
          <NotificationList />
        )}
      </View>
    </SafeAreaView>
  );
}
