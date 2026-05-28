import { Drawer } from 'expo-router/drawer';
import { DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { useDispatch } from 'react-redux';
import { logout } from '../../store/authSlice';
import { router } from 'expo-router';
import { 
  Home, ClipboardList, Clock, Wallet, Layers, Package, 
  Users, UserCircle, BarChart2, Bell, User, Settings, LogOut, ShieldCheck, QrCode 
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HeaderNotificationIcon } from '../../components/HeaderNotificationIcon';
import React, { useEffect, useState } from 'react';
import api from '../../services/api';

function CustomDrawerContent(props: any) {
  const dispatch = useDispatch();
  const [revenue, setRevenue] = useState(0);

  useEffect(() => {
    api.get('/vendor/dashboard').then(res => {
      if (res.data.success) {
        setRevenue(res.data.data.stats?.revenue || 0);
      }
    }).catch(() => {});
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    router.replace('/');
  };

  return (
    <View className="flex-1 bg-white">
      {/* Brand Section - Blue Top */}
      <View className="bg-blue-600 rounded-br-[40px] pt-12 pb-6 px-6">
        <View className="flex-row items-start justify-between mb-6">
          <View className="flex-row items-center gap-3">
            <View className="w-14 h-14 bg-white rounded-full items-center justify-center shadow-sm">
              <Text className="text-[9px] font-black text-blue-600 tracking-tighter italic" numberOfLines={1} adjustsFontSizeToFit>CHAKAACHAK</Text>
            </View>
            <View>
              <Text className="text-lg font-bold text-white mb-1">Chakaachak</Text>
              <View className="flex-row items-center gap-1 bg-emerald-500/20 px-2 py-1 rounded-full self-start">
                <ShieldCheck size={10} color="#10b981" />
                <Text className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest">Verified Vendor</Text>
              </View>
            </View>
          </View>
        </View>

        <View className="bg-blue-500/20 rounded-2xl p-4 flex-row items-center justify-between">
          <View>
            <Text className="text-[11px] font-medium text-blue-100 mb-1">Total Earnings</Text>
            <Text className="text-2xl font-bold text-white">₹{revenue.toLocaleString('en-IN')}</Text>
            <Text className="text-[10px] text-blue-200 mt-1">This Month</Text>
          </View>
          {/* Simple purely visual bar chart placeholder */}
          <View className="flex-row items-end gap-1.5 h-12">
            <View className="w-1.5 h-6 bg-white/40 rounded-full" />
            <View className="w-1.5 h-8 bg-white/40 rounded-full" />
            <View className="w-1.5 h-4 bg-white/40 rounded-full" />
            <View className="w-1.5 h-10 bg-white/80 rounded-full" />
            <View className="w-1.5 h-7 bg-white/40 rounded-full" />
            <View className="w-1.5 h-12 bg-white rounded-full shadow-sm" />
          </View>
        </View>
      </View>

      <DrawerContentScrollView {...props} contentContainerStyle={{ paddingTop: 10 }}>
        <DrawerItemList {...props} />
      </DrawerContentScrollView>

      {/* Footer Section */}
      <View className="p-6">
        <TouchableOpacity 
          onPress={handleLogout}
          activeOpacity={0.7}
          className="flex-row items-center gap-4 px-4 py-3"
        >
          <LogOut size={20} color="#ef4444" />
          <Text className="text-[14px] font-semibold text-rose-500">Logout</Text>
        </TouchableOpacity>
      </View>
      <View style={{ display: 'none' }}>
        <HeaderNotificationIcon role="vendor" />
      </View>
    </View>
  );
}

export default function VendorLayout() {
  return (
    <Drawer 
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{ 
        headerShown: false,
        drawerActiveBackgroundColor: '#eff6ff',
        drawerActiveTintColor: '#2563eb',
        drawerInactiveTintColor: '#64748b',
        drawerLabelStyle: { fontWeight: '600', fontSize: 14, marginLeft: -10 },
        drawerItemStyle: { borderRadius: 12, marginHorizontal: 16, marginBottom: 4 }
      }}
    >
      <Drawer.Screen 
        name="dashboard" 
        options={{ title: 'Dashboard', drawerIcon: ({ color }) => <Home size={20} color={color} /> }} 
      />
      <Drawer.Screen 
        name="bookings" 
        options={{ title: 'Manage Bookings', drawerIcon: ({ color }) => <ClipboardList size={20} color={color} /> }} 
      />
      <Drawer.Screen 
        name="slots" 
        options={{ title: 'Slot Management', drawerIcon: ({ color }) => <Clock size={20} color={color} /> }} 
      />
      <Drawer.Screen 
        name="transactions" 
        options={{ title: 'Transactions', drawerIcon: ({ color }) => <Wallet size={20} color={color} /> }} 
      />
      <Drawer.Screen 
        name="plans" 
        options={{ title: 'Subscription Plans', drawerIcon: ({ color }) => <Layers size={20} color={color} /> }} 
      />
      <Drawer.Screen 
        name="services" 
        options={{ title: 'Services & Packages', drawerIcon: ({ color }) => <Package size={20} color={color} /> }} 
      />
      <Drawer.Screen 
        name="workers" 
        options={{ title: 'Manage Workers', drawerIcon: ({ color }) => <Users size={20} color={color} /> }} 
      />
      <Drawer.Screen 
        name="customers" 
        options={{ title: 'Customers', drawerIcon: ({ color }) => <UserCircle size={20} color={color} /> }} 
      />
      <Drawer.Screen 
        name="reports" 
        options={{ title: 'Reports', drawerIcon: ({ color }) => <BarChart2 size={20} color={color} /> }} 
      />
      <Drawer.Screen 
        name="notifications" 
        options={{ title: 'Notifications', drawerIcon: ({ color }) => <Bell size={20} color={color} /> }} 
      />
      <Drawer.Screen 
        name="profile" 
        options={{ title: 'Business Profile', drawerIcon: ({ color }) => <User size={20} color={color} /> }} 
      />
      <Drawer.Screen 
        name="scan" 
        options={{ title: 'Scan Plan QR', drawerIcon: ({ color }) => <QrCode size={20} color={color} /> }} 
      />
    </Drawer>
  );
}
