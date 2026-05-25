import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { colors } from '@/theme/tokens';

/** Boot screen while auth routing picks the first real destination. */
export default function Index() {
  return (
    <View style={styles.boot}>
      <ActivityIndicator size="large" color={colors.primaryContainer} />
    </View>
  );
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.level0,
  },
});
