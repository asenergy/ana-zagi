import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AmbientBackground } from '@/components/ui/AmbientBackground';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { LegalReaderModal } from '@/components/legal/LegalReaderModal';
import { lightImpact } from '@/lib/haptics';
import { useLegalStore } from '@/stores/legalStore';
import { LEGAL_DOCS, LEGAL_EFFECTIVE_DATE, type LegalDoc } from '@/data/legal';
import { colors, radii, shadows, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

type IconName = keyof typeof import('@expo/vector-icons').MaterialIcons.glyphMap;

const HIGHLIGHTS: { icon: IconName; text: string }[] = [
  { icon: 'lock', text: 'Encrypted in transit & at rest (TLS 1.2+, AES-256)' },
  { icon: 'do-not-disturb-on', text: 'We never sell or rent your personal data' },
  { icon: 'manage-accounts', text: 'Access, export or delete your data anytime' },
  { icon: 'verified-user', text: 'Compliant with Nigeria’s NDPR 2019 & NDPA 2023' },
];

const DOC_META: Record<LegalDoc['id'], { icon: IconName; subtitle: string }> = {
  terms: { icon: 'description', subtitle: 'Your rights & responsibilities' },
  privacy: { icon: 'privacy-tip', subtitle: 'How we collect and use your data' },
  data: { icon: 'storage', subtitle: 'Storage, security & processing details' },
};

export default function LegalConsentScreen() {
  const accept = useLegalStore((s) => s.accept);
  const insets = useSafeAreaInsets();
  const [agreed, setAgreed] = useState(false);
  const [openDoc, setOpenDoc] = useState<LegalDoc['id'] | null>(null);

  const onContinue = async () => {
    if (!agreed) return;
    await accept();
    // useAuthRouting picks up the accepted flag and advances to onboarding.
  };

  const toggle = async () => {
    await lightImpact();
    setAgreed((v) => !v);
  };

  const openReader = async (id: LegalDoc['id']) => {
    await lightImpact();
    setOpenDoc(id);
  };

  return (
    <View style={styles.screen}>
      <AmbientBackground />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + spacing.lg }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brand}>
          <View style={styles.iconCircle}>
            <MaterialIcon name="shield" size={28} color={colors.primaryContainer} />
          </View>
          <Text style={styles.title}>Your privacy comes first</Text>
          <Text style={styles.subtitle}>
            Before you get started, here’s how A.N.A Zagi protects and handles your data.
          </Text>
        </View>

        <View style={styles.card}>
          {HIGHLIGHTS.map((h, i) => (
            <View key={h.text} style={[styles.highlightRow, i > 0 && styles.highlightDivider]}>
              <View style={styles.highlightIcon}>
                <MaterialIcon name={h.icon} size={18} color={colors.primary} />
              </View>
              <Text style={styles.highlightText}>{h.text}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionLabel}>Legal documents</Text>
        <View style={styles.docList}>
          {LEGAL_DOCS.map((doc) => {
            const meta = DOC_META[doc.id];
            return (
              <Pressable
                key={doc.id}
                onPress={() => openReader(doc.id)}
                style={({ pressed }) => [styles.docRow, pressed && styles.docRowPressed]}
                accessibilityRole="button"
                accessibilityLabel={`Read ${doc.title}`}
              >
                <View style={styles.docIcon}>
                  <MaterialIcon name={meta.icon} size={20} color={colors.secondary} />
                </View>
                <View style={styles.docTextWrap}>
                  <Text style={styles.docTitle}>{doc.title}</Text>
                  <Text style={styles.docSubtitle}>{meta.subtitle}</Text>
                </View>
                <MaterialIcon name="chevron-right" size={22} color={colors.onSurfaceVariant} />
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.finePrint}>
          Governed by the laws of the Federal Republic of Nigeria · Effective{' '}
          {LEGAL_EFFECTIVE_DATE}
        </Text>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <Pressable
          onPress={toggle}
          style={styles.checkboxRow}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: agreed }}
          accessibilityLabel="I have read and agree to the Terms of Service, Privacy Policy and Data Policy"
        >
          <MaterialIcon
            name={agreed ? 'check-box' : 'check-box-outline-blank'}
            size={24}
            color={agreed ? colors.primaryContainer : colors.outline}
          />
          <Text style={styles.checkboxLabel}>
            I have read and agree to the{' '}
            <Text style={styles.checkboxEmphasis}>Terms of Service</Text>,{' '}
            <Text style={styles.checkboxEmphasis}>Privacy Policy</Text> &amp;{' '}
            <Text style={styles.checkboxEmphasis}>Data Policy</Text>.
          </Text>
        </Pressable>

        <PrimaryButton
          label="Agree & Continue"
          showArrow
          onPress={onContinue}
          disabled={!agreed}
        />
      </View>

      <LegalReaderModal docId={openDoc} onClose={() => setOpenDoc(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scroll: {
    paddingHorizontal: spacing.marginMobile,
    paddingBottom: spacing.lg,
  },
  brand: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(245, 124, 0, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(245, 124, 0, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    ...textStyles.headlineMd,
    color: colors.onSurface,
    textAlign: 'center',
    alignSelf: 'stretch',
  },
  subtitle: {
    ...textStyles.bodyMd,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: spacing.xs,
    maxWidth: 320,
    lineHeight: 20,
  },
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: 'rgba(222, 193, 175, 0.4)',
    paddingHorizontal: spacing.md,
    ...shadows.card,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 11,
  },
  highlightDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.outlineVariant,
  },
  highlightIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(245, 124, 0, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightText: {
    ...textStyles.bodyMd,
    color: colors.onSurface,
    flex: 1,
    lineHeight: 19,
  },
  sectionLabel: {
    ...textStyles.labelLg,
    color: colors.onSurfaceVariant,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  docList: {
    gap: spacing.sm,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: 'rgba(222, 193, 175, 0.4)',
    padding: spacing.md,
    minHeight: 64,
  },
  docRowPressed: {
    backgroundColor: colors.surfaceContainerLow,
  },
  docIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.secondaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docTextWrap: {
    flex: 1,
  },
  docTitle: {
    ...textStyles.bodyLg,
    color: colors.onSurface,
    fontWeight: '600',
    fontSize: 15,
  },
  docSubtitle: {
    ...textStyles.bodyMd,
    color: colors.onSurfaceVariant,
    fontSize: 13,
    marginTop: 1,
  },
  finePrint: {
    ...textStyles.labelMd,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: spacing.lg,
    lineHeight: 16,
  },
  footer: {
    paddingHorizontal: spacing.marginMobile,
    paddingTop: spacing.md,
    gap: spacing.md,
    backgroundColor: colors.surfaceContainerLowest,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.outlineVariant,
    ...shadows.bottomNav,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 44,
  },
  checkboxLabel: {
    ...textStyles.bodyMd,
    color: colors.onSurfaceVariant,
    flex: 1,
    lineHeight: 19,
  },
  checkboxEmphasis: {
    color: colors.onSurface,
    fontWeight: '600',
  },
});
