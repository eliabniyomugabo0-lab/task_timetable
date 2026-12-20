import { Stack } from 'expo-router';
import React from 'react';
import { AppShell } from '../../components/AppShell';

export default function AppGroupLayout() {
  return (
    <AppShell>
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
    </AppShell>
  );
}
