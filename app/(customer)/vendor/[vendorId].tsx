import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, ActivityIndicator, RefreshControl, Modal, TextInput, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { 
  MapPin, Star, Clock, Info, ChevronRight, CheckCircle2, 
  ShieldCheck, ArrowLeft, Mail, Phone, Menu, CreditCard, Calendar, X, Save,
  Image as ImageIcon
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import * as WebBrowser from 'expo-web-browser';
import api from '../../../services/api';
import { HeaderNotificationIcon } from '../../../components/HeaderNotificationIcon';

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
      // 1. Create customer plan in PendingPayment state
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

      // 2. Create Razorpay order
      const orderRes = await api.post('/payment/create-order', {
        amount: selectedPlan.price
      });

      if (!orderRes.data.success) throw new Error('Failed to create payment order');
      const order = orderRes.data.data;

      const baseUrl = api.defaults.baseURL;
      const key = process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_SbIYMAQzqrEkAM';
      
      const hostedUrl = `${baseUrl}/payment/hosted?orderId=${order.id}&amount=${order.amount}&key=${key}&name=${encodeURIComponent(user?.fullName || 'Customer')}&email=${user?.email || 'customer@example.com'}&contact=${user?.phone || '9999999999'}`;

      const result = await WebBrowser.openAuthSessionAsync(hostedUrl, 'mobilefrontend://');

      // 3. Status check: Direct query of truth from database
      setBuyLoading(true);
      
      // Give a tiny 600ms delay to allow background verification to update DB if fired by browser redirect
      await new Promise(resolve => setTimeout(resolve, 600));

      try {
        const verifyRes = await api.get('/plans/customer/my-plans');
        const activePlans = verifyRes.data.data || [];
        const isPlanActivated = activePlans.some((p: any) => p.servicePlan?._id === selectedPlan._id && p.status === 'Active');

        const isUrlSuccess = result.type === 'success' && result.url && result.url.includes('payment-success');

        if (isPlanActivated || isUrlSuccess) {
          // If the url was success, we can also trigger background verification to ensure double safety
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
        // Fallback to optimistic success if check fails but redirect URL was successful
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
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#2563eb" />
        <Text className="mt-4 text-slate-400 font-bold uppercase tracking-widest text-[10px]">Loading Profile...</Text>
      </View>
    );
  }

  if (!data?.vendor) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center">
        <Text className="text-xl font-bold text-slate-900">Vendor Not Found</Text>
        <TouchableOpacity onPress={() => router.back()} className="mt-4">
          <Text className="text-blue-600 font-bold">Back to Search</Text>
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
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <View className="pt-4 pb-6 px-6 bg-white shadow-sm shadow-slate-100 flex-row justify-between items-center">
        <View className="flex-row items-center gap-4">
          <TouchableOpacity 
            onPress={() => router.back()}
            className="w-10 h-10 bg-slate-50 items-center justify-center rounded-xl"
          >
            <ArrowLeft size={22} color="#0f172a" />
          </TouchableOpacity>
          <View>
            <Text className="text-xl font-black text-slate-900 tracking-tighter" numberOfLines={1}>{vendor.companyName}</Text>
            <Text className="text-slate-400 text-[9px] font-bold uppercase tracking-widest mt-1">Verified Professional Partner</Text>
          </View>
        </View>
        <HeaderNotificationIcon role="customer" />
      </View>

      <ScrollView 
        className="flex-1 bg-slate-50"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View className="p-6">
          {/* Hero Header Card */}
          <View className="bg-white border border-slate-100 rounded-[40px] p-6 sm:p-8 shadow-sm mb-6">
            <View className="flex-row items-center gap-5 mb-4">
              <View className="w-24 h-24 bg-slate-50 rounded-[24px] border-4 border-white shadow-lg overflow-hidden shrink-0">
                {vendor.avatar ? (
                  <Image source={{ uri: vendor.avatar }} className="w-full h-full object-cover" />
                ) : (
                  <View className="w-full h-full flex items-center justify-center bg-blue-50">
                    <Text className="text-blue-600 text-3xl font-bold">{vendor.companyName?.charAt(0) || 'V'}</Text>
                  </View>
                )}
              </View>
              <View className="flex-1">
                <View className="flex-row items-center gap-2 mb-1">
                  <Text className="text-2xl font-bold text-slate-900 tracking-tight" numberOfLines={1}>{vendor.companyName}</Text>
                  <ShieldCheck size={20} color="#10b981" />
                </View>
                <Text className="text-sm font-medium text-slate-500 mb-2">{vendor.fullName}</Text>
              </View>
            </View>

            <View className="flex-row flex-wrap gap-2 mb-6">
              <View className="bg-slate-50 px-3 py-1.5 rounded-xl flex-row items-center gap-1.5 border border-slate-100">
                <MapPin size={14} color="#94a3b8" />
                <Text className="text-xs font-semibold text-slate-600" numberOfLines={1}>{vendor.businessLocation}</Text>
              </View>
              <View className="bg-amber-50 px-3 py-1.5 rounded-xl flex-row items-center gap-1.5 border border-amber-100">
                <Star size={14} color="#f59e0b" fill="#f59e0b" />
                <Text className="text-xs font-semibold text-amber-700">4.8 Rating</Text>
              </View>
              <View className="bg-blue-50 px-3 py-1.5 rounded-xl flex-row items-center gap-1.5 border border-blue-100">
                <Clock size={14} color="#3b82f6" />
                <Text className="text-xs font-semibold text-blue-700">{slots.length} Slots</Text>
              </View>
              {vendor.availability && vendor.availability.isAvailable === false && (
                <View className="bg-rose-50 px-3 py-1.5 rounded-xl flex-row items-center gap-1.5 border border-rose-100">
                  <Info size={14} color="#f43f5e" />
                  <Text className="text-xs font-semibold text-rose-700">{vendor.availability.reason || 'Temporarily Closed'}</Text>
                </View>
              )}
            </View>

            <TouchableOpacity 
              onPress={() => vendor.availability?.isAvailable !== false && router.push(`/(customer)/book?vendor=${vendor._id}` as any)}
              disabled={vendor.availability?.isAvailable === false}
              className={`w-full py-3.5 rounded-xl flex-row items-center justify-center gap-2 shadow-lg ${
                vendor.availability?.isAvailable === false 
                  ? 'bg-slate-300 shadow-none' 
                  : 'bg-blue-600 shadow-blue-200'
              }`}
            >
              <Text className="text-white text-base font-bold">
                {vendor.availability?.isAvailable === false ? 'Unavailable' : 'Book Appointment'}
              </Text>
              {vendor.availability?.isAvailable !== false && <ChevronRight size={16} color="white" />}
            </TouchableOpacity>
            <Text className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-3">
              Services from ₹{startingPrice}
            </Text>
          </View>

          {/* Services Section */}
          <View className="bg-white border border-slate-100 rounded-[40px] p-6 shadow-sm mb-6">
            <View className="flex-row items-center mb-6 gap-2">
              <Text className="text-lg font-bold text-slate-900">Service Packages</Text>
              <View className="bg-slate-100 px-2 py-0.5 rounded-md">
                <Text className="text-xs font-semibold text-slate-600">{services.length}</Text>
              </View>
            </View>

            {services.length === 0 ? (
              <Text className="text-slate-400 italic text-sm text-center py-4">No services configured by this vendor.</Text>
            ) : (
              <View className="gap-4">
                {services.map((service: any) => (
                  <View key={service._id} className="p-5 border border-slate-100 rounded-2xl">
                    <View className="flex-row justify-between items-start mb-3">
                      <View className="flex-1 pr-4">
                        <Text className="text-[15px] font-bold text-slate-900">{service.name}</Text>
                        <View className="bg-blue-50 px-2 py-1 rounded-md mt-1 self-start">
                          <Text className="text-xs font-semibold text-blue-600">{service.category}</Text>
                        </View>
                      </View>
                      <View className="items-end">
                        <Text className="text-lg font-bold text-emerald-600">₹{service.price}</Text>
                        <View className="flex-row items-center gap-1 mt-1">
                          <Clock size={10} color="#94a3b8" />
                          <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{service.duration} Mins</Text>
                        </View>
                      </View>
                    </View>
                    <Text className="text-sm text-slate-500 mb-4 leading-relaxed">{service.description}</Text>
                    
                    {service.features && service.features.length > 0 && (
                      <View className="pt-4 border-t border-slate-50 flex-row flex-wrap gap-y-2">
                        {service.features.map((f: string, i: number) => (
                          <View key={i} className="flex-row items-center gap-2 w-[50%]">
                            <CheckCircle2 size={12} color="#10b981" />
                            <Text className="text-xs font-medium text-slate-600">{f}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Subscription Plans Section */}
          <View className="bg-white border border-slate-100 rounded-[40px] p-6 shadow-sm mb-6">
            <View className="mb-6">
              <View className="flex-row items-center gap-2">
                <CreditCard size={20} color="#2563eb" />
                <Text className="text-lg font-bold text-slate-900">Subscription Plans</Text>
                <View className="bg-blue-50 px-2 py-0.5 rounded-md">
                  <Text className="text-xs font-semibold text-blue-600">{plans.length}</Text>
                </View>
              </View>
              <Text className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-1">Prepaid service packs — buy once</Text>
            </View>

            {plans.length === 0 ? (
              <Text className="text-slate-400 italic text-sm py-4">No subscription plans available.</Text>
            ) : (
              <View className="gap-5">
                {plans.map((plan: any) => (
                  <View 
                    key={plan._id} 
                    className="relative flex-col rounded-2xl border border-slate-100 overflow-hidden"
                  >
                    <View className="absolute top-0 left-0 right-0 h-1 bg-blue-500" />
                    
                    <View className="p-5 bg-slate-50/50">
                      <View className="flex-row justify-between items-start mb-4">
                        <View className="flex-1 pr-3">
                          <View className="bg-blue-50 px-2.5 py-1 rounded-lg self-start mb-2">
                            <Text className="text-[11px] font-semibold text-blue-700">
                              {plan.tenure.value} {plan.tenure.unit}
                            </Text>
                          </View>
                          <Text className="text-[17px] font-semibold text-slate-900 leading-tight">
                            {plan.title}
                          </Text>
                        </View>
                        <View className="items-end shrink-0">
                          <Text className="text-2xl font-bold text-slate-900">₹{plan.price}</Text>
                          <Text className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mt-0.5">one-time</Text>
                        </View>
                      </View>

                      <Text className="text-sm text-slate-500 leading-relaxed mb-4">
                        {plan.description}
                      </Text>

                      <View className="flex-row items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2 mb-4 self-start">
                        <CheckCircle2 size={15} color="#10b981" />
                        <Text className="text-sm font-semibold text-emerald-700">
                          {plan.servicesIncluded} Services Included
                        </Text>
                      </View>

                      <TouchableOpacity
                        onPress={() => {
                          setSelectedPlan(plan);
                          setVehicle({ make: '', model: '', plateNumber: '' });
                        }}
                        className="w-full py-3 bg-blue-600 rounded-xl flex-row items-center justify-center gap-2 shadow-sm"
                      >
                        <CreditCard size={15} color="white" />
                        <Text className="text-white text-sm font-semibold">Buy This Plan</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Business Hours Section */}
          <View className="bg-white border border-slate-100 rounded-[32px] p-6 shadow-sm mb-6">
            <Text className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-widest">Business Hours</Text>
            {(!vendor.businessHours || vendor.businessHours.length === 0) ? (
              <Text className="text-slate-400 italic text-sm">Hours not specified.</Text>
            ) : (
              <View className="space-y-3">
                {vendor.businessHours.map((bh: any) => (
                  <View key={bh.day} className="flex-row justify-between items-center mb-3 last:mb-0">
                    <Text className="text-sm font-medium text-slate-600">{bh.day}</Text>
                    {bh.isOpen ? (
                      <Text className="text-sm font-bold text-slate-900">{formatAMPM(bh.openTime)} - {formatAMPM(bh.closeTime)}</Text>
                    ) : (
                      <Text className="text-xs font-bold text-rose-500 uppercase tracking-widest">Closed</Text>
                    )}
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Contact Info Section */}
          <View className="bg-white border border-slate-100 rounded-[32px] p-6 shadow-sm mb-6">
            <Text className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-widest">Contact & About</Text>
            <View className="gap-4">
              <View className="flex-row items-center gap-3">
                <View className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center">
                  <Mail size={14} color="#94a3b8" />
                </View>
                <Text className="text-sm font-medium text-slate-600 flex-1">{vendor.email}</Text>
              </View>
              <View className="flex-row items-center gap-3">
                <View className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center">
                  <Phone size={14} color="#94a3b8" />
                </View>
                <Text className="text-sm font-medium text-slate-600 flex-1">{vendor.phone}</Text>
              </View>
              <View className="flex-row items-center gap-3">
                <View className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center">
                  <MapPin size={14} color="#94a3b8" />
                </View>
                <Text className="text-sm font-medium text-slate-600 flex-1">{vendor.businessLocation}</Text>
              </View>
              <View className="flex-row items-center gap-3">
                <View className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center">
                  <Info size={14} color="#94a3b8" />
                </View>
                <Text className="text-sm font-medium text-slate-600 flex-1">Active Operating Status</Text>
              </View>
            </View>
          </View>

          {/* Vendor Gallery Section */}
          {vendor.gallery && vendor.gallery.length > 0 && (
            <View className="bg-white border border-slate-100 rounded-[40px] p-6 shadow-sm mb-6">
              <View className="flex-row items-center mb-6 gap-2">
                <ImageIcon size={20} color="#3b82f6" />
                <Text className="text-lg font-bold text-slate-900">Image Gallery</Text>
                <View className="bg-slate-100 px-2 py-0.5 rounded-md">
                  <Text className="text-xs font-semibold text-slate-600">{vendor.gallery.length}</Text>
                </View>
              </View>
              
              <View className="flex-row flex-wrap gap-4">
                {vendor.gallery.map((img: any) => (
                  <View key={img.publicId} className="w-[45%] aspect-square rounded-[24px] overflow-hidden border border-slate-100 bg-slate-50 shadow-sm">
                    <Image source={{ uri: img.url }} className="w-full h-full" resizeMode="cover" />
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Write a Review Section */}
          <View className="bg-white border border-slate-100 rounded-[32px] p-6 shadow-sm mb-10">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-sm font-bold text-slate-900 uppercase tracking-widest">Write a Review</Text>
            </View>

            <View className="mb-6">
              <View className="flex-row gap-1 mb-3">
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity key={star} onPress={() => setReviewRating(star)} className="p-1">
                    <Star size={24} color={star <= reviewRating ? "#f59e0b" : "#cbd5e1"} fill={star <= reviewRating ? "#f59e0b" : "transparent"} />
                  </TouchableOpacity>
                ))}
              </View>
              <TextInput
                value={reviewComment}
                onChangeText={setReviewComment}
                placeholder="Share your experience..."
                multiline
                numberOfLines={3}
                maxLength={300}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-medium text-slate-700 min-h-[80px] mb-3"
                textAlignVertical="top"
              />
              {reviewError ? <Text className="text-[10px] text-rose-600 font-bold mb-3">{reviewError}</Text> : null}
              <TouchableOpacity
                onPress={handleSubmitReview}
                disabled={submitReviewLoading}
                className="w-full py-3.5 bg-blue-600 rounded-xl items-center justify-center shadow-md shadow-blue-200 disabled:opacity-50"
              >
                {submitReviewLoading ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text className="text-white text-sm font-bold">Submit Review</Text>
                )}
              </TouchableOpacity>
            </View>
            
            <View className="border-t border-slate-50 pt-6">
              <Text className="text-xs font-bold text-slate-900 uppercase tracking-widest mb-4">Recent Reviews</Text>
              {reviews.length === 0 ? (
                <Text className="text-slate-400 font-medium italic text-sm py-4">No reviews yet.</Text>
              ) : (
                <View className="gap-5">
                  {reviews.map((r: any) => (
                    <View key={r._id} className="pb-5 border-b border-slate-50 last:border-0 last:pb-0">
                      <View className="flex-row items-center justify-between mb-2">
                        <Text className="text-[15px] font-bold text-slate-900">{r.customer?.fullName || 'Customer'}</Text>
                        <View className="flex-row items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-100">
                          <Star size={10} color="#f59e0b" fill="#f59e0b" />
                          <Text className="text-xs font-bold text-amber-700">{r.rating}</Text>
                        </View>
                      </View>
                      <Text className="text-sm text-slate-600 leading-relaxed">{r.comment}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Buy Plan Modal */}
      <Modal visible={selectedPlan !== null} animationType="slide" transparent={true}>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-[40px] px-8 pt-10 pb-12 shadow-2xl h-[70%]">
            <View className="flex-row justify-between items-center mb-8">
              <View>
                <Text className="text-2xl font-black text-slate-900">Buy Prepaid Plan</Text>
                <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                  {selectedPlan?.title} • ₹{selectedPlan?.price}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedPlan(null)} className="p-3 bg-slate-50 rounded-2xl">
                <X size={20} color="#0f172a" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
              <View className="bg-blue-50/50 border border-blue-100/50 rounded-3xl p-5 mb-6">
                <View className="flex-row justify-between items-center mb-3">
                  <Text className="text-xs font-black text-slate-700 uppercase tracking-wider">Plan Cost</Text>
                  <Text className="text-lg font-black text-slate-900">₹{selectedPlan?.price}</Text>
                </View>
                <View className="flex-row items-center gap-4">
                  <View className="flex-row items-center gap-1.5">
                    <CheckCircle2 size={12} color="#10b981" />
                    <Text className="text-[10px] font-bold text-slate-600">
                      {selectedPlan?.servicesIncluded} Washes
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-1.5">
                    <Calendar size={12} color="#2563eb" />
                    <Text className="text-[10px] font-bold text-slate-600">
                      {selectedPlan?.tenure?.value} {selectedPlan?.tenure?.unit}
                    </Text>
                  </View>
                </View>
              </View>

              <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">
                Vehicle Registration details
              </Text>

              <View className="flex-row gap-4 mb-4">
                <View className="flex-1">
                  <Text className="text-[9px] font-black text-slate-400 uppercase mb-1.5 ml-1">Brand/Make</Text>
                  <TextInput
                    value={vehicle.make}
                    onChangeText={(text) => setVehicle({...vehicle, make: text})}
                    placeholder="e.g. Maruti"
                    className="w-full bg-slate-50 border border-slate-100 h-12 rounded-xl px-4 text-xs text-slate-900 font-bold"
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-[9px] font-black text-slate-400 uppercase mb-1.5 ml-1">Model Name</Text>
                  <TextInput
                    value={vehicle.model}
                    onChangeText={(text) => setVehicle({...vehicle, model: text})}
                    placeholder="e.g. Swift"
                    className="w-full bg-slate-50 border border-slate-100 h-12 rounded-xl px-4 text-xs text-slate-900 font-bold"
                  />
                </View>
              </View>

              <View className="mb-8">
                <Text className="text-[9px] font-black text-slate-400 uppercase mb-1.5 ml-1">License Plate Number</Text>
                <TextInput
                  value={vehicle.plateNumber}
                  onChangeText={(text) => setVehicle({...vehicle, plateNumber: text.toUpperCase()})}
                  placeholder="e.g. MH12AB1234"
                  autoCapitalize="characters"
                  className="w-full bg-slate-50 border border-slate-100 h-12 rounded-xl px-4 text-xs text-slate-900 font-black tracking-widest"
                />
              </View>
            </ScrollView>

            <TouchableOpacity
              onPress={handleBuyPlan}
              disabled={buyLoading}
              className={`w-full h-16 rounded-[24px] flex-row items-center justify-center gap-3 shadow-lg ${
                buyLoading ? 'bg-slate-400' : 'bg-blue-600 shadow-blue-200'
              }`}
            >
              {buyLoading ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Save size={18} color="white" />
                  <Text className="text-white font-black text-xs uppercase tracking-widest">
                    Pay ₹{selectedPlan?.price} via Razorpay
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
