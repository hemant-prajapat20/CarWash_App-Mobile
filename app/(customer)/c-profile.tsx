import React, { useEffect, useState } from 'react';
import { 
  View, Text, TouchableOpacity, ActivityIndicator, 
  ScrollView, Image, TextInput, Modal, Alert, RefreshControl 
} from 'react-native';
import { 
  User, Camera, Car, Trash2, Plus, ShieldCheck, 
  Mail, Phone, X, Save, ChevronRight, MapPin, LogOut 
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { updateUser, logout } from '../../store/authSlice';
import api from '../../services/api';
import { useNavigation } from '@react-navigation/native';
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
        
        const fileName = asset.fileName || asset.uri.split('/').pop() || 'avatar.jpg';
        const fileType = asset.mimeType || 'image/jpeg';

        // @ts-ignore
        formData.append('image', {
          uri: asset.uri,
          name: fileName,
          type: fileType,
        } as any);

        const res = await api.post('/customer/profile-image', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        if (res.data.success && res.data.data) {
          dispatch(updateUser({ avatar: res.data.data }));
          Alert.alert('Success', 'Profile picture updated successfully');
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
              if (res.data.success) {
                setVehicles(res.data.data);
              }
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
      <View className="flex-1 items-center justify-center bg-slate-900">
        <ActivityIndicator color="#3b82f6" size="large" />
        <Text className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-4">Syncing Profile...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-900" edges={['top']}>
      {/* Premium Midnight Header */}
      <View className="bg-slate-900 pt-2 pb-8 px-6 z-10 rounded-b-[40px] shadow-xl shadow-slate-900/50 flex-row justify-between items-center">
        <View className="flex-row items-center gap-4">
          <View className="w-10 h-10" />
        </View>
        
        <View className="flex-1 px-4 items-center">
          <Text className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-0.5">Your Account</Text>
          <Text className="text-lg font-black text-white tracking-tight">Profile Settings</Text>
        </View>

        <View className="flex-row items-center gap-3">
          <HeaderNotificationIcon role="customer" theme="dark" />
          <TouchableOpacity onPress={() => router.push('/(customer)/c-profile')} className="w-10 h-10 bg-white/10 rounded-2xl items-center justify-center border border-white/20 overflow-hidden">
             {user?.avatar ? (
               <Image source={{ uri: user.avatar }} className="w-full h-full object-cover" />
             ) : (
               <User size={18} color="#ffffff" />
             )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        className="flex-1 bg-[#f8fafc] -mt-10 pt-16"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View className="px-6 pb-4">
          <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Account details & Vehicles</Text>
        </View>

        <View className="px-6 pb-10">
          {/* Profile Card */}
          <View className="bg-white border border-slate-100 rounded-[32px] p-6 shadow-sm items-center mb-6">
            <View className="relative w-24 h-24 mb-4">
              <View className="w-full h-full bg-slate-50 rounded-[28px] flex items-center justify-center border-[4px] border-white shadow-sm overflow-hidden">
                {user?.avatar ? (
                  <Image source={{ uri: user.avatar }} className="w-full h-full object-cover" />
                ) : (
                  <User size={32} color="#cbd5e1" />
                )}
              </View>
              <TouchableOpacity 
                onPress={handleAvatarUpload}
                disabled={isUploadingAvatar}
                className="absolute -bottom-1 -right-1 w-9 h-9 bg-slate-900 rounded-[14px] items-center justify-center shadow-lg shadow-slate-900/30 border-[3px] border-white"
              >
                {isUploadingAvatar ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Camera size={14} color="white" />
                )}
              </TouchableOpacity>
            </View>
            <Text className="text-xl font-black text-slate-900 tracking-tight">{user?.fullName}</Text>
            <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 mb-6">Customer Member</Text>

            <View className="w-full mt-auto pt-6 border-t border-slate-100 space-y-3">
               <View className="flex-row items-center gap-3">
                 <View className="w-10 h-10 bg-slate-50 rounded-2xl items-center justify-center border border-slate-100">
                    <Mail size={16} color="#64748b" />
                 </View>
                 <View className="flex-1">
                   <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Email Address</Text>
                   <Text className="text-[13px] font-black text-slate-900" numberOfLines={1}>{user?.email}</Text>
                 </View>
               </View>
               <View className="flex-row items-center gap-3 mt-4">
                 <View className="w-10 h-10 bg-slate-50 rounded-2xl items-center justify-center border border-slate-100">
                    <Phone size={16} color="#64748b" />
                 </View>
                 <View className="flex-1">
                   <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Phone Number</Text>
                   <Text className="text-[13px] font-black text-slate-900">{user?.phone || 'Not provided'}</Text>
                 </View>
               </View>
            </View>
          </View>

          {/* Garage Card */}
          <View className="bg-white border border-slate-100 rounded-[32px] p-6 shadow-sm mb-6">
             <View className="flex-row items-center justify-between mb-6">
                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest">My Garage</Text>
                <View className="bg-slate-900 px-3 py-1.5 rounded-full">
                   <Text className="text-[9px] font-black text-white uppercase tracking-widest">{vehicles.length} Vehicles</Text>
                </View>
             </View>
             
             <View className="gap-3">
                {vehicles.map((v: any) => (
                  <View key={v._id} className="p-4 bg-white border-2 border-slate-100 rounded-[24px] flex-row items-center justify-between shadow-sm">
                    <View className="flex-row items-center gap-4 flex-1 pr-2">
                      <View className="w-12 h-12 bg-slate-50 rounded-[16px] flex items-center justify-center">
                        <Car size={20} color="#64748b" />
                      </View>
                      <View className="flex-1">
                        <Text className="text-[13px] font-black text-slate-900 leading-tight mb-1">{v.make} {v.model}</Text>
                        <View className="bg-slate-100 px-2 py-1 rounded-lg self-start">
                           <Text className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{v.plateNumber}</Text>
                        </View>
                      </View>
                    </View>
                    <TouchableOpacity 
                      onPress={() => handleDeleteVehicle(v._id)}
                      className="w-10 h-10 bg-white border border-rose-100 items-center justify-center rounded-[14px]"
                    >
                      <Trash2 size={16} color="#f43f5e" />
                    </TouchableOpacity>
                  </View>
                ))}
                
                <TouchableOpacity 
                  onPress={() => setIsModalOpen(true)}
                  className="p-5 border-2 border-dashed border-slate-200 rounded-[24px] flex-row items-center justify-center gap-2 bg-slate-50 mt-1"
                >
                  <View className="w-8 h-8 rounded-[12px] bg-white border border-slate-200 flex items-center justify-center shadow-sm">
                    <Plus size={16} color="#0f172a" />
                  </View>
                  <Text className="text-[10px] font-black uppercase tracking-widest text-slate-600">Add New Vehicle</Text>
                </TouchableOpacity>
             </View>
          </View>

          {/* Saved Addresses Card */}
          <View className="bg-white border border-slate-100 rounded-[32px] p-6 shadow-sm mb-6">
             <View className="flex-row items-center justify-between mb-6">
                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Doorstep Locations</Text>
                <View className="bg-slate-900 px-3 py-1.5 rounded-full">
                   <Text className="text-[9px] font-black text-white uppercase tracking-widest">{addresses.length} Addresses</Text>
                </View>
             </View>
             
             <View className="gap-3">
                {addresses.map((a: any) => (
                  <View key={a._id} className="p-4 bg-white border-2 border-slate-100 rounded-[24px] flex-row items-center justify-between shadow-sm">
                    <View className="flex-row items-center gap-4 flex-1 pr-2">
                      <View className="w-12 h-12 bg-slate-50 rounded-[16px] flex items-center justify-center">
                        <MapPin size={20} color="#64748b" />
                      </View>
                      <View className="flex-1">
                        <Text className="text-[13px] font-black text-slate-900 leading-tight mb-1">{a.label}</Text>
                        <Text className="text-[10px] font-bold text-slate-500 tracking-wider" numberOfLines={2}>{a.address}, {a.city}</Text>
                      </View>
                    </View>
                    <TouchableOpacity 
                      onPress={() => handleDeleteAddress(a._id)}
                      className="w-10 h-10 bg-white border border-rose-100 items-center justify-center rounded-[14px]"
                    >
                      <Trash2 size={16} color="#f43f5e" />
                    </TouchableOpacity>
                  </View>
                ))}
                
                <TouchableOpacity 
                  onPress={() => setIsAddressModalOpen(true)}
                  className="p-5 border-2 border-dashed border-slate-200 rounded-[24px] flex-row items-center justify-center gap-2 bg-slate-50 mt-1"
                >
                  <View className="w-8 h-8 rounded-[12px] bg-white border border-slate-200 flex items-center justify-center shadow-sm">
                    <Plus size={16} color="#0f172a" />
                  </View>
                  <Text className="text-[10px] font-black uppercase tracking-widest text-slate-600">Add New Address</Text>
                </TouchableOpacity>
             </View>
          </View>

          {/* Logout Button */}
          <TouchableOpacity 
            onPress={() => {
              dispatch(logout());
              router.replace('/');
            }}
            className="w-full h-14 bg-white border-2 border-rose-100 rounded-[24px] flex-row items-center justify-center gap-2 mb-6 shadow-sm"
            activeOpacity={0.7}
          >
            <LogOut size={16} color="#e11d48" />
            <Text className="text-rose-600 font-black text-[11px] uppercase tracking-widest">Sign Out Securely</Text>
          </TouchableOpacity>

        </View>
      </ScrollView>

      {/* Premium Add Vehicle Modal */}
      <Modal visible={isModalOpen} animationType="slide" transparent={true}>
        <View className="flex-1 bg-slate-900/80 justify-end">
          <View className="bg-slate-50 rounded-t-[40px] shadow-2xl overflow-hidden pb-10">
            
            <View className="items-center mb-4 pt-6 px-6">
              <View className="w-14 h-1.5 bg-slate-300 rounded-full mb-6" />
              <View className="w-full flex-row justify-between items-start">
                <View className="flex-1 pr-4">
                  <Text className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Expand Garage</Text>
                  <Text className="text-2xl font-black text-slate-900">Add Vehicle</Text>
                </View>
                <TouchableOpacity onPress={() => setIsModalOpen(false)} className="w-10 h-10 bg-white rounded-full items-center justify-center shadow-sm border border-slate-100">
                  <X size={18} color="#0f172a" />
                </TouchableOpacity>
              </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} className="px-6 pt-4">
              <View className="flex-row gap-4 mb-5">
                <View className="flex-1">
                  <Text className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Vehicle Make</Text>
                  <TextInput
                    value={newVehicle.make}
                    onChangeText={(text) => setNewVehicle({...newVehicle, make: text})}
                    placeholder="e.g. Tesla"
                    className="w-full bg-white border border-slate-200 h-14 rounded-2xl px-5 text-slate-900 font-bold shadow-sm"
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Model Name</Text>
                  <TextInput
                    value={newVehicle.model}
                    onChangeText={(text) => setNewVehicle({...newVehicle, model: text})}
                    placeholder="e.g. Model 3"
                    className="w-full bg-white border border-slate-200 h-14 rounded-2xl px-5 text-slate-900 font-bold shadow-sm"
                  />
                </View>
              </View>

              <View className="mb-10">
                <Text className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">License Plate</Text>
                <TextInput
                  value={newVehicle.plateNumber}
                  onChangeText={(text) => setNewVehicle({...newVehicle, plateNumber: text.toUpperCase()})}
                  placeholder="e.g. XYZ-1234"
                  autoCapitalize="characters"
                  className="w-full bg-white border border-slate-200 h-14 rounded-2xl px-5 text-slate-900 font-black tracking-widest shadow-sm"
                />
              </View>
            </ScrollView>

            <View className="p-6 bg-white border-t border-slate-100">
              <TouchableOpacity
                onPress={handleAddVehicle}
                disabled={isSubmitting}
                className={`w-full h-16 rounded-[24px] flex-row items-center justify-center gap-3 shadow-lg ${isSubmitting ? 'bg-slate-400' : 'bg-slate-900 shadow-slate-900/30'}`}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <>
                    <Save size={18} color="white" />
                    <Text className="text-white font-black text-[11px] uppercase tracking-widest">Save to Garage</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Premium Add Address Modal */}
      <Modal visible={isAddressModalOpen} animationType="slide" transparent={true}>
        <View className="flex-1 bg-slate-900/80 justify-end">
          <View className="bg-slate-50 rounded-t-[40px] shadow-2xl overflow-hidden pb-10">
            
            <View className="items-center mb-4 pt-6 px-6">
              <View className="w-14 h-1.5 bg-slate-300 rounded-full mb-6" />
              <View className="w-full flex-row justify-between items-start">
                <View className="flex-1 pr-4">
                  <Text className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Doorstep Servicing</Text>
                  <Text className="text-2xl font-black text-slate-900">Add Location</Text>
                </View>
                <TouchableOpacity onPress={() => setIsAddressModalOpen(false)} className="w-10 h-10 bg-white rounded-full items-center justify-center shadow-sm border border-slate-100">
                  <X size={18} color="#0f172a" />
                </TouchableOpacity>
              </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} className="px-6 pt-4">
              <View className="mb-5">
                <Text className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Location Label</Text>
                <TextInput
                  value={newAddress.label}
                  onChangeText={(text) => setNewAddress({...newAddress, label: text})}
                  placeholder="e.g. Home, Office, Gym"
                  className="w-full bg-white border border-slate-200 h-14 rounded-2xl px-5 text-slate-900 font-bold shadow-sm"
                />
              </View>

              <View className="mb-5">
                <Text className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Street Address</Text>
                <TextInput
                  value={newAddress.address}
                  onChangeText={(text) => setNewAddress({...newAddress, address: text})}
                  placeholder="Flat / House No, Street name"
                  className="w-full bg-white border border-slate-200 h-14 rounded-2xl px-5 text-slate-900 font-bold shadow-sm"
                />
              </View>

              <View className="mb-10">
                <Text className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">City</Text>
                <TextInput
                  value={newAddress.city}
                  onChangeText={(text) => setNewAddress({...newAddress, city: text})}
                  placeholder="e.g. Pune"
                  className="w-full bg-white border border-slate-200 h-14 rounded-2xl px-5 text-slate-900 font-bold shadow-sm"
                />
              </View>
            </ScrollView>

            <View className="p-6 bg-white border-t border-slate-100">
              <TouchableOpacity
                onPress={handleAddAddress}
                disabled={isSubmittingAddress}
                className={`w-full h-16 rounded-[24px] flex-row items-center justify-center gap-3 shadow-lg ${isSubmittingAddress ? 'bg-slate-400' : 'bg-slate-900 shadow-slate-900/30'}`}
              >
                {isSubmittingAddress ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <>
                    <Save size={18} color="white" />
                    <Text className="text-white font-black text-[11px] uppercase tracking-widest">Save Address</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
