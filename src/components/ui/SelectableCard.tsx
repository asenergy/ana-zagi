import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialIcon } from './MaterialIcon';
import { lightImpact } from '@/lib/haptics';
import { colors, radii, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

type Props = {
  label: string;
  sublabel?: string;
  icon?: keyof typeof import('@expo/vector-icons').MaterialIcons.glyphMap;
  selected: boolean;
  onPress: () => void;
};

export function SelectableCard({ label, sublabel, icon, selected, onPress }: Props) {
  return (
    <Pressable
      style={[styles.card, selected && styles.cardSelected]}
      onPress={async () => {
        await lightImpact();
        onPress();
      }}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
    >
      {icon ? (
        <MaterialIcon
          name={icon}
          size={28}
          color={selected ? colors.primaryContainer : colors.onSurfaceVariant}
        />
      ) : null}
      <View style={styles.textWrap}>
        <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
        {sublabel ? <Text style={styles.sublabel}>{sublabel}</Text> : null}
      </View>
      {selected ? (
        <MaterialIcon name="check-circle" size={22} color={colors.primaryContainer} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.surfaceContainerLowest,
    marginBottom: spacing.sm,
  },
  cardSelected: {
    borderColor: colors.primaryContainer,
    backgroundColor: 'rgba(245, 124, 0, 0.08)',
  },
  textWrap: { flex: 1 },
  label: { ...textStyles.titleLg, color: colors.onSurface, fontSize: 16 },
  labelSelected: { color: colors.primary },
  sublabel: { ...textStyles.bodyMd, color: colors.onSurfaceVariant, marginTop: 2 },
});
