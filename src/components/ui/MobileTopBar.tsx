import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { MaterialIcon } from './MaterialIcon';
import { useMenuOptional } from '@/contexts/MenuContext';
import { colors, layout, shadows, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

type Props = {
  title?: string;
  showMenu?: boolean;
  showBack?: boolean;
  onMenuPress?: () => void;
  onBackPress?: () => void;
  onNotificationsPress?: () => void;
  rightAction?: React.ReactNode;
};

export function MobileTopBar({
  title = 'A.N.A Zagi',
  showMenu = true,
  showBack = false,
  onMenuPress,
  onBackPress,
  onNotificationsPress,
  rightAction,
}: Props) {
  const insets = useSafeAreaInsets();
  const menu = useMenuOptional();

  const handleMenuPress = () => {
    if (onMenuPress) {
      onMenuPress();
    } else {
      menu?.openMenu();
    }
  };

  const handleNotificationsPress = () => {
    if (onNotificationsPress) {
      onNotificationsPress();
    } else {
      Alert.alert('Notifications', 'Notification center will be available in a future update.');
    }
  };

  return (
    <View style={[styles.wrapper, { paddingTop: insets.top }, shadows.card]}>
      <BlurView intensity={80} tint="light" style={styles.blur}>
        <View style={styles.row}>
          {showBack ? (
            <Pressable
              onPress={onBackPress}
              style={styles.iconBtn}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              hitSlop={8}
            >
              <MaterialIcon name="arrow-back" size={24} color={colors.onSurfaceVariant} />
            </Pressable>
          ) : showMenu ? (
            <Pressable
              onPress={handleMenuPress}
              style={styles.iconBtn}
              accessibilityRole="button"
              accessibilityLabel="Open menu"
              hitSlop={8}
            >
              <MaterialIcon name="menu" size={24} color={colors.onSurfaceVariant} />
            </Pressable>
          ) : (
            <View style={styles.iconBtn} />
          )}
          <Text style={styles.title}>{title}</Text>
          {rightAction ?? (
            <Pressable
              onPress={handleNotificationsPress}
              style={styles.iconBtn}
              accessibilityRole="button"
              accessibilityLabel="Notifications"
              hitSlop={8}
            >
              <MaterialIcon name="notifications-none" size={24} color={colors.onSurfaceVariant} />
            </Pressable>
          )}
        </View>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: 'rgba(249,249,249,0.8)',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.outlineVariant,
  },
  blur: {
    height: layout.topBarHeight,
    justifyContent: 'center',
    paddingHorizontal: spacing.marginMobile,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    ...textStyles.headlineMdMobile,
    color: colors.primary,
    fontWeight: '700',
  },
  iconBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
  },
});
