import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { MaterialIcon } from './MaterialIcon';
import { colors, radii, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

type Props = TextInputProps & {
  label: string;
  icon?: keyof typeof import('@expo/vector-icons').MaterialIcons.glyphMap;
  optional?: boolean;
  required?: boolean;
};

export function TextField({ label, icon, optional, required, style, ...props }: Props) {
  return (
    <View style={styles.group}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
        {optional && <Text style={styles.optional}>Optional</Text>}
      </View>
      <View style={styles.inputWrap}>
        {icon && (
          <View style={styles.icon}>
            <MaterialIcon name={icon} size={20} color={colors.onSurfaceVariant} />
          </View>
        )}
        <TextInput
          style={[styles.input, icon && styles.inputWithIcon, style]}
          placeholderTextColor={colors.outline}
          accessibilityLabel={label}
          {...props}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: spacing.xs,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  label: {
    ...textStyles.labelMd,
    color: colors.onSurface,
    fontSize: 11,
  },
  optional: {
    ...textStyles.bodyMd,
    color: colors.onSurfaceVariant,
    opacity: 0.7,
    fontSize: 11,
  },
  required: {
    color: colors.error,
  },
  inputWrap: {
    position: 'relative',
  },
  icon: {
    position: 'absolute',
    left: spacing.sm,
    top: 14,
    zIndex: 1,
  },
  input: {
    ...textStyles.bodyMd,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.md,
    paddingVertical: 14,
    paddingHorizontal: spacing.sm,
    color: colors.onSurface,
    minHeight: 48,
  },
  inputWithIcon: {
    paddingLeft: 36,
  },
});
