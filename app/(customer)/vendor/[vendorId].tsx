import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, ActivityIndicator, RefreshControl, Modal, TextInput, Alert, Dimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { 
  MapPin, Star, Clock, Info, ChevronRight, CheckCircle2, 
  ShieldCheck, ArrowLeft, Mail, Phone, Menu, CreditCard, Calendar, X, Save,
  Image as ImageIcon, Zap, PenLine
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import * as WebBrowser from 'expo-web-browser';
import api from '../../../services/api';
import { HeaderNotificationIcon } from '../../../components/HeaderNotificationIcon';

const { width } = Dimensions.get('window');

export default function MobileVendorProfile() {
  const { user } = useSelector((state: any) => state.auth);
  const { vendorId } = useLocalSearchParams();
  const router = useRouter();
  
  const [data, setData] = useState<any>(null);
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Buy Plan States
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [buyLoading, setBuyLoading] = useState(false);
  const [vehicle, setVehicle] = useState({ make: '', model: '', plateNumber: '' });

  // Review States
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [submitReviewLoading, setSubmitReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const handleSubmitReview = async () => {
    if (!reviewRating) {
      setReviewError('Please select a rating');
      return;
    }
    setSubmitReviewLoading(true);
    setReviewError('');
    try {
      const res = await api.post('/customer/reviews', {
        vendorId,
        rating: reviewRating,
        comment: reviewComment
      });
      if (res.data.success) {
        setData((prev: any) => ({
          ...prev,
          reviews: [res.data.data, ...prev.reviews]
        }));
        setReviewRating(0);
        setReviewComment('');
        Alert.alert('Success', 'Review submitted successfully!');
      }
    } catch (err: any) {
      setReviewError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitReviewLoading(false);
    }
  };

  const fetchVendorDetails = async () => {
    try {
      const response = await api.get(`/customer/vendors/${vendorId}`);
      if (response.data.success) {
        setData(response.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch vendor details:', err);
    }
  };

  const fetchPlans = async () => {
    try {
      const res = await api.get(`/plans/customer/vendor/${vendorId}`);
      if (res.data.success) {
        setPlans(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch vendor plans:', err);
    }
  };

  const fetchAll = async () => {
    setLoading(true);
    await Promise.all([fetchVendorDetails(), fetchPlans()]);
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    if (vendorId) fetchAll();
  }, [vendorId]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchVendorDetails();
    fetchPlans();
    setRefreshing(false);
  };

  const handleBuyPlan = async () => {
    if (!vehicle.make.trim() || !vehicle.model.trim() || !vehicle.plateNumber.trim()) {
      Alert.alert('Validation Error', 'Please enter all vehicle details.');
      return;
    }

    setBuyLoading(true);
    let createdPlanId = '';
    
    try {
      const createRes = await api.post('/plans/customer/purchase', {
        planId: selectedPlan._id,
        vehicle: {
          make: vehicle.make.trim(),
          model: vehicle.model.trim(),
          plateNumber: vehicle.plateNumber.trim().toUpperCase()
        }
      });

      if (!createRes.data.success) throw new Error('Failed to initiate purchase');
      createdPlanId = createRes.data.data._id;

      const orderRes = await api.post('/payment/create-order', {
        amount: selectedPlan.price
      });

      if (!orderRes.data.success) throw new Error('Failed to create payment order');
      const order = orderRes.data.data;

      const baseUrl = api.defaults.baseURL;
      const key = process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_SbIYMAQzqrEkAM';
      
      const hostedUrl = `${baseUrl}/payment/hosted?orderId=${order.id}&amount=${order.amount}&key=${key}&name=${encodeURIComponent(user?.fullName || 'Customer')}&email=${user?.email || 'customer@example.com'}&contact=${user?.phone || '9999999999'}`;

      const result = await WebBrowser.openAuthSessionAsync(hostedUrl, 'mobilefrontend://');

      setBuyLoading(true);
      await new Promise(resolve => setTimeout(resolve, 600));

      try {
        const verifyRes = await api.get('/plans/customer/my-plans');
        const activePlans = verifyRes.data.data || [];
        const isPlanActivated = activePlans.some((p: any) => p.servicePlan?._id === selectedPlan._id && p.status === 'Active');

        const isUrlSuccess = result.type === 'success' && result.url && result.url.includes('payment-success');

        if (isPlanActivated || isUrlSuccess) {
          if (isUrlSuccess && !isPlanActivated) {
            const paramsStr = result.url.split('?')[1];
            const queryParams: any = {};
            paramsStr.split('&').forEach(pair => {
              const [k, val] = pair.split('=');
              queryParams[k] = val;
            });

            api.post('/payment/verify', {
              razorpay_order_id: queryParams.razorpay_order_id || order.id,
              razorpay_payment_id: queryParams.razorpay_payment_id,
              razorpay_signature: queryParams.razorpay_signature,
              planId: createdPlanId
            }).catch(() => {});
          }

          setSelectedPlan(null);
          Alert.alert('Subscription Activated! 🎉', 'Your prepaid subscription is now active! Show your QR code at the service center.');
          router.replace('/(customer)/c-plans');
        } else {
          Alert.alert('Payment Cancelled', 'The subscription payment was cancelled or not completed.');
        }
      } catch (checkErr) {
        if (result.type === 'success' && result.url && result.url.includes('payment-success')) {
          setSelectedPlan(null);
          Alert.alert('Subscription Activated! 🎉', 'Your prepaid subscription is now active! Show your QR code at the service center.');
          router.replace('/(customer)/c-plans');
        } else {
          Alert.alert('Payment Status Pending', 'Checking payment details. Please view your Subscriptions page shortly to check the status.');
          router.replace('/(customer)/c-plans');
        }
      }
    } catch (err: any) {
      console.error('[Purchase Plan Error]', err);
      Alert.alert('Error', err.response?.data?.message || 'Failed to process subscription purchase');
    } finally {
      setBuyLoading(false);
    }
  };

  if (loading && !refreshing) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-900">
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text className="mt-4 text-slate-400 font-bold uppercase tracking-widest text-[10px]">Loading Profile...</Text>
      </View>
    );
  }

  if (!data?.vendor) {
    return (
      <SafeAreaView className="flex-1 bg-slate-900 items-center justify-center">
        <Text className="text-xl font-bold text-white">Vendor Not Found</Text>
        <TouchableOpacity onPress={() => router.back()} className="mt-4 bg-white/10 px-6 py-3 rounded-2xl">
          <Text className="text-white font-bold">Back to Search</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const { vendor, services, slots, reviews } = data;
  const startingPrice = services.length > 0 ? Math.min(...services.map((s: any) => s.price)) : 0;

  const formatAMPM = (timeStr: string) => {
    if (!timeStr) return '';
    const [hourStr, minStr] = timeStr.split(':');
    let hour = parseInt(hourStr);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12;
    hour = hour ? hour : 12;
    return `${hour.toString().padStart(2, '0')}:${minStr} ${ampm}`;
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-900" edges={['top']}>
      {/* Premium Midnight Header */}
      <View className="bg-slate-900 pt-2 pb-8 px-6 z-10 rounded-b-[40px] shadow-xl shadow-slate-900/50 flex-row justify-between items-center">
        <TouchableOpacity 
          onPress={() => router.back()}
          className="w-10 h-10 bg-white/10 items-center justify-center rounded-2xl border border-white/20"
        >
          <ArrowLeft size={20} color="#ffffff" />
        </TouchableOpacity>
        
        <View className="flex-1 px-4 items-center">
          <Text className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-0.5">Verified Partner</Text>
          <Text className="text-lg font-black text-white tracking-tight" numberOfLines={1}>
            {vendor.companyName}
          </Text>
        </View>

        <View className="w-10 items-end">
          <HeaderNotificationIcon role="customer" theme="dark" />
        </View>
      </View>

      <ScrollView 
        className="flex-1 bg-[#f8fafc] -mt-10 pt-16"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View className="px-6 pb-8">
          
          {/* Hero Profile Card */}
          <View className="bg-white border border-slate-100 rounded-[40px] shadow-sm mb-6 overflow-hidden">
            <View className="h-28 bg-slate-900 w-full relative">
              <View className="absolute inset-0 opacity-20 bg-blue-500" />
            </View>
            
            <View className="px-6 pb-6 relative">
              <View className="flex-row justify-between items-end mb-4 -mt-10">
                <View className="w-20 h-20 bg-white rounded-[24px] p-1 shadow-sm border border-slate-50">
                  <View className="w-full h-full bg-slate-100 rounded-[18px] items-center justify-center overflow-hidden">
                    {vendor.avatar ? (
                      <Image source={{ uri: vendor.avatar }} className="w-full h-full object-cover" />
                    ) : (
                      <Text className="text-slate-400 text-3xl font-black">{vendor.companyName?.charAt(0) || 'V'}</Text>
                    )}
                  </View>
                </View>
                <View className="bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100 flex-row items-center gap-1.5 mb-1 shadow-sm shadow-emerald-100">
                  <ShieldCheck size={12} color="#10b981" />
                  <Text className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Verified</Text>
                </View>
              </View>

              <Text className="text-2xl font-black text-slate-900 tracking-tight mb-1" numberOfLines={1}>
                {vendor.companyName}
              </Text>
              <Text className="text-xs font-bold text-slate-400 mb-5">{vendor.fullName}</Text>

              <View className="flex-row flex-wrap gap-2 mb-6">
                <View className="bg-slate-50 px-3 py-2 rounded-xl flex-row items-center gap-1.5 border border-slate-100">
                  <MapPin size={12} color="#94a3b8" />
                  <Text className="text-[11px] font-black text-slate-600" numberOfLines={1}>{vendor.businessLocation}</Text>
                </View>
                <View className="bg-amber-50 px-3 py-2 rounded-xl flex-row items-center gap-1.5 border border-amber-100">
                  <Star size={12} color="#f59e0b" fill="#f59e0b" />
                  <Text className="text-[11px] font-black text-amber-700">4.8 Rating</Text>
                </View>
                {vendor.availability && vendor.availability.isAvailable === false && (
                  <View className="bg-rose-50 px-3 py-2 rounded-xl flex-row items-center gap-1.5 border border-rose-100">
                    <Info size={12} color="#f43f5e" />
                    <Text className="text-[11px] font-black text-rose-700">{vendor.availability.reason || 'Temporarily Closed'}</Text>
                  </View>
                )}
              </View>

              <TouchableOpacity 
                onPress={() => vendor.availability?.isAvailable !== false && router.push(`/(customer)/book?vendor=${vendor._id}` as any)}
                disabled={vendor.availability?.isAvailable === false}
                className={`w-full h-14 rounded-2xl flex-row items-center justify-center gap-2 shadow-lg ${
                  vendor.availability?.isAvailable === false 
                    ? 'bg-slate-200 shadow-none' 
                    : 'bg-slate-900 shadow-slate-900/30'
                }`}
              >
                <Text className={`text-xs font-black uppercase tracking-widest ${vendor.availability?.isAvailable === false ? 'text-slate-500' : 'text-white'}`}>
                  {vendor.availability?.isAvailable === false ? 'Currently Unavailable' : 'Book Appointment'}
                </Text>
                {vendor.availability?.isAvailable !== false && <ChevronRight size={16} color="white" />}
              </TouchableOpacity>
              
              <Text className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-4">
                Services starting from ₹{startingPrice}
              </Text>
            </View>
          </View>

          {/* Premium Subscription Plans Section */}
          <View className="mb-8">
            <View className="flex-row items-center justify-between mb-4 px-2">
              <View className="flex-row items-center gap-2">
                <Zap size={18} color="#3b82f6" />
                <Text className="text-lg font-black text-slate-900 tracking-tighter">Prepaid Plans</Text>
              </View>
              <View className="bg-blue-100 px-2.5 py-1 rounded-full">
                <Text className="text-[9px] font-black text-blue-700 uppercase tracking-widest">{plans.length} Available</Text>
              </View>
            </View>

            {plans.length === 0 ? (
              <View className="bg-white rounded-[32px] p-6 border border-slate-100 items-center justify-center">
                <Text className="text-slate-400 font-bold text-xs uppercase tracking-widest">No Subscriptions Available</Text>
              </View>
            ) : (
              <View className="gap-4">
                {plans.map((plan: any) => (
                  <View key={plan._id} className="bg-white rounded-[32px] border border-slate-100 overflow-hidden shadow-sm">
                    {/* Premium Dark Cover Header */}
                    <View className="h-24 w-full bg-slate-900 relative">
                      <View className="absolute inset-0 opacity-20 bg-blue-500" />
                      <View className="absolute top-4 right-4 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 flex-row items-center gap-1.5">
                        <View className="w-1.5 h-1.5 rounded-full bg-blue-300" />
                        <Text className="text-[10px] font-black text-white uppercase tracking-widest">
                          {plan.tenure.value} {plan.tenure.unit}
                        </Text>
                      </View>
                    </View>
                    
                    <View className="px-6 pb-6 pt-0 relative">
                      {/* Floating Icon */}
                      <View className="flex-row justify-between items-end mb-4 -mt-8">
                        <View className="w-16 h-16 bg-white rounded-[20px] p-1 shadow-sm border border-slate-50">
                          <View className="w-full h-full rounded-[16px] items-center justify-center overflow-hidden bg-slate-100">
                            <ShieldCheck size={24} color="#94a3b8" />
                          </View>
                        </View>
                      </View>

                      <View className="flex-row justify-between items-start mb-4">
                        <View className="flex-1 pr-3">
                          <Text className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">
                            Digital Membership
                          </Text>
                          <Text className="text-xl font-black text-slate-900 leading-tight">
                            {plan.title}
                          </Text>
                        </View>
                        <View className="items-end bg-slate-50 px-3 py-2 rounded-2xl border border-slate-100">
                          <Text className="text-lg font-black text-slate-900">₹{plan.price}</Text>
                        </View>
                      </View>

                      <Text className="text-[11px] font-bold text-slate-500 leading-relaxed mb-5">
                        {plan.description}
                      </Text>

                      <View className="flex-row items-center gap-2 bg-blue-50 border border-blue-100 rounded-xl px-3 py-2.5 mb-5 self-start">
                        <CheckCircle2 size={14} color="#3b82f6" />
                        <Text className="text-[10px] font-black uppercase tracking-widest text-blue-700">
                          {plan.servicesIncluded} Washes Included
                        </Text>
                      </View>

                      <TouchableOpacity
                        onPress={() => {
                          setSelectedPlan(plan);
                          setVehicle({ make: '', model: '', plateNumber: '' });
                        }}
                        className="w-full h-12 bg-slate-900 rounded-[20px] flex-row items-center justify-center gap-2 shadow-sm shadow-slate-900/20"
                      >
                        <CreditCard size={14} color="white" />
                        <Text className="text-white text-[11px] font-black uppercase tracking-widest">Buy Digital Pass</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Service Menu */}
          <View className="mb-8">
            <View className="flex-row items-center mb-4 px-2">
              <Text className="text-lg font-black text-slate-900 tracking-tighter">Service Menu</Text>
            </View>

            {services.length === 0 ? (
              <View className="bg-white rounded-[32px] p-6 border border-slate-100 items-center justify-center">
                <Text className="text-slate-400 font-bold text-xs uppercase tracking-widest">No Services Configured</Text>
              </View>
            ) : (
              <View className="gap-4">
                {services.map((service: any) => (
                  <View key={service._id} className="bg-white p-5 border border-slate-100 rounded-[32px] shadow-sm">
                    <View className="flex-row justify-between items-start mb-3">
                      <View className="flex-1 pr-4">
                        <Text className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">{service.category}</Text>
                        <Text className="text-base font-black text-slate-900">{service.name}</Text>
                      </View>
                      <View className="items-end">
                        <Text className="text-lg font-black text-emerald-600 mb-1">₹{service.price}</Text>
                        <View className="flex-row items-center gap-1">
                          <Clock size={10} color="#94a3b8" />
                          <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{service.duration} Mins</Text>
                        </View>
                      </View>
                    </View>
                    <Text className="text-[11px] font-bold text-slate-500 mb-4 leading-relaxed">{service.description}</Text>
                    
                    {service.features && service.features.length > 0 && (
                      <View className="pt-4 border-t border-slate-50 flex-row flex-wrap gap-y-2.5">
                        {service.features.map((f: string, i: number) => (
                          <View key={i} className="flex-row items-center gap-2 w-[50%] pr-2">
                            <CheckCircle2 size={12} color="#3b82f6" />
                            <Text className="text-[10px] font-bold text-slate-600">{f}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Business & Contact Section */}
          <View className="bg-white border border-slate-100 rounded-[32px] shadow-sm mb-6 overflow-hidden">
             <View className="px-6 py-5 bg-slate-50 border-b border-slate-100 flex-row items-center justify-between">
                <Text className="text-[11px] font-black text-slate-900 uppercase tracking-widest">Business Info</Text>
                <Info size={14} color="#94a3b8" />
             </View>
             
             <View className="p-6 pb-2">
                <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-4">Contact Details</Text>
                <View className="gap-4 mb-8">
                  <View className="flex-row items-center gap-4">
                    <View className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-100 items-center justify-center">
                      <Mail size={16} color="#64748b" />
                    </View>
                    <Text className="text-sm font-bold text-slate-700 flex-1">{vendor.email}</Text>
                  </View>
                  <View className="flex-row items-center gap-4">
                    <View className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-100 items-center justify-center">
                      <Phone size={16} color="#64748b" />
                    </View>
                    <Text className="text-sm font-bold text-slate-700 flex-1">{vendor.phone}</Text>
                  </View>
                  <View className="flex-row items-center gap-4">
                    <View className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-100 items-center justify-center">
                      <MapPin size={16} color="#64748b" />
                    </View>
                    <Text className="text-sm font-bold text-slate-700 flex-1">{vendor.businessLocation}</Text>
                  </View>
                </View>

                <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-4">Operating Hours</Text>
                {(!vendor.businessHours || vendor.businessHours.length === 0) ? (
                  <Text className="text-slate-400 italic text-[11px] font-bold mb-4">Hours not specified.</Text>
                ) : (
                  <View className="space-y-3 mb-4">
                    {vendor.businessHours.map((bh: any) => (
                      <View key={bh.day} className="flex-row justify-between items-center mb-3">
                        <Text className="text-[11px] font-black uppercase tracking-widest text-slate-500">{bh.day}</Text>
                        {bh.isOpen ? (
                          <Text className="text-xs font-black text-slate-900">{formatAMPM(bh.openTime)} - {formatAMPM(bh.closeTime)}</Text>
                        ) : (
                          <Text className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Closed</Text>
                        )}
                      </View>
                    ))}
                  </View>
                )}
             </View>
          </View>

          {/* Gallery Section */}
          {vendor.gallery && vendor.gallery.length > 0 && (
            <View className="bg-white border border-slate-100 rounded-[32px] p-6 shadow-sm mb-8">
              <View className="flex-row items-center mb-6 gap-2">
                <ImageIcon size={18} color="#3b82f6" />
                <Text className="text-sm font-black text-slate-900 uppercase tracking-widest">Image Gallery</Text>
              </View>
              
              <View className="flex-row flex-wrap gap-4">
                {vendor.gallery.map((img: any) => (
                  <View key={img.publicId} className="w-[47%] aspect-square rounded-[24px] overflow-hidden border border-slate-100 bg-slate-50 shadow-sm">
                    <Image source={{ uri: img.url }} className="w-full h-full" resizeMode="cover" />
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Reviews Section */}
          <View className="bg-white border border-slate-100 rounded-[40px] shadow-sm mb-10 overflow-hidden">
            <View className="px-6 py-5 bg-slate-900 flex-row items-center justify-between">
               <Text className="text-[11px] font-black text-white uppercase tracking-widest">Customer Reviews</Text>
               <View className="flex-row items-center gap-1">
                 <Star size={12} color="#fcd34d" fill="#fcd34d" />
                 <Text className="text-[11px] font-black text-white">4.8</Text>
               </View>
            </View>

            <View className="p-6">
              {/* Write Review */}
              <View className="mb-8 bg-slate-50 p-5 rounded-[24px] border border-slate-100">
                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Rate your experience</Text>
                <View className="flex-row gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <TouchableOpacity key={star} onPress={() => setReviewRating(star)} className="p-1">
                      <Star size={28} color={star <= reviewRating ? "#f59e0b" : "#cbd5e1"} fill={star <= reviewRating ? "#f59e0b" : "transparent"} />
                    </TouchableOpacity>
                  ))}
                </View>
                <TextInput
                  value={reviewComment}
                  onChangeText={setReviewComment}
                  placeholder="Share details about your service..."
                  placeholderTextColor="#94a3b8"
                  multiline
                  numberOfLines={3}
                  className="w-full px-5 py-4 bg-white border border-slate-200 rounded-[20px] text-[13px] font-bold text-slate-700 min-h-[100px] mb-4"
                  textAlignVertical="top"
                />
                {reviewError ? <Text className="text-[10px] text-rose-600 font-bold mb-3 uppercase tracking-widest">{reviewError}</Text> : null}
                <TouchableOpacity
                  onPress={handleSubmitReview}
                  disabled={submitReviewLoading}
                  className="w-full h-12 bg-slate-900 rounded-2xl items-center justify-center flex-row gap-2 shadow-lg shadow-slate-900/30 disabled:opacity-50"
                >
                  {submitReviewLoading ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <>
                      <PenLine size={14} color="white" />
                      <Text className="text-white text-[11px] font-black uppercase tracking-widest">Post Review</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
              
              <View>
                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-5 ml-1">Recent Feedback</Text>
                {reviews.length === 0 ? (
                  <Text className="text-slate-400 font-bold italic text-xs py-2 ml-1">No reviews yet.</Text>
                ) : (
                  <View className="gap-5">
                    {reviews.map((r: any) => (
                      <View key={r._id} className="pb-5 border-b border-slate-50 last:border-0 last:pb-0">
                        <View className="flex-row items-center justify-between mb-3">
                          <Text className="text-[13px] font-black text-slate-900">{r.customer?.fullName || 'Customer'}</Text>
                          <View className="flex-row items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg border border-amber-100">
                            <Star size={10} color="#f59e0b" fill="#f59e0b" />
                            <Text className="text-[10px] font-black text-amber-700">{r.rating}</Text>
                          </View>
                        </View>
                        <Text className="text-xs font-bold text-slate-500 leading-relaxed">{r.comment}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Buy Digital Pass Modal */}
      <Modal visible={selectedPlan !== null} animationType="slide" transparent={true}>
        <View className="flex-1 bg-slate-900/80 justify-end">
          <View className="bg-slate-50 rounded-t-[40px] shadow-2xl h-[85%] overflow-hidden">
            
            {/* Clean Light Header */}
            <View className="items-center mb-6 pt-6 px-6">
              <View className="w-14 h-1.5 bg-slate-300 rounded-full mb-6" />
              <View className="w-full flex-row justify-between items-start">
                <View className="flex-1 pr-4">
                  <Text className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Purchase Pass</Text>
                  <Text className="text-2xl font-black text-slate-900" numberOfLines={2}>
                    {selectedPlan?.title}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setSelectedPlan(null)} className="w-10 h-10 bg-white rounded-full items-center justify-center shadow-sm border border-slate-100">
                  <X size={18} color="#0f172a" />
                </TouchableOpacity>
              </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} className="flex-1 px-6">
              {/* Summary Card */}
              <View className="bg-white border border-slate-100 rounded-[32px] p-6 mb-8 shadow-sm">
                <View className="flex-row justify-between items-center mb-5 pb-5 border-b border-slate-50">
                  <Text className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Total Cost</Text>
                  <Text className="text-3xl font-black text-slate-900 tracking-tighter">₹{selectedPlan?.price}</Text>
                </View>
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-2">
                    <View className="w-8 h-8 rounded-full bg-blue-50 items-center justify-center border border-blue-100">
                      <CheckCircle2 size={14} color="#3b82f6" />
                    </View>
                    <View>
                       <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Capacity</Text>
                       <Text className="text-xs font-black text-slate-900">{selectedPlan?.servicesIncluded} Washes</Text>
                    </View>
                  </View>
                  <View className="flex-row items-center gap-2">
                    <View className="w-8 h-8 rounded-full bg-slate-50 items-center justify-center border border-slate-200">
                      <Calendar size={14} color="#64748b" />
                    </View>
                    <View>
                       <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Validity</Text>
                       <Text className="text-xs font-black text-slate-900">{selectedPlan?.tenure?.value} {selectedPlan?.tenure?.unit}</Text>
                    </View>
                  </View>
                </View>
              </View>

              <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">
                Vehicle Registration details
              </Text>

              <View className="flex-row gap-4 mb-5">
                <View className="flex-1">
                  <Text className="text-[9px] font-black text-slate-500 uppercase mb-2 ml-1 tracking-widest">Brand/Make</Text>
                  <TextInput
                    value={vehicle.make}
                    onChangeText={(text) => setVehicle({...vehicle, make: text})}
                    placeholder="e.g. Maruti"
                    className="w-full bg-white border border-slate-200 h-14 rounded-2xl px-5 text-sm text-slate-900 font-bold shadow-sm"
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-[9px] font-black text-slate-500 uppercase mb-2 ml-1 tracking-widest">Model Name</Text>
                  <TextInput
                    value={vehicle.model}
                    onChangeText={(text) => setVehicle({...vehicle, model: text})}
                    placeholder="e.g. Swift"
                    className="w-full bg-white border border-slate-200 h-14 rounded-2xl px-5 text-sm text-slate-900 font-bold shadow-sm"
                  />
                </View>
              </View>

              <View className="mb-10">
                <Text className="text-[9px] font-black text-slate-500 uppercase mb-2 ml-1 tracking-widest">License Plate Number</Text>
                <TextInput
                  value={vehicle.plateNumber}
                  onChangeText={(text) => setVehicle({...vehicle, plateNumber: text.toUpperCase()})}
                  placeholder="e.g. MH12AB1234"
                  autoCapitalize="characters"
                  className="w-full bg-white border border-slate-200 h-14 rounded-2xl px-5 text-sm text-slate-900 font-black tracking-widest shadow-sm"
                />
              </View>
            </ScrollView>

            <View className="p-6 bg-white border-t border-slate-100">
              <TouchableOpacity
                onPress={handleBuyPlan}
                disabled={buyLoading}
                className={`w-full h-16 rounded-[24px] flex-row items-center justify-center gap-3 shadow-lg ${
                  buyLoading ? 'bg-slate-400' : 'bg-slate-900 shadow-slate-900/30'
                }`}
              >
                {buyLoading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <>
                    <Zap size={18} color="white" />
                    <Text className="text-white font-black text-[11px] uppercase tracking-widest">
                      Pay ₹{selectedPlan?.price} via Razorpay
                    </Text>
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
