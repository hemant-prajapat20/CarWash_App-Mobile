import React, { useState } from 'react';
import { View, Text, TextInput, TextInputProps, TouchableOpacity } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: string;
  leftIcon?: React.ReactNode;
  isPassword?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  containerStyle = '',
  leftIcon,
  isPassword,
  secureTextEntry,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isSecure = isPassword || secureTextEntry;
  const shouldHideText = isSecure && !showPassword;

  return (
    <View className={`w-full mb-6 ${containerStyle}`}>
      {label && (
        <Text className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-2 ml-1">
          {label}
        </Text>
      )}
      <View 
        className={`h-14 bg-slate-50 border-2 ${
          error ? 'border-rose-400 bg-rose-50/50' : 
          isFocused ? 'border-slate-900 bg-white shadow-sm' : 'border-slate-100/80'
        } rounded-[20px] px-4 flex-row items-center transition-all`}
      >
        {leftIcon && (
          <View className="mr-3 opacity-70">
            {leftIcon}
          </View>
        )}
        
        <TextInput
          className="flex-1 text-slate-900 text-[14px] font-bold h-full"
          placeholderTextColor="#94a3b8"
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          secureTextEntry={shouldHideText}
          {...props}
        />

        {isSecure && (
          <TouchableOpacity 
            onPress={() => setShowPassword(!showPassword)}
            className="p-2 -mr-2 opacity-70"
            activeOpacity={0.7}
          >
            {showPassword ? (
              <EyeOff size={18} color="#64748b" />
            ) : (
              <Eye size={18} color="#64748b" />
            )}
          </TouchableOpacity>
        )}
      </View>
      {error && (
        <Text className="text-rose-500 text-[9px] font-black mt-2 ml-1 uppercase tracking-widest">
          {error}
        </Text>
      )}
    </View>
  );
};
