import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { NotificationList } from '../../components/NotificationList';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { fetchNotifications, markAllRead } from '../../store/notificationSlice';
import { CheckCircle2, Bell, ChevronLeft, Menu } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { DrawerActions, useNavigation } from '@react-navigation/native';

export default function NotificationsScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const navigation = useNavigation();
  const { unreadCount, loading } = useSelector((state: RootState) => state.notifications);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const handleMarkAllRead = () => {
    if (unreadCount === 0) return;
    dispatch(markAllRead());
  };

  return (
    <SafeAreaView className="flex-1 bg-blue-600" edges={['top']}>
      {/* Custom Header with Back/Drawer toggle */}
      <View className="bg-blue-600 pt-2 pb-3 px-4 flex-row justify-between items-center z-10 shadow-sm shadow-blue-900/20">
        <View className="flex-row items-center gap-3">
          <TouchableOpacity 
            onPress={() => {
              if (navigation.canGoBack()) {
                navigation.goBack();
              } else {
                navigation.dispatch(DrawerActions.openDrawer());
              }
            }}
            className="w-10 h-10 bg-white/10 items-center justify-center rounded-xl"
          >
            {navigation.canGoBack() ? (
              <ChevronLeft size={22} color="#ffffff" />
            ) : (
              <Menu size={20} color="#ffffff" />
            )}
          </TouchableOpacity>
          <Text className="text-lg font-black text-white tracking-tighter">Activity</Text>
        </View>
        
        <TouchableOpacity 
          onPress={handleMarkAllRead}
          className={`px-3 py-2 rounded-xl flex-row items-center gap-2 ${unreadCount > 0 ? 'bg-white/20' : 'bg-white/5 opacity-50'}`}
          disabled={unreadCount === 0}
        >
          <CheckCircle2 size={16} color="#ffffff" />
          <Text className={`text-[10px] font-black uppercase tracking-widest text-white`}>
            Clear
          </Text>
        </TouchableOpacity>
      </View>

      <View className="flex-1 bg-slate-50">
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
