import { StyleSheet, Text, View } from 'react-native';
import { colors, radii } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

type Variant = 'default' | 'success' | 'active';

type Props = {
  label: string;
  variant?: Variant;
};

export function Chip({ label, variant = 'default' }: Props) {
  return (
    <View style={[styles.chip, variant === 'success' && styles.success, variant === 'active' && styles.active]}>
      <Text
        style={[
          styles.text,
          variant === 'success' && styles.successText,
          variant === 'active' && styles.activeText,
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  success: {
    backgroundColor: colors.successContainer,
    borderColor: colors.successContainer,
  },
  active: {
    backgroundColor: colors.surfaceContainerHigh,
  },
  text: {
    ...textStyles.labelMd,
    color: colors.onSurface,
  },
  successText: {
    color: colors.success,
  },
  activeText: {
    color: colors.onSurface,
  },
});
