import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useResponsive } from '../hooks/useResponsive';
import { useTheme } from '../theme';

export type TabKey = 'today' | 'tasks' | 'timetable' | 'stats' | 'settings';

interface NavItem {
  key: TabKey;
  label: string;
  href: '/' | '/tasks' | '/timetable' | '/stats' | '/settings';
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
}

const NAV: NavItem[] = [
  { key: 'today', label: 'Today', href: '/', icon: 'today-outline', activeIcon: 'today' },
  { key: 'tasks', label: 'Tasks', href: '/tasks', icon: 'checkbox-outline', activeIcon: 'checkbox' },
  { key: 'timetable', label: 'Schedule', href: '/timetable', icon: 'time-outline', activeIcon: 'time' },
  { key: 'stats', label: 'Insights', href: '/stats', icon: 'stats-chart-outline', activeIcon: 'stats-chart' },
  { key: 'settings', label: 'Settings', href: '/settings', icon: 'settings-outline', activeIcon: 'settings' },
];

function activeFromPath(pathname: string): TabKey {
  if (pathname.startsWith('/tasks')) return 'tasks';
  if (pathname.startsWith('/timetable')) return 'timetable';
  if (pathname.startsWith('/stats')) return 'stats';
  if (pathname.startsWith('/settings')) return 'settings';
  return 'today';
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  const { isWide } = useResponsive();
  const pathname = usePathname();
  const active = activeFromPath(pathname);
  const insets = useSafeAreaInsets();

  const go = (item: NavItem) => {
    if (active === item.key) return;
    router.replace(item.href as any);
  };

  const brand = (
    <View style={styles.brand}>
      <View style={[styles.logo, { backgroundColor: theme.colors.primary }]}>
        <Ionicons name="calendar" size={20} color={theme.colors.onPrimary} />
      </View>
      <View>
        <Text style={[styles.brandName, { color: theme.colors.text }]}>Timetable</Text>
        <Text style={[styles.brandSub, { color: theme.colors.textMuted }]}>Daily Tasks</Text>
      </View>
    </View>
  );

  if (isWide) {
    return (
      <View style={[styles.root, { backgroundColor: theme.colors.bg }]}>
        <View
          style={[
            styles.sidebar,
            {
              backgroundColor: theme.colors.surface,
              borderRightColor: theme.colors.border,
              paddingTop: Math.max(insets.top, 16),
              paddingBottom: Math.max(insets.bottom, 16),
            },
          ]}
        >
          {brand}
          <View style={styles.sideNav}>
            {NAV.map((item) => {
              const on = active === item.key;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => go(item)}
                  style={({ pressed }) => [
                    styles.sideItem,
                    {
                      backgroundColor: on ? theme.colors.primarySoft : pressed ? theme.colors.surfaceAlt : 'transparent',
                      borderRadius: theme.radius.md,
                    },
                  ]}
                >
                  <Ionicons
                    name={on ? item.activeIcon : item.icon}
                    size={20}
                    color={on ? theme.colors.primary : theme.colors.textMuted}
                  />
                  <Text
                    style={[
                      styles.sideLabel,
                      { color: on ? theme.colors.primary : theme.colors.textMuted, fontWeight: on ? '700' : '600' },
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Pressable
            onPress={() => router.push('/task/new')}
            style={({ pressed }) => [
              styles.sideNew,
              { backgroundColor: theme.colors.primary, borderRadius: theme.radius.md, opacity: pressed ? 0.9 : 1 },
            ]}
          >
            <Ionicons name="add" size={20} color={theme.colors.onPrimary} />
            <Text style={[styles.sideNewText, { color: theme.colors.onPrimary }]}>New task</Text>
          </Pressable>
        </View>
        <View style={styles.content}>{children}</View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.bg }]}>
      <View style={styles.content}>{children}</View>
      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: theme.colors.surface,
            borderTopColor: theme.colors.border,
            paddingBottom: Math.max(insets.bottom, 8),
            paddingTop: 8,
          },
        ]}
      >
        {NAV.map((item) => {
          const on = active === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => go(item)}
              style={({ pressed }) => [styles.bottomItem, { opacity: pressed ? 0.6 : 1 }]}
            >
              <Ionicons name={on ? item.activeIcon : item.icon} size={22} color={on ? theme.colors.primary : theme.colors.textFaint} />
              <Text style={[styles.bottomLabel, { color: on ? theme.colors.primary : theme.colors.textFaint }]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row' },
  content: { flex: 1 },
  sidebar: {
    width: 244,
    borderRightWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    justifyContent: 'space-between',
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 6, marginBottom: 22 },
  logo: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  brandName: { fontSize: 16, fontWeight: '800', letterSpacing: -0.3 },
  brandSub: { fontSize: 11.5, fontWeight: '600', marginTop: 1 },
  sideNav: { gap: 4, flex: 1 },
  sideItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, paddingVertical: 11 },
  sideLabel: { fontSize: 14.5 },
  sideNew: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 13, marginTop: 10 },
  sideNewText: { fontSize: 14.5, fontWeight: '700' },
  bottomBar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    ...Platform.select({ web: { boxShadow: '0 -1px 0 rgba(0,0,0,0.02)' } } as any),
  },
  bottomItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, paddingVertical: 4 },
  bottomLabel: { fontSize: 10.5, fontWeight: '600' },
});
