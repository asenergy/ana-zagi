import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MobileTopBar } from '@/components/ui/MobileTopBar';
import { Card } from '@/components/ui/Card';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import { ContractorProfileHub } from '@/components/contractor/ContractorProfileHub';
import { getClientPlans } from '@/lib/api/admin';
import { useAuthStore } from '@/stores/authStore';
import type { SubscriptionPlan } from '@/data/mock/types';
import { colors, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

export default function ProfileScreen() {
  const router = useRouter();
  const { displayName, phone, role, signOut } = useAuthStore();
  const isContractor = role === 'contractor';
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);

  useEffect(() => {
    if (isContractor) return;
    let active = true;
    getClientPlans()
      .then((items) => {
        if (active) setPlans(items);
      })
      .catch(() => {
        if (active) setPlans([]);
      });
    return () => {
      active = false;
    };
  }, [isContractor]);

  return (
    <View style={styles.root}>
      <MobileTopBar title="Profile" showMenu={false} />
      <ScreenContainer>
        <Card style={styles.profileCard}>
          <View style={styles.avatar}>
            <MaterialIcon
              name={isContractor ? 'engineering' : 'person'}
              size={40}
              color={colors.secondary}
            />
          </View>
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.role}>{role?.toUpperCase() ?? 'USER'}</Text>
          {phone ? <Text style={styles.phone}>{phone}</Text> : null}
          <Pressable
            style={styles.editBtn}
            onPress={() => router.push('/edit-profile')}
            accessibilityRole="button"
            accessibilityLabel="Edit account details"
          >
            <MaterialIcon name="edit" size={18} color={colors.secondary} />
            <Text style={styles.editText}>Edit phone & business name</Text>
          </Pressable>
        </Card>

        {isContractor ? (
          <ContractorProfileHub displayName={displayName} />
        ) : (
          <>
            <Text style={styles.section}>Subscription Plans</Text>
            <Text style={styles.disclaimer}>
              Prices shown for information only. In-app purchases coming soon.
            </Text>
            {plans.map((plan) => (
              <Card key={plan.id} style={styles.planCard}>
                <Text style={styles.planName}>{plan.name}</Text>
                <Text style={styles.planPrice}>{plan.price}</Text>
                {plan.features.map((f) => (
                  <Text key={f} style={styles.feature}>
                    • {f}
                  </Text>
                ))}
                <PrimaryButton label="Coming soon" disabled style={{ marginTop: spacing.md }} />
              </Card>
            ))}

            <Pressable
              style={styles.linkRow}
              onPress={() => router.push('/portfolio')}
              accessibilityRole="button"
              accessibilityLabel="Professional portfolio"
            >
              <Text style={styles.link}>Professional Portfolio</Text>
              <MaterialIcon name="chevron-right" size={20} color={colors.onSurfaceVariant} />
            </Pressable>
          </>
        )}

        <Pressable
          style={styles.linkRow}
          onPress={() => router.push('/legal')}
          accessibilityRole="button"
          accessibilityLabel="Legal and privacy"
        >
          <Text style={styles.link}>Legal & Privacy</Text>
          <MaterialIcon name="chevron-right" size={20} color={colors.onSurfaceVariant} />
        </Pressable>

        <PrimaryButton
          label="Sign Out"
          onPress={() => signOut()}
          style={{ marginTop: spacing.lg, backgroundColor: colors.surfaceContainerHigh }}
        />
      </ScreenContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.level0 },
  profileCard: { alignItems: 'center', marginBottom: spacing.lg },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.secondaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  name: { ...textStyles.headlineSm, color: colors.onSurface },
  role: { ...textStyles.labelLg, color: colors.onSurfaceVariant, marginTop: 4 },
  phone: { ...textStyles.bodyMd, color: colors.onSurfaceVariant, marginTop: spacing.xs },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.md,
    paddingVertical: spacing.xs,
  },
  editText: { ...textStyles.labelMd, color: colors.secondary, fontWeight: '600' },
  section: {
    ...textStyles.titleLg,
    color: colors.onSurface,
    marginBottom: spacing.sm,
  },
  disclaimer: {
    ...textStyles.bodyMd,
    color: colors.onSurfaceVariant,
    marginBottom: spacing.md,
  },
  planCard: { marginBottom: spacing.md },
  planName: { ...textStyles.titleLg, color: colors.onSurface },
  planPrice: {
    ...textStyles.headlineMdMobile,
    color: colors.primaryContainer,
    marginVertical: spacing.sm,
  },
  feature: { ...textStyles.bodyMd, color: colors.onSurfaceVariant },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
    paddingVertical: spacing.sm,
  },
  link: { ...textStyles.bodyMd, color: colors.secondary, fontWeight: '600' },
});
