import { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, layout, spacing } from '@/theme/tokens';

type Props = {
  children: ReactNode;
  scroll?: boolean;
  withBottomNav?: boolean;
  withFab?: boolean;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
};

export function ScreenContainer({
  children,
  scroll = true,
  withBottomNav = true,
  withFab = false,
  style,
  contentStyle,
}: Props) {
  const insets = useSafeAreaInsets();
  const bottomPad =
    (withBottomNav ? layout.bottomNavHeight : 0) +
    (withFab ? layout.fabSize + spacing.md : 0) +
    insets.bottom +
    spacing.md;

  const content = (
    <View style={[styles.inner, { paddingBottom: bottomPad }, contentStyle]}>{children}</View>
  );

  if (!scroll) {
    return <View style={[styles.root, style]}>{content}</View>;
  }

  return (
    <ScrollView
      style={[styles.root, style]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {content}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.level0,
  },
  scrollContent: {
    flexGrow: 1,
  },
  inner: {
    paddingHorizontal: spacing.marginMobile,
    paddingTop: spacing.md,
  },
});
