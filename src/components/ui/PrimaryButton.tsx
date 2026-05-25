import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { MaterialIcon } from './MaterialIcon';
import { lightImpact } from '@/lib/haptics';
import { colors, radii, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

type Props = {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  showArrow?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
};

export function PrimaryButton({
  label,
  onPress,
  disabled,
  showArrow,
  style,
  accessibilityLabel,
}: Props) {
  return (
    <Pressable
      onPress={async () => {
        if (disabled) return;
        await lightImpact();
        onPress?.();
      }}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
    >
      <Text style={styles.label}>{label}</Text>
      {showArrow && <MaterialIcon name="arrow-forward" size={18} color={colors.onPrimaryContainer} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 48,
    minHeight: 44,
    backgroundColor: colors.primaryContainer,
    borderRadius: radii.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    shadowColor: colors.primaryContainer,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  label: {
    ...textStyles.labelLg,
    color: colors.onPrimaryContainer,
    textTransform: 'none',
    letterSpacing: 0,
    fontSize: 14,
  },
});
