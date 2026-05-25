import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MobileTopBar } from '@/components/ui/MobileTopBar';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { FAB } from '@/components/ui/FAB';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { useProjectStore } from '@/stores/projectStore';
import { colors, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

export default function SiteInventoryScreen() {
  const router = useRouter();
  const inventory = useProjectStore((s) => s.inventory);

  const statusVariant = (status: string) => {
    if (status === 'In Stock') return 'success' as const;
    if (status === 'Low') return 'default' as const;
    return 'default' as const;
  };

  return (
    <View style={styles.root}>
      <MobileTopBar title="Site Inventory" showBack showMenu={false} onBackPress={() => router.back()} />
      <ScreenContainer withBottomNav={false} withFab>
        {inventory.map((item) => (
          <Card key={item.id} style={styles.card}>
            <Text style={styles.name}>{item.name}</Text>
            <View style={styles.row}>
              <Text style={styles.qty}>
                {item.quantity} {item.unit}
              </Text>
              <Chip label={item.status} variant={statusVariant(item.status)} />
            </View>
          </Card>
        ))}
      </ScreenContainer>
      <FAB icon="add" accessibilityLabel="Add inventory item" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.level0 },
  card: { marginBottom: spacing.md },
  name: { ...textStyles.titleLg, color: colors.onSurface, marginBottom: spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  qty: { ...textStyles.bodyLg, color: colors.onSurface },
});
