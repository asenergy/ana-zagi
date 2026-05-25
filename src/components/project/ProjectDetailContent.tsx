import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import { ProgressBar } from '@/components/ui/ProgressBar';
import type { Project, SiteUpdate } from '@/data/mock/types';
import { colors, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

type Props = {
  project: Project;
  updates: SiteUpdate[];
  showFab?: boolean;
};

export function ProjectDetailContent({ project, updates }: Props) {
  const router = useRouter();

  return (
    <>
      <View style={styles.locationRow}>
        <MaterialIcon name="location-on" size={16} color={colors.onSurfaceVariant} />
        <Text style={styles.location}>{project.location.toUpperCase()}</Text>
      </View>
      <Text style={styles.projectTitle}>{project.title}</Text>
      <View style={styles.chips}>
        <Chip label={`Status: ${project.status}`} />
        <Chip label={project.scheduleLabel} variant="success" />
      </View>

      <Card style={styles.teamCard}>
        <Text style={styles.cardTitle}>Project code</Text>
        <Text style={styles.joinCode}>{project.joinCode}</Text>
        <Text style={styles.meta}>Share with clients and contractors to join this site</Text>
        <Text style={[styles.cardTitle, { marginTop: spacing.md }]}>Team ({project.members.length})</Text>
        {project.members.map((m) => (
          <View key={m.userId} style={styles.memberRow}>
            <MaterialIcon name="person" size={20} color={colors.secondary} />
            <View style={styles.memberInfo}>
              <Text style={styles.memberName}>{m.displayName}</Text>
              <Text style={styles.memberRole}>
                {m.role.charAt(0).toUpperCase() + m.role.slice(1)}
              </Text>
            </View>
          </View>
        ))}
      </Card>

      <Card style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <Text style={styles.cardTitle}>Overall Project Completion</Text>
          <Text style={styles.meta}>Last updated: {project.lastUpdated}</Text>
        </View>
        <ProgressBar percent={project.progressPercent} />
        <View style={styles.phaseGrid}>
          {project.phases.map((phase) => (
            <View key={phase.name} style={styles.phase}>
              <Text style={styles.phaseLabel}>{phase.name.toUpperCase()}</Text>
              <Text style={[styles.phaseValue, phase.color && { color: phase.color }]}>
                {phase.percent}%
              </Text>
            </View>
          ))}
        </View>
      </Card>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Site Updates</Text>
        <Pressable
          onPress={() => router.push(`/project/${project.id}/report`)}
          accessibilityRole="button"
          accessibilityLabel="Create daily site report"
        >
          <Text style={styles.link}>Daily Report</Text>
        </Pressable>
      </View>

      {updates.map((update) => (
        <Card key={update.id} style={styles.updateCard}>
          <Text style={styles.updateTitle}>{update.title}</Text>
          <Text style={styles.updateBody}>{update.body}</Text>
          <View style={styles.updateFooter}>
            <MaterialIcon name="person" size={16} color={colors.onSurfaceVariant} />
            <Text style={styles.updateMeta}>
              {update.author} · {update.timestamp}
            </Text>
          </View>
        </Card>
      ))}

      <View style={styles.quickActions}>
        <Pressable
          style={styles.actionBtn}
          onPress={() => router.push(`/project/${project.id}/chat`)}
          accessibilityRole="button"
          accessibilityLabel="Open project chat"
        >
          <MaterialIcon name="chat" size={20} color={colors.secondary} />
          <Text style={styles.actionText}>Chat</Text>
        </Pressable>
        <Pressable
          style={styles.actionBtn}
          onPress={() => router.push('/site-inventory')}
          accessibilityRole="button"
          accessibilityLabel="View site inventory"
        >
          <MaterialIcon name="inventory-2" size={20} color={colors.secondary} />
          <Text style={styles.actionText}>Inventory</Text>
        </Pressable>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  location: {
    ...textStyles.labelLg,
    color: colors.onSurfaceVariant,
  },
  projectTitle: {
    ...textStyles.displayLg,
    color: colors.onSurface,
    marginBottom: spacing.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  teamCard: { marginBottom: spacing.lg },
  joinCode: {
    ...textStyles.headlineMd,
    color: colors.primary,
    letterSpacing: 4,
    fontWeight: '700',
    marginVertical: spacing.xs,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  memberInfo: { flex: 1 },
  memberName: { ...textStyles.bodyMd, color: colors.onSurface, fontWeight: '600' },
  memberRole: { ...textStyles.labelMd, color: colors.onSurfaceVariant },
  progressCard: {
    marginBottom: spacing.lg,
  },
  progressHeader: {
    marginBottom: spacing.md,
  },
  cardTitle: {
    ...textStyles.titleLg,
    color: colors.onSurface,
    marginBottom: spacing.xs,
  },
  meta: {
    ...textStyles.labelLg,
    color: colors.onSurfaceVariant,
    textTransform: 'none',
  },
  phaseGrid: {
    flexDirection: 'row',
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceContainer,
  },
  phase: {
    flex: 1,
  },
  phaseLabel: {
    ...textStyles.labelLg,
    color: colors.onSurfaceVariant,
    marginBottom: 4,
  },
  phaseValue: {
    ...textStyles.titleLg,
    color: colors.onSurface,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...textStyles.titleLg,
    color: colors.onSurface,
  },
  link: {
    ...textStyles.bodyMd,
    color: colors.primaryContainer,
    fontWeight: '600',
  },
  updateCard: {
    marginBottom: spacing.md,
  },
  updateTitle: {
    ...textStyles.titleLg,
    color: colors.onSurface,
    marginBottom: spacing.xs,
  },
  updateBody: {
    ...textStyles.bodyMd,
    color: colors.onSurfaceVariant,
    marginBottom: spacing.sm,
  },
  updateFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  updateMeta: {
    ...textStyles.labelLg,
    textTransform: 'none',
    letterSpacing: 0,
    color: colors.onSurfaceVariant,
  },
  quickActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceContainerLowest,
    padding: spacing.md,
    borderRadius: 12,
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.surfaceContainerHigh,
  },
  actionText: {
    ...textStyles.bodyMd,
    color: colors.secondary,
    fontWeight: '600',
  },
});
