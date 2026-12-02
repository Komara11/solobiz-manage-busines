import React from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  Text,
  View,
} from 'react-native';

import { BRAND_GLOW_SHADOW, COLORS } from '@/constants/theme';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'brand';
  icon?: React.ReactNode;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Konfirmasi',
  cancelLabel = 'Batal',
  tone = 'brand',
  icon,
  loading = false,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const isDanger = tone === 'danger';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        if (!loading) onCancel();
      }}
    >
      <View className="flex-1 items-center justify-center bg-black/75 px-6">
        {/* Tap outside to cancel */}
        <Pressable
          onPress={() => {
            if (!loading) onCancel();
          }}
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
          }}
        />

        <View
          className="w-full max-w-[340px] items-center rounded-[28px] border border-borderSubtle bg-surface p-6"
          style={{
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 16 },
            shadowOpacity: 0.55,
            shadowRadius: 28,
            elevation: 20,
          }}
        >
          {icon ? (
            <View
              className={`h-14 w-14 items-center justify-center rounded-full border ${
                isDanger ? 'border-danger/30' : 'border-brand/30'
              }`}
              style={{
                backgroundColor: isDanger
                  ? COLORS.dangerMuted
                  : COLORS.brandMuted,
              }}
            >
              {icon}
            </View>
          ) : null}

          <Text
            className={`${
              icon ? 'mt-4' : ''
            } text-center font-bold text-[18px] text-textPrimary`}
          >
            {title}
          </Text>

          <Text className="mt-2 text-center font-sans text-[13px] leading-5 text-textSecondary">
            {message}
          </Text>

          <View className="mt-6 w-full flex-row gap-3">
            <Pressable
              onPress={onCancel}
              disabled={loading}
              accessibilityRole="button"
              className="flex-1 items-center justify-center rounded-full border border-borderSubtle bg-surfaceElevated py-3.5 active:opacity-80"
            >
              <Text className="font-semibold text-[14px] text-textSecondary">
                {cancelLabel}
              </Text>
            </Pressable>

            <Pressable
              onPress={onConfirm}
              disabled={loading}
              accessibilityRole="button"
              className={`flex-1 items-center justify-center rounded-full py-3.5 ${
                isDanger ? 'bg-danger' : 'bg-brand'
              } ${loading ? 'opacity-70' : 'active:opacity-90'}`}
              style={!isDanger && !loading ? BRAND_GLOW_SHADOW : undefined}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text className="font-semibold text-[14px] text-white">
                  {confirmLabel}
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
