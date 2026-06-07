import { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { MobileTopBar } from '@/components/ui/MobileTopBar';
import { Card } from '@/components/ui/Card';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { listVerifications, reviewVerification } from '@/lib/api/admin';
import type { VerificationRequest } from '@/data/mock/types';
import { colors, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

export default function VerificationQueueScreen() {
  const [queue, setQueue] = useState<VerificationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const items = await listVerifications('pending');
      setQueue(items);
    } catch {
      setQueue([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const review = async (id: string, status: 'approved' | 'rejected') => {
    setBusy(id);
    try {
      await reviewVerification(id, status);
      setQueue((prev) => prev.filter((q) => q.id !== id));
    } catch (err) {
      Alert.alert('Could not update', err instanceof Error ? err.message : 'Try again.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <View style={styles.root}>
      <MobileTopBar title="Verification" showMenu={false} />
      <ScreenContainer>
        <Text style={styles.title}>Verification Queue</Text>
        {!loading && queue.length === 0 ? (
          <Text style={styles.empty}>No pending requests right now.</Text>
        ) : null}
        {queue.map((item) => (
          <Card key={item.id} style={styles.card}>
            <View style={styles.avatar}>
              <Text style={styles.initials}>{item.name.slice(0, 2).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.role}>{item.role}</Text>
              <Text style={styles.time}>Submitted {item.submittedAt}</Text>
            </View>
            <View style={styles.actions}>
              <PrimaryButton
                label={busy === item.id ? '...' : 'Approve'}
                onPress={() => review(item.id, 'approved')}
                style={styles.smallBtn}
                disabled={busy === item.id}
              />
              <PrimaryButton
                label="Reject"
                onPress={() => review(item.id, 'rejected')}
                style={styles.rejectBtn}
                disabled={busy === item.id}
              />
            </View>
          </Card>
        ))}
      </ScreenContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.level0 },
  title: { ...textStyles.headlineMdMobile, color: colors.onSurface, marginBottom: spacing.lg },
  empty: { ...textStyles.bodyMd, color: colors.onSurfaceVariant, marginBottom: spacing.md },
  card: { marginBottom: spacing.md, gap: spacing.md },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 8,
    backgroundColor: colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  initials: { ...textStyles.titleLg, color: colors.onSecondaryContainer },
  name: { ...textStyles.titleLg, color: colors.onSurface },
  role: { ...textStyles.bodyMd, color: colors.onSurfaceVariant },
  time: { ...textStyles.labelMd, color: colors.onSurfaceVariant, marginTop: 4 },
  actions: { flexDirection: 'row', gap: spacing.sm },
  smallBtn: { flex: 1, height: 40 },
  rejectBtn: { flex: 1, height: 40, backgroundColor: colors.errorContainer },
});
