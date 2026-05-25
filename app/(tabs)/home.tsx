import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MobileTopBar } from '@/components/ui/MobileTopBar';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Chip } from '@/components/ui/Chip';
import { useMyProjects } from '@/hooks/useMyProjects';
import { useAuthStore } from '@/stores/authStore';
import { useProjectStore } from '@/stores/projectStore';
import { colors, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

/** Client project dashboard — PNG golden master alignment */
export default function ClientDashboardScreen() {
  const router = useRouter();
  const projects = useMyProjects();
  const primary = projects[0];
  const hydrate = useProjectStore((s) => s.hydrate);
  const userId = useAuthStore((s) => s.userId);
  const displayName = useAuthStore((s) => s.displayName);
  const role = useAuthStore((s) => s.role);

  useEffect(() => {
    if (userId && role) void hydrate(userId, displayName, role);
  }, [userId, displayName, role, hydrate]);

  return (
    <View style={styles.root}>
      <MobileTopBar />
      <ScreenContainer>
        <Text style={styles.greeting}>Your Projects</Text>
        <Text style={styles.subtitle}>Track progress across active sites</Text>

        {projects.map((project) => (
          <Pressable
            key={project.id}
            onPress={() => router.push(`/project/${project.id}`)}
            accessibilityRole="button"
            accessibilityLabel={`Open project ${project.title}`}
          >
            <Card style={styles.projectCard}>
              <View style={styles.cardHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardLocation}>{project.location}</Text>
                  <Text style={styles.cardTitle}>{project.title}</Text>
                </View>
                <Chip label={project.scheduleLabel} variant="success" />
              </View>
              <ProgressBar percent={project.progressPercent} height={24} />
              <Text style={styles.updated}>Updated {project.lastUpdated}</Text>
            </Card>
          </Pressable>
        ))}

        <Pressable
          style={styles.secondaryLink}
          onPress={() => router.push('/find-contractors')}
          accessibilityRole="button"
          accessibilityLabel="Find contractors"
        >
          <Text style={styles.linkText}>Find Contractors</Text>
        </Pressable>
      </ScreenContainer>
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
  projectCard: {
    marginBottom: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  cardLocation: {
    ...textStyles.labelMd,
    color: colors.onSurfaceVariant,
    marginBottom: 4,
  },
  cardTitle: {
    ...textStyles.titleLg,
    color: colors.onSurface,
  },
  updated: {
    ...textStyles.labelMd,
    color: colors.onSurfaceVariant,
    marginTop: spacing.sm,
  },
  secondaryLink: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  linkText: {
    ...textStyles.bodyMd,
    color: colors.secondary,
    fontWeight: '600',
  },
});
