import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme/tokens';

export function AmbientBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={[styles.blob, styles.blobPrimary]} />
      <View style={[styles.blob, styles.blobSecondary]} />
    </View>
  );
}

const styles = StyleSheet.create({
  blob: {
    position: 'absolute',
    borderRadius: 9999,
    opacity: 0.3,
  },
  blobPrimary: {
    width: '50%',
    height: '50%',
    top: '-10%',
    left: '-10%',
    backgroundColor: colors.primaryFixed,
  },
  blobSecondary: {
    width: '40%',
    height: '40%',
    bottom: '-10%',
    right: '-10%',
    backgroundColor: colors.secondaryContainer,
    opacity: 0.2,
  },
});
