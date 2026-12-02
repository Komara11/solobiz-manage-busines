import React, { ComponentRef, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { COLORS } from '@/constants/theme';

interface OtpInputProps {
  value: string;
  onChange: (next: string) => void;
  length?: number;
  error?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
}

export function OtpInput({
  value,
  onChange,
  length = 6,
  error = false,
  disabled = false,
  autoFocus = true,
}: OtpInputProps) {
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [isFocused, setIsFocused] = useState(false);

  const sanitized = value.replace(/\D/g, '').slice(0, length);
  const activeIndex = Math.min(sanitized.length, length - 1);

  const handleChangeText = (text: string) => {
    const next = text.replace(/\D/g, '').slice(0, length);
    onChange(next);
  };

  const handlePress = () => {
    if (!disabled) {
      inputRef.current?.focus();
    }
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      accessibilityLabel={`Masukkan ${length} digit kode OTP`}
      style={styles.container}
    >
      <View style={styles.row} pointerEvents="none">
        {Array.from({ length }).map((_, index) => {
          const digit = sanitized[index] ?? '';
          const isCurrent = isFocused && index === activeIndex && !disabled;
          const isFilled = digit.length > 0;

          const borderColor = error
            ? COLORS.danger
            : isCurrent
              ? COLORS.brand
              : isFilled
                ? 'rgba(242, 92, 25, 0.55)'
                : COLORS.borderSubtle;

          const backgroundColor = isCurrent
            ? 'rgba(242, 92, 25, 0.12)'
            : COLORS.surfaceElevated;

          return (
            <View
              key={index}
              style={[
                styles.box,
                {
                  borderColor,
                  backgroundColor,
                  opacity: disabled ? 0.6 : 1,
                },
              ]}
            >
              {isFilled ? (
                <Text style={styles.digit}>{digit}</Text>
              ) : isCurrent ? (
                <View style={styles.cursor} />
              ) : (
                <View style={styles.placeholderDot} />
              )}
            </View>
          );
        })}
      </View>

      <TextInput
        ref={inputRef}
        value={sanitized}
        onChangeText={handleChangeText}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={length}
        autoFocus={autoFocus}
        editable={!disabled}
        caretHidden
        selection={{ start: sanitized.length, end: sanitized.length }}
        style={styles.hiddenInput}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  box: {
    flex: 1,
    height: 56,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digit: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textPrimary,
    includeFontPadding: false,
  },
  cursor: {
    width: 2,
    height: 22,
    borderRadius: 1,
    backgroundColor: COLORS.brand,
  },
  placeholderDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.textMuted,
    opacity: 0.45,
  },
  hiddenInput: {
    position: 'absolute',
    inset: 0,
    opacity: 0.015,
    color: 'transparent',
    backgroundColor: 'transparent',
    fontSize: 16,
  },
});
