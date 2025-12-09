/**
 * ============================================
 * DARK FANTASY LAYOUT – ARENA OF BRICKS
 * ============================================
 * STYLE: Lava Red • Demon Black • Blood Glow
 * ============================================
 */

import { Tabs } from 'expo-router';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/use-color-scheme';

// 🎨 WARNA DARK FANTASY
const ARENA_COLORS = {
  tabBarBackground: '#0A0A0A',           // Hitam pekat
  tabBarBorder: '#2A0000',               // Merah gelap gelap
  activeTint: '#ffbd09ff',                 // Lava merah terang
  inactiveTint: '#663333',               // Merah kusam
  glowShadow: 'rgba(255,0,0,0.4)',       // Shadow merah
};

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        // 🌟 Warna aktif: Lava merah
        tabBarActiveTintColor: ARENA_COLORS.activeTint,

        // 🌑 Warna pasif: Merah kusam
        tabBarInactiveTintColor: ARENA_COLORS.inactiveTint,

        // 🎮 Tampilan bar bawah
        tabBarStyle: {
          backgroundColor: ARENA_COLORS.tabBarBackground,
          borderTopWidth: 2,
          borderTopColor: ARENA_COLORS.tabBarBorder,
          elevation: 15,
          shadowColor: ARENA_COLORS.glowShadow,
          shadowOpacity: 0.7,
          shadowRadius: 8,
        },

        headerShown: false,
        tabBarButton: HapticTab,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Arena',
          tabBarIcon: ({ color }) => (
            <Ionicons name="flame" size={28} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="settings"
        options={{
          title: 'Pengaturan',
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="slider.horizontal.3" color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="leaderboard"
        options={{
          title: 'Leaderboard',
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="chart.bar.fill" color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="person.fill" color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="info"
        options={{
          title: 'Info',
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="info.circle.fill" color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
