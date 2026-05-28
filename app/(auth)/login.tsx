import { useRouter } from 'expo-router';
import { AlertCircle, ArrowLeft, Lock, LogIn, Mail } from 'lucide-react-native';
import React, { useState } from 'react';
import { Dimensions, KeyboardAvoidingView, Platform, ScrollView, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { AppDispatch, RootState } from '../../store';
import { clearError, login } from '../../store/authSlice';

const { height } = Dimensions.get('window');

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { isLoading, error } = useSelector((state: RootState) => state.auth);

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const isFormValid = email.length > 0 && password.length > 0 && isValidEmail;

  const handleLogin = async () => {
    if (!isFormValid) return;
    const resultAction = await dispatch(login({ email, password }));
    if (login.fulfilled.match(resultAction)) {
      // Navigation is handled by RootLayout's useEffect based on role
    }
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
          <Text className="text-4xl font-black text-white tracking-tight mb-2">Welcome Back</Text>
          <Text className="text-slate-400 text-sm font-bold leading-relaxed">Sign in to access your dashboard.</Text>
        </View>

        {/* Premium White Card */}
        <View className="flex-1 bg-white rounded-t-[40px] px-8 pt-12 pb-12 shadow-2xl">
          {error && (
            <View className="bg-rose-50 border border-rose-100 p-5 rounded-[20px] mb-8 flex-row items-center gap-3 shadow-sm">
              <AlertCircle size={18} color="#e11d48" />
              <Text className="text-rose-600 text-[10px] font-black uppercase tracking-widest flex-1 leading-5">{error}</Text>
            </View>
          )}

          <View className="flex-1">
            <Input
              label="Email Address"
              placeholder="name@example.com"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (error) dispatch(clearError());
              }}
              autoCapitalize="none"
              keyboardType="email-address"
              leftIcon={<Mail size={20} color="#94a3b8" />}
              error={email.length > 0 && !isValidEmail ? "Please enter a valid email address" : undefined}
            />

            <View className="mb-2">
              <Input
                label="Password"
                placeholder="••••••••"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (error) dispatch(clearError());
                }}
                isPassword
                leftIcon={<Lock size={20} color="#94a3b8" />}
              />
            </View>

            <View className="mt-8 gap-4">
              <Button
                title="Sign In Securely"
                onPress={handleLogin}
                isLoading={isLoading}
                disabled={!isFormValid}
                icon={<LogIn size={18} color="white" />}
              />
            </View>
          </View>

          <View className="mt-10 items-center flex-row justify-center pb-10">
            <Text className="text-slate-500 text-[11px] font-black uppercase tracking-widest">New to Chakaachak? </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/signup')} activeOpacity={0.7} className="py-2 px-1">
              <Text className="text-blue-600 text-[11px] font-black uppercase tracking-widest">Create Account</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
