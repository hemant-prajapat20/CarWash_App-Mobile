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
    <SafeAreaView className="flex-1 bg-blue-600" edges={['top']}>
      <View className="flex-1 bg-slate-50">
        <View className="pt-3 pb-4 px-6 bg-blue-600 shadow-sm shadow-blue-900/20 flex-row justify-between items-center z-10">
          <View className="flex-row items-center gap-4">
            <TouchableOpacity 
              onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
              className="w-10 h-10 bg-white/10 items-center justify-center rounded-xl"
            >
              <Menu size={22} color="#ffffff" />
            </TouchableOpacity>
            <View>
              <Text className="text-xl font-black text-white tracking-tighter">Vendor Alerts</Text>
              <Text className="text-blue-200 text-[9px] font-bold uppercase tracking-widest">Business Notifications</Text>
            </View>
          </View>
          <TouchableOpacity 
            onPress={handleMarkAllRead}
            className={`px-3 py-1.5 rounded-xl flex-row items-center gap-2 ${unreadCount > 0 ? 'bg-white/20' : 'bg-white/10 opacity-50'}`}
            disabled={unreadCount === 0}
          >
            <CheckCircle2 size={16} color={unreadCount > 0 ? '#ffffff' : '#bfdbfe'} />
            <Text className={`text-[10px] font-black uppercase tracking-widest ${unreadCount > 0 ? 'text-white' : 'text-blue-200'}`}>
              Mark All Read
            </Text>
          </TouchableOpacity>
        </View>
        
        <NotificationList />
      </View>
    </SafeAreaView>
  );
}
