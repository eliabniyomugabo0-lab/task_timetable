import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useResponsive } from '../hooks/useResponsive';
import type { Theme } from '../theme';

/**
 * Screen container: applies background, top safe-area inset and centers a
 * max-width column on large screens. The navigation chrome (sidebar / bottom
 * bar) is rendered by the app shell, so this only handles the content area.
 */
export function Screen({
  theme,
  children,
  style,
  insetTop = true,
  scrollPad = 16,
}: {
  theme: Theme;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  insetTop?: boolean;
  scrollPad?: number;
}) {
  const insets = useSafeAreaInsets();
  const { contentMaxWidth } = useResponsive();
  return (
    <View
      style={[
        styles.root,
        { backgroundColor: theme.colors.bg, paddingTop: insetTop ? insets.top : 0 },
        style,
      ]}
    >
      <View style={{ width: '100%', maxWidth: contentMaxWidth, flex: 1, alignSelf: 'center', paddingHorizontal: scrollPad }}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
