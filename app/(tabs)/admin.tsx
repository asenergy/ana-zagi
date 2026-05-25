import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MobileTopBar } from '@/components/ui/MobileTopBar';
import { Card } from '@/components/ui/Card';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import { colors, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

export default function AdminConsoleScreen() {
  const router = useRouter();

  const actions = [
    { label: 'Verification Queue', icon: 'verified-user' as const, href: '/(tabs)/verification' },
    { label: 'Site Inventory', icon: 'inventory-2' as const, href: '/site-inventory' },
    { label: 'All Projects', icon: 'construction' as const, href: '/(tabs)/projects' },
    { label: 'Find Contractors', icon: 'groups' as const, href: '/find-contractors' },
  ];

  return (
    <View style={styles.root}>
      <MobileTopBar title="Command Center" />
      <ScreenContainer>
        <Text style={styles.title}>Admin Command Center</Text>
        <Text style={styles.subtitle}>Platform overview and moderation tools</Text>

        <View style={styles.metrics}>
          <MetricCard label="Active Projects" value="12" />
          <MetricCard label="Pending Verifications" value="2" />
        </View>

        {actions.map((action) => (
          <Pressable
            key={action.label}
            onPress={() => router.push(action.href as never)}
            accessibilityRole="button"
            accessibilityLabel={action.label}
          >
            <Card style={styles.actionCard}>
              <MaterialIcon name={action.icon} size={24} color={colors.secondary} />
              <Text style={styles.actionLabel}>{action.label}</Text>
              <MaterialIcon name="chevron-right" size={20} color={colors.onSurfaceVariant} />
            </Card>
          </Pressable>
        ))}
      </ScreenContainer>
    </View>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <Card style={styles.metric}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.level0 },
  title: { ...textStyles.headlineMdMobile, color: colors.onSurface, marginBottom: spacing.xs },
  subtitle: { ...textStyles.bodyMd, color: colors.onSurfaceVariant, marginBottom: spacing.lg },
  metrics: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg },
  metric: { flex: 1, alignItems: 'center' },
  metricValue: { ...textStyles.displayLg, color: colors.primaryContainer, fontSize: 28 },
  metricLabel: { ...textStyles.labelMd, color: colors.onSurfaceVariant, textAlign: 'center' },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  actionLabel: { ...textStyles.bodyLg, color: colors.onSurface, flex: 1, fontWeight: '600' },
});
