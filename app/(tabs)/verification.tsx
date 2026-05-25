import { StyleSheet, Text, View } from 'react-native';
import { MobileTopBar } from '@/components/ui/MobileTopBar';
import { Card } from '@/components/ui/Card';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { MOCK_VERIFICATION_QUEUE } from '@/data/mock/seed';
import { colors, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

export default function VerificationQueueScreen() {
  return (
    <View style={styles.root}>
      <MobileTopBar title="Verification" showMenu={false} />
      <ScreenContainer>
        <Text style={styles.title}>Verification Queue</Text>
        {MOCK_VERIFICATION_QUEUE.map((item) => (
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
              <PrimaryButton label="Approve" onPress={() => {}} style={styles.smallBtn} />
              <PrimaryButton
                label="Reject"
                onPress={() => {}}
                style={styles.rejectBtn}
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
