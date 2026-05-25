import { StyleSheet, Text, View } from 'react-native';
import { colors, radii } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

type Props = {
  percent: number;
  showLabel?: boolean;
  height?: number;
};

export function ProgressBar({ percent, showLabel = true, height = 32 }: Props) {
  const clamped = Math.min(100, Math.max(0, percent));
  return (
    <View style={styles.row}>
      <View style={[styles.track, { height }]}>
        <View style={[styles.fill, { width: `${clamped}%`, height }]} />
      </View>
      {showLabel && (
        <Text style={styles.percent} accessibilityLabel={`${clamped} percent complete`}>
          {clamped}%
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  track: {
    flex: 1,
    backgroundColor: 'rgba(76, 86, 175, 0.1)',
    borderRadius: radii.full,
    overflow: 'hidden',
  },
  fill: {
    backgroundColor: colors.primaryContainer,
    borderRadius: radii.full,
    position: 'absolute',
    left: 0,
    top: 0,
  },
  percent: {
    ...textStyles.headlineMd,
    color: colors.primaryContainer,
    minWidth: 48,
    textAlign: 'right',
  },
});
