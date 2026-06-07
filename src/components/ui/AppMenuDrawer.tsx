import { useEffect, useRef } from 'react';
import {
  Alert,
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcon } from './MaterialIcon';
import { useMenu } from '@/contexts/MenuContext';
import { useAuthStore } from '@/stores/authStore';
import { homeForRole } from '@/lib/navigation';
import { lightImpact } from '@/lib/haptics';
import { colors, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

type MenuItem = {
  label: string;
  icon: keyof typeof import('@expo/vector-icons').MaterialIcons.glyphMap;
  href?: Href;
  onPress?: () => void;
};

const DRAWER_WIDTH = 300;

export function AppMenuDrawer() {
  const { isOpen, closeMenu } = useMenu();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const role = useAuthStore((s) => s.role);
  const displayName = useAuthStore((s) => s.displayName);
  const slide = useRef(new Animated.Value(-DRAWER_WIDTH)).current;

  useEffect(() => {
    Animated.timing(slide, {
      toValue: isOpen ? 0 : -DRAWER_WIDTH,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [isOpen, slide]);

  const navigate = async (href: Href) => {
    await lightImpact();
    closeMenu();
    router.push(href);
  };

  const showNotifications = () => {
    closeMenu();
    Alert.alert('Notifications', 'Notification center will be available in a future update.');
  };

  const homeHref = homeForRole(role);

  const common: MenuItem[] = [
    { label: 'Dashboard', icon: 'dashboard', href: homeHref },
    {
      label: 'Projects',
      icon: 'folder',
      href: role === 'admin' ? '/(tabs)/projects' : '/(tabs)/projects',
    },
    {
      label: 'Profile',
      icon: 'person',
      href:
        role === 'admin'
          ? '/(tabs)/admin-profile'
          : role === 'contractor'
            ? '/(tabs)/profile'
            : '/(tabs)/profile',
    },
    {
      label: 'Notifications',
      icon: 'notifications-none',
      onPress: showNotifications,
    },
    {
      label: 'Help & Support',
      icon: 'help-outline',
      onPress: () => {
        closeMenu();
        Alert.alert('Help & Support', 'Contact support at help@anazagi.com');
      },
    },
    { label: 'Legal & Privacy', icon: 'gavel', href: '/legal' },
  ];

  const roleItems: MenuItem[] =
    role === 'client'
      ? [
          { label: 'Find Contractors', icon: 'engineering', href: '/find-contractors' },
          { label: 'Material Calculator', icon: 'calculate', href: '/(tabs)/calculator' },
          { label: 'Site Inventory', icon: 'inventory-2', href: '/site-inventory' },
        ]
      : role === 'contractor'
        ? [
            { label: 'Edit Profile', icon: 'edit', href: '/edit-contractor-profile' },
            { label: 'Portfolio', icon: 'work', href: '/portfolio' },
            { label: 'Messages', icon: 'chat', href: '/(tabs)/messages' },
          ]
        : role === 'admin'
          ? [
              { label: 'Verification Queue', icon: 'verified-user', href: '/(tabs)/verification' },
              { label: 'Admin Settings', icon: 'settings', href: '/(tabs)/admin-profile' },
            ]
          : [];

  const items = [...common.slice(0, 2), ...roleItems, ...common.slice(2)];

  return (
    <Modal visible={isOpen} transparent animationType="none" onRequestClose={closeMenu}>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={closeMenu} accessibilityLabel="Close menu" />
        <Animated.View
          style={[
            styles.drawer,
            { paddingTop: insets.top + spacing.md, transform: [{ translateX: slide }] },
          ]}
        >
          <View style={styles.header}>
            <Text style={styles.brand}>A.N.A Zagi</Text>
            <Text style={styles.userName}>{displayName}</Text>
            {role ? (
              <Text style={styles.role}>{role.charAt(0).toUpperCase() + role.slice(1)}</Text>
            ) : null}
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            {items.map((item) => (
              <Pressable
                key={item.label}
                style={styles.menuRow}
                onPress={() => {
                  if (item.onPress) {
                    void lightImpact();
                    item.onPress();
                  } else if (item.href) {
                    void navigate(item.href);
                  }
                }}
                accessibilityRole="button"
                accessibilityLabel={item.label}
              >
                <MaterialIcon name={item.icon} size={22} color={colors.secondary} />
                <Text style={styles.menuLabel}>{item.label}</Text>
                <MaterialIcon name="chevron-right" size={20} color={colors.onSurfaceVariant} />
              </Pressable>
            ))}
          </ScrollView>
          <Pressable style={styles.closeRow} onPress={closeMenu}>
            <MaterialIcon name="close" size={22} color={colors.onSurfaceVariant} />
            <Text style={styles.closeLabel}>Close menu</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, flexDirection: 'row' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  drawer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: DRAWER_WIDTH,
    backgroundColor: colors.surfaceContainerLowest,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: colors.outlineVariant,
    paddingHorizontal: spacing.md,
  },
  header: {
    marginBottom: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.outlineVariant,
  },
  brand: { ...textStyles.headlineMdMobile, color: colors.primary, fontWeight: '700' },
  userName: { ...textStyles.titleLg, color: colors.onSurface, marginTop: spacing.sm },
  role: { ...textStyles.labelMd, color: colors.onSurfaceVariant, marginTop: 4 },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.surfaceContainer,
  },
  menuLabel: { ...textStyles.bodyMd, color: colors.onSurface, flex: 1 },
  closeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
    paddingVertical: spacing.md,
  },
  closeLabel: { ...textStyles.bodyMd, color: colors.onSurfaceVariant },
});
