import React, { useEffect, useState } from 'react';
import { 
  View, Text, TouchableOpacity, ActivityIndicator, 
  ScrollView, Image, TextInput, Modal, Alert, RefreshControl 
} from 'react-native';
import { 
  User, Camera, Car, Trash2, Plus, ShieldCheck, 
  Mail, Phone, X, Save, Menu, ChevronRight, MapPin 
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { updateUser } from '../../store/authSlice';
import api from '../../services/api';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { HeaderNotificationIcon } from '../../components/HeaderNotificationIcon';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';

export default function CustomerProfile() {
  const { user } = useSelector((state: any) => state.auth);
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const router = useRouter();
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmittingAddress, setIsSubmittingAddress] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const [newVehicle, setNewVehicle] = useState({
    make: '',
    model: '',
    plateNumber: ''
  });

  const [newAddress, setNewAddress] = useState({
    label: '',
    address: '',
    city: ''
  });

  const fetchProfileData = async () => {
    try {
      const [vehRes, addrRes] = await Promise.all([
        api.get('/customer/vehicles'),
        api.get('/customer/addresses')
      ]);
      if (vehRes.data.success) setVehicles(vehRes.data.data);
      if (addrRes.data.success) setAddresses(addrRes.data.data);
    } catch (err) {
      console.error('Fetch profile data failed', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProfileData();
  };

  const handleAvatarUpload = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission required', 'Please allow access to your photos to upload an avatar.');
      return;
    }

    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!pickerResult.canceled && pickerResult.assets && pickerResult.assets.length > 0) {
      setIsUploadingAvatar(true);
      try {
        const formData = new FormData();
        const asset = pickerResult.assets[0];
        // @ts-ignore
        formData.append('avatar', {
          uri: asset.uri,
          name: 'avatar.jpg',
          type: 'image/jpeg',
        });

        // Optimistically update the UI
        dispatch(updateUser({ avatar: asset.uri }));

        try {
          const res = await api.put('/auth/profile', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });

          if (res.data.success && res.data.data) {
            dispatch(updateUser(res.data.data)); // Update with server URL
            Alert.alert('Success', 'Profile picture updated successfully');
          }
        } catch (apiErr: any) {
          // If backend doesn't support avatar upload yet (404), we gracefully fallback to local storage
          if (apiErr.response?.status === 404) {
             Alert.alert('Success', 'Profile picture updated locally.');
          } else {
             throw apiErr;
          }
        }
      } catch (err: any) {
        console.error('Avatar upload failed', err);
        Alert.alert('Error', err.response?.data?.message || 'Failed to upload image. Please try again.');
      } finally {
        setIsUploadingAvatar(false);
      }
    }
  };

  const handleAddVehicle = async () => {
    if (!newVehicle.make || !newVehicle.model || !newVehicle.plateNumber) {
      Alert.alert('Validation Error', 'All vehicle fields are required.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.post('/customer/vehicles', newVehicle);
      if (res.data.success) {
        setVehicles(res.data.data);
        setIsModalOpen(false);
        setNewVehicle({ make: '', model: '', plateNumber: '' });
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to add vehicle');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteVehicle = (id: string) => {
    Alert.alert(
      'Remove Vehicle',
      'Are you sure you want to remove this vehicle from your garage?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await api.delete(`/customer/vehicles/${id}`);
              if (res.data.success) setVehicles(res.data.data);
            } catch (err) {
              Alert.alert('Error', 'Failed to remove vehicle');
            }
          }
        }
      ]
    );
  };

  const handleAddAddress = async () => {
    if (!newAddress.label || !newAddress.address || !newAddress.city) {
      Alert.alert('Validation Error', 'All address fields are required.');
      return;
    }

    setIsSubmittingAddress(true);
    try {
      const res = await api.post('/customer/addresses', newAddress);
      if (res.data.success) {
        setAddresses(res.data.data);
        setIsAddressModalOpen(false);
        setNewAddress({ label: '', address: '', city: '' });
        Alert.alert('Success', 'Address added successfully!');
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to add address');
    } finally {
      setIsSubmittingAddress(false);
    }
  };

  const handleDeleteAddress = (id: string) => {
    Alert.alert(
      'Remove Address',
      'Are you sure you want to remove this address?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await api.delete(`/customer/addresses/${id}`);
              if (res.data.success) {
                setAddresses(res.data.data);
                Alert.alert('Success', 'Address removed successfully!');
              }
            } catch (err) {
              Alert.alert('Error', 'Failed to remove address');
            }
          }
        }
      ]
    );
  };

  if (loading && !refreshing) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator color="#2563eb" size="large" />
        <Text className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-4">Syncing Profile...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-blue-600" edges={['top']}>
      {/* Top Navbar Matching Web */}
      <View className="bg-blue-600 pt-2 pb-3 px-4 flex-row justify-between items-center z-10 shadow-sm shadow-blue-900/20">
        <View className="flex-row items-center gap-3">
          <TouchableOpacity 
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
            className="w-10 h-10 items-center justify-center rounded-xl bg-white/10"
          >
            <Menu size={20} color="#ffffff" />
          </TouchableOpacity>
          <Text className="text-lg font-black text-white tracking-tighter">My Profile</Text>
        </View>

        <View className="flex-row items-center gap-3">
          <HeaderNotificationIcon role="customer" theme="dark" />
          <TouchableOpacity onPress={() => router.push('/(customer)/c-profile')} className="flex-row items-center gap-2">
            <View className="w-9 h-9 bg-white/10 rounded-full items-center justify-center border border-white/20 overflow-hidden">
               {user?.avatar ? (
                 <Image source={{ uri: user.avatar }} className="w-full h-full" />
               ) : (
                 <User size={16} color="#ffffff" />
               )}
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        className="flex-1 bg-slate-50"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View className="px-6 pt-8 pb-4">
          <Text className="text-2xl font-black text-slate-900 tracking-tighter mb-1.5">Account Settings</Text>
          <Text className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Manage your profile, garage and addresses</Text>
        </View>

        <View className="px-5 pb-6">
          {/* User Info Card */}
          <View className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm shadow-slate-200/50 items-center mb-5">
            <View className="relative w-28 h-28 mb-6">
              <View className="w-full h-full bg-slate-50 rounded-[36px] flex items-center justify-center border-4 border-white shadow-sm overflow-hidden">
                {user?.avatar ? (
                  <Image source={{ uri: user.avatar }} className="w-full h-full object-cover" />
                ) : (
                  <User size={36} color="#cbd5e1" />
                )}
              </View>
              <TouchableOpacity 
                onPress={handleAvatarUpload}
                disabled={isUploadingAvatar}
                className="absolute -bottom-1 -right-1 w-11 h-11 bg-blue-600 rounded-2xl items-center justify-center shadow-lg shadow-blue-200 border-4 border-white"
              >
                {isUploadingAvatar ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Camera size={18} color="white" />
                )}
              </TouchableOpacity>
            </View>
            <Text className="text-xl font-black text-slate-900 tracking-tighter">{user?.fullName}</Text>
            <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Chakachak Customer</Text>

            <View className="w-full mt-8 pt-8 border-t border-slate-50 gap-4">
               <View className="flex-row items-center gap-4 bg-slate-50 p-4 rounded-2xl">
                 <View className="w-9 h-9 bg-white items-center justify-center rounded-xl shadow-sm">
                    <Mail size={16} color="#94a3b8" />
                 </View>
                 <View>
                   <Text className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Email Address</Text>
                   <Text className="text-xs font-bold text-slate-700">{user?.email}</Text>
                 </View>
               </View>
               <View className="flex-row items-center gap-4 bg-slate-50 p-4 rounded-2xl">
                 <View className="w-9 h-9 bg-white items-center justify-center rounded-xl shadow-sm">
                    <Phone size={16} color="#94a3b8" />
                 </View>
                 <View>
                   <Text className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Phone Number</Text>
                   <Text className="text-xs font-bold text-slate-700">{user?.phone || 'Not provided'}</Text>
                 </View>
               </View>
            </View>
          </View>

          {/* Garage Card */}
          <View className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm shadow-slate-200/50 mb-5">
             <View className="flex-row items-center justify-between mb-6">
                <View>
                   <Text className="text-sm font-black text-slate-900 uppercase tracking-tight">My Garage</Text>
                   <Text className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Saved Vehicles</Text>
                </View>
                <View className="bg-blue-50 px-3 py-1 rounded-xl border border-blue-100">
                   <Text className="text-[9px] font-black text-blue-600 uppercase tracking-widest">{vehicles.length} Active</Text>
                </View>
             </View>
             
             <View className="gap-4">
                {vehicles.map((v: any) => (
                  <View key={v._id} className="p-5 bg-slate-50 rounded-[28px] border border-slate-100 flex-row items-center justify-between">
                    <View className="flex-row items-center gap-4">
                      <View className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                        <Car size={22} color="#2563eb" />
                      </View>
                      <View>
                        <Text className="text-[14px] font-black text-slate-900">{v.make} {v.model}</Text>
                        <View className="bg-blue-600 px-2 py-0.5 rounded mt-1.5 self-start">
                           <Text className="text-[9px] font-black text-white uppercase tracking-widest">{v.plateNumber}</Text>
                        </View>
                      </View>
                    </View>
                    <TouchableOpacity 
                      onPress={() => handleDeleteVehicle(v._id)}
                      className="w-9 h-9 bg-rose-50 items-center justify-center rounded-xl"
                    >
                      <Trash2 size={16} color="#f43f5e" />
                    </TouchableOpacity>
                  </View>
                ))}
                
                <TouchableOpacity 
                  onPress={() => setIsModalOpen(true)}
                  className="p-6 border-2 border-dashed border-slate-200 rounded-[28px] flex-row items-center justify-center gap-3 mt-2"
                >
                  <Plus size={20} color="#94a3b8" />
                  <Text className="text-[10px] font-black uppercase tracking-widest text-slate-400">Add New Vehicle</Text>
                </TouchableOpacity>
             </View>
          </View>

          {/* Saved Addresses Card */}
          <View className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm shadow-slate-200/50">
             <View className="flex-row items-center justify-between mb-6">
                <View>
                   <Text className="text-sm font-black text-slate-900 uppercase tracking-tight">Saved Addresses</Text>
                   <Text className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">For Home Doorstep Service</Text>
                </View>
                <View className="bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-100">
                   <Text className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">{addresses.length} Saved</Text>
                </View>
             </View>
             
             <View className="gap-4">
                {addresses.map((a: any) => (
                  <View key={a._id} className="p-5 bg-slate-50 rounded-[28px] border border-slate-100 flex-row items-center justify-between">
                    <View className="flex-row items-center gap-4 flex-1 pr-2">
                      <View className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                        <MapPin size={22} color="#10b981" />
                      </View>
                      <View className="flex-1">
                        <Text className="text-[14px] font-black text-slate-900">{a.label}</Text>
                        <Text className="text-[11px] font-bold text-slate-500 mt-1" numberOfLines={2}>{a.address}, {a.city}</Text>
                      </View>
                    </View>
                    <TouchableOpacity 
                      onPress={() => handleDeleteAddress(a._id)}
                      className="w-9 h-9 bg-rose-50 items-center justify-center rounded-xl"
                    >
                      <Trash2 size={16} color="#f43f5e" />
                    </TouchableOpacity>
                  </View>
                ))}
                
                <TouchableOpacity 
                  onPress={() => setIsAddressModalOpen(true)}
                  className="p-6 border-2 border-dashed border-slate-200 rounded-[28px] flex-row items-center justify-center gap-3 mt-2"
                >
                  <Plus size={20} color="#94a3b8" />
                  <Text className="text-[10px] font-black uppercase tracking-widest text-slate-400">Add New Address</Text>
                </TouchableOpacity>
             </View>
          </View>


        </View>
      </ScrollView>

      {/* Add Vehicle Modal */}
      <Modal visible={isModalOpen} animationType="slide" transparent={true}>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-[40px] px-8 pt-10 pb-12 shadow-2xl h-[70%]">
            <View className="flex-row justify-between items-center mb-10">
              <View>
                <Text className="text-2xl font-black text-slate-900">Add Vehicle</Text>
                <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Expand your garage</Text>
              </View>
              <TouchableOpacity onPress={() => setIsModalOpen(false)} className="p-3 bg-slate-50 rounded-2xl">
                <X size={20} color="#0f172a" />
              </TouchableOpacity>
            </View>

            <View className="flex-row gap-4 mb-6">
              <View className="flex-1">
                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Vehicle Make</Text>
                <TextInput
                  value={newVehicle.make}
                  onChangeText={(text) => setNewVehicle({...newVehicle, make: text})}
                  placeholder="e.g. Tesla"
                  className="w-full bg-slate-50 border border-slate-100 h-14 rounded-2xl px-5 text-slate-900 font-bold"
                />
              </View>
              <View className="flex-1">
                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Model</Text>
                <TextInput
                  value={newVehicle.model}
                  onChangeText={(text) => setNewVehicle({...newVehicle, model: text})}
                  placeholder="e.g. Model 3"
                  className="w-full bg-slate-50 border border-slate-100 h-14 rounded-2xl px-5 text-slate-900 font-bold"
                />
              </View>
            </View>

            <View className="mb-10">
              <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Plate Number</Text>
              <TextInput
                value={newVehicle.plateNumber}
                onChangeText={(text) => setNewVehicle({...newVehicle, plateNumber: text.toUpperCase()})}
                placeholder="e.g. XYZ-1234"
                className="w-full bg-slate-50 border border-slate-100 h-14 rounded-2xl px-5 text-slate-900 font-black tracking-widest"
              />
            </View>

            <TouchableOpacity
              onPress={handleAddVehicle}
              disabled={isSubmitting}
              className={`w-full h-16 rounded-[24px] flex-row items-center justify-center gap-3 shadow-lg ${isSubmitting ? 'bg-slate-400' : 'bg-blue-600 shadow-blue-200'}`}
            >
              {isSubmitting ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Save size={20} color="white" />
                  <Text className="text-white font-black text-xs uppercase tracking-widest">Save to Garage</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Add Address Modal */}
      <Modal visible={isAddressModalOpen} animationType="slide" transparent={true}>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-[40px] px-8 pt-10 pb-12 shadow-2xl h-[70%]">
            <View className="flex-row justify-between items-center mb-10">
              <View>
                <Text className="text-2xl font-black text-slate-900">Add Address</Text>
                <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Save location for doorstep wash</Text>
              </View>
              <TouchableOpacity onPress={() => setIsAddressModalOpen(false)} className="p-3 bg-slate-50 rounded-2xl">
                <X size={20} color="#0f172a" />
              </TouchableOpacity>
            </View>

            <View className="mb-6">
              <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Label (e.g. Home, Office)</Text>
              <TextInput
                value={newAddress.label}
                onChangeText={(text) => setNewAddress({...newAddress, label: text})}
                placeholder="e.g. Home"
                className="w-full bg-slate-50 border border-slate-100 h-14 rounded-2xl px-5 text-slate-900 font-bold"
              />
            </View>

            <View className="mb-6">
              <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Street Address</Text>
              <TextInput
                value={newAddress.address}
                onChangeText={(text) => setNewAddress({...newAddress, address: text})}
                placeholder="Flat / House No, Street name"
                className="w-full bg-slate-50 border border-slate-100 h-14 rounded-2xl px-5 text-slate-900 font-bold"
              />
            </View>

            <View className="mb-10">
              <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">City</Text>
              <TextInput
                value={newAddress.city}
                onChangeText={(text) => setNewAddress({...newAddress, city: text})}
                placeholder="e.g. Pune"
                className="w-full bg-slate-50 border border-slate-100 h-14 rounded-2xl px-5 text-slate-900 font-bold"
              />
            </View>

            <TouchableOpacity
              onPress={handleAddAddress}
              disabled={isSubmittingAddress}
              className={`w-full h-16 rounded-[24px] flex-row items-center justify-center gap-3 shadow-lg ${isSubmittingAddress ? 'bg-slate-400' : 'bg-emerald-600 shadow-emerald-200'}`}
            >
              {isSubmittingAddress ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Save size={20} color="white" />
                  <Text className="text-white font-black text-xs uppercase tracking-widest">Save Address</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
