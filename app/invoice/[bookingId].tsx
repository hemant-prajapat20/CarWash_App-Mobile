import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Share, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { 
  Printer, Share2, CheckCircle2, 
  MapPin, Phone, Mail, Waves, ShieldCheck,
  ArrowLeft, AlertCircle, ChevronLeft, Droplets
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../../services/api';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

export default function InvoiceScreen() {
  const { bookingId } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getBackPath = () => {
    if (!user) return '/';
    if (user.role === 'vendor') return '/(vendor)/dashboard';
    return '/(customer)/search';
  };

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const res = await api.get(`/payment/invoice/${bookingId}`);
        if (res.data.success) {
          setData(res.data.data);
        } else {
          setError('Failed to load invoice');
        }
      } catch (err: any) {
        setError(err.response?.data?.message || 'Error fetching invoice');
      } finally {
        setLoading(false);
      }
    };

    if (bookingId) fetchInvoice();
  }, [bookingId]);

  const handleShare = async () => {
    try {
      const message = `Chakaachak Invoice: ${data.invoiceNo}\nTotal: ₹${data.grandTotal}\nService: ${data.service?.name}`;
      await Share.share({
        message,
        title: `Invoice ${data.invoiceNo}`,
      });
    } catch (error) {
      console.log(error);
    }
  };

  if (loading) return (
    <View className="flex-1 bg-slate-900 items-center justify-center">
      <ActivityIndicator size="large" color="#3b82f6" />
      <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-4">Authenticating Receipt...</Text>
    </View>
  );

  if (error || !data) return (
    <View className="flex-1 bg-[#f8fafc] items-center justify-center p-6 text-center">
      <View className="w-20 h-20 bg-rose-50 border border-rose-100 rounded-[24px] items-center justify-center mb-6 shadow-sm">
        <AlertCircle size={36} color="#ef4444" />
      </View>
      <Text className="text-2xl font-black text-slate-900 mb-2 tracking-tight">Invoice Not Found</Text>
      <Text className="text-xs font-bold text-slate-500 mb-8 text-center leading-5">{error || 'The requested invoice could not be retrieved from the server.'}</Text>
      <TouchableOpacity 
        onPress={() => router.back()}
        className="px-8 py-4 bg-slate-900 rounded-[20px] shadow-lg shadow-slate-900/30"
      >
        <Text className="text-white text-[11px] font-black uppercase tracking-widest">Return Back</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-slate-900" edges={['top']}>
      {/* Premium Midnight Header */}
      <View className="bg-slate-900 pt-2 pb-8 px-6 z-10 rounded-b-[40px] shadow-xl shadow-slate-900/50 flex-row justify-between items-center">
        <TouchableOpacity 
          onPress={() => router.back()}
          className="w-10 h-10 bg-white/10 items-center justify-center rounded-2xl border border-white/20"
        >
          <ChevronLeft size={20} color="#ffffff" />
        </TouchableOpacity>
        
        <View className="flex-1 px-4 items-center">
          <Text className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-0.5">Billing & Payments</Text>
          <Text className="text-lg font-black text-white tracking-tight">Digital Invoice</Text>
        </View>

        <TouchableOpacity 
          onPress={handleShare}
          className="w-10 h-10 bg-white/10 items-center justify-center rounded-2xl border border-white/20"
        >
          <Share2 size={18} color="#ffffff" />
        </TouchableOpacity>
      </View>

      <View className="flex-1 bg-[#f8fafc] -mt-10 pt-16">
        <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
          <View className="px-6 pb-12 pt-2">
            
            <View className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden">
              {/* Branded Header */}
              <View className="bg-slate-900 p-8 items-center relative overflow-hidden">
                <View className="absolute -top-12 -right-12 w-40 h-40 bg-white/5 rounded-full" />
                <View className="absolute -bottom-10 -left-10 w-32 h-32 bg-blue-500/10 rounded-full" />

                <View className="w-14 h-14 bg-white/10 rounded-[20px] items-center justify-center border border-white/20 mb-4 backdrop-blur-md">
                  <Droplets size={26} color="white" />
                </View>
                <Text className="text-2xl font-black text-white tracking-tighter">CHAKAACHAK</Text>
                <Text className="text-[9px] font-black text-blue-400 uppercase tracking-[0.3em] mt-1">Premium Auto Care</Text>
                
                <View className="mt-8 items-center bg-white/10 px-8 py-4 rounded-[24px] border border-white/10 backdrop-blur-sm">
                  <Text className="text-[10px] font-black text-white/50 uppercase tracking-widest mb-1.5">Amount Paid</Text>
                  <Text className="text-4xl font-black text-white tracking-tighter">₹{data.grandTotal}</Text>
                </View>
              </View>

              <View className="p-6">
                {/* Meta Info */}
                <View className="flex-row justify-between items-center mb-8 pb-6 border-b border-slate-50">
                  <View>
                    <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Invoice No</Text>
                    <Text className="text-[14px] font-black text-slate-900 tracking-tight">{data.invoiceNo}</Text>
                  </View>
                  <View className="items-end">
                    <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Date</Text>
                    <Text className="text-[13px] font-black text-slate-700">{new Date(data.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</Text>
                  </View>
                </View>

                {/* Billing Grid */}
                <View className="space-y-4 mb-8 gap-3">
                  <View className="bg-slate-50 p-5 rounded-[24px] border border-slate-100 shadow-sm">
                    <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Customer Details</Text>
                    <Text className="text-sm font-black text-slate-900 mb-1">{data.customer?.fullName}</Text>
                    <View className="flex-row items-center gap-1.5">
                      <Phone size={12} color="#64748b" />
                      <Text className="text-[11px] font-bold text-slate-500">{data.customer?.phone}</Text>
                    </View>
                  </View>

                  <View className="bg-white p-5 rounded-[24px] border-2 border-slate-100 shadow-sm">
                    <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Service Center</Text>
                    <Text className="text-sm font-black text-slate-900 mb-1">{data.vendor?.companyName}</Text>
                    <View className="flex-row items-start gap-1.5">
                      <MapPin size={12} color="#64748b" className="mt-0.5" />
                      <Text className="text-[11px] font-bold text-slate-500 flex-1 leading-4">{data.vendor?.businessLocation}</Text>
                    </View>
                  </View>
                </View>

                {/* Service Items */}
                <View className="mb-8">
                  <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Service Breakdown</Text>
                  <View className="border border-slate-100 rounded-[24px] overflow-hidden shadow-sm">
                    <View className="bg-slate-50 px-5 py-4 border-b border-slate-100 flex-row justify-between">
                      <Text className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Item</Text>
                      <Text className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Total</Text>
                    </View>
                    <View className="p-5 flex-row justify-between items-center bg-white">
                      <View className="flex-1 pr-4">
                        <Text className="text-[13px] font-black text-slate-900 uppercase tracking-tight mb-1">{data.service?.name}</Text>
                        <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Maintenance Services (9987)</Text>
                      </View>
                      <Text className="text-base font-black text-slate-900">₹{data.taxableAmount}</Text>
                    </View>
                  </View>
                </View>

                {/* Totals Card */}
                <View className="bg-slate-900 p-6 rounded-[28px] shadow-lg shadow-slate-900/20">
                  <View className="flex-row justify-between items-center mb-3">
                    <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Subtotal (Net)</Text>
                    <Text className="text-[11px] font-black text-white tracking-widest">₹{data.taxableAmount}</Text>
                  </View>
                  <View className="flex-row justify-between items-center mb-4">
                    <Text className="text-[10px] font-black text-blue-400 uppercase tracking-widest">GST Total (18%)</Text>
                    <Text className="text-[11px] font-black text-blue-400 tracking-widest">₹{(data.cgst + data.sgst).toFixed(2)}</Text>
                  </View>
                  <View className="h-0.5 bg-white/10 my-1 rounded-full" />
                  <View className="flex-row justify-between items-center mt-3">
                    <Text className="text-xs font-black text-white uppercase tracking-widest">Grand Total</Text>
                    <Text className="text-2xl font-black text-white tracking-tighter">₹{data.grandTotal}</Text>
                  </View>
                </View>

                {/* Verification Footer */}
                <View className="mt-8 pt-6 border-t border-slate-100 flex-row items-center justify-center gap-2">
                   <ShieldCheck size={16} color="#10b981" />
                   <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest">E-Invoice Verified • Chakaachak Secure</Text>
                </View>
              </View>
            </View>

          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
