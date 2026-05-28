import React, { useEffect, useState } from 'react';
import { 
  View, Text, ScrollView, TouchableOpacity, 
  ActivityIndicator, RefreshControl, Modal, TextInput, Alert, Image
} from 'react-native';
import { Plus, Trash2, Edit2, Shield, Calendar, CreditCard, Star, Clock, X, Save, Menu, CheckCircle2, User, Bell, Power } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../../services/api';
import { useNavigation, useRouter } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { HeaderNotificationIcon } from '../../components/HeaderNotificationIcon';
import { useSelector } from 'react-redux';

interface ServicePlan {
  _id: string;
  title: string;
  description: string;
  price: number;
  servicesIncluded: number;
  tenure: {
    value: number;
    unit: string;
  };
  supportedVehicles: string[];
  features: string[];
  isActive: boolean;
}

export default function VendorPlans() {
  const { user } = useSelector((state: any) => state.auth);
  const { unreadCount } = useSelector((state: any) => state.notifications || { unreadCount: 0 });
  const navigation = useNavigation();
  const router = useRouter();
  const [plans, setPlans] = useState<ServicePlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingPlan, setEditingPlan] = useState<ServicePlan | null>(null);

  // Form Fields
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    servicesIncluded: '',
    tenureValue: '30',
    tenureUnit: 'Days',
    supportedVehicles: ['Sedan', 'SUV', 'Hatchback'],
    featuresText: ''
  });

  const vehicleOptions = ['Sedan', 'SUV', 'Hatchback', 'Bike', 'Luxury'];

  const fetchPlans = async () => {
    try {
      const res = await api.get('/plans/vendor');
      if (res.data.success) {
        setPlans(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load subscription plans', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPlans();
  };

  const handleToggleStatus = async (id: string) => {
    try {
      const res = await api.patch(`/plans/vendor/${id}/toggle`);
      if (res.data.success) {
        Alert.alert('Status Updated', 'Plan visibility toggled successfully.');
        fetchPlans();
      }
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to toggle status');
    }
  };

  const handleSavePlan = async () => {
    if (!formData.title || !formData.description || !formData.price || !formData.servicesIncluded) {
      Alert.alert('Validation Error', 'Please fill in all required fields.');
      return;
    }

    const priceNum = Math.max(1, parseInt(formData.price) || 0);
    const servicesNum = Math.max(1, parseInt(formData.servicesIncluded) || 0);
    const tenureValueNum = Math.max(1, parseInt(formData.tenureValue) || 30);

    // Split features by newline or comma
    const featuresList = formData.featuresText
      .split('\n')
      .map(f => f.trim())
      .filter(f => f.length > 0);

    const payload = {
      title: formData.title,
      description: formData.description,
      price: priceNum,
      servicesIncluded: servicesNum,
      tenure: {
        value: tenureValueNum,
        unit: formData.tenureUnit
      },
      supportedVehicles: formData.supportedVehicles,
      features: featuresList
    };

    setIsSubmitting(true);
    try {
      if (editingPlan) {
        await api.put(`/plans/vendor/${editingPlan._id}`, payload);
      } else {
        await api.post('/plans/vendor', payload);
      }
      setIsModalOpen(false);
      fetchPlans();
      Alert.alert('Success', `Plan ${editingPlan ? 'updated' : 'created'} successfully!`);
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Operation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleVehicleOption = (option: string) => {
    if (formData.supportedVehicles.includes(option)) {
      setFormData({
        ...formData,
        supportedVehicles: formData.supportedVehicles.filter(v => v !== option)
      });
    } else {
      setFormData({
        ...formData,
        supportedVehicles: [...formData.supportedVehicles, option]
      });
    }
  };

  const openAddModal = () => {
    setEditingPlan(null);
    setFormData({
      title: '',
      description: '',
      price: '',
      servicesIncluded: '',
      tenureValue: '30',
      tenureUnit: 'Days',
      supportedVehicles: ['Sedan', 'SUV', 'Hatchback'],
      featuresText: 'Premium Foam Wash\nInterior Vacuuming\nTyre Dress & Polish'
    });
    setIsModalOpen(true);
  };

  const openEditModal = (plan: ServicePlan) => {
    setEditingPlan(plan);
    setFormData({
      title: plan.title,
      description: plan.description,
      price: plan.price.toString(),
      servicesIncluded: plan.servicesIncluded.toString(),
      tenureValue: (plan.tenure?.value || 30).toString(),
      tenureUnit: plan.tenure?.unit || 'Days',
      supportedVehicles: plan.supportedVehicles || [],
      featuresText: (plan.features || []).join('\n')
    });
    setIsModalOpen(true);
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#2563eb" />
        <Text className="mt-4 text-slate-400 font-bold uppercase tracking-widest text-xs">Syncing Plans...</Text>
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
              <Text className="text-[22px] font-bold text-white tracking-tighter leading-tight">Prepaid Plans</Text>
              <Text className="text-blue-100 text-[12px] mt-0.5">Subscription Suite</Text>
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

        <View className="px-6 pb-20 pt-6">
          {plans.length === 0 ? (
            <View className="items-center py-20 bg-white rounded-[40px] border border-dashed border-slate-200">
              <CreditCard size={48} color="#cbd5e1" className="mb-4 opacity-50" />
              <Text className="text-slate-900 font-bold text-base mb-1">No Prepaid Packages</Text>
              <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center px-6 leading-4">
                Click the + icon in the top right to launch a subscription package for customers.
              </Text>
            </View>
          ) : (
            plans.map((plan) => (
              <View 
                key={plan._id} 
                className={`bg-white border border-slate-100 rounded-[24px] p-5 shadow-sm mb-4 relative overflow-hidden ${
                  !plan.isActive ? 'opacity-60' : ''
                }`}
              >
                <View className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />
                
                <View className="flex-row items-start justify-between mb-4">
                  <View>
                    <View className="flex-row items-center gap-2 mb-1">
                      <Text className="text-[16px] font-bold text-slate-900 leading-tight">{plan.title}</Text>
                      <View className={`px-2 py-0.5 rounded ${
                        plan.isActive ? 'bg-emerald-50' : 'bg-slate-100'
                      }`}>
                        <Text className={`text-[9px] font-bold uppercase tracking-wider ${plan.isActive ? 'text-emerald-600' : 'text-slate-400'}`}>
                          {plan.isActive ? 'Active' : 'Inactive'}
                        </Text>
                      </View>
                    </View>
                    <Text className="text-[11px] font-bold text-blue-600 uppercase tracking-widest">
                      {plan.tenure?.value || 0} {plan.tenure?.unit || 'Days'} Duration
                    </Text>
                  </View>

                  <View className="flex-row gap-2">
                    <TouchableOpacity onPress={() => openEditModal(plan)} className="p-2 bg-slate-50 rounded-xl">
                      <Edit2 size={14} color="#64748b" />
                    </TouchableOpacity>
                    <TouchableOpacity 
                      onPress={() => handleToggleStatus(plan._id)} 
                      className={`p-2 rounded-xl ${plan.isActive ? 'bg-rose-50' : 'bg-emerald-50'}`}
                    >
                      <Power size={14} color={plan.isActive ? '#f43f5e' : '#10b981'} />
                    </TouchableOpacity>
                  </View>
                </View>

                <Text className="text-xs font-semibold text-slate-400 mb-4 leading-relaxed">{plan.description}</Text>

                <View className="flex-row items-center gap-2 bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 mb-4">
                  <CheckCircle2 size={16} color="#10b981" />
                  <Text className="text-xs font-bold text-slate-700">
                    {plan.servicesIncluded} Prepaid Services Included
                  </Text>
                </View>

                {/* Features list */}
                {plan.features && plan.features.length > 0 && (
                  <View className="space-y-1.5 mb-4 pl-1">
                    {plan.features.map((feature, idx) => (
                      <View key={idx} className="flex-row items-center gap-2">
                        <View className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        <Text className="text-[11px] font-bold text-slate-600">{feature}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* Supported vehicles */}
                {plan.supportedVehicles && plan.supportedVehicles.length > 0 && (
                  <View className="flex-row flex-wrap gap-1.5 mb-5 pt-3 border-t border-slate-50">
                    {plan.supportedVehicles.map((vehicle, idx) => (
                      <View key={idx} className="bg-slate-50 border border-slate-100 px-2 py-1 rounded-md">
                        <Text className="text-[8px] font-black text-slate-500 uppercase tracking-wide">{vehicle}</Text>
                      </View>
                    ))}
                  </View>
                )}

                <View className="flex-row items-center justify-between pt-4 border-t border-slate-50">
                  <View>
                    <Text className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Package Price</Text>
                    <Text className="text-xl font-black text-slate-900">₹{(plan.price || 0).toLocaleString('en-IN')}</Text>
                  </View>
                  <Text className="text-[10px] font-bold text-slate-400 uppercase">one-time payment</Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal visible={isModalOpen} animationType="slide" transparent={true}>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-[40px] px-8 pt-10 pb-12 shadow-2xl h-[85%]">
            <View className="flex-row justify-between items-center mb-8">
              <View>
                <Text className="text-2xl font-black text-slate-900">
                  {editingPlan ? 'Edit Plan' : 'New Plan'}
                </Text>
                <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Prepaid Plan Configurator</Text>
              </View>
              <TouchableOpacity onPress={() => setIsModalOpen(false)} className="p-3 bg-slate-50 rounded-2xl">
                <X size={20} color="#0f172a" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
              <View className="mb-6">
                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Plan Title</Text>
                <TextInput
                  value={formData.title}
                  onChangeText={(text) => setFormData({...formData, title: text})}
                  placeholder="e.g. Diamond Unlimited Pack"
                  className="w-full bg-slate-50 border border-slate-100 h-14 rounded-2xl px-5 text-slate-900 font-bold"
                />
              </View>

              <View className="mb-6">
                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Plan Description</Text>
                <TextInput
                  value={formData.description}
                  onChangeText={(text) => setFormData({...formData, description: text})}
                  placeholder="Brief summary of what this plan delivers..."
                  multiline
                  className="w-full bg-slate-50 border border-slate-100 h-24 rounded-2xl px-5 py-4 text-slate-900 font-bold text-xs"
                />
              </View>

              <View className="flex-row gap-4 mb-6">
                <View className="flex-1">
                  <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Price (₹)</Text>
                  <TextInput
                    value={formData.price}
                    onChangeText={(text) => setFormData({...formData, price: text})}
                    placeholder="Price"
                    keyboardType="numeric"
                    className="w-full bg-slate-50 border border-slate-100 h-14 rounded-2xl px-5 text-slate-900 font-bold"
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Washes Count</Text>
                  <TextInput
                    value={formData.servicesIncluded}
                    onChangeText={(text) => setFormData({...formData, servicesIncluded: text})}
                    placeholder="e.g. 5"
                    keyboardType="numeric"
                    className="w-full bg-slate-50 border border-slate-100 h-14 rounded-2xl px-5 text-slate-900 font-bold"
                  />
                </View>
              </View>

              <View className="flex-row gap-4 mb-6">
                <View className="flex-[2]">
                  <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Tenure Duration</Text>
                  <TextInput
                    value={formData.tenureValue}
                    onChangeText={(text) => setFormData({...formData, tenureValue: text})}
                    placeholder="e.g. 30"
                    keyboardType="numeric"
                    className="w-full bg-slate-50 border border-slate-100 h-14 rounded-2xl px-5 text-slate-900 font-bold"
                  />
                </View>
                <View className="flex-[1.5]">
                  <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Unit</Text>
                  <View className="flex-row bg-slate-100 p-1 rounded-2xl h-14 items-center">
                    <TouchableOpacity 
                      onPress={() => setFormData({...formData, tenureUnit: 'Days'})}
                      className={`flex-1 py-2.5 rounded-xl items-center ${formData.tenureUnit === 'Days' ? 'bg-white shadow-sm' : ''}`}
                    >
                      <Text className="text-[10px] font-black text-slate-700">Days</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      onPress={() => setFormData({...formData, tenureUnit: 'Months'})}
                      className={`flex-1 py-2.5 rounded-xl items-center ${formData.tenureUnit === 'Months' ? 'bg-white shadow-sm' : ''}`}
                    >
                      <Text className="text-[10px] font-black text-slate-700">Mo</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              <View className="mb-6">
                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Vehicle Applicability</Text>
                <View className="flex-row flex-wrap gap-2">
                  {vehicleOptions.map((opt) => {
                    const isSelected = formData.supportedVehicles.includes(opt);
                    return (
                      <TouchableOpacity
                        key={opt}
                        onPress={() => toggleVehicleOption(opt)}
                        className={`px-4 py-2.5 rounded-2xl border-2 ${isSelected ? 'bg-blue-600 border-blue-600' : 'bg-slate-50 border-slate-50'}`}
                      >
                        <Text className={`text-[10px] font-black uppercase tracking-widest ${isSelected ? 'text-white' : 'text-slate-500'}`}>
                          {opt}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View className="mb-10">
                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Features (One per line)</Text>
                <TextInput
                  value={formData.featuresText}
                  onChangeText={(text) => setFormData({...formData, featuresText: text})}
                  placeholder="e.g. Foam Wash&#10;Interior Deep Vacuuming&#10;Body Waxing"
                  multiline
                  numberOfLines={4}
                  className="w-full bg-slate-50 border border-slate-100 h-28 rounded-2xl px-5 py-4 text-slate-900 font-bold text-xs"
                />
              </View>
            </ScrollView>

            <TouchableOpacity
              onPress={handleSavePlan}
              disabled={isSubmitting}
              className={`w-full h-16 rounded-[24px] flex-row items-center justify-center gap-3 shadow-lg ${isSubmitting ? 'bg-slate-400' : 'bg-blue-600 shadow-blue-200'}`}
            >
              {isSubmitting ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Save size={20} color="white" />
                  <Text className="text-white font-black text-xs uppercase tracking-widest">
                    {editingPlan ? 'Update Plan' : 'Publish Plan'}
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
