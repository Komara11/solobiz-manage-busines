import React from 'react';
import { View } from 'react-native';
import { TabList, Tabs, TabSlot, TabTrigger } from 'expo-router/ui';

import { FloatingTabBar } from '@/components/navigation/FloatingTabBar';
import { COLORS } from '@/constants/theme';

export default function TabsLayout() {
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.canvas }}>
      <Tabs style={{ flex: 1 }}>
        <TabSlot />

        <TabList style={{ display: 'none' }}>
          <TabTrigger name="index" href="/" />
          <TabTrigger name="projects" href="/projects" />
          <TabTrigger name="clients" href="/clients" />
          <TabTrigger name="finance" href="/finance" />
          <TabTrigger name="more" href="/more" />
        </TabList>

        <FloatingTabBar />
      </Tabs>
    </View>
  );
}
