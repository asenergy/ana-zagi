import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import { getContractorPlans } from '@/lib/api/admin';
import {
  selectProfileCompletion,
  useContractorProfileStore,
} from '@/stores/contractorProfileStore';
import type { ContractorGrowthPlan } from '@/data/mock/types';
import { colors, radii, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

type Props = {
  displayName: string;
  compact?: boolean;
};

export function ContractorProfileHub({ displayName, compact }: Props) {
  const router = useRouter();
  const hydrate = useContractorProfileStore((s) => s.hydrate);
  const profile = useContractorProfileStore((s) => s.profile);
  const completionPct = useContractorProfileStore(selectProfileCompletion);
  const [plans, setPlans] = useState<ContractorGrowthPlan[]>([]);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (compact) return;
    let active = true;
    getContractorPlans()
      .then((items) => {
        if (active) setPlans(items);
      })
      .catch(() => {
        if (active) setPlans([]);
      });
    return () => {
      active = false;
    };
  }, [compact]);

  const onPlanPress = (planName: string) => {
    Alert.alert(
      planName,
      'In-app purchases for profile promotion and verification are coming soon.',
    );
  };

  return (
    <View style={styles.wrap}>
      <Card style={styles.builderCard}>
        <View style={styles.builderHeader}>
          <View style={styles.avatar}>
            <MaterialIcon name="engineering" size={32} color={colors.secondary} />
          </View>
          <View style={styles.builderMeta}>
            <Text style={styles.builderTitle}>Your professional profile</Text>
            <Text style={styles.builderName}>{displayName}</Text>
            {profile.headline ? (
              <Text style={styles.headline} numberOfLines={1}>
                {profile.headline}
              </Text>
            ) : (
              <Text style={styles.headlineEmpty}>Add a headline to stand out</Text>
            )}
          </View>
        </View>

        <View style={styles.progressBlock}>
          <View style={styles.progressLabels}>
            <Text style={styles.progressLabel}>Profile strength</Text>
            <Text style={styles.progressPct}>{completionPct}%</Text>
          </View>
          <ProgressBar percent={completionPct} height={12} />
          <Text style={styles.progressHint}>
            Showcase your work, expertise, and certifications — like a LinkedIn profile for
            construction.
          </Text>
        </View>

        <View style={styles.expertisePreview}>
          {profile.expertise.slice(0, 4).map((tag) => (
            <Chip key={tag} label={tag} />
          ))}
          {profile.expertise.length === 0 ? (
            <Text style={styles.emptyTags}>No expertise tags yet</Text>
          ) : null}
        </View>

        <View style={styles.builderActions}>
          <PrimaryButton
            label={completionPct >= 80 ? 'Edit profile' : 'Build your profile'}
            showArrow
            onPress={() => router.push('/edit-contractor-profile')}
            style={styles.primaryAction}
          />
          <Pressable
            style={styles.secondaryAction}
            onPress={() => router.push('/contractor-profile?id=me')}
            accessibilityRole="button"
            accessibilityLabel="Preview public profile"
          >
            <MaterialIcon name="visibility" size={20} color={colors.secondary} />
            <Text style={styles.secondaryText}>Preview</Text>
          </Pressable>
        </View>

        {!compact && profile.portfolioItems.length > 0 ? (
          <Text style={styles.portfolioCount}>
            {profile.portfolioItems.length} portfolio project
            {profile.portfolioItems.length === 1 ? '' : 's'} listed
          </Text>
        ) : null}
      </Card>

      {!compact ? (
        <>
          <Text style={styles.sectionTitle}>Grow your visibility</Text>
          <Text style={styles.sectionSubtitle}>
            Promote your profile and get verified so clients trust you faster. These are not
            site subscription plans.
          </Text>

          {plans.map((plan) => (
            <Card
              key={plan.id}
              style={{
                ...styles.planCard,
                ...(plan.highlighted ? styles.planCardHighlight : {}),
              }}
            >
              <View style={styles.planHeader}>
                <View
                  style={[
                    styles.planIcon,
                    plan.highlighted && styles.planIconHighlight,
                  ]}
                >
                  <MaterialIcon
                    name={plan.icon}
                    size={26}
                    color={plan.highlighted ? colors.onPrimary : colors.secondary}
                  />
                </View>
                <View style={styles.planTitles}>
                  <Text style={styles.planName}>{plan.name}</Text>
                  <Text style={styles.planPrice}>{plan.price}</Text>
                </View>
                {plan.highlighted ? <Chip label="Popular" variant="active" /> : null}
              </View>
              <Text style={styles.planTagline}>{plan.tagline}</Text>
              {plan.features.map((f) => (
                <View key={f} style={styles.featureRow}>
                  <MaterialIcon name="check" size={18} color={colors.success} />
                  <Text style={styles.feature}>{f}</Text>
                </View>
              ))}
              <PrimaryButton
                label="Coming soon"
                onPress={() => onPlanPress(plan.name)}
                style={{ marginTop: spacing.md }}
              />
            </Card>
          ))}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  builderCard: { gap: spacing.md },
  builderHeader: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.secondaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  builderMeta: { flex: 1 },
  builderTitle: { ...textStyles.labelMd, color: colors.onSurfaceVariant },
  builderName: { ...textStyles.titleLg, color: colors.onSurface },
  headline: { ...textStyles.bodyMd, color: colors.secondary, marginTop: 2 },
  headlineEmpty: { ...textStyles.bodyMd, color: colors.onSurfaceVariant, fontStyle: 'italic', marginTop: 2 },
  progressBlock: { gap: spacing.xs },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  progressLabel: { ...textStyles.labelMd, color: colors.onSurfaceVariant },
  progressPct: { ...textStyles.labelMd, color: colors.primary, fontWeight: '700' },
  progressHint: { ...textStyles.bodyMd, color: colors.onSurfaceVariant, marginTop: spacing.xs },
  expertisePreview: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  emptyTags: { ...textStyles.bodyMd, color: colors.onSurfaceVariant },
  builderActions: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  primaryAction: { flex: 1 },
  secondaryAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    minHeight: 48,
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: colors.secondary,
  },
  secondaryText: { ...textStyles.labelMd, color: colors.secondary, fontWeight: '700' },
  portfolioCount: { ...textStyles.labelMd, color: colors.onSurfaceVariant },
  sectionTitle: { ...textStyles.titleLg, color: colors.onSurface, marginTop: spacing.sm },
  sectionSubtitle: { ...textStyles.bodyMd, color: colors.onSurfaceVariant, marginBottom: spacing.sm },
  planCard: { marginBottom: spacing.md },
  planCardHighlight: {
    borderWidth: 2,
    borderColor: colors.primaryContainer,
  },
  planHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm },
  planIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.secondaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planIconHighlight: { backgroundColor: colors.primary },
  planTitles: { flex: 1 },
  planName: { ...textStyles.titleLg, color: colors.onSurface },
  planPrice: { ...textStyles.bodyMd, color: colors.primaryContainer, fontWeight: '700', marginTop: 2 },
  planTagline: { ...textStyles.bodyMd, color: colors.onSurfaceVariant, marginBottom: spacing.sm },
  featureRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, marginTop: 4 },
  feature: { ...textStyles.bodyMd, color: colors.onSurfaceVariant, flex: 1 },
});
