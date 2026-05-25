import { useEffect } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MobileTopBar } from '@/components/ui/MobileTopBar';
import { Card } from '@/components/ui/Card';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import { useAuthStore } from '@/stores/authStore';
import { useContractorProfileStore } from '@/stores/contractorProfileStore';
import { getBuildingTypeLabel } from '@/lib/calculator/buildingTypes';
import { colors, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

export default function PortfolioScreen() {
  const router = useRouter();
  const displayName = useAuthStore((s) => s.displayName);
  const role = useAuthStore((s) => s.role);
  const profile = useContractorProfileStore((s) => s.profile);
  const hydrate = useContractorProfileStore((s) => s.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return (
    <View style={styles.root}>
      <MobileTopBar title="Portfolio" showBack showMenu={false} onBackPress={() => router.back()} />
      <ScreenContainer withBottomNav={false}>
        <Text style={styles.name}>{displayName}</Text>
        <Text style={styles.tagline}>{profile.headline || 'Professional construction portfolio'}</Text>
        {role === 'contractor' ? (
          <PrimaryButton
            label="Edit profile"
            onPress={() => router.push('/edit-contractor-profile')}
            style={{ marginBottom: spacing.lg }}
          />
        ) : null}
        {profile.portfolioItems.map((p) => (
          <Card key={p.id} style={styles.card}>
            {p.imageUri ? (
              <Image source={{ uri: p.imageUri }} style={styles.thumb} />
            ) : (
              <View style={styles.thumb}>
                <MaterialIcon name="apartment" size={40} color={colors.onSurfaceVariant} />
              </View>
            )}
            <Text style={styles.projectTitle}>{p.title}</Text>
            <Text style={styles.meta}>
              {getBuildingTypeLabel(p.buildingTypeId)} · {p.year}
            </Text>
            {p.description ? <Text style={styles.desc}>{p.description}</Text> : null}
          </Card>
        ))}
      </ScreenContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.level0 },
  name: { ...textStyles.headlineMdMobile, color: colors.onSurface, marginBottom: spacing.xs },
  tagline: { ...textStyles.bodyMd, color: colors.onSurfaceVariant, marginBottom: spacing.lg },
  card: { marginBottom: spacing.md },
  thumb: {
    height: 120,
    backgroundColor: colors.surfaceContainer,
    borderRadius: 8,
    marginBottom: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  projectTitle: { ...textStyles.titleLg, color: colors.onSurface },
  meta: { ...textStyles.bodyMd, color: colors.onSurfaceVariant, marginTop: 4 },
  desc: { ...textStyles.bodyMd, color: colors.onSurfaceVariant, marginTop: spacing.sm },
});
