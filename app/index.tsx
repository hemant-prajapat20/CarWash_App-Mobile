import React, { useState, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Linking, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { 
  ShieldCheck, Zap, BarChart3, Users, Clock, 
  CreditCard, Bell, Star, UserCheck, TrendingUp,
  CheckCircle2, Globe, LayoutDashboard, Calendar, ArrowRight, Menu, X,
  ShoppingBag, Store, Heart, RefreshCw, AppWindow, MessageCircle, Share2, Link, Mail, Phone, MapPin
} from 'lucide-react-native';

import { StatusBar } from 'react-native';

const { width } = Dimensions.get('window');

export default function LandingPage() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  // Approximate section Y offsets for scrolling
  const sectionOffsets = {
    Home: 0,
    Features: 600,
    Solutions: 1300,
    Statistics: 2000,
    About: 2500,
  };

  const scrollToSection = (sectionName: keyof typeof sectionOffsets) => {
    setIsMenuOpen(false);
    scrollViewRef.current?.scrollTo({
      y: sectionOffsets[sectionName],
      animated: true,
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-900" edges={['top']}>
      <StatusBar barStyle="light-content" />
      {/* NAVBAR */}
      <View className="px-6 py-4 flex-row items-center justify-between bg-slate-900 z-40 relative">
        <View className="flex-row items-center gap-2">
          <Text className="text-xl font-black text-white tracking-tighter italic">CHAKAACHAK</Text>
        </View>
        
        {!isMenuOpen && (
          <TouchableOpacity 
            onPress={() => setIsMenuOpen(true)}
            className="w-10 h-10 items-center justify-center bg-white/10 rounded-2xl border border-white/20"
            activeOpacity={0.7}
          >
            <Menu size={20} color="#ffffff" />
          </TouchableOpacity>
        )}
      </View>

      {/* MOBILE FULL SCREEN MENU */}
      {isMenuOpen && (
        <View className="absolute top-0 left-0 right-0 bottom-0 bg-slate-900/95 z-50 pt-16 px-6">
          <View className="flex-row justify-between items-center mb-10">
            <Text className="text-xl font-black text-white tracking-tighter italic">CHAKAACHAK</Text>
            <TouchableOpacity 
              onPress={() => setIsMenuOpen(false)}
              className="w-10 h-10 items-center justify-center bg-white/10 rounded-2xl border border-white/20"
              activeOpacity={0.7}
            >
              <X size={20} color="#ffffff" />
            </TouchableOpacity>
          </View>
          
          <View className="gap-3 mb-10">
            {(['Home', 'Features', 'Solutions', 'Statistics', 'About'] as const).map((item, i) => (
              <TouchableOpacity 
                key={i} 
                onPress={() => scrollToSection(item)} 
                className="py-5 px-6 rounded-[24px] bg-white/5 border border-white/10"
              >
                <Text className="text-white font-black uppercase tracking-widest text-[12px]">{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View className="flex-row gap-4 mt-auto mb-10">
            <TouchableOpacity 
              onPress={() => { setIsMenuOpen(false); router.push('/(auth)/login'); }}
              className="flex-1 py-4 items-center bg-white/10 rounded-[20px] border border-white/20"
              activeOpacity={0.7}
            >
              <Text className="text-white font-black uppercase tracking-widest text-[11px]">Login</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => { setIsMenuOpen(false); router.push('/(auth)/signup'); }}
              className="flex-1 py-4 items-center bg-blue-600 rounded-[20px] shadow-lg shadow-blue-500/30"
              activeOpacity={0.7}
            >
              <Text className="text-white font-black uppercase tracking-widest text-[11px]">Register</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <ScrollView ref={scrollViewRef} showsVerticalScrollIndicator={false} className="bg-slate-50" bounces={false}>
        {/* HERO SECTION */}
        <View className="px-6 pt-12 pb-20 items-center bg-slate-900 border-b border-slate-800 rounded-b-[40px]">
          <Text className="text-[44px] font-black text-center text-white leading-[50px] tracking-tight mb-6">
            Scale Your Car Wash{'\n'}
            <Text className="text-blue-500">Automatically.</Text>
          </Text>
          
          <Text className="text-slate-400 text-center text-[13px] font-bold leading-relaxed px-4 mb-10">
            The intelligent operating system for modern car wash businesses. Manage bookings, staff, and revenue growth in one centralized dashboard.
          </Text>
          
          <View className="w-full gap-4 mb-12 px-2">
            <TouchableOpacity 
              onPress={() => router.push('/(auth)/signup')}
              className="w-full bg-blue-600 h-14 rounded-[24px] items-center justify-center shadow-lg shadow-blue-500/30 flex-row gap-2"
              activeOpacity={0.8}
            >
              <Text className="text-white font-black text-[11px] uppercase tracking-widest">Get Started Free</Text>
              <ArrowRight size={16} color="white" />
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => router.push('/(auth)/login')}
              className="w-full bg-white/10 border border-white/20 h-14 rounded-[24px] items-center justify-center shadow-sm"
              activeOpacity={0.8}
            >
              <Text className="text-white font-black text-[11px] uppercase tracking-widest">Access Portal</Text>
            </TouchableOpacity>
          </View>

          <View className="flex-row items-center justify-center gap-6">
            <View className="flex-row items-center gap-2 bg-white/5 px-4 py-2 rounded-xl border border-white/10">
              <ShieldCheck size={14} color="#94a3b8" />
              <Text className="font-black text-[9px] text-slate-400 uppercase tracking-widest">ISO Certified</Text>
            </View>
            <View className="flex-row items-center gap-2 bg-white/5 px-4 py-2 rounded-xl border border-white/10">
              <LayoutDashboard size={14} color="#94a3b8" />
              <Text className="font-black text-[9px] text-slate-400 uppercase tracking-widest">99% Uptime</Text>
            </View>
          </View>
        </View>

        {/* FEATURES SECTION */}
        <View className="bg-slate-50 py-16 px-6">
          <View className="items-center mb-10">
            <Text className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] mb-2">Core Platform</Text>
            <Text className="text-3xl font-black text-slate-900 mb-6 tracking-tight text-center">Engineered for Excellence</Text>
            <View className="w-12 h-1.5 bg-blue-600 rounded-full" />
          </View>
          
          <View className="flex-row flex-wrap justify-between">
            {[
              { icon: Calendar, title: 'Smart Bookings', desc: 'Automated slot management with real-time sync.' },
              { icon: Users, title: 'Vendor Portal', desc: 'Powerful tools to manage shops and staff.' },
              { icon: Clock, title: 'Real-time Slots', desc: 'Live status and booking in seconds.' },
              { icon: CreditCard, title: 'Subscriptions', desc: 'Flexible recurring revenue models.' },
              { icon: Bell, title: 'Notifications', desc: 'Instant SMS and Email alerts.' },
              { icon: BarChart3, title: 'Rich Analytics', desc: 'Data-driven insights for operations.' },
              { icon: Star, title: 'Rewards System', desc: 'Integrated loyalty programs.' },
              { icon: UserCheck, title: 'Customer Tracking', desc: 'Complete history and preferences.' },
              { icon: TrendingUp, title: 'Revenue Insights', desc: 'Track your growth with reporting.' }
            ].map(({ icon: Icon, title, desc }, i) => (
              <View key={i} className="w-[48%] bg-white p-5 rounded-[28px] border border-slate-100 shadow-sm mb-4">
                <View className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-2xl items-center justify-center mb-4">
                  <Icon size={20} color="#0f172a" />
                </View>
                <Text className="text-[13px] font-black text-slate-900 mb-1 leading-tight">{title}</Text>
                <Text className="text-[10px] font-bold text-slate-500 leading-relaxed">{desc}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* SOLUTIONS SECTION */}
        <View className="py-16 px-6 bg-white border-y border-slate-100">
          <View className="items-center mb-10">
            <Text className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] mb-2">How It Works</Text>
            <Text className="text-3xl font-black text-slate-900 mb-6 tracking-tight text-center leading-[38px]">Solving Modern Car Wash Challenges</Text>
            <View className="w-12 h-1.5 bg-blue-600 rounded-full" />
          </View>

          <View className="gap-4">
            {[
              { icon: Clock, problem: 'Long Wait Times', solution: 'Instant booking with real-time slot availability sync.' },
              { icon: ShieldCheck, problem: 'Unverified Shops', solution: 'Strict verification process ensures 100% premium service.' },
              { icon: Zap, problem: 'Manual Management', solution: 'Automated staff scheduling and AI-powered reporting.' },
              { icon: CreditCard, problem: 'Payment Friction', solution: 'Secure digital payments and flexible subscription models.' }
            ].map(({ icon: Icon, problem, solution }, i) => (
              <View key={i} className="bg-slate-50 border border-slate-100 p-6 rounded-[32px] mb-2">
                <View className="w-12 h-12 bg-white rounded-2xl shadow-sm border border-slate-100 items-center justify-center mb-5">
                  <Icon size={20} color="#0f172a" />
                </View>
                <Text className="text-[9px] font-black text-rose-500 uppercase tracking-widest mb-1.5">The Problem</Text>
                <Text className="text-lg font-black text-slate-900 mb-5">{problem}</Text>
                
                <View className="pt-5 border-t border-slate-200">
                  <Text className="text-[9px] font-black text-emerald-600 uppercase tracking-widest mb-1.5">Our Solution</Text>
                  <Text className="text-[12px] font-bold text-slate-600 leading-relaxed">{solution}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* STATISTICS SECTION */}
        <View className="py-16 px-6 bg-slate-900">
          <View className="items-center mb-10">
            <Text className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mb-2">Platform Performance</Text>
            <Text className="text-3xl font-black text-white mb-4 tracking-tight text-center">Real-time Global Operations</Text>
            <Text className="text-slate-400 text-[11px] font-bold text-center leading-relaxed">
              Our intelligent ecosystem processes thousands of data points daily, ensuring seamless coordination between vendors and customers while maintaining 99.9% uptime.
            </Text>
          </View>

          <View className="flex-row flex-wrap justify-between gap-y-4">
            {[
              { icon: ShoppingBag, value: '50k+', label: 'Total Bookings', color: '#60a5fa' },
              { icon: Users, value: '12k+', label: 'Active Users', color: '#34d399' },
              { icon: Store, value: '250+', label: 'Active Vendors', color: '#c084fc' },
              { icon: Heart, value: '98%', label: 'Satisfaction', color: '#fb7185' },
              { icon: TrendingUp, value: '+45%', label: 'Revenue Growth', color: '#fbbf24' },
              { icon: RefreshCw, value: '72%', label: 'Repeat Bookings', color: '#818cf8' },
              { icon: BarChart3, value: '$250k', label: 'Monthly Rev', color: '#60a5fa' },
              { icon: AppWindow, value: '8.5k', label: 'Engagement', color: '#94a3b8' },
            ].map(({ icon: Icon, value, label, color }, i) => (
              <View key={i} className="w-[48%] bg-white/5 p-5 rounded-[28px] border border-white/10 items-center">
                <View className="w-12 h-12 bg-white/10 rounded-[20px] items-center justify-center mb-4">
                  <Icon size={20} color={color} />
                </View>
                <Text className="text-xl font-black text-white tracking-tight mb-1">{value}</Text>
                <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">{label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ABOUT SECTION */}
        <View className="py-16 px-6 bg-slate-50 border-b border-slate-100">
          <Text className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] mb-3">Our Mission</Text>
          <Text className="text-3xl font-black text-slate-900 mb-6 leading-[38px] tracking-tight">Empowering the Future{'\n'}of Digital Car Care.</Text>
          <Text className="text-slate-600 font-bold text-[13px] mb-8 leading-relaxed">
            Chakaachak is a leading SaaS provider dedicated to transforming the car wash industry. Our platform bridges the gap between premium vendors and busy customers through data-driven scheduling and automated business intelligence.
          </Text>

          <View className="flex-row flex-wrap justify-between gap-y-4 mb-10">
            {[
              { title: 'Scalable SaaS', desc: 'Enterprise-grade architecture.' },
              { title: 'Customer Trust', desc: 'Secure payments & verified shops.' },
              { title: 'Business Goals', desc: 'Optimize revenue & growth.' },
              { title: 'Verified Shops', desc: 'Highest quality standards.' }
            ].map((item, i) => (
              <View key={i} className="w-[48%] flex-row items-start gap-2">
                <CheckCircle2 size={16} color="#10b981" className="mt-0.5" />
                <View className="flex-1">
                  <Text className="text-[11px] font-black text-slate-900 mb-1">{item.title}</Text>
                  <Text className="text-[9px] font-bold text-slate-500 leading-4">{item.desc}</Text>
                </View>
              </View>
            ))}
          </View>

          <View className="flex-row flex-wrap justify-between gap-y-4">
            <View className="w-[48%] bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm">
              <Text className="text-3xl font-black text-blue-600 mb-2">10+</Text>
              <Text className="text-slate-400 font-black text-[9px] uppercase tracking-widest leading-4">Years Experience</Text>
            </View>
            <View className="w-[48%] bg-blue-600 p-6 rounded-[32px] shadow-lg shadow-blue-500/30 mt-4">
              <Text className="text-3xl font-black text-white mb-2">500+</Text>
              <Text className="text-blue-200 font-black text-[9px] uppercase tracking-widest leading-4">Active Shops</Text>
            </View>
            <View className="w-[48%] bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm -mt-4">
              <Text className="text-3xl font-black text-slate-900 mb-2">99%</Text>
              <Text className="text-slate-400 font-black text-[9px] uppercase tracking-widest leading-4">Service Uptime</Text>
            </View>
            <View className="w-[48%] bg-slate-900 p-6 rounded-[32px] shadow-xl shadow-slate-900/30">
              <Globe color="#3b82f6" size={24} className="mb-4" />
              <Text className="text-white font-black text-[9px] uppercase tracking-widest leading-4">Global Reach</Text>
            </View>
          </View>
        </View>

        {/* FULL FOOTER */}
        <View className="bg-slate-900 pt-16 pb-12 px-6">
          <View className="mb-10">
            <View className="flex-row items-center gap-2 mb-6">
              <Text className="text-xl font-black text-white tracking-tighter italic">CHAKAACHAK</Text>
            </View>
            <Text className="text-slate-400 font-bold text-[11px] leading-relaxed mb-8">
              The intelligent operating system for professional car wash services.
            </Text>
            <View className="flex-row items-center gap-4">
              {[MessageCircle, Share2, Link].map((Icon, i) => (
                <View key={i} className="w-10 h-10 bg-white/5 rounded-[14px] items-center justify-center border border-white/10">
                  <Icon size={16} color="#94a3b8" />
                </View>
              ))}
            </View>
          </View>

          <View className="flex-row justify-between mb-10">
            <View className="flex-1 pr-4">
              <Text className="text-white text-[10px] font-black tracking-widest uppercase mb-5">Platform</Text>
              {['Dashboard', 'Vendor Portal', 'Subscription', 'API Docs'].map((item, i) => (
                <Text key={i} className="text-slate-400 font-bold text-[11px] mb-4">{item}</Text>
              ))}
            </View>
            <View className="flex-1">
              <Text className="text-white text-[10px] font-black tracking-widest uppercase mb-5">Company</Text>
              {['About Us', 'Careers', 'Privacy Policy', 'Terms of Service'].map((item, i) => (
                <Text key={i} className="text-slate-400 font-bold text-[11px] mb-4">{item}</Text>
              ))}
            </View>
          </View>

          <View className="mb-12">
            <Text className="text-white text-[10px] font-black tracking-widest uppercase mb-5">Contact Info</Text>
            <View className="space-y-4">
              <View className="flex-row items-center gap-4">
                <Mail size={16} color="#3b82f6" />
                <Text className="text-slate-400 font-bold text-[11px]">support@chakaachak.saas</Text>
              </View>
              <View className="flex-row items-center gap-4 mt-4">
                <Phone size={16} color="#3b82f6" />
                <Text className="text-slate-400 font-bold text-[11px]">+1 (234) 567-890</Text>
              </View>
              <View className="flex-row items-center gap-4 mt-4">
                <MapPin size={16} color="#3b82f6" />
                <Text className="text-slate-400 font-bold text-[11px]">Silicon Valley, CA</Text>
              </View>
            </View>
          </View>

          <View className="border-t border-white/10 pt-8">
            <Text className="text-slate-500 text-[9px] font-black uppercase tracking-[0.2em] w-full text-center">
              © 2026 Chakaachak SaaS. All rights reserved.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
