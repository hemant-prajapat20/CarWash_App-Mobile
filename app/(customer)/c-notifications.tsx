import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { NotificationList } from '../../components/NotificationList';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { fetchNotifications, markAllRead } from '../../store/notificationSlice';
import { Check, ChevronLeft, Menu } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { DrawerActions, useNavigation } from '@react-navigation/native';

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
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      {/* Top Navbar */}
      <View className="bg-white pt-2 pb-3 px-4 flex-row justify-between items-center z-10 shadow-sm shadow-slate-100 border-b border-slate-50">
        <View className="flex-row items-center gap-3">
          <TouchableOpacity 
            onPress={() => {
              if (navigation.canGoBack()) {
                navigation.goBack();
              } else {
                navigation.dispatch(DrawerActions.openDrawer());
              }
            }}
            className="w-10 h-10 bg-slate-50 items-center justify-center rounded-xl"
          >
            {navigation.canGoBack() ? (
              <ChevronLeft size={22} color="#0f172a" />
            ) : (
              <Menu size={20} color="#0f172a" />
            )}
          </TouchableOpacity>
          <View>
            <Text className="text-lg font-black text-slate-900 tracking-tighter">My Notifications</Text>
          </View>
        </View>
        
        <TouchableOpacity 
          onPress={handleMarkAllRead}
          className={`px-3 py-2 rounded-xl flex-row items-center gap-2 border ${unreadCount > 0 ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-50 border-transparent opacity-50'}`}
          disabled={unreadCount === 0}
        >
          <Check size={14} color={unreadCount > 0 ? "#475569" : "#94a3b8"} />
          <Text className={`text-[9px] font-bold uppercase tracking-widest ${unreadCount > 0 ? 'text-slate-600' : 'text-slate-400'}`}>
            Mark all read
          </Text>
        </TouchableOpacity>
      </View>

      <View className="flex-1 bg-slate-50">
        <View className="px-5 pt-6 pb-2">
          <Text className="text-[15px] font-bold text-slate-900 tracking-tight">My Notifications</Text>
          <Text className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Manage your booking alerts and updates</Text>
        </View>

        {loading ? (
          <View className="flex-1 items-center justify-center">
             <ActivityIndicator color="#2563eb" />
          </View>
        ) : (
          <NotificationList />
        )}
      </View>
    </SafeAreaView>
  );
}
