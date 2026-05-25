import { Pressable, StyleSheet } from 'react-native';
import { MaterialIcon } from './MaterialIcon';
import { lightImpact } from '@/lib/haptics';
import { colors, layout, radii, shadows } from '@/theme/tokens';

type Props = {
  icon?: keyof typeof import('@expo/vector-icons').MaterialIcons.glyphMap;
  onPress?: () => void;
  accessibilityLabel?: string;
};

export function FAB({
  icon = 'add-a-photo',
  onPress,
  accessibilityLabel = 'Add photo',
}: Props) {
  return (
    <Pressable
      onPress={async () => {
        await lightImpact();
        onPress?.();
      }}
      style={({ pressed }) => [styles.fab, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <MaterialIcon name={icon} size={28} color={colors.onPrimary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 96,
    width: layout.fabSize,
    height: layout.fabSize,
    borderRadius: radii.full,
    backgroundColor: colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.fab,
    minWidth: 44,
    minHeight: 44,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
});
