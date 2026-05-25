import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useRouter } from 'expo-router';
import { MaterialIcon } from './MaterialIcon';
import { lightImpact } from '@/lib/haptics';
import { colors, layout, radii, shadows, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

export type TabKey = 'home' | 'projects' | 'calculator' | 'profile' | 'messages' | 'admin';

type TabItem = {
  key: TabKey;
  label: string;
  icon: keyof typeof import('@expo/vector-icons').MaterialIcons.glyphMap;
  routeName: string;
};

const CLIENT_TABS: TabItem[] = [
  { key: 'home', label: 'Home', icon: 'dashboard', routeName: 'home' },
  { key: 'projects', label: 'Projects', icon: 'construction', routeName: 'projects' },
  { key: 'calculator', label: 'Calculator', icon: 'calculate', routeName: 'calculator' },
  { key: 'profile', label: 'Profile', icon: 'person', routeName: 'profile' },
];

const CONTRACTOR_TABS: TabItem[] = [
  { key: 'home', label: 'Home', icon: 'dashboard', routeName: 'contractor' },
  { key: 'projects', label: 'Projects', icon: 'construction', routeName: 'projects' },
  { key: 'messages', label: 'Messages', icon: 'chat', routeName: 'messages' },
  { key: 'profile', label: 'Profile', icon: 'person', routeName: 'profile' },
];

const ADMIN_TABS: TabItem[] = [
  { key: 'admin', label: 'Admin', icon: 'admin-panel-settings', routeName: 'admin' },
  { key: 'projects', label: 'Verify', icon: 'verified-user', routeName: 'verification' },
  { key: 'profile', label: 'Profile', icon: 'person', routeName: 'admin-profile' },
];

type Props = Partial<BottomTabBarProps> & {
  variant?: 'client' | 'contractor' | 'admin';
};

export function MobileBottomNav({ state, navigation, variant = 'client' }: Props) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const embeddedInTabs = Boolean(state && navigation);
  const tabs =
    variant === 'admin' ? ADMIN_TABS : variant === 'contractor' ? CONTRACTOR_TABS : CLIENT_TABS;

  const isActive = (tab: TabItem) => {
    if (state) {
      return state.routes[state.index]?.name === tab.routeName;
    }
    return false;
  };

  const onTabPress = async (tab: TabItem) => {
    await lightImpact();
    if (navigation && state) {
      const route = state.routes.find((r) => r.name === tab.routeName);
      const event = navigation.emit({
        type: 'tabPress',
        target: route?.key,
        canPreventDefault: true,
      });
      if (!event.defaultPrevented) {
        navigation.navigate(tab.routeName);
      }
      return;
    }
    router.replace(`/(tabs)/${tab.routeName}` as never);
  };

  return (
    <View
      style={[
        styles.container,
        embeddedInTabs ? styles.containerEmbedded : styles.containerOverlay,
        shadows.bottomNav,
        { paddingBottom: Math.max(insets.bottom, spacing.sm) },
      ]}
      accessibilityRole="tablist"
    >
      {tabs.map((tab) => {
        const active = isActive(tab);
        return (
          <Pressable
            key={tab.key}
            onPress={() => onTabPress(tab)}
            style={[styles.tab, active && styles.tabActive]}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: active }}
          >
            <MaterialIcon
              name={tab.icon}
              size={24}
              color={active ? colors.onPrimaryContainer : colors.onSecondary}
            />
            <Text style={[styles.label, active && styles.labelActive]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: colors.secondary,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.sm,
    minHeight: layout.bottomNavHeight,
  },
  containerEmbedded: {
    width: '100%',
  },
  containerOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 50,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    minHeight: 48,
    maxWidth: 96,
  },
  tabActive: {
    backgroundColor: colors.primaryContainer,
    borderRadius: radii.full,
  },
  label: {
    ...textStyles.labelMd,
    color: colors.onSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  labelActive: {
    color: colors.onPrimaryContainer,
  },
});
