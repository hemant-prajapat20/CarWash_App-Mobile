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
    <View className={`w-full mb-5 ${containerStyle}`}>
      {label && (
        <Text className="text-slate-600 text-[11px] font-bold uppercase tracking-[1px] mb-2 ml-1">
          {label}
        </Text>
      )}
      <View 
        className={`h-14 bg-slate-50/80 border-2 ${
          error ? 'border-red-400 bg-red-50/50' : 
          isFocused ? 'border-blue-500 bg-white' : 'border-slate-100'
        } rounded-2xl px-4 flex-row items-center`}
      >
        {leftIcon && (
          <View className="mr-3 opacity-70">
            {leftIcon}
          </View>
        )}
        
        <TextInput
          className="flex-1 text-slate-900 text-[15px] font-semibold h-full"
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
        <Text className="text-red-500 text-[10px] font-bold mt-1.5 ml-1 uppercase tracking-wider">
          {error}
        </Text>
      )}
    </View>
  );
};
