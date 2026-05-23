import { useRouter } from 'expo-router';
import { AlertCircle, ArrowLeft, Lock, LogIn, Mail, Waves } from 'lucide-react-native';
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

  const handleLogin = async () => {
    if (!email || !password) return;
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
      <ScrollView
        contentContainerStyle={{ minHeight: height }}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Top Dark Section */}
        <View className="px-8 pt-16 pb-10">
          <View className="flex-row justify-between items-start mb-2">
            <View className="flex-1 pr-4">
              <Text className="text-4xl font-black text-white tracking-tight mb-2">Welcome Back</Text>
              <Text className="text-slate-400 text-sm font-medium leading-relaxed">Sign in to manage your car care services</Text>
            </View>

            <View className="w-16 h-16 bg-blue-600 rounded-[20px] items-center justify-center shadow-lg shadow-blue-500/30 border border-blue-400/30">
              <Waves color="white" size={32} strokeWidth={2.5} />
            </View>
          </View>
        </View>

        {/* Bottom White Card */}
        <View className="flex-1 bg-white rounded-t-[40px] px-8 pt-20 pb-12 shadow-2xl">
          {error && (
            <View className="bg-red-50 border border-red-100 p-4 rounded-2xl mb-8 flex-row items-center gap-3">
              <AlertCircle size={18} color="#dc2626" />
              <Text className="text-red-600 text-xs font-bold uppercase tracking-widest flex-1">{error}</Text>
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
            />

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

            <TouchableOpacity className="items-end mb-6 mt-1" activeOpacity={0.7}>
              <Text className="text-blue-600 text-[11px] font-black uppercase tracking-widest">Forgot Password?</Text>
            </TouchableOpacity>

            <View className="mt-4 gap-4">
              <Button
                title="Sign In Securely"
                onPress={handleLogin}
                isLoading={isLoading}
                icon={<LogIn size={18} color="white" />}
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

          <View className="mt-2 items-center flex-row justify-center pb-10">
            <Text className="text-slate-500 text-xs font-semibold">New to Chakachak? </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/signup')} activeOpacity={0.7} className="py-2">
              <Text className="text-blue-600 text-xs font-bold uppercase tracking-wider">Create Account</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
