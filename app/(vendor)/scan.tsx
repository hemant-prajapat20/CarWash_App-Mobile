import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, Modal, ScrollView , Image } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { QrCode, X, CheckCircle2, AlertTriangle, Play, Calendar, User, Car, ArrowLeft, Menu, Bell } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRouter } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import api from '../../services/api';
import { useSelector } from 'react-redux';
import { HeaderNotificationIcon } from '../../components/HeaderNotificationIcon';

export default function ScanPlanQR() {
  const { user } = useSelector((state: any) => state.auth);
  const { unreadCount } = useSelector((state: any) => state.notifications || { unreadCount: 0 });
  const router = useRouter();
  const navigation = useNavigation();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  // If permission is loading
  if (!permission) {
    return (
      <View className="flex-1 bg-slate-50 items-center justify-center">
        <ActivityIndicator size="large" color="#2563eb" />
        <Text className="mt-4 text-slate-400 font-bold uppercase tracking-widest text-[10px]">Initializing Camera...</Text>
      </View>
    );
  }

  // If permission is not granted
  if (!permission.granted) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center px-8">
        <View className="w-20 h-20 bg-blue-50 rounded-[30px] items-center justify-center mb-6 border border-blue-100">
          <QrCode size={36} color="#2563eb" />
        </View>
        <Text className="text-xl font-black text-slate-900 tracking-tighter mb-2 text-center">Camera Access Required</Text>
        <Text className="text-xs font-semibold text-slate-400 text-center leading-5 mb-8">
          We need your camera permission to scan customers' prepaid subscription QR codes and redeem their washes.
        </Text>
        <TouchableOpacity
          onPress={requestPermission}
          className="bg-blue-600 px-8 py-4 rounded-[20px] shadow-lg shadow-blue-200 active:scale-95"
        >
          <Text className="text-white text-xs font-black uppercase tracking-widest">Enable Camera</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const handleBarcodeScanned = async ({ data }: { data: string }) => {
    if (scanned || loading) return;
    
    setScanned(true);
    setLoading(true);
    setScanError(null);
    setScanResult(null);

    try {
      let tokenValue = data;
      try {
        const parsed = JSON.parse(data);
        if (parsed && parsed.token) {
          tokenValue = parsed.token;
        }
      } catch (e) {
        // Fallback to raw data if not JSON
      }

      const res = await api.post('/plans/vendor/scan', { token: tokenValue });
      if (res.data.success) {
        setScanResult(res.data.data);
      } else {
        throw new Error(res.data.message || 'Verification failed');
      }
    } catch (err: any) {
      console.error('[Scan Error]', err);
      setScanError(err.response?.data?.message || 'Invalid or expired QR code.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setScanned(false);
    setScanResult(null);
    setScanError(null);
  };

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
              <Text className="text-[22px] font-bold text-white tracking-tighter leading-tight">QR Scanner</Text>
              <Text className="text-blue-100 text-[12px] mt-0.5">Redeem Wash Pass</Text>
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
          </View>
        </View>

      <View className="flex-1 justify-center items-center relative bg-black rounded-[40px] overflow-hidden mx-4 mb-4 mt-2">
        {/* Scanner View */}
        {!scanned && (
          <CameraView
            style={StyleSheet.absoluteFillObject}
            facing="back"
            barcodeScannerSettings={{
              barcodeTypes: ['qr'],
            }}
            onBarcodeScanned={handleBarcodeScanned}
          />
        )}

        {/* Framing Guide */}
        {!scanned && (
          <View className="absolute inset-0 items-center justify-center bg-black/40">
            <View className="w-64 h-64 border-4 border-white/80 rounded-[40px] items-center justify-center relative">
              <View className="absolute -top-1 -left-1 w-10 h-10 border-t-4 border-l-4 border-blue-500 rounded-tl-[40px]" />
              <View className="absolute -top-1 -right-1 w-10 h-10 border-t-4 border-r-4 border-blue-500 rounded-tr-[40px]" />
              <View className="absolute -bottom-1 -left-1 w-10 h-10 border-b-4 border-l-4 border-blue-500 rounded-bl-[40px]" />
              <View className="absolute -bottom-1 -right-1 w-10 h-10 border-b-4 border-r-4 border-blue-500 rounded-br-[40px]" />
              
              <Text className="text-white text-[9px] font-black uppercase tracking-widest text-center opacity-80">
                Align QR Code
              </Text>
            </View>
            <Text className="text-white text-[11px] font-bold text-center mt-8 px-10 leading-5 opacity-70">
              Center the customer's subscription QR code inside the box to automatically redeem service.
            </Text>
          </View>
        )}

        {/* Processing State */}
        {loading && (
          <View className="absolute inset-0 bg-slate-950/80 items-center justify-center z-10">
            <ActivityIndicator size="large" color="#2563eb" />
            <Text className="text-white font-black uppercase tracking-widest text-[10px] mt-4">
              Verifying QR Token...
            </Text>
          </View>
        )}
      </View>

      {/* Result Modal */}
      <Modal visible={scanned && !loading} transparent animationType="slide">
        <View className="flex-1 bg-black/60 justify-end">
          <View className="bg-white rounded-t-[40px] px-8 pt-10 pb-12 shadow-2xl h-[75%] justify-between">
            <View className="flex-1">
              <View className="flex-row justify-between items-center mb-8">
                <Text className="text-2xl font-black text-slate-900">Scan Status</Text>
                <TouchableOpacity onPress={handleReset} className="p-3 bg-slate-50 rounded-2xl">
                  <X size={20} color="#0f172a" />
                </TouchableOpacity>
              </View>

              {/* SUCCESS VIEW */}
              {scanResult && (
                <ScrollView showsVerticalScrollIndicator={false} className="flex-1 mb-6">
                  <View className="items-center mb-6">
                    <View className="w-16 h-16 bg-emerald-50 rounded-3xl items-center justify-center mb-4 border border-emerald-100">
                      <CheckCircle2 size={32} color="#10b981" />
                    </View>
                    <Text className="text-lg font-black text-slate-900 text-center">Service Consumed successfully!</Text>
                    <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 text-center">
                      Prepaid Wash Confirmed
                    </Text>
                  </View>

                  <View className="bg-slate-50 border border-slate-100 rounded-[28px] p-6 mb-6">
                    <View className="flex-row justify-between items-center pb-4 border-b border-slate-100 mb-4">
                      <Text className="text-xs font-bold text-slate-500 uppercase tracking-wider">Remaining washes</Text>
                      <Text className="text-base font-black text-blue-600">
                        {scanResult.remainingServices} Washes Left
                      </Text>
                    </View>

                    <View className="flex-row justify-between items-center pb-4 border-b border-slate-100 mb-4">
                      <Text className="text-xs font-bold text-slate-500 uppercase tracking-wider">Package status</Text>
                      <View className="bg-emerald-50 px-2.5 py-1 rounded-lg">
                        <Text className="text-[9px] font-black text-emerald-600 uppercase tracking-wider">
                          {scanResult.status}
                        </Text>
                      </View>
                    </View>

                    {scanResult.booking && (
                      <View className="space-y-4">
                        <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                          Booking Created automatically
                        </Text>

                        {/* Customer */}
                        <View className="flex-row items-center gap-3">
                          <View className="w-8 h-8 bg-white border border-slate-100 rounded-lg items-center justify-center">
                            <User size={14} color="#64748b" />
                          </View>
                          <View>
                            <Text className="text-[8px] font-bold text-slate-400 uppercase tracking-wide">Customer</Text>
                            <Text className="text-xs font-black text-slate-700">Prepaid Plan Holder</Text>
                          </View>
                        </View>

                        {/* Service details */}
                        <View className="flex-row items-center gap-3">
                          <View className="w-8 h-8 bg-white border border-slate-100 rounded-lg items-center justify-center">
                            <Play size={14} color="#10b981" />
                          </View>
                          <View className="flex-1">
                            <Text className="text-[8px] font-bold text-slate-400 uppercase tracking-wide">Assigned Service</Text>
                            <Text className="text-xs font-black text-slate-700" numberOfLines={1}>
                              {scanResult.booking.service?.name}
                            </Text>
                          </View>
                        </View>

                        {/* Vehicle details */}
                        <View className="flex-row items-center gap-3">
                          <View className="w-8 h-8 bg-white border border-slate-100 rounded-lg items-center justify-center">
                            <Car size={14} color="#3b82f6" />
                          </View>
                          <View>
                            <Text className="text-[8px] font-bold text-slate-400 uppercase tracking-wide">Vehicle Details</Text>
                            <Text className="text-xs font-black text-slate-700">
                              {scanResult.booking.vehicle?.make} {scanResult.booking.vehicle?.model}
                            </Text>
                          </View>
                        </View>
                      </View>
                    )}
                  </View>

                  <Text className="text-center text-[10px] font-bold text-slate-400 leading-4">
                    The active prepaid service wash has been consumed. An automatic 'In Progress' booking order has been created.
                  </Text>
                </ScrollView>
              )}

              {/* FAILURE / ERROR VIEW */}
              {scanError && (
                <View className="flex-1 items-center justify-center">
                  <View className="w-16 h-16 bg-rose-50 rounded-3xl items-center justify-center mb-6 border border-rose-100">
                    <AlertTriangle size={32} color="#f43f5e" />
                  </View>
                  <Text className="text-lg font-black text-slate-900 text-center mb-2">QR Code Verification failed</Text>
                  <View className="bg-rose-50 border border-rose-100 rounded-[24px] px-6 py-4 mb-8">
                    <Text className="text-xs font-bold text-rose-700 text-center leading-5">{scanError}</Text>
                  </View>
                  <Text className="text-[10px] font-bold text-slate-400 text-center px-10 leading-4">
                    Please ask the customer to generate a new QR code from their 'My Subscriptions' dashboard.
                  </Text>
                </View>
              )}
            </View>

            {/* Navigation Buttons */}
            <View className="flex-row gap-4 mt-6 justify-center">
              <TouchableOpacity
                onPress={() => router.push('/(vendor)/plans')}
                className="flex-1 h-12 bg-blue-600 rounded-[24px] items-center justify-center shadow-lg"
              >
                <Text className="text-white font-black text-xs uppercase tracking-widest">View Plans</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => router.push('/(vendor)/profile')}
                className="flex-1 h-12 bg-blue-600 rounded-[24px] items-center justify-center shadow-lg"
              >
                <Text className="text-white font-black text-xs uppercase tracking-widest">Vendor Profile</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({});
