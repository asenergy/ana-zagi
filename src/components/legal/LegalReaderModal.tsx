import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import { LegalDocBody } from '@/components/legal/LegalDocument';
import { LEGAL_DOCS, type LegalDoc } from '@/data/legal';
import { colors, radii, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

type Props = {
  docId: LegalDoc['id'] | null;
  onClose: () => void;
};

/** iOS-style page sheet that presents a single legal document for reading. */
export function LegalReaderModal({ docId, onClose }: Props) {
  const doc = LEGAL_DOCS.find((d) => d.id === docId) ?? null;

  return (
    <Modal
      visible={!!doc}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.sheet}>
        <View style={styles.handle} />
        <View style={styles.header}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {doc?.tabLabel}
          </Text>
          <Pressable
            onPress={onClose}
            style={styles.closeBtn}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <MaterialIcon name="close" size={22} color={colors.onSurfaceVariant} />
          </Pressable>
        </View>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator
        >
          {doc ? <LegalDocBody doc={doc} /> : null}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    flex: 1,
    backgroundColor: colors.surfaceContainerLowest,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: radii.full,
    backgroundColor: colors.outlineVariant,
    marginTop: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.marginMobile,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.outlineVariant,
  },
  headerTitle: {
    ...textStyles.titleLg,
    color: colors.onSurface,
    flex: 1,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceContainer,
  },
  content: {
    paddingHorizontal: spacing.marginMobile,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
});
