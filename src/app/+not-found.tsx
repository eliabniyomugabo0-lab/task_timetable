import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';

export default function NotFound() {
  const theme = useTheme();
  return (
    <View style={[styles.root, { backgroundColor: theme.colors.bg }]}>
      <Ionicons name="compass-outline" size={48} color={theme.colors.textFaint} />
      <Text style={[styles.title, { color: theme.colors.text }]}>Page not found</Text>
      <Pressable onPress={() => router.replace('/')} style={[styles.btn, { backgroundColor: theme.colors.primary, borderRadius: 999 }]}>
        <Text style={{ color: theme.colors.onPrimary, fontWeight: '700' }}>Back to Today</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  title: { fontSize: 18, fontWeight: '800' },
  btn: { paddingHorizontal: 20, paddingVertical: 12 },
});
