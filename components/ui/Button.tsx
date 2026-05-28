import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, View } from 'react-native';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'outline';
  isLoading?: boolean;
  disabled?: boolean;
  className?: string;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  isLoading = false,
  disabled = false,
  className = '',
  icon
}) => {
  const getContainerStyles = () => {
    switch (variant) {
      case 'secondary': return 'bg-slate-100 border border-slate-200';
      case 'danger': return 'bg-rose-600 shadow-md shadow-rose-200';
      case 'outline': return 'bg-transparent border-2 border-slate-200';
      default: return 'bg-slate-900 shadow-lg shadow-slate-900/30';
    }
  };

  const getTextStyles = () => {
    switch (variant) {
      case 'secondary': return 'text-slate-900';
      case 'outline': return 'text-slate-700';
      default: return 'text-white';
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      disabled={disabled || isLoading}
      className={`h-[56px] rounded-[24px] flex-row items-center justify-center px-6 transition-all ${getContainerStyles()} ${disabled ? 'opacity-50' : ''} ${className}`}
    >
      {isLoading ? (
        <ActivityIndicator color={variant === 'secondary' || variant === 'outline' ? '#0f172a' : '#ffffff'} />
      ) : (
        <View className="flex-row items-center gap-2">
          {icon}
          <Text className={`text-[12px] font-black tracking-widest uppercase ${getTextStyles()}`}>
            {title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};
