import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert , Image } from 'react-native';
import { Stack, useNavigation, useRouter } from 'expo-router';
import { NotificationList } from '../../components/NotificationList';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { fetchNotifications, markAllRead } from '../../store/notificationSlice';
import { CheckCircle2, Bell, Menu , User } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DrawerActions } from '@react-navigation/native';

export default function VendorNotificationsScreen() {
  const { user } = useSelector((state: any) => state.auth);
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation();
  const { unreadCount } = useSelector((state: RootState) => state.notifications);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const handleMarkAllRead = () => {
    if (unreadCount === 0) return;
    dispatch(markAllRead());
  };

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
              <Text className="text-[22px] font-bold text-white tracking-tighter leading-tight">Vendor Alerts</Text>
              <Text className="text-blue-100 text-[12px] mt-0.5">Business Notifications</Text>
            </View>
          </View>
          <TouchableOpacity 
            onPress={handleMarkAllRead}
            className={`px-3 py-1.5 rounded-full flex-row items-center gap-2 border ${unreadCount > 0 ? 'bg-white/20 border-white/30' : 'bg-white/5 border-white/10'}`}
            disabled={unreadCount === 0}
          >
            <CheckCircle2 size={14} color={unreadCount > 0 ? '#ffffff' : '#94a3b8'} />
            <Text className={`text-[10px] font-bold uppercase tracking-widest ${unreadCount > 0 ? 'text-white' : 'text-slate-300'}`}>
              Mark Read
            </Text>
          </TouchableOpacity>
        </View>
        
        <View className="flex-1 pt-2 px-4">
          <NotificationList />
        </View>
      </SafeAreaView>
    </View>
  );
}
