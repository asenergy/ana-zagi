import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MobileTopBar } from '@/components/ui/MobileTopBar';
import { LegalDocument } from '@/components/legal/LegalDocument';
import { colors, spacing } from '@/theme/tokens';

export default function LegalScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <MobileTopBar title="Legal & Privacy" showBack onBackPress={() => router.back()} />
      <View style={[styles.body, { paddingBottom: insets.bottom + spacing.md }]}>
        <LegalDocument />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.level0,
  },
  body: {
    flex: 1,
    paddingHorizontal: spacing.marginMobile,
    paddingTop: spacing.md,
  },
});
