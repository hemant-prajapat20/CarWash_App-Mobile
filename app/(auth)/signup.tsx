import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Dimensions, StatusBar } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'expo-router';
import { AppDispatch, RootState } from '../../store';
import { register, clearError } from '../../store/authSlice';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { UserPlus, ArrowLeft, Mail, Phone, Lock, User, AlertCircle } from 'lucide-react-native';

const { height } = Dimensions.get('window');

export default function SignupScreen() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
  });
  
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { isLoading, error } = useSelector((state: RootState) => state.auth);

  const handleSignup = async () => {
    if (!formData.email || !formData.password || !formData.fullName) return;
    const resultAction = await dispatch(register(formData));
    if (register.fulfilled.match(resultAction)) {
      // Auto-redirection handled by RootLayout
    }
  };

  const updateForm = (key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
    if (error) dispatch(clearError());
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-slate-900"
    >
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
      <ScrollView 
        contentContainerStyle={{ minHeight: height }}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Top Dark Section */}
        <View className="px-8 pt-16 pb-8">
          <View className="flex-row justify-between items-start mb-6">
            <View className="flex-1 pr-4">
              <Text className="text-3xl font-black text-white tracking-tight mb-2">Create Account</Text>
              <Text className="text-slate-400 text-sm font-medium leading-relaxed">Join the Chakachak network today</Text>
            </View>

            <View className="w-12 h-12 bg-blue-600 rounded-2xl items-center justify-center shadow-lg shadow-blue-500/30 border border-blue-400/30">
              <UserPlus color="white" size={24} />
            </View>
          </View>
        </View>

        {/* Bottom White Card */}
        <View className="flex-1 bg-white rounded-t-[40px] px-8 pt-10 pb-12 shadow-2xl">
          {error && (
            <View className="bg-red-50 border border-red-100 p-4 rounded-2xl mb-8 flex-row items-center gap-3">
              <AlertCircle size={18} color="#dc2626" />
              <Text className="text-red-600 text-xs font-bold uppercase tracking-widest flex-1">{error}</Text>
            </View>
          )}

          <View className="flex-1">
            <Input 
              label="Full Name"
              placeholder="John Doe"
              value={formData.fullName}
              onChangeText={(text) => updateForm('fullName', text)}
              leftIcon={<User size={20} color="#94a3b8" />}
            />
            
            <Input 
              label="Email Address"
              placeholder="name@example.com"
              value={formData.email}
              onChangeText={(text) => updateForm('email', text)}
              autoCapitalize="none"
              keyboardType="email-address"
              leftIcon={<Mail size={20} color="#94a3b8" />}
            />

            <Input 
              label="Phone Number"
              placeholder="+91 98765 43210"
              value={formData.phone}
              onChangeText={(text) => updateForm('phone', text)}
              keyboardType="phone-pad"
              leftIcon={<Phone size={20} color="#94a3b8" />}
            />
            
            <Input 
              label="Password"
              placeholder="••••••••"
              value={formData.password}
              onChangeText={(text) => updateForm('password', text)}
              isPassword
              leftIcon={<Lock size={20} color="#94a3b8" />}
            />

            <View className="flex-row items-center flex-wrap mb-8 mt-2 px-1">
              <Text className="text-slate-500 text-[11px] font-semibold leading-5">
                By signing up, you agree to our{' '}
              </Text>
              <TouchableOpacity activeOpacity={0.7}>
                <Text className="text-blue-600 text-[11px] font-bold">Terms of Service</Text>
              </TouchableOpacity>
              <Text className="text-slate-500 text-[11px] font-semibold leading-5"> and </Text>
              <TouchableOpacity activeOpacity={0.7}>
                <Text className="text-blue-600 text-[11px] font-bold">Privacy Policy</Text>
              </TouchableOpacity>
            </View>

            <View className="mt-auto gap-3">
              <Button 
                title="Create Secure Account"
                onPress={handleSignup}
                isLoading={isLoading}
                icon={<UserPlus size={18} color="white" />}
              />
              <TouchableOpacity 
                onPress={() => router.replace('/')}
                className="self-center py-3.5 px-6 bg-slate-100 rounded-xl flex-row items-center gap-2 border border-slate-200"
                activeOpacity={0.7}
              >
                <ArrowLeft size={16} color="#0f172a" />
                <Text className="text-slate-900 font-bold text-[11px] uppercase tracking-widest">Back to Home</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View className="mt-8 items-center flex-row justify-center">
            <Text className="text-slate-500 text-xs font-semibold">Already have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/login')} activeOpacity={0.7} className="py-2">
              <Text className="text-blue-600 text-xs font-bold uppercase tracking-wider">Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
