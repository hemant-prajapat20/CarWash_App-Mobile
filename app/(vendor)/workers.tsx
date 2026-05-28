import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, 
  ActivityIndicator, RefreshControl, Modal, TextInput, Alert 
, Image } from 'react-native';
import { Contact, Plus, Trash2, Edit2, Mail, Phone, X, Save, Menu , User, Bell } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../../services/api';
import { useRouter, useNavigation } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { HeaderNotificationIcon } from '../../components/HeaderNotificationIcon';

interface Worker {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  status: string;
}

export default function VendorWorkers() {
  const { user } = useSelector((state: any) => state.auth);
  const { unreadCount } = useSelector((state: any) => state.notifications || { unreadCount: 0 });
  const router = useRouter();
  const navigation = useNavigation();
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingWorker, setEditingWorker] = useState<Worker | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'Washer',
    status: 'Active'
  });

  const roles = ['Washer', 'Detailer', 'Supervisor', 'Specialist'];

  const fetchWorkers = async () => {
    try {
      const res = await api.get('/vendor/workers');
      if (res.data.success) setWorkers(res.data.data);
    } catch (err) {
      console.error('Failed to load workers', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchWorkers();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchWorkers();
  };

  const handleSave = async () => {
    if (!/^\d{10}$/.test(formData.phone)) {
      Alert.alert('Validation Error', 'Phone must be exactly 10 digits');
      return;
    }

    if (!formData.name || !formData.email) {
      Alert.alert('Validation Error', 'Name and email are required');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingWorker) {
        await api.put(`/vendor/workers/${editingWorker._id}`, formData);
      } else {
        await api.post('/vendor/workers', formData);
      }
      setIsModalOpen(false);
      fetchWorkers();
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Operation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Delete Worker',
      'Are you sure you want to remove this staff member?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/vendor/workers/${id}`);
              fetchWorkers();
            } catch (err) {
              Alert.alert('Error', 'Failed to delete worker');
            }
          }
        }
      ]
    );
  };

  const openAddModal = () => {
    setEditingWorker(null);
    setFormData({ name: '', email: '', phone: '', role: 'Washer', status: 'Active' });
    setIsModalOpen(true);
  };

  const openEditModal = (worker: Worker) => {
    setEditingWorker(worker);
    setFormData({
      name: worker.name,
      email: worker.email,
      phone: worker.phone,
      role: worker.role,
      status: worker.status
    });
    setIsModalOpen(true);
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#2563eb" />
        <Text className="mt-4 text-slate-400 font-bold uppercase tracking-widest text-xs">Loading Personnel...</Text>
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
              <Text className="text-[22px] font-bold text-white tracking-tighter leading-tight">Staff Directory</Text>
              <Text className="text-blue-100 text-[12px] mt-0.5">Worker Management</Text>
            </View>
          </View>
          <View className="flex-row items-center gap-2">
            <TouchableOpacity onPress={() => router.push('/(vendor)/notifications' as any)} className="w-10 h-10 items-center justify-center rounded-full bg-white/10 relative">
              <Bell size={20} color="#ffffff" />
              {unreadCount > 0 && (
                <View className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-blue-600" />
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/(vendor)/profile')} className="w-10 h-10 rounded-full border border-white/20 overflow-hidden">
               {user?.avatar ? (
                 <Image source={{ uri: user.avatar }} className="w-full h-full" />
               ) : (
                 <View className="w-full h-full bg-white/10 items-center justify-center"><User size={20} color="#ffffff" /></View>
               )}
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={openAddModal}
              className="w-10 h-10 bg-white/10 rounded-full items-center justify-center border border-white/20"
            >
              <Plus size={20} color="white" />
            </TouchableOpacity>
          </View>
        </View>

      <ScrollView 
        className="flex-1"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#ffffff" />}
      >
        <View className="px-6 pb-20 pt-4">
          {workers.length === 0 ? (
            <View className="items-center py-20 bg-white rounded-[40px] border border-dashed border-slate-200">
              <Contact size={48} color="#cbd5e1" className="mb-4 opacity-50" />
              <Text className="text-slate-900 font-bold text-base mb-1">No Staff Added</Text>
              <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center px-6">
                Click the + icon to add your first team member
              </Text>
            </View>
          ) : (
            workers.map((worker) => (
              <View key={worker._id} className="bg-white border border-slate-100 rounded-[24px] p-5 shadow-sm mb-4">
                <View className="flex-row items-start justify-between mb-5">
                  <View className="w-14 h-14 bg-blue-50 rounded-[20px] items-center justify-center">
                    <Contact size={24} color="#2563eb" />
                  </View>
                  <View className="flex-row gap-2">
                    <TouchableOpacity onPress={() => openEditModal(worker)} className="p-2.5 bg-slate-50 rounded-xl">
                      <Edit2 size={16} color="#64748b" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDelete(worker._id)} className="p-2.5 bg-rose-50 rounded-xl">
                      <Trash2 size={16} color="#f43f5e" />
                    </TouchableOpacity>
                  </View>
                </View>

                <View className="mb-5">
                  <Text className="text-base font-black text-slate-900 leading-tight mb-2">{worker.name}</Text>
                  <View className="flex-row items-center gap-2 mt-1">
                    <View className="bg-blue-50 px-2.5 py-0.5 rounded-lg">
                      <Text className="text-[9px] font-black text-blue-600 uppercase tracking-widest">{worker.role}</Text>
                    </View>
                    <View className="w-1.5 h-1.5 bg-slate-100 rounded-full" />
                    <View className={`px-2.5 py-0.5 rounded-lg ${worker.status === 'Active' ? 'bg-emerald-50' : 'bg-slate-100'}`}>
                      <Text className={`text-[9px] font-black uppercase tracking-widest ${worker.status === 'Active' ? 'text-emerald-600' : 'text-slate-400'}`}>
                        {worker.status}
                      </Text>
                    </View>
                  </View>
                </View>

                <View className="space-y-4 pt-5 border-t border-slate-50">
                  <View className="flex-row items-center gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <Mail size={14} color="#94a3b8" />
                    <Text className="text-xs font-bold text-slate-600 flex-1">{worker.email}</Text>
                  </View>
                  <View className="flex-row items-center gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <Phone size={14} color="#94a3b8" />
                    <Text className="text-xs font-bold text-slate-600 flex-1">{worker.phone}</Text>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal visible={isModalOpen} animationType="slide" transparent={true}>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-[40px] px-8 pt-10 pb-12 shadow-2xl h-[80%]">
            <View className="flex-row justify-between items-center mb-8">
              <View>
                <Text className="text-2xl font-black text-slate-900">
                  {editingWorker ? 'Edit Personnel' : 'New Member'}
                </Text>
                <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Staff Credentials</Text>
              </View>
              <TouchableOpacity onPress={() => setIsModalOpen(false)} className="p-3 bg-slate-50 rounded-2xl">
                <X size={20} color="#0f172a" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
              <View className="mb-6">
                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Full Name</Text>
                <TextInput
                  value={formData.name}
                  onChangeText={(text) => setFormData({...formData, name: text})}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full bg-slate-50 border border-slate-100 h-14 rounded-2xl px-5 text-slate-900 font-bold"
                />
              </View>

              <View className="mb-6">
                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Email Address</Text>
                <TextInput
                  value={formData.email}
                  onChangeText={(text) => setFormData({...formData, email: text})}
                  placeholder="staff@chakachak.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  className="w-full bg-slate-50 border border-slate-100 h-14 rounded-2xl px-5 text-slate-900 font-bold"
                />
              </View>

              <View className="mb-6">
                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Phone Number</Text>
                <TextInput
                  value={formData.phone}
                  onChangeText={(text) => setFormData({...formData, phone: text.replace(/\D/g, '')})}
                  placeholder="10 digit number"
                  keyboardType="numeric"
                  maxLength={10}
                  className="w-full bg-slate-50 border border-slate-100 h-14 rounded-2xl px-5 text-slate-900 font-bold"
                />
              </View>

              <View className="mb-10">
                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Designated Role</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
                  {roles.map((role) => (
                    <TouchableOpacity
                      key={role}
                      onPress={() => setFormData({...formData, role: role})}
                      className={`px-5 py-3 rounded-2xl mr-2 border-2 ${formData.role === role ? 'bg-blue-600 border-blue-600' : 'bg-white border-slate-50'}`}
                    >
                      <Text className={`text-[10px] font-black uppercase tracking-widest ${formData.role === role ? 'text-white' : 'text-slate-500'}`}>
                        {role}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </ScrollView>

            <TouchableOpacity
              onPress={handleSave}
              disabled={isSubmitting}
              className={`w-full h-16 rounded-[24px] flex-row items-center justify-center gap-3 shadow-lg ${isSubmitting ? 'bg-slate-400' : 'bg-blue-600 shadow-blue-200'}`}
            >
              {isSubmitting ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Save size={20} color="white" />
                  <Text className="text-white font-black text-xs uppercase tracking-widest">
                    {editingWorker ? 'Update Personnel' : 'Initialize Member'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      </SafeAreaView>
    </View>
  );
}
