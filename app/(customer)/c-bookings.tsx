import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, RefreshControl, Image, Modal, TextInput } from 'react-native';
import { Calendar, Clock, MapPin, ChevronRight, AlertCircle, FileText, Star, X, CheckCircle2 } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import api from '../../services/api';
import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import { HeaderNotificationIcon } from '../../components/HeaderNotificationIcon';
import { User } from 'lucide-react-native';

export default function MyBookings() {
  const { user } = useSelector((state: any) => state.auth);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();
  const router = useRouter();

  // Review states
  const [selectedBookingForReview, setSelectedBookingForReview] = useState<any>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);
  const [reviewError, setReviewError] = useState<string>('');

  const fetchBookings = async () => {
    try {
      const response = await api.get('/customer/my-bookings');
      if (response.data.success) {
        setBookings(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchBookings();
  };

  const handleReviewSubmit = async () => {
    if (!selectedBookingForReview) return;
    if (!reviewComment.trim()) {
      setReviewError('Please enter your feedback review.');
      return;
    }

    try {
      setSubmittingReview(true);
      setReviewError('');
      const res = await api.post('/customer/reviews', {
        bookingId: selectedBookingForReview._id,
        rating: reviewRating,
        comment: reviewComment
      });
      if (res.data.success) {
        setSelectedBookingForReview(null);
        setReviewRating(5);
        setReviewComment('');
        fetchBookings();
      } else {
        setReviewError('Failed to submit review');
      }
    } catch (err: any) {
      setReviewError(err.response?.data?.message || 'Error submitting review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const StatusBadge = ({ status, isExpired }: { status: string, isExpired?: boolean }) => {
    if (isExpired) {
      return (
        <View className="px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 shadow-sm flex-row items-center gap-1">
          <View className="w-1.5 h-1.5 rounded-full bg-slate-400" />
          <Text className="text-[9px] font-black uppercase tracking-widest text-slate-500">Expired</Text>
        </View>
      );
    }
    
    let bg = 'bg-slate-50 border-slate-200', text = 'text-slate-500', dot = 'bg-slate-400';
    if (status === 'Completed') { bg = 'bg-emerald-50 border-emerald-100'; text = 'text-emerald-700'; dot = 'bg-emerald-500'; }
    if (status === 'Pending') { bg = 'bg-slate-50 border-slate-200'; text = 'text-slate-500'; dot = 'bg-slate-400'; }
    if (status === 'In Progress') { bg = 'bg-indigo-50 border-indigo-100'; text = 'text-indigo-700'; dot = 'bg-indigo-500'; }
    if (status === 'Confirmed') { bg = 'bg-blue-50 border-blue-100'; text = 'text-blue-700'; dot = 'bg-blue-500'; }
    if (status === 'Cancelled') { bg = 'bg-rose-50 border-rose-100'; text = 'text-rose-700'; dot = 'bg-rose-500'; }

    return (
      <View className={`${bg} px-3 py-1.5 rounded-full border shadow-sm flex-row items-center gap-1.5`}>
        <View className={`w-1.5 h-1.5 rounded-full ${dot}`} />
        <Text className={`${text} text-[9px] font-black uppercase tracking-widest`}>{status}</Text>
      </View>
    );
  };

  const renderBooking = ({ item }: { item: any }) => {
    const nowIST = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    const currentISTDateStr = nowIST.getFullYear() + '-' + String(nowIST.getMonth() + 1).padStart(2, '0') + '-' + String(nowIST.getDate()).padStart(2, '0');
    const bookingDateStr = item.slot?.date ? new Date(item.slot.date).toISOString().split('T')[0] : '';
    const isExpired = !!(!item.isPlanPurchase && bookingDateStr && bookingDateStr < currentISTDateStr && ['Pending', 'Confirmed'].includes(item.status));

    const isActive = !isExpired && item.status !== 'Cancelled';

    return (
      <TouchableOpacity 
        activeOpacity={0.9}
        onPress={() => item.status !== 'Pending' && item.status !== 'Cancelled' && router.push(`/invoice/${item._id}` as any)}
        className={`bg-white border-slate-100 rounded-[32px] overflow-hidden shadow-sm shadow-slate-200 mx-6 mb-6 ${!isActive ? 'opacity-80' : ''}`}
      >
        {/* Top Cover */}
        <View className={`h-16 w-full relative ${isActive ? 'bg-slate-900' : 'bg-slate-300'}`}>
          {isActive && <View className="absolute inset-0 opacity-20 bg-blue-500" />}
          <View className="absolute top-4 right-4">
            <StatusBadge status={item.status} isExpired={isExpired} />
          </View>
        </View>

        <View className="px-6 pb-6 pt-0 relative border-x border-b border-slate-100 rounded-b-[32px]">
          {/* Floating Icon */}
          <View className="flex-row justify-between items-end mb-4 -mt-8">
            <View className="w-16 h-16 bg-white rounded-[20px] p-1 shadow-sm border border-slate-50">
              <View className={`w-full h-full rounded-[16px] items-center justify-center overflow-hidden ${isActive ? 'bg-blue-50' : 'bg-slate-100'}`}>
                <Calendar size={24} color={isActive ? '#3b82f6' : '#94a3b8'} />
              </View>
            </View>
          </View>

          <View className="mb-4">
            <Text className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">
              {item.service?.name || 'Service Booking'}
            </Text>
            <Text className="text-xl font-black text-slate-900 tracking-tight" numberOfLines={1}>
              {item.vendor?.companyName}
            </Text>
          </View>

          <View className="flex-row gap-3 mb-5">
            <View className="flex-1 bg-slate-50 rounded-2xl p-4 border border-slate-100">
              <Text className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Schedule</Text>
              <View className="flex-row items-center gap-1.5">
                <Clock size={12} color="#64748b" />
                <Text className="text-[11px] font-black text-slate-700">
                  {new Date(item.slot?.date).toLocaleDateString('en-US', { month: 'short', day: '2-digit' })} • {item.slot?.time}
                </Text>
              </View>
            </View>
            <View className="flex-1 bg-slate-50 rounded-2xl p-4 border border-slate-100">
              <Text className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Amount</Text>
              <Text className="text-base font-black text-blue-600 leading-tight">₹{item.totalAmount}</Text>
            </View>
          </View>
          
          <View className="flex-row items-center gap-3">
            {item.status === 'Completed' && (
              <TouchableOpacity 
                onPress={(e) => {
                  e.stopPropagation();
                  setSelectedBookingForReview(item);
                }}
                className="flex-1 py-3.5 bg-slate-900 rounded-[20px] items-center justify-center flex-row gap-2 shadow-sm shadow-slate-900/30"
              >
                <Star size={14} color="#fcd34d" fill="#fcd34d" />
                <Text className="text-white text-[11px] font-black uppercase tracking-widest">Rate Service</Text>
              </TouchableOpacity>
            )}
            {item.status !== 'Pending' && item.status !== 'Cancelled' && (
              <View className="flex-1 py-3.5 bg-slate-50 rounded-[20px] items-center justify-center flex-row gap-2 border border-slate-100">
                <FileText size={14} color="#64748b" />
                <Text className="text-slate-600 text-[11px] font-black uppercase tracking-widest">View Invoice</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-900" edges={['top']}>
      {/* Premium Midnight Header */}
      <View className="bg-slate-900 pt-2 pb-8 px-6 z-10 rounded-b-[40px] shadow-xl shadow-slate-900/50 flex-row justify-between items-center">
        <View className="flex-row items-center gap-4">
          <View className="w-10 h-10" />
        </View>
        
        <View className="flex-1 px-4 items-center">
          <Text className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-0.5">Your History</Text>
          <Text className="text-lg font-black text-white tracking-tight">My Bookings</Text>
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

      <View className="bg-[#f8fafc] flex-1 -mt-10 pt-16">
        {loading && !refreshing ? (
          <View className="flex-1 items-center justify-center">
             <ActivityIndicator color="#3b82f6" size="large" />
             <Text className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-4">Retrieving Orders...</Text>
          </View>
        ) : (
          <FlatList 
            data={[...bookings].sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())}
            renderItem={renderBooking}
            keyExtractor={(item: any) => item._id}
            contentContainerStyle={{ paddingBottom: 40 }}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListHeaderComponent={
              <View className="px-6 pb-6">
                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Track & Manage</Text>
              </View>
            }
            ListEmptyComponent={
              <View className="flex-1 items-center justify-center pt-10 px-10">
                 <View className="mb-4 bg-white w-24 h-24 rounded-[32px] shadow-sm items-center justify-center border border-slate-100">
                    <AlertCircle size={32} color="#cbd5e1" />
                 </View>
                 <Text className="text-slate-900 font-black text-sm mb-1">No Bookings Found</Text>
                 <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-widest text-center leading-4">
                    Your service history will appear here once you make a reservation.
                 </Text>
              </View>
            }
          />
        )}
      </View>

      {/* Premium Dark Modal for Review */}
      <Modal visible={selectedBookingForReview !== null} animationType="slide" transparent={true}>
        <View className="flex-1 bg-slate-900/80 justify-end">
          <View className="bg-slate-50 rounded-t-[40px] shadow-2xl overflow-hidden pb-10">
            
            <View className="items-center mb-4 pt-6 px-6">
              <View className="w-14 h-1.5 bg-slate-300 rounded-full mb-6" />
              <View className="w-full flex-row justify-between items-start">
                <View className="flex-1 pr-4">
                  <Text className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Feedback</Text>
                  <Text className="text-2xl font-black text-slate-900">Rate Experience</Text>
                </View>
                <TouchableOpacity onPress={() => setSelectedBookingForReview(null)} className="w-10 h-10 bg-white rounded-full items-center justify-center shadow-sm border border-slate-100">
                  <X size={18} color="#0f172a" />
                </TouchableOpacity>
              </View>
            </View>

            <View className="px-6 pt-2">
              <View className="items-center bg-white border border-slate-100 rounded-[32px] py-8 mb-6 shadow-sm">
                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Select Stars</Text>
                <View className="flex-row gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <TouchableOpacity key={star} onPress={() => setReviewRating(star)} className="p-1">
                      <Star size={36} color={star <= reviewRating ? "#f59e0b" : "#e2e8f0"} fill={star <= reviewRating ? "#f59e0b" : "transparent"} />
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View className="mb-6">
                <Text className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Write a Review</Text>
                <TextInput
                  value={reviewComment}
                  onChangeText={setReviewComment}
                  placeholder="How was the service speed and quality?"
                  placeholderTextColor="#94a3b8"
                  multiline
                  numberOfLines={4}
                  className="w-full bg-white border border-slate-200 rounded-3xl p-5 text-sm font-bold text-slate-700 h-32 shadow-sm"
                  textAlignVertical="top"
                />
                {reviewError ? <Text className="text-[10px] text-rose-500 font-bold mt-2 uppercase tracking-widest ml-1">{reviewError}</Text> : null}
              </View>

              <TouchableOpacity
                onPress={handleReviewSubmit}
                disabled={submittingReview}
                className={`w-full h-16 rounded-[24px] flex-row items-center justify-center gap-3 shadow-lg ${
                  submittingReview ? 'bg-slate-400' : 'bg-slate-900 shadow-slate-900/30'
                }`}
              >
                {submittingReview ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <>
                    <CheckCircle2 size={18} color="white" />
                    <Text className="text-white text-[11px] font-black uppercase tracking-widest">Submit Review</Text>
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
