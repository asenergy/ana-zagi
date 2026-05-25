import { View, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { MobileBottomNav } from '@/components/ui/MobileBottomNav';
import { MobileTopBar } from '@/components/ui/MobileTopBar';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { FAB } from '@/components/ui/FAB';
import { ProjectDetailContent } from '@/components/project/ProjectDetailContent';
import { useAuthStore } from '@/stores/authStore';
import { useProjectDetails } from '@/hooks/useProjectData';
import { colors } from '@/theme/tokens';

export default function SiteUpdatesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const role = useAuthStore((s) => s.role);
  const { project, updates } = useProjectDetails(id);

  if (!project) return null;

  const navVariant = role === 'contractor' ? 'contractor' : 'client';

  const pickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    await ImagePicker.launchImageLibraryAsync({ quality: 0.8 });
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
