import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MobileTopBar } from '@/components/ui/MobileTopBar';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { CreateJoinProjectModal } from '@/components/project/CreateJoinProjectModal';
import { useAuthStore } from '@/stores/authStore';
import { useProjectStore } from '@/stores/projectStore';
import { useMyProjects } from '@/hooks/useMyProjects';
import { colors, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

export default function ProjectsTabScreen() {
  const router = useRouter();
  const projects = useMyProjects();
  const hydrated = useProjectStore((s) => s.hydrated);
  const hydrate = useProjectStore((s) => s.hydrate);
  const userId = useAuthStore((s) => s.userId);
  const displayName = useAuthStore((s) => s.displayName);
  const role = useAuthStore((s) => s.role);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'join' | null>(null);

  useEffect(() => {
    if (userId && role) {
      void hydrate(userId, displayName, role);
    }
  }, [userId, displayName, role, hydrate]);

  const openCreate = () => {
    setModalMode('create');
    setModalOpen(true);
  };

  const openJoin = () => {
    setModalMode('join');
    setModalOpen(true);
  };

  return (
    <View style={styles.root}>
      <MobileTopBar title="Projects" />
      <ScreenContainer>
        <View style={styles.actions}>
          <PrimaryButton label="Create project" onPress={openCreate} style={styles.actionBtn} />
          <Pressable style={styles.joinBtn} onPress={openJoin} accessibilityRole="button">
            <Text style={styles.joinText}>Join with code</Text>
          </Pressable>
        </View>

        {!hydrated ? (
          <Text style={styles.empty}>Loading projects…</Text>
        ) : projects.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No projects yet</Text>
            <Text style={styles.empty}>
              Create a project to get an 8-digit code, or join an existing site with a code from
              your team.
            </Text>
          </Card>
        ) : (
          projects.map((project) => (
            <Pressable
              key={project.id}
              onPress={() => router.push(`/project/${project.id}`)}
              accessibilityRole="button"
              accessibilityLabel={project.title}
            >
              <Card style={styles.card}>
                <Text style={styles.title}>{project.title}</Text>
                <Text style={styles.location}>{project.location}</Text>
                <Text style={styles.codeLabel}>Code: {project.joinCode}</Text>
                <ProgressBar percent={project.progressPercent} height={24} />
              </Card>
            </Pressable>
          ))
        )}
      </ScreenContainer>

      <CreateJoinProjectModal
        visible={modalOpen}
        initialMode={modalMode}
        onClose={() => setModalOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.level0 },
  actions: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  actionBtn: { flex: 1 },
  joinBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  joinText: { ...textStyles.labelLg, color: colors.secondary, fontWeight: '700' },
  card: { marginBottom: spacing.md, gap: spacing.sm },
  title: { ...textStyles.titleLg, color: colors.onSurface },
  location: { ...textStyles.bodyMd, color: colors.onSurfaceVariant },
  codeLabel: { ...textStyles.labelMd, color: colors.primary, fontWeight: '600' },
  empty: { ...textStyles.bodyMd, color: colors.onSurfaceVariant, textAlign: 'center' },
  emptyCard: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl },
  emptyTitle: { ...textStyles.titleLg, color: colors.onSurface },
});
