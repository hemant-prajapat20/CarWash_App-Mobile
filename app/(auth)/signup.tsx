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

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
  const isValidPhone = formData.phone.length === 10;
  const isFormValid = formData.fullName.length > 0 && isValidPhone && formData.password.length > 0 && isValidEmail;

  const handleSignup = async () => {
    if (!isFormValid) return;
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
      
      {/* Top Navigation */}
      <View className="px-6 pt-16 pb-2 flex-row items-center justify-between">
        <TouchableOpacity 
          onPress={() => router.replace('/')}
          className="w-10 h-10 items-center justify-center bg-white/10 rounded-xl border border-white/20"
          activeOpacity={0.7}
        >
          <ArrowLeft size={20} color="#ffffff" />
        </TouchableOpacity>
        <Text className="text-lg font-black text-white tracking-tighter italic">CHAKAACHAK</Text>
      </View>

      <ScrollView 
        contentContainerStyle={{ minHeight: height - 100 }}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Premium Dark Section */}
        <View className="px-8 pt-8 pb-10">
          <Text className="text-4xl font-black text-white tracking-tight mb-2">Create Profile</Text>
          <Text className="text-slate-400 text-sm font-bold leading-relaxed">Join the premium car care network today.</Text>
        </View>

        {/* Premium White Card */}
        <View className="flex-1 bg-white rounded-t-[40px] px-8 pt-10 pb-12 shadow-2xl">
          {error && (
            <View className="bg-rose-50 border border-rose-100 p-5 rounded-[20px] mb-8 flex-row items-center gap-3 shadow-sm">
              <AlertCircle size={18} color="#e11d48" />
              <Text className="text-rose-600 text-[10px] font-black uppercase tracking-widest flex-1 leading-5">{error}</Text>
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
              error={formData.email.length > 0 && !isValidEmail ? "Please enter a valid email address" : undefined}
            />

            <Input 
              label="Phone Number"
              placeholder="9876543210"
              value={formData.phone}
              onChangeText={(text) => {
                const numericText = text.replace(/[^0-9]/g, '');
                updateForm('phone', numericText);
              }}
              keyboardType="number-pad"
              maxLength={10}
              leftIcon={<Phone size={20} color="#94a3b8" />}
              error={formData.phone.length > 0 && formData.phone.length < 10 ? "Phone number must be 10 digits" : undefined}
            />
            
            <View className="mb-2">
              <Input 
                label="Password"
                placeholder="••••••••"
                value={formData.password}
                onChangeText={(text) => updateForm('password', text)}
                isPassword
                leftIcon={<Lock size={20} color="#94a3b8" />}
              />
            </View>

            <View className="mt-8 gap-3">
              <Button 
                title="Create Secure Account"
                onPress={handleSignup}
                isLoading={isLoading}
                disabled={!isFormValid}
                icon={<UserPlus size={18} color="white" />}
              />
            </View>
          </View>

          <View className="mt-10 items-center flex-row justify-center pb-8">
            <Text className="text-slate-500 text-[11px] font-black uppercase tracking-widest">Already have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/login')} activeOpacity={0.7} className="py-2 px-1">
              <Text className="text-blue-600 text-[11px] font-black uppercase tracking-widest">Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
