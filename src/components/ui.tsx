import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import type { Theme } from '../theme';

export function Card({
  theme,
  style,
  children,
  onPress,
}: {
  theme: Theme;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderRadius: theme.radius.lg },
        pressed && { opacity: 0.85 },
        style,
      ]}
    >
      {children}
    </Pressable>
  );
}

export function SectionTitle({
  theme,
  title,
  subtitle,
  right,
}: {
  theme: Theme;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.sectionHead}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.sectionSub, { color: theme.colors.textMuted }]}>{subtitle}</Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

export function Chip({
  theme,
  label,
  color,
  active,
  onPress,
  icon,
}: {
  theme: Theme;
  label: string;
  color?: string;
  active?: boolean;
  onPress?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  const bg = active ? color ?? theme.colors.primary : theme.colors.surfaceAlt;
  const fg = active ? '#fff' : theme.colors.textMuted;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        { backgroundColor: bg, borderRadius: theme.radius.pill, opacity: pressed ? 0.8 : 1 },
      ]}
    >
      {icon ? <Ionicons name={icon} size={14} color={fg} style={{ marginRight: 6 }} /> : null}
      <Text style={[styles.chipText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function IconButton({
  theme,
  icon,
  onPress,
  size = 22,
  color,
  bg,
  style,
  accessibilityLabel,
}: {
  theme: Theme;
  icon: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  size?: number;
  color?: string;
  bg?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconBtn,
        { backgroundColor: bg ?? 'transparent', borderRadius: theme.radius.md, opacity: pressed ? 0.6 : 1 },
        style,
      ]}
    >
      <Ionicons name={icon} size={size} color={color ?? theme.colors.text} />
    </Pressable>
  );
}

export function ProgressBar({
  theme,
  value,
  color,
  height = 8,
}: {
  theme: Theme;
  value: number; // 0..1
  color?: string;
  height?: number;
}) {
  return (
    <View style={[styles.track, { backgroundColor: theme.colors.track, height, borderRadius: height }]} accessibilityRole="progressbar">
      <View
        style={{
          width: `${Math.max(0, Math.min(1, value)) * 100}%`,
          backgroundColor: color ?? theme.colors.primary,
          height,
          borderRadius: height,
        }}
      />
    </View>
  );
}

export function Fab({ theme, onPress, icon = 'add' }: { theme: Theme; onPress: () => void; icon?: keyof typeof Ionicons.glyphMap }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="New task"
      style={({ pressed }) => [
        styles.fab,
        { backgroundColor: theme.colors.primary, borderRadius: theme.radius.pill, transform: [{ scale: pressed ? 0.94 : 1 }] },
        theme.shadow,
      ]}
    >
      <Ionicons name={icon} size={28} color={theme.colors.onPrimary} />
    </Pressable>
  );
}

export function EmptyState({
  theme,
  icon = 'sparkles-outline',
  title,
  message,
  action,
}: {
  theme: Theme;
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  message?: string;
  action?: React.ReactNode;
}) {
  return (
    <View style={styles.empty}>
      <View style={[styles.emptyIcon, { backgroundColor: theme.colors.primarySoft }]}>
        <Ionicons name={icon} size={30} color={theme.colors.primary} />
      </View>
      <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>{title}</Text>
      {message ? <Text style={[styles.emptyMsg, { color: theme.colors.textMuted }]}>{message}</Text> : null}
      {action}
    </View>
  );
}

export function Spinner({ theme, size = 'large' }: { theme: Theme; size?: 'small' | 'large' }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size={size} color={theme.colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 4,
  },
  sectionTitle: { fontSize: 20, fontWeight: '800', letterSpacing: -0.3 },
  sectionSub: { fontSize: 13, marginTop: 2 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginRight: 8,
  },
  chipText: { fontSize: 13, fontWeight: '600' },
  iconBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  track: { width: '100%', overflow: 'hidden' },
  fab: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: { alignItems: 'center', justifyContent: 'center', paddingVertical: 48, paddingHorizontal: 24 },
  emptyIcon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  emptyTitle: { fontSize: 17, fontWeight: '700', textAlign: 'center' },
  emptyMsg: { fontSize: 13.5, textAlign: 'center', marginTop: 6, lineHeight: 19 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
