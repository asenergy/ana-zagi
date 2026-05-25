import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MobileTopBar } from '@/components/ui/MobileTopBar';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import { ContractorProfileHub } from '@/components/contractor/ContractorProfileHub';
import { useMyProjects } from '@/hooks/useMyProjects';
import { useProjectStore } from '@/stores/projectStore';
import { useAuthStore } from '@/stores/authStore';
import { useContractorProfileStore } from '@/stores/contractorProfileStore';
import { colors, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

/** Contractor home — profile builder + active sites */
export default function ContractorDashboardScreen() {
  const router = useRouter();
  const displayName = useAuthStore((s) => s.displayName);
  const projects = useMyProjects();
  const hydrate = useProjectStore((s) => s.hydrate);
  const userId = useAuthStore((s) => s.userId);
  const role = useAuthStore((s) => s.role);
  const profileHydrate = useContractorProfileStore((s) => s.hydrate);

  useEffect(() => {
    if (userId && role) void hydrate(userId, displayName, role);
    void profileHydrate();
  }, [userId, displayName, role, hydrate, profileHydrate]);

  return (
    <View style={styles.root}>
      <MobileTopBar />
      <ScreenContainer>
        <Text style={styles.greeting}>Welcome, {displayName}</Text>
        <Text style={styles.subtitle}>
          Build your professional profile and manage active sites
        </Text>

        <ContractorProfileHub displayName={displayName} compact />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Active sites</Text>
          <Pressable onPress={() => router.push('/(tabs)/projects')}>
            <Text style={styles.sectionLink}>All projects</Text>
          </Pressable>
        </View>

        <Card style={styles.statsCard}>
          <View style={styles.statRow}>
            <Stat icon="construction" label="Active Sites" value={String(projects.length)} />
            <Stat icon="schedule" label="On Schedule" value="2" />
            <Stat icon="warning" label="Alerts" value="0" />
          </View>
        </Card>

        {projects.length === 0 ? (
          <Card style={styles.emptyProjects}>
            <Text style={styles.emptyText}>
              No projects yet. Create or join a site from the Projects tab.
            </Text>
          </Card>
        ) : (
          projects.map((project) => (
            <Pressable
              key={project.id}
              onPress={() => router.push(`/project/${project.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`Open ${project.title}`}
            >
              <Card style={styles.projectCard}>
                <Text style={styles.cardTitle}>{project.title}</Text>
                <Text style={styles.cardLocation}>{project.location}</Text>
                <ProgressBar percent={project.progressPercent} height={24} />
              </Card>
            </Pressable>
          ))
        )}
      </ScreenContainer>
    </View>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: keyof typeof import('@expo/vector-icons').MaterialIcons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.stat}>
      <MaterialIcon name={icon} size={24} color={colors.primaryContainer} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.level0 },
  greeting: {
    ...textStyles.headlineMdMobile,
    color: colors.onSurface,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...textStyles.bodyMd,
    color: colors.onSurfaceVariant,
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
    marginTop: spacing.md,
  },
  sectionTitle: { ...textStyles.titleLg, color: colors.onSurface },
  sectionLink: { ...textStyles.bodyMd, color: colors.secondary, fontWeight: '600' },
  statsCard: { marginBottom: spacing.lg },
  statRow: { flexDirection: 'row', justifyContent: 'space-between' },
  stat: { alignItems: 'center', flex: 1, gap: 4 },
  statValue: { ...textStyles.headlineSm, color: colors.onSurface },
  statLabel: { ...textStyles.labelMd, color: colors.onSurfaceVariant, textAlign: 'center' },
  emptyProjects: { marginBottom: spacing.md },
  emptyText: { ...textStyles.bodyMd, color: colors.onSurfaceVariant, textAlign: 'center' },
  projectCard: { marginBottom: spacing.md, gap: spacing.sm },
  cardTitle: { ...textStyles.titleLg, color: colors.onSurface },
  cardLocation: { ...textStyles.bodyMd, color: colors.onSurfaceVariant },
});
