import { Tabs } from 'expo-router';
import { View, Platform } from 'react-native';
import { Search, History, User, Bell, CreditCard } from 'lucide-react-native';
import { HeaderNotificationIcon } from '../../components/HeaderNotificationIcon';

export default function CustomerLayout() {
  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#020617', // Deep midnight blue (Slate 950)
            borderTopWidth: 0,
            elevation: 20,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -4 },
            shadowOpacity: 0.1,
            shadowRadius: 12,
            height: Platform.OS === 'ios' ? 88 : 68,
            paddingBottom: Platform.OS === 'ios' ? 28 : 12,
            paddingTop: 12,
          },
          tabBarActiveTintColor: '#3b82f6', // Bright blue for active
          tabBarInactiveTintColor: '#475569', // Slate 600 for inactive
          tabBarLabelStyle: {
            fontWeight: '800',
            fontSize: 10,
            marginTop: 4,
            textTransform: 'uppercase',
            letterSpacing: 0.5,
          },
        }}
      >
        <Tabs.Screen
          name="search"
          options={{
            title: 'Explore',
            tabBarIcon: ({ color }) => <Search size={22} color={color} />
          }}
        />
        <Tabs.Screen
          name="c-bookings"
          options={{
            title: 'Bookings',
            tabBarIcon: ({ color }) => <History size={22} color={color} />
          }}
        />
        <Tabs.Screen
          name="c-plans"
          options={{
            title: 'My Plans',
            tabBarIcon: ({ color }) => <CreditCard size={22} color={color} />
          }}
        />
        <Tabs.Screen
          name="c-notifications"
          options={{
            title: 'Alerts',
            tabBarIcon: ({ color }) => <Bell size={22} color={color} />
          }}
        />
        <Tabs.Screen
          name="c-profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color }) => <User size={22} color={color} />
          }}
        />
        
        {/* Hidden Screens */}
        <Tabs.Screen name="book" options={{ href: null, tabBarStyle: { display: 'none' } }} />
        <Tabs.Screen name="vendor/[vendorId]" options={{ href: null, tabBarStyle: { display: 'none' } }} />
      </Tabs>

      {/* Hidden global notification handler for sockets */}
      <View style={{ display: 'none' }}>
        <HeaderNotificationIcon role="customer" />
      </View>
    </>
  );
}
