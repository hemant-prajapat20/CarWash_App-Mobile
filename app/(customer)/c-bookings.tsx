import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, RefreshControl, Image, Modal, TextInput } from 'react-native';
import { Calendar, Clock, MapPin, ChevronRight, Menu, AlertCircle, FileText, Star, X } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import api from '../../services/api';
import { useRouter } from 'expo-router';
import { DrawerActions, useNavigation } from '@react-navigation/native';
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
        <View className="px-2 py-1 rounded-md bg-slate-100">
          <Text className="text-[9px] font-bold uppercase tracking-widest text-slate-500">Expired</Text>
        </View>
      );
    }
    let bg = 'bg-slate-50', text = 'text-slate-400';
    if (status === 'Completed') { bg = 'bg-emerald-50'; text = 'text-emerald-600'; }
    if (status === 'Pending') { bg = 'bg-slate-50'; text = 'text-slate-400'; }
    if (status === 'In Progress') { bg = 'bg-indigo-50'; text = 'text-indigo-600'; }
    if (status === 'Confirmed') { bg = 'bg-blue-50'; text = 'text-blue-600'; }
    if (status === 'Cancelled') { bg = 'bg-rose-50'; text = 'text-rose-500'; }

    return (
      <View className={`${bg} px-2 py-1 rounded-md`}>
        <Text className={`${text} text-[9px] font-bold uppercase tracking-widest`}>{status}</Text>
      </View>
    );
  };

  const renderBooking = ({ item }: { item: any }) => {
    const nowIST = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    const currentISTDateStr = nowIST.getFullYear() + '-' + String(nowIST.getMonth() + 1).padStart(2, '0') + '-' + String(nowIST.getDate()).padStart(2, '0');
    const bookingDateStr = item.slot?.date ? new Date(item.slot.date).toISOString().split('T')[0] : '';
    const isExpired = !!(!item.isPlanPurchase && bookingDateStr && bookingDateStr < currentISTDateStr && ['Pending', 'Confirmed'].includes(item.status));

    return (
      <TouchableOpacity 
        activeOpacity={0.8}
        className={`bg-white border rounded-2xl p-4 shadow-sm mx-4 mb-3 ${isExpired ? "border-slate-100 opacity-70" : "border-slate-100"}`}
      >
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-row items-center gap-3 flex-1 pr-2">
            <View className="w-10 h-10 bg-slate-50 rounded-xl items-center justify-center shrink-0">
              <Calendar size={18} color="#94a3b8" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-bold text-slate-900 leading-tight" numberOfLines={1}>{item.vendor?.companyName}</Text>
              <Text className="text-[11px] font-medium text-slate-400 mt-0.5" numberOfLines={1}>{item.service?.name}</Text>
            </View>
          </View>
          <StatusBadge status={item.status} isExpired={isExpired} />
        </View>

        <View className="flex-row items-center justify-between pt-4 border-t border-slate-50">
          <View className="flex-row items-center gap-4">
            <View className="flex-row items-center gap-1.5">
              <Clock size={12} color="#94a3b8" />
              <Text className="text-[11px] font-bold text-slate-500">{new Date(item.slot?.date).toLocaleDateString()} • {item.slot?.time}</Text>
            </View>
            <Text className="text-[11px] font-bold text-blue-600">₹{item.totalAmount}</Text>
          </View>
          
          <View className="flex-row items-center gap-2">
            {item.status === 'Completed' && (
              <TouchableOpacity 
                onPress={(e) => {
                  setSelectedBookingForReview(item);
                }}
                className="p-2 bg-blue-600 rounded-lg shadow-sm"
              >
                <Star size={12} color="white" fill="white" />
              </TouchableOpacity>
            )}
            {item.status !== 'Pending' && item.status !== 'Cancelled' && (
              <TouchableOpacity 
                onPress={() => router.push(`/invoice/${item._id}` as any)}
                className="p-2 bg-slate-50 border border-slate-100 rounded-lg"
              >
                <FileText size={12} color="#64748b" />
              </TouchableOpacity>
            )}
            <ChevronRight size={16} color="#cbd5e1" />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-blue-600" edges={['top']}>
      {/* Top Navbar */}
      <View className="bg-blue-600 pt-2 pb-3 px-4 flex-row justify-between items-center z-10 shadow-sm shadow-blue-900/20">
        <View className="flex-row items-center gap-3">
          <TouchableOpacity 
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
            className="w-10 h-10 items-center justify-center rounded-xl bg-white/10"
          >
            <Menu size={20} color="#ffffff" />
          </TouchableOpacity>
          <Text className="text-lg font-black text-white tracking-tighter">My Bookings</Text>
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

      <View className="bg-slate-50 flex-1">
        {loading && !refreshing ? (
          <View className="flex-1 items-center justify-center">
             <ActivityIndicator color="#2563eb" size="large" />
             <Text className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-4">Retrieving Orders...</Text>
          </View>
        ) : (
          <FlatList 
            data={[...bookings].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())}
            renderItem={renderBooking}
            keyExtractor={(item: any) => item._id}
            contentContainerStyle={{ paddingBottom: 40 }}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListHeaderComponent={
              <View className="px-5 pt-6 pb-4">
                <Text className="text-[15px] font-bold text-slate-900 tracking-tight">Booking History</Text>
                <Text className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Track your service status</Text>
              </View>
            }
            ListEmptyComponent={
              <View className="flex-1 items-center justify-center pt-10 px-10">
                 <View className="mb-2 opacity-20">
                    <AlertCircle size={32} color="#64748b" />
                 </View>
                 <Text className="text-slate-300 text-[10px] font-bold uppercase tracking-widest text-center leading-4">
                    No bookings found
                 </Text>
              </View>
            }
          />
        )}
      </View>

      {/* Review Modal */}
      <Modal visible={selectedBookingForReview !== null} animationType="fade" transparent={true}>
        <View className="flex-1 bg-black/40 justify-center px-4">
          <View className="bg-white rounded-[24px] shadow-2xl border border-slate-100 overflow-hidden w-full max-w-md self-center">
            <View className="flex-row items-center justify-between px-6 pt-6 pb-4 border-b border-slate-100">
              <View>
                <Text className="text-base font-black text-slate-900">Rate & Review</Text>
                <Text className="text-xs text-slate-400 mt-0.5">Share your wash experience with {selectedBookingForReview?.vendor?.companyName}</Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedBookingForReview(null)} className="p-1.5 rounded-lg bg-slate-50">
                <X size={16} color="#64748b" />
              </TouchableOpacity>
            </View>

            <View className="p-6">
              <View className="items-center mb-5">
                <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Select Rating Stars</Text>
                <View className="flex-row gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <TouchableOpacity key={star} onPress={() => setReviewRating(star)} className="p-1">
                      <Star size={32} color={star <= reviewRating ? "#f59e0b" : "#e2e8f0"} fill={star <= reviewRating ? "#f59e0b" : "transparent"} />
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View className="mb-5">
                <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Write Review Feedback</Text>
                <TextInput
                  value={reviewComment}
                  onChangeText={setReviewComment}
                  placeholder="Describe your service quality, speed, and worker behavior..."
                  multiline
                  numberOfLines={4}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-semibold text-slate-700 h-24"
                  textAlignVertical="top"
                />
                {reviewError ? <Text className="text-[10px] text-rose-500 font-bold mt-1.5">{reviewError}</Text> : null}
              </View>

              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={() => setSelectedBookingForReview(null)}
                  className="flex-1 py-3 items-center justify-center border border-slate-200 rounded-xl"
                >
                  <Text className="text-xs font-bold text-slate-400 uppercase tracking-widest">Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleReviewSubmit}
                  disabled={submittingReview}
                  className="flex-[2] py-3 bg-blue-600 items-center justify-center rounded-xl shadow-lg shadow-blue-100 flex-row gap-2"
                >
                  {submittingReview ? (
                    <>
                      <ActivityIndicator size="small" color="white" />
                      <Text className="text-white text-xs font-bold uppercase tracking-widest">Submitting...</Text>
                    </>
                  ) : (
                    <Text className="text-white text-xs font-bold uppercase tracking-widest">Submit Review</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
