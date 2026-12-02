import React, { useState } from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';

import { COLORS } from '@/constants/theme';

interface CurrencyInputProps {
  label: string;
  value: number;
  onChangeValue: (amount: number) => void;
  onBlur?: TextInputProps['onBlur'];
  error?: string;
  placeholder?: string;
}

function formatDigitsWithDots(amount: number): string {
  if (!amount || amount <= 0) {
    return '';
  }
  return Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function CurrencyInput({
  label,
  value,
  onChangeValue,
  onBlur,
  error,
  placeholder = '1.500.000',
}: CurrencyInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  const borderColorClass = error
    ? 'border-danger'
    : isFocused
      ? 'border-brand'
      : 'border-borderSubtle';

  const handleChangeText = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '');
    if (!digitsOnly) {
      onChangeValue(0);
      return;
    }
    const parsed = parseInt(digitsOnly, 10);
    onChangeValue(Number.isNaN(parsed) ? 0 : parsed);
  };

  return (
    <View className="w-full">
      <Text className="mb-2 font-medium text-xs tracking-wide text-textSecondary">
        {label}
      </Text>

      <View
        className={`flex-row items-center rounded-2xl border bg-surfaceElevated px-4 ${borderColorClass}`}
        style={{ minHeight: 54 }}
      >
        <Text className="mr-2.5 font-semibold text-[15px] text-brand">
          Rp
        </Text>

        <TextInput
          value={formatDigitsWithDots(value)}
          onChangeText={handleChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur?.(e);
          }}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textMuted}
          keyboardType="number-pad"
          selectionColor={COLORS.brand}
          style={{ fontVariant: ['tabular-nums'] }}
          className="flex-1 py-3.5 font-semibold text-[16px] text-textPrimary"
        />
      </View>

      {error ? (
        <Text className="mt-1.5 font-medium text-xs text-danger">{error}</Text>
      ) : null}
    </View>
  );
}
