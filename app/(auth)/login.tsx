import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Dimensions, StatusBar } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'expo-router';
import { AppDispatch, RootState } from '../../store';
import { login, clearError } from '../../store/authSlice';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Mail, Lock, ArrowLeft, Waves, AlertCircle, LogIn } from 'lucide-react-native';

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
        <View className="h-[38%] px-8 pt-16 flex justify-between pb-10">
          <TouchableOpacity 
            onPress={() => router.replace('/')} 
            className="w-10 h-10 bg-white/10 rounded-full items-center justify-center border border-white/10"
            activeOpacity={0.7}
          >
            <ArrowLeft size={18} color="#ffffff" />
          </TouchableOpacity>

          <View className="mt-auto">
            <View className="w-16 h-16 bg-blue-600 rounded-[20px] items-center justify-center shadow-lg shadow-blue-500/30 mb-6 border border-blue-400/30">
              <Waves color="white" size={32} strokeWidth={2.5} />
            </View>
            <Text className="text-4xl font-black text-white tracking-tight mb-2">Welcome Back</Text>
            <Text className="text-slate-400 text-sm font-medium">Sign in to manage your car care services</Text>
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

            <TouchableOpacity className="items-end mb-10 mt-1" activeOpacity={0.7}>
              <Text className="text-blue-600 text-[11px] font-black uppercase tracking-widest">Forgot Password?</Text>
            </TouchableOpacity>

            <View className="mt-auto">
              <Button 
                title="Sign In Securely"
                onPress={handleLogin}
                isLoading={isLoading}
                icon={<LogIn size={18} color="white" />}
              />
            </View>
          </View>

          <View className="mt-10 items-center flex-row justify-center">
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
