import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MobileTopBar } from '@/components/ui/MobileTopBar';
import { Card } from '@/components/ui/Card';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import { useAuthStore } from '@/stores/authStore';
import { colors, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

/** Admin profile / settings — aligned to admin_profile_settings PNG */
export default function AdminProfileScreen() {
  const router = useRouter();
  const { displayName, signOut } = useAuthStore();

  const settings = [
    { label: 'Notifications', icon: 'notifications' as const },
    { label: 'Security', icon: 'security' as const },
    { label: 'Platform Settings', icon: 'settings' as const },
  ];

  return (
    <View style={styles.root}>
      <MobileTopBar title="Settings" showMenu={false} />
      <ScreenContainer>
        <Card style={styles.profile}>
          <View style={styles.avatar}>
            <MaterialIcon name="admin-panel-settings" size={36} color={colors.onSecondary} />
          </View>
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.role}>SITE ADMIN</Text>
        </Card>

        {settings.map((item) => (
          <Pressable
            key={item.label}
            style={styles.row}
            accessibilityRole="button"
            accessibilityLabel={item.label}
          >
            <MaterialIcon name={item.icon} size={22} color={colors.secondary} />
            <Text style={styles.rowLabel}>{item.label}</Text>
            <MaterialIcon name="chevron-right" size={20} color={colors.onSurfaceVariant} />
          </Pressable>
        ))}

        <Pressable
          style={styles.row}
          onPress={() => router.push('/legal')}
          accessibilityRole="button"
          accessibilityLabel="Legal and privacy"
        >
          <MaterialIcon name="gavel" size={22} color={colors.secondary} />
          <Text style={styles.rowLabel}>Legal & Privacy</Text>
          <MaterialIcon name="chevron-right" size={20} color={colors.onSurfaceVariant} />
        </Pressable>

        <PrimaryButton
          label="Sign Out"
          onPress={() => signOut()}
          style={{ marginTop: spacing.xl }}
        />
      </ScreenContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.level0 },
  profile: { alignItems: 'center', marginBottom: spacing.lg },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  name: { ...textStyles.headlineSm, color: colors.onSurface },
  role: { ...textStyles.labelLg, color: colors.primary, marginTop: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceContainerLowest,
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.sm,
    minHeight: 48,
  },
  rowLabel: { ...textStyles.bodyLg, color: colors.onSurface, flex: 1 },
});
