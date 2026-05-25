import { useEffect } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MobileTopBar } from '@/components/ui/MobileTopBar';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import { MOCK_CONTRACTORS } from '@/data/mock/seed';
import { useAuthStore } from '@/stores/authStore';
import { useContractorProfileStore } from '@/stores/contractorProfileStore';
import { getBuildingTypeLabel } from '@/lib/calculator/buildingTypes';
import { colors, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

export default function ContractorProfileScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const role = useAuthStore((s) => s.role);
  const displayName = useAuthStore((s) => s.displayName);
  const profile = useContractorProfileStore((s) => s.profile);
  const hydrate = useContractorProfileStore((s) => s.hydrate);

  const mock = MOCK_CONTRACTORS.find((c) => c.id === id);
  const isOwnProfile = !id || id === 'me' || role === 'contractor';

  useEffect(() => {
    if (isOwnProfile) void hydrate();
  }, [isOwnProfile, hydrate]);

  const name = isOwnProfile ? displayName : (mock?.name ?? 'Contractor');
  const headline = isOwnProfile ? profile.headline : mock?.specialty ?? '';
  const location = isOwnProfile
    ? profile.serviceAreas.join(' · ')
    : (mock?.location ?? '');
  const verified = mock?.verified ?? false;
  const data = isOwnProfile ? profile : null;

  return (
    <View style={styles.root}>
      <MobileTopBar
        title="Contractor Profile"
        showBack
        showMenu={false}
        onBackPress={() => router.back()}
      />
      <ScreenContainer withBottomNav={false}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <Card style={styles.hero}>
            <View style={styles.avatar}>
              <MaterialIcon name="engineering" size={48} color={colors.secondary} />
            </View>
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.headline}>{headline}</Text>
            {location ? <Text style={styles.location}>{location}</Text> : null}
            <View style={styles.badges}>
              {verified ? <Chip label="Verified" variant="success" /> : null}
              {data ? (
                <Chip label={`${data.yearsExperience} yrs experience`} variant="active" />
              ) : mock ? (
                <Chip label={`★ ${mock.rating}`} variant="active" />
              ) : null}
            </View>
            {role === 'contractor' && isOwnProfile ? (
              <PrimaryButton
                label="Edit profile"
                onPress={() => router.push('/edit-contractor-profile')}
                style={{ marginTop: spacing.md, width: '100%' }}
              />
            ) : null}
          </Card>

          {data?.bio ? (
            <Card style={styles.section}>
              <Text style={styles.sectionTitle}>About</Text>
              <Text style={styles.body}>{data.bio}</Text>
            </Card>
          ) : null}

          {data && data.expertise.length > 0 ? (
            <Card style={styles.section}>
              <Text style={styles.sectionTitle}>Expertise</Text>
              <View style={styles.chipRow}>
                {data.expertise.map((e) => (
                  <View key={e} style={styles.skillChip}>
                    <Text style={styles.skillText}>{e}</Text>
                  </View>
                ))}
              </View>
            </Card>
          ) : null}

          <Text style={styles.sectionTitleOuter}>Experience</Text>
          {(data?.portfolioItems ?? []).map((item) => (
            <Card key={item.id} style={styles.portfolioCard}>
              {item.imageUri ? (
                <Image source={{ uri: item.imageUri }} style={styles.thumb} />
              ) : (
                <View style={styles.thumbPlaceholder}>
                  <MaterialIcon name="apartment" size={32} color={colors.onSurfaceVariant} />
                </View>
              )}
              <Text style={styles.projectTitle}>{item.title}</Text>
              <Text style={styles.meta}>
                {getBuildingTypeLabel(item.buildingTypeId)} · {item.location} · {item.year}
              </Text>
              {item.description ? <Text style={styles.body}>{item.description}</Text> : null}
            </Card>
          ))}

          {!data?.portfolioItems.length && mock ? (
            <Card style={styles.section}>
              <Text style={styles.body}>Portfolio available on full profile setup.</Text>
            </Card>
          ) : null}

          {data && data.certifications.length > 0 ? (
            <Card style={styles.section}>
              <Text style={styles.sectionTitle}>Certifications</Text>
              {data.certifications.map((c) => (
                <View key={c.name} style={styles.certRow}>
                  <MaterialIcon name="verified" size={20} color={colors.success} />
                  <View style={styles.certText}>
                    <Text style={styles.certName}>{c.name}</Text>
                    <Text style={styles.meta}>
                      {[c.issuer, c.year].filter(Boolean).join(' · ')}
                    </Text>
                  </View>
                </View>
              ))}
            </Card>
          ) : null}
        </ScrollView>
      </ScreenContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.level0 },
  hero: { alignItems: 'center', marginBottom: spacing.md },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.secondaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  name: { ...textStyles.headlineMdMobile, color: colors.onSurface },
  headline: { ...textStyles.bodyMd, color: colors.secondary, marginTop: 4, textAlign: 'center' },
  location: { ...textStyles.labelMd, color: colors.onSurfaceVariant, marginTop: 4 },
  badges: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md, flexWrap: 'wrap', justifyContent: 'center' },
  section: { marginBottom: spacing.md },
  sectionTitle: { ...textStyles.titleLg, color: colors.onSurface, marginBottom: spacing.sm },
  sectionTitleOuter: { ...textStyles.titleLg, color: colors.onSurface, marginBottom: spacing.sm },
  body: { ...textStyles.bodyMd, color: colors.onSurfaceVariant },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  skillChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.secondaryFixed,
  },
  skillText: { ...textStyles.labelMd, color: colors.onSecondaryFixed, fontWeight: '600' },
  portfolioCard: { marginBottom: spacing.md },
  thumb: { height: 140, borderRadius: 8, marginBottom: spacing.md },
  thumbPlaceholder: {
    height: 140,
    borderRadius: 8,
    marginBottom: spacing.md,
    backgroundColor: colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  projectTitle: { ...textStyles.titleLg, color: colors.onSurface },
  meta: { ...textStyles.labelMd, color: colors.onSurfaceVariant, marginTop: 4 },
  certRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  certText: { flex: 1 },
  certName: { ...textStyles.bodyMd, color: colors.onSurface, fontWeight: '600' },
});
