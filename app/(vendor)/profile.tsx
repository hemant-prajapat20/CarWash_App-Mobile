import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, TextInput, Switch, Image, Modal } from 'react-native';
import { MapPin, Edit2, Globe, Mail, Phone, ShieldCheck, Menu, Bell, Calendar, Clock, Plus, Trash2, X, Save, Upload, Image as ImageIcon, Camera } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../../services/api';
import { useNavigation, useRouter } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { HeaderNotificationIcon } from '../../components/HeaderNotificationIcon';
import * as ImagePicker from 'expo-image-picker';
import { useSelector } from 'react-redux';

interface GalleryImage {
  url: string;
  publicId: string;
}

export default function VendorProfile() {
  const navigation = useNavigation();
  const router = useRouter();
  const { unreadCount } = useSelector((state: any) => state.notifications || { unreadCount: 0 });
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState<any>({});

  // ─── Business Availability (matches web: PATCH /vendor/availability) ───
  const [availabilityForm, setAvailabilityForm] = useState({
    isAvailable: true,
    reason: '',
    unavailableUntil: '',
  });
  const [availabilityUpdating, setAvailabilityUpdating] = useState(false);

  // ─── Image Gallery (matches web: POST/DELETE /vendor/gallery) ───
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);
  
  // ─── Avatar Upload (matches web: POST /vendor/profile-image) ───
  const [avatarUploading, setAvatarUploading] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/vendor/profile');
      if (res.data.success) {
        const data = res.data.data;
        setProfile(data);
        setFormData({
          companyName: data.companyName || '',
          email: data.email || '',
          phone: data.phone || '',
          businessLocation: data.businessLocation || ''
        });
        // Sync availability form from profile (same logic as web)
        if (data.availability) {
          setAvailabilityForm({
            isAvailable: data.availability.isAvailable,
            reason: data.availability.reason || '',
            unavailableUntil: data.availability.unavailableUntil
              ? new Date(data.availability.unavailableUntil).toISOString().split('T')[0]
              : '',
          });
        }
        // Sync gallery from profile
        setGalleryImages(data.gallery || []);
      }
    } catch (err) {
      console.error('Fetch profile failed:', err);
    } finally {
      setLoading(false);
    }
  };

  // ─── Profile field update (single field) ───
  const handleUpdate = async (field: string, value: any) => {
    setSaving(true);
    try {
      const updated = { ...profile, [field]: value };
      const res = await api.put('/vendor/profile', updated);
      if (res.data.success) setProfile(res.data.data);
    } catch (err) {
      Alert.alert('Error', 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  // ─── Save full profile details (matches web) ───
  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const res = await api.put('/vendor/profile', formData);
      if (res.data.success) {
        setProfile(res.data.data);
        setEditMode(false);
        Alert.alert('Success', 'Profile details updated');
      }
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  // ─── Avatar Image Upload (web uses: POST /vendor/profile-image) ───
  const handleAvatarUpload = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission required', 'Please grant media library permissions.');
      return;
    }

    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!pickerResult.canceled && pickerResult.assets && pickerResult.assets.length > 0) {
      setAvatarUploading(true);
      try {
        const formData = new FormData();
        const asset = pickerResult.assets[0];
        // @ts-ignore
        formData.append('image', {
          uri: asset.uri,
          name: 'avatar.jpg',
          type: 'image/jpeg',
        } as any);

        const res = await api.post('/vendor/profile-image', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        if (res.data.success) {
          setProfile((prev: any) => ({ ...prev, avatar: res.data.data }));
          Alert.alert('Success', 'Profile image updated');
        }
      } catch (err: any) {
        console.error('Avatar upload failed', err);
        Alert.alert('Error', err.response?.data?.message || 'Failed to upload profile image');
      } finally {
        setAvatarUploading(false);
      }
    }
  };

  // ─── Business Availability Update (web uses: PATCH /vendor/availability) ───
  const handleAvailabilityUpdate = async () => {
    setAvailabilityUpdating(true);
    try {
      const res = await api.patch('/vendor/availability', availabilityForm);
      if (res.data.success) {
        setProfile((prev: any) => ({ ...prev, availability: res.data.data }));
        Alert.alert('Success', 'Availability settings updated');
      }
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to update availability');
    } finally {
      setAvailabilityUpdating(false);
    }
  };

  // ─── Image Gallery Upload (web uses: POST /vendor/gallery) ───
  const handleImageUpload = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission required', 'Please grant media library permissions.');
      return;
    }
    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.8,
      selectionLimit: 5,
    });
    if (!pickerResult.canceled && pickerResult.assets && pickerResult.assets.length > 0) {
      setGalleryUploading(true);
      try {
        const formData = new FormData();
        pickerResult.assets.forEach((asset, index) => {
          // @ts-ignore
          formData.append('images', {
            uri: asset.uri,
            name: `gallery_${index}.jpg`,
            type: 'image/jpeg',
          } as any);
        });
        const res = await api.post('/vendor/gallery', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (res.data.success) {
          setProfile((prev: any) => ({ ...prev, gallery: res.data.data }));
          setGalleryImages(res.data.data);
          Alert.alert('Success', 'Images uploaded successfully');
        }
      } catch (err: any) {
        console.error('Gallery upload failed', err);
        Alert.alert('Error', err.response?.data?.message || 'Failed to upload images');
      } finally {
        setGalleryUploading(false);
      }
    }
  };

  // ─── Image Gallery Delete (web uses: DELETE /vendor/gallery with { publicId }) ───
  const handleImageDelete = (publicId: string) => {
    Alert.alert('Delete Photo', 'Are you sure you want to remove this photo?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          setSaving(true);
          try {
            const res = await api.delete('/vendor/gallery', { data: { publicId } });
            if (res.data.success) {
              setProfile((prev: any) => ({ ...prev, gallery: res.data.data }));
              setGalleryImages(res.data.data);
              setSelectedImage(null);
              Alert.alert('Success', 'Image deleted');
            }
          } catch (err: any) {
            Alert.alert('Error', err.response?.data?.message || 'Failed to delete image');
          } finally {
            setSaving(false);
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#2563eb" />
        <Text className="mt-4 text-slate-400 font-black text-[10px] uppercase tracking-widest">Loading Business Profile...</Text>
      </View>
    );
  }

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
              <Text className="text-[22px] font-bold text-white tracking-tighter leading-tight">Business Profile</Text>
              <Text className="text-blue-100 text-[12px] mt-0.5">Account & company settings</Text>
            </View>
          </View>
          <View className="flex-row items-center gap-3">
            {saving && <ActivityIndicator size="small" color="#ffffff" />}
            <TouchableOpacity onPress={() => router.push('/(vendor)/notifications' as any)} className="w-10 h-10 items-center justify-center rounded-full bg-white/10 relative">
              <Bell size={20} color="#ffffff" />
              {unreadCount > 0 && (
                <View className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-blue-600" />
              )}
            </TouchableOpacity>
          </View>
        </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>

        <View className="px-6 pb-20 pt-4">

          {/* ══════════════════════════════════════════════════════════
              SECTION 1: Profile Identity Card (same as web)
              ══════════════════════════════════════════════════════════ */}
          <View className="bg-white border border-slate-100 rounded-[24px] p-5 shadow-sm items-center mb-4 mt-2">
            <View className="relative mb-3">
              <TouchableOpacity 
                onPress={handleAvatarUpload}
                disabled={avatarUploading}
                className="w-16 h-16 bg-slate-50 rounded-xl items-center justify-center border-2 border-white shadow-sm overflow-hidden"
              >
                {avatarUploading ? (
                  <ActivityIndicator size="small" color="#2563eb" />
                ) : profile?.avatar ? (
                  <Image source={{ uri: profile.avatar }} className="w-full h-full" />
                ) : profile?.companyName ? (
                  <Text className="text-2xl font-black text-slate-300">{profile.companyName.charAt(0)}</Text>
                ) : (
                  <Globe size={24} color="#cbd5e1" />
                )}
              </TouchableOpacity>
              <View className="absolute -bottom-1 -right-1 w-6 h-6 bg-blue-600 rounded-full items-center justify-center border-2 border-white shadow-sm pointer-events-none">
                <Camera size={10} color="#ffffff" />
              </View>
            </View>
            <Text className="text-[13px] font-bold text-slate-900 text-center">{profile?.companyName}</Text>
            <View className="flex-row items-center justify-center gap-1 mt-1">
              <ShieldCheck size={10} color="#10b981" />
              <Text className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest">Verified Vendor</Text>
            </View>
          </View>

          {/* ══════════════════════════════════════════════════════════
              SECTION 2: Business Details (same as web)
              ══════════════════════════════════════════════════════════ */}
          <View className="bg-white border border-slate-100 rounded-[32px] p-6 shadow-sm mb-4">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Business Details</Text>
              <TouchableOpacity
                onPress={() => editMode ? handleSaveProfile() : setEditMode(true)}
                className="flex-row items-center gap-1"
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#2563eb" />
                ) : editMode ? (
                  <>
                    <Save size={10} color="#2563eb" />
                    <Text className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Save</Text>
                  </>
                ) : (
                  <>
                    <Edit2 size={10} color="#2563eb" />
                    <Text className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Edit</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>

            <View className="flex-row flex-wrap gap-2.5">
              {/* Company */}
              <View className="w-[48%] p-3 bg-slate-50 rounded-xl relative">
                <Text className="text-[8px] font-bold text-slate-300 uppercase tracking-widest mb-0.5">Company</Text>
                {editMode ? (
                  <TextInput
                    value={formData.companyName}
                    onChangeText={(text) => setFormData({...formData, companyName: text})}
                    className="text-[11px] font-bold text-slate-700 bg-white border border-slate-200 rounded px-1.5 py-0.5"
                  />
                ) : (
                  <Text className="text-[11px] font-bold text-slate-700" numberOfLines={1}>{profile?.companyName}</Text>
                )}
              </View>

              {/* Business ID (Read Only) */}
              <View className="w-[48%] p-3 bg-slate-50 rounded-xl">
                <Text className="text-[8px] font-bold text-slate-300 uppercase tracking-widest mb-0.5">Business ID</Text>
                <Text className="text-[11px] font-bold text-slate-700 font-mono" numberOfLines={1}>{profile?.vendorId}</Text>
              </View>

              {/* Email */}
              <View className="w-[48%] p-3 bg-slate-50 rounded-xl">
                <Text className="text-[8px] font-bold text-slate-300 uppercase tracking-widest mb-0.5">Email</Text>
                {editMode ? (
                  <TextInput
                    value={formData.email}
                    onChangeText={(text) => setFormData({...formData, email: text})}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    className="text-[11px] font-bold text-slate-700 bg-white border border-slate-200 rounded px-1.5 py-0.5"
                  />
                ) : (
                  <Text className="text-[11px] font-bold text-slate-700" numberOfLines={1}>{profile?.email}</Text>
                )}
              </View>

              {/* Phone */}
              <View className="w-[48%] p-3 bg-slate-50 rounded-xl relative">
                <Text className="text-[8px] font-bold text-slate-300 uppercase tracking-widest mb-0.5">Phone</Text>
                {editMode ? (
                  <TextInput
                    value={formData.phone}
                    onChangeText={(text) => setFormData({...formData, phone: text})}
                    keyboardType="phone-pad"
                    className="text-[11px] font-bold text-slate-700 bg-white border border-slate-200 rounded px-1.5 py-0.5"
                  />
                ) : (
                  <Text className="text-[11px] font-bold text-slate-700" numberOfLines={1}>{profile?.phone}</Text>
                )}
              </View>

              {/* Location (full width) */}
              <View className="w-full p-3 bg-slate-50 rounded-xl relative">
                <Text className="text-[8px] font-bold text-slate-300 uppercase tracking-widest mb-0.5">Location</Text>
                <View className="flex-row items-center gap-1">
                  <MapPin size={10} color="#f43f5e" />
                  {editMode ? (
                    <TextInput
                      value={formData.businessLocation}
                      onChangeText={(text) => setFormData({...formData, businessLocation: text})}
                      className="text-[11px] font-bold text-slate-700 bg-white border border-slate-200 rounded px-1.5 py-0.5 flex-1"
                    />
                  ) : (
                    <Text className="text-[11px] font-bold text-slate-700 flex-1" numberOfLines={1}>{profile?.businessLocation}</Text>
                  )}
                </View>
              </View>

              {/* Home Service Toggle (same as web) */}
              <View className="w-full p-4 bg-blue-50/40 border border-blue-100/50 rounded-xl flex-row items-center justify-between mt-1">
                <View className="flex-1 pr-4">
                  <Text className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Home Service Support</Text>
                  <Text className="text-[10px] text-slate-400 mt-0.5">Offer convenient mobile washing at customer locations</Text>
                </View>
                <Switch
                  value={profile?.isHomeServiceAvailable || false}
                  onValueChange={(val) => handleUpdate('isHomeServiceAvailable', val)}
                  trackColor={{ false: '#cbd5e1', true: '#2563eb' }}
                  thumbColor="#ffffff"
                />
              </View>

              {/* ══════════════════════════════════════════════════════════
                  BUSINESS AVAILABILITY (exact same as web frontend)
                  Web uses: PATCH /vendor/availability
                  Fields: isAvailable, reason, unavailableUntil
                  ══════════════════════════════════════════════════════════ */}
              <View className="w-full p-4 bg-white border border-slate-100 rounded-xl shadow-sm mt-2">
                {/* Header row with toggle */}
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-slate-50">
                  <View className="flex-1 pr-4">
                    <View className="flex-row items-center gap-2 mb-0.5">
                      <Calendar size={12} color={availabilityForm.isAvailable ? '#10b981' : '#f43f5e'} />
                      <Text className="text-[11px] font-bold text-slate-800 uppercase tracking-widest">Business Availability</Text>
                    </View>
                    <Text className="text-[10px] text-slate-400 mt-0.5">Temporarily disable new bookings if you're closed</Text>
                  </View>
                  <Switch
                    value={availabilityForm.isAvailable}
                    onValueChange={(val) => setAvailabilityForm(prev => ({ ...prev, isAvailable: val }))}
                    trackColor={{ false: '#f43f5e', true: '#10b981' }}
                    thumbColor="#ffffff"
                  />
                </View>

                {/* Show reason & date fields when unavailable (same as web) */}
                {!availabilityForm.isAvailable && (
                  <View className="bg-rose-50/30 p-3 rounded-lg border border-rose-100/50 mb-3">
                    <View className="mb-3">
                      <Text className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Unavailable Reason</Text>
                      <TextInput
                        value={availabilityForm.reason}
                        onChangeText={(text) => setAvailabilityForm(prev => ({ ...prev, reason: text }))}
                        placeholder="e.g., Holiday break, Shop closed"
                        placeholderTextColor="#94a3b8"
                        className="w-full p-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-900"
                      />
                    </View>
                    <View>
                      <Text className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Unavailable Until (Optional)</Text>
                      <TextInput
                        value={availabilityForm.unavailableUntil}
                        onChangeText={(text) => setAvailabilityForm(prev => ({ ...prev, unavailableUntil: text }))}
                        placeholder="YYYY-MM-DD"
                        placeholderTextColor="#94a3b8"
                        className="w-full p-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-900"
                      />
                    </View>
                  </View>
                )}

                {/* Update Availability button */}
                <View className="flex-row justify-end">
                  <TouchableOpacity
                    onPress={handleAvailabilityUpdate}
                    disabled={availabilityUpdating}
                    className="bg-blue-600 px-4 py-2.5 rounded-lg flex-row items-center gap-2"
                  >
                    {availabilityUpdating && <ActivityIndicator size="small" color="white" />}
                    <Text className="text-white text-[10px] font-bold uppercase tracking-widest">Update Availability</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>

          {/* ══════════════════════════════════════════════════════════
              SECTION 3: IMAGE GALLERY (exact same as web frontend)
              Web uses: POST /vendor/gallery, DELETE /vendor/gallery
              Gallery items: { url, publicId }
              ══════════════════════════════════════════════════════════ */}
          <View className="bg-white border border-slate-100 rounded-[32px] p-6 shadow-sm mb-6">
            {/* Header */}
            <View className="flex-row items-center justify-between mb-4 pb-3 border-b border-slate-50">
              <View className="flex-row items-center gap-2 flex-1">
                <ImageIcon size={14} color="#3b82f6" />
                <View>
                  <Text className="text-[12px] font-bold text-slate-800 uppercase tracking-widest">Image Gallery</Text>
                  <Text className="text-[10px] text-slate-400 mt-0.5">Showcase your best car washes and services to attract more customers.</Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={handleImageUpload}
                disabled={galleryUploading}
                className="bg-blue-50 px-3 py-2 rounded-lg flex-row items-center gap-2"
              >
                {galleryUploading ? (
                  <ActivityIndicator size="small" color="#2563eb" />
                ) : (
                  <Upload size={12} color="#2563eb" />
                )}
                <Text className="text-[10px] font-bold text-blue-600 uppercase">
                  {galleryUploading ? 'Uploading...' : 'Upload Photos'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Gallery Grid */}
            {galleryImages.length > 0 ? (
              <View className="flex-row flex-wrap gap-3">
                {galleryImages.map((img, index) => (
                  <TouchableOpacity 
                    key={img.publicId || index} 
                    onPress={() => setSelectedImage(img)}
                    className="w-[47%] aspect-square rounded-xl overflow-hidden border border-slate-100 bg-slate-50 shadow-sm relative"
                  >
                    <Image source={{ uri: img.url }} className="w-full h-full" resizeMode="cover" />
                    <View className="absolute inset-0 bg-slate-900/10" />
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <View className="items-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <ImageIcon size={24} color="#cbd5e1" />
                <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">No images uploaded yet</Text>
                <Text className="text-xs text-slate-400 mt-1">Upload images to build your public portfolio</Text>
              </View>
            )}
          </View>

        </View>
      </ScrollView>

      {/* Lightbox Modal (matches web) */}
      <Modal visible={!!selectedImage} transparent={true} animationType="fade">
        <View className="flex-1 bg-slate-900/95 justify-center items-center">
          <SafeAreaView className="flex-1 w-full relative">
            <View className="flex-row items-center justify-between px-6 py-4 absolute top-10 left-0 right-0 z-50">
              <TouchableOpacity
                onPress={() => {
                  if (selectedImage?.publicId) {
                    handleImageDelete(selectedImage.publicId);
                  }
                }}
                disabled={saving}
                className="bg-slate-800/80 px-4 py-2 rounded-xl flex-row items-center gap-2"
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#f43f5e" />
                ) : (
                  <Trash2 size={16} color="#f43f5e" />
                )}
                <Text className="text-[12px] font-bold text-rose-500 uppercase tracking-widest">
                  Delete
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={() => setSelectedImage(null)}
                className="bg-slate-800/80 p-2 rounded-xl"
              >
                <X size={24} color="#ffffff" />
              </TouchableOpacity>
            </View>
            
            {selectedImage && (
              <View className="flex-1 justify-center items-center px-4">
                <Image 
                  source={{ uri: selectedImage.url }} 
                  className="w-full h-[70%]" 
                  resizeMode="contain" 
                />
              </View>
            )}
          </SafeAreaView>
        </View>
      </Modal>
      </SafeAreaView>
    </View>
  );
}
