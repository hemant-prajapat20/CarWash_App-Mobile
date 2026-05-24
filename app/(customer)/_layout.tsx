import { Drawer } from 'expo-router/drawer';
import { DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import { logout } from '../../store/authSlice';
import { router } from 'expo-router';
import { 
  Home, Search, CalendarCheck, History, User, LogOut, Bell, Waves, Ticket, CreditCard
} from 'lucide-react-native';

function CustomDrawerContent(props: any) {
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
    router.replace('/');
  };

  return (
    <View className="flex-1 bg-slate-900">
      {/* Brand Section */}
      <SafeAreaView edges={['top']}>
        <View className="px-6 pt-8 pb-6 flex-row items-center gap-3 border-b border-slate-800">
          <View className="w-10 h-10 bg-blue-600 rounded-xl items-center justify-center shadow-lg shadow-blue-900">
             <Waves size={20} color="#ffffff" />
          </View>
          <View>
            <Text className="text-xl font-black text-white tracking-tighter uppercase">Chakachak</Text>
            <Text className="text-[9px] font-bold text-blue-400 uppercase tracking-widest mt-0.5">Premium Wash</Text>
          </View>
        </View>
      </SafeAreaView>

      <DrawerContentScrollView {...props} contentContainerStyle={{ paddingTop: 16, paddingHorizontal: 12 }}>
        <DrawerItemList {...props} />
      </DrawerContentScrollView>

      {/* Footer Section */}
      <SafeAreaView edges={['bottom']} className="p-6 border-t border-slate-800">
        <TouchableOpacity 
          onPress={handleLogout}
          activeOpacity={0.7}
          className="flex-row items-center justify-center gap-3 bg-rose-500/10 py-3.5 rounded-2xl border border-rose-500/20"
        >
          <LogOut size={16} color="#f43f5e" />
          <Text className="text-xs font-black text-rose-500 uppercase tracking-widest">Sign Out</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
}

export default function CustomerLayout() {
  return (
    <Drawer 
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{ 
        headerShown: false,
        drawerStyle: { width: 240 },
        drawerActiveBackgroundColor: '#2563eb',
        drawerActiveTintColor: '#ffffff',
        drawerInactiveTintColor: '#94a3b8',
        drawerLabelStyle: { fontWeight: '800', fontSize: 13, marginLeft: -10, textTransform: 'uppercase', letterSpacing: 0.5 },
        drawerItemStyle: { borderRadius: 16, paddingHorizontal: 6, marginVertical: 4 }
      }}
    >
      <Drawer.Screen 
        name="search" 
        options={{ title: 'Search Vendors', drawerIcon: ({ color }) => <Search size={18} color={color} /> }} 
      />
      <Drawer.Screen 
        name="book" 
        options={{ 
          title: 'Book Service', 
          drawerItemStyle: { display: 'none' }
        }} 
      />
      <Drawer.Screen 
        name="c-bookings" 
        options={{ title: 'My Bookings', drawerIcon: ({ color }) => <History size={18} color={color} /> }} 
      />
      <Drawer.Screen 
        name="c-plans" 
        options={{ title: 'My Plans', drawerIcon: ({ color }) => <CreditCard size={18} color={color} /> }} 
      />
      <Drawer.Screen 
        name="c-notifications" 
        options={{ 
          title: 'Notifications', 
          drawerItemStyle: { display: 'none' }
        }} 
      />
      <Drawer.Screen 
        name="c-profile" 
        options={{ title: 'Profile Settings', drawerIcon: ({ color }) => <User size={18} color={color} /> }} 
      />
      <Drawer.Screen 
        name="vendor/[vendorId]" 
        options={{ 
          drawerItemStyle: { display: 'none' },
          headerShown: false
        }} 
      />
    </Drawer>
  );
}
