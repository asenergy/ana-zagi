import { Alert, View, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { MobileBottomNav } from '@/components/ui/MobileBottomNav';
import { MobileTopBar } from '@/components/ui/MobileTopBar';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { FAB } from '@/components/ui/FAB';
import { ProjectDetailContent } from '@/components/project/ProjectDetailContent';
import { useAuthStore } from '@/stores/authStore';
import { useProjectStore } from '@/stores/projectStore';
import { useProjectDetails } from '@/hooks/useProjectData';
import { pickAndUpload } from '@/lib/api/uploads';
import { colors } from '@/theme/tokens';

export default function SiteUpdatesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const role = useAuthStore((s) => s.role);
  const { project, updates } = useProjectDetails(id);
  const addSiteUpdate = useProjectStore((s) => s.addSiteUpdate);
  const displayName = useAuthStore((s) => s.displayName);

  if (!project) return null;

  const navVariant = role === 'contractor' ? 'contractor' : 'client';

  const pickPhoto = async () => {
    try {
      const result = await pickAndUpload('site-update');
      if (!result) return;
      await addSiteUpdate({
        projectId: project.id,
        title: 'Site photo',
        body: 'Photo uploaded from the field.',
        author: displayName,
        timestamp: new Date().toISOString(),
        imageUri: result.key,
      });
    } catch (err) {
      Alert.alert('Upload failed', err instanceof Error ? err.message : 'Try again.');
    }
  };

  return (
    <View style={styles.root}>
      <MobileTopBar />
      <ScreenContainer withFab>
        <ProjectDetailContent project={project} updates={updates} />
      </ScreenContainer>
      <FAB onPress={pickPhoto} accessibilityLabel="Add site photo" />
      <MobileBottomNav variant={navVariant} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.level0 },
});
