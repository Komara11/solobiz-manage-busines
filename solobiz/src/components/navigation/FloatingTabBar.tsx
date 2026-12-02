import React from 'react';
import { Pressable, View } from 'react-native';
import { TabTrigger, TabTriggerSlotProps } from 'expo-router/ui';
import {
  Briefcase,
  Home,
  LayoutGrid,
  LucideIcon,
  Users,
  Wallet,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRAND_GLOW_SHADOW, COLORS } from '@/constants/theme';

interface TabConfig {
  name: string;
  label: string;
  icon: LucideIcon;
}

const TAB_ITEMS: TabConfig[] = [
  { name: 'index', label: 'Beranda', icon: Home },
  { name: 'projects', label: 'Proyek', icon: Briefcase },
  { name: 'clients', label: 'Klien', icon: Users },
  { name: 'finance', label: 'Keuangan', icon: Wallet },
  { name: 'more', label: 'Lainnya', icon: LayoutGrid },
];

interface TabBarButtonProps extends TabTriggerSlotProps {
  label: string;
  icon: LucideIcon;
}

function TabBarButton({
  isFocused,
  label,
  icon: Icon,
  ref: _ref,
  ...pressableProps
}: TabBarButtonProps) {
  return (
    <Pressable
      {...pressableProps}
      accessibilityRole="tab"
      accessibilityState={{ selected: Boolean(isFocused) }}
      accessibilityLabel={label}
      style={{
        flex: 1,
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
      }}
      className={isFocused ? '' : 'active:opacity-70'}
    >
      {isFocused ? (
        <View
          style={[
            {
              width: 46,
              height: 46,
              borderRadius: 23,
              backgroundColor: COLORS.brand,
              alignItems: 'center',
              justifyContent: 'center',
            },
            BRAND_GLOW_SHADOW,
          ]}
        >
          <Icon size={21} color="#FFFFFF" strokeWidth={2.2} />
        </View>
      ) : (
        <Icon size={21} color="#7E7E8A" strokeWidth={1.9} />
      )}
    </Pressable>
  );
}

/**
 * Symmetrical floating dark pill bottom navigation bar with glowing active
 * ember-orange orb, aligned cleanly with the reference UI.
 */
export function FloatingTabBar() {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, 14);

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 20,
        right: 20,
        bottom: bottomOffset,
        zIndex: 40,
      }}
    >
      <View
        style={{
          height: 64,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#141419',
          borderRadius: 32,
          borderWidth: 1,
          borderColor: '#25252E',
          paddingHorizontal: 8,
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: 12 },
          shadowOpacity: 0.55,
          shadowRadius: 24,
          elevation: 16,
        }}
      >
        {TAB_ITEMS.map((item) => (
          <TabTrigger key={item.name} name={item.name} asChild>
            <TabBarButton label={item.label} icon={item.icon} />
          </TabTrigger>
        ))}
      </View>
    </View>
  );
}
