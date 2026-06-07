import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MobileTopBar } from '@/components/ui/MobileTopBar';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import { listContractors } from '@/lib/api/contractors';
import { useAuthStore } from '@/stores/authStore';
import type { Contractor } from '@/data/mock/types';
import { colors, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

export default function FindContractorsScreen() {
  const router = useRouter();
  const role = useAuthStore((s) => s.role);
  const [contractors, setContractors] = useState<Contractor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    listContractors()
      .then((items) => {
        if (active) setContractors(items);
      })
      .catch(() => {
        if (active) setContractors([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <View style={styles.root}>
      <MobileTopBar title="Find Contractors" showBack showMenu={false} onBackPress={() => router.back()} />
      <ScreenContainer withBottomNav={false}>
        <Text style={styles.intro}>Verified professionals across Nigeria</Text>
        {role === 'contractor' ? (
          <Pressable
            style={styles.ownLink}
            onPress={() => router.push('/contractor-profile?id=me')}
          >
            <MaterialIcon name="person" size={22} color={colors.secondary} />
            <Text style={styles.ownLinkText}>View your public profile</Text>
          </Pressable>
        ) : null}
        {!loading && contractors.length === 0 ? (
          <Text style={styles.empty}>No contractors yet. Check back soon.</Text>
        ) : null}
        {contractors.map((c) => (
          <Pressable
            key={c.id}
            onPress={() => router.push(`/contractor-profile?id=${c.id}`)}
            accessibilityRole="button"
            accessibilityLabel={`View profile for ${c.name}`}
          >
            <Card style={styles.card}>
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{c.name}</Text>
                  <Text style={styles.specialty}>{c.specialty}</Text>
                  <Text style={styles.location}>{c.location} · ★ {c.rating}</Text>
                </View>
                {c.verified && <Chip label="Verified" variant="success" />}
                <MaterialIcon name="chevron-right" size={24} color={colors.onSurfaceVariant} />
              </View>
            </Card>
          </Pressable>
        ))}
      </ScreenContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.level0 },
  intro: { ...textStyles.bodyMd, color: colors.onSurfaceVariant, marginBottom: spacing.md },
  ownLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
    padding: spacing.md,
    backgroundColor: colors.secondaryFixed,
    borderRadius: 12,
  },
  ownLinkText: { ...textStyles.bodyMd, color: colors.onSecondaryFixed, fontWeight: '600' },
  empty: { ...textStyles.bodyMd, color: colors.onSurfaceVariant, marginBottom: spacing.md },
  card: { marginBottom: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { ...textStyles.titleLg, color: colors.onSurface },
  specialty: { ...textStyles.bodyMd, color: colors.onSurfaceVariant, marginTop: 4 },
  location: { ...textStyles.labelMd, color: colors.onSurfaceVariant, marginTop: 4 },
});
