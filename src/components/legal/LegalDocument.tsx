import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { lightImpact } from '@/lib/haptics';
import { LEGAL_DOCS, type LegalDoc } from '@/data/legal';
import { colors, radii, shadows, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

/** A non-bullet line that reads as a sub-heading (e.g. "2.1 …", "Step 1: …"). */
function isSubHeading(line: string): boolean {
  if (line.startsWith('• ')) return false;
  if (/^\d+\.\d+\s/.test(line)) return true;
  if (/^Step \d+:/.test(line)) return true;
  return false;
}

/** Renders a single legal document's title + sections (no tabs, no scroll wrapper). */
export function LegalDocBody({ doc }: { doc: LegalDoc }) {
  return (
    <View>
      <Text style={styles.docTitle}>{doc.title}</Text>
      <View style={styles.effectivePill}>
        <Text style={styles.effectiveText}>Effective {doc.effectiveDate}</Text>
      </View>

      {doc.sections.map((section, si) => (
        <View key={section.heading} style={[styles.section, si > 0 && styles.sectionSpaced]}>
          <Text style={styles.heading}>{section.heading}</Text>
          {section.body.map((line, i) => {
            const key = `${section.heading}-${i}`;
            if (line.startsWith('• ')) {
              return (
                <View key={key} style={styles.bulletRow}>
                  <Text style={styles.bulletDot}>•</Text>
                  <Text style={styles.bulletText}>{line.slice(2)}</Text>
                </View>
              );
            }
            if (isSubHeading(line)) {
              return (
                <Text key={key} style={styles.subHeading}>
                  {line}
                </Text>
              );
            }
            return (
              <Text key={key} style={styles.paragraph}>
                {line}
              </Text>
            );
          })}
        </View>
      ))}
    </View>
  );
}

type Props = {
  docs?: LegalDoc[];
  initialId?: LegalDoc['id'];
  /** When false, the inner ScrollView is disabled (e.g. nested inside another scroll). */
  scroll?: boolean;
  style?: ViewStyle;
};

/** Tabbed reader across all documents — used by the standalone Legal & Privacy screen. */
export function LegalDocument({ docs = LEGAL_DOCS, initialId, scroll = true, style }: Props) {
  const [activeId, setActiveId] = useState(initialId ?? docs[0]?.id);
  const scrollRef = useRef<ScrollView>(null);
  const active = docs.find((d) => d.id === activeId) ?? docs[0];

  if (!active) return null;

  return (
    <View style={[styles.root, style]}>
      <View style={styles.tabBar}>
        {docs.map((doc) => {
          const selected = doc.id === active.id;
          return (
            <Pressable
              key={doc.id}
              onPress={async () => {
                await lightImpact();
                setActiveId(doc.id);
                scrollRef.current?.scrollTo({ y: 0, animated: false });
              }}
              style={[styles.tab, selected && styles.tabSelected]}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={doc.title}
            >
              <Text style={[styles.tabLabel, selected && styles.tabLabelSelected]}>
                {doc.tabLabel}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {scroll ? (
        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator
        >
          <LegalDocBody doc={active} />
        </ScrollView>
      ) : (
        <LegalDocBody doc={active} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: radii.full,
    padding: 4,
    marginBottom: spacing.md,
  },
  tab: {
    flex: 1,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.full,
    paddingVertical: spacing.xs,
  },
  tabSelected: {
    backgroundColor: colors.surfaceContainerLowest,
    ...shadows.card,
  },
  tabLabel: {
    ...textStyles.labelLg,
    color: colors.onSurfaceVariant,
    textTransform: 'none',
    letterSpacing: 0,
    fontSize: 13,
  },
  tabLabelSelected: {
    color: colors.primary,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.lg,
  },
  docTitle: {
    ...textStyles.headlineSm,
    color: colors.onSurface,
  },
  effectivePill: {
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.full,
    backgroundColor: 'rgba(245, 124, 0, 0.12)',
  },
  effectiveText: {
    ...textStyles.labelMd,
    color: colors.primary,
    fontSize: 11,
  },
  section: {
    paddingTop: spacing.lg,
  },
  sectionSpaced: {
    marginTop: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.outlineVariant,
  },
  heading: {
    ...textStyles.titleLg,
    color: colors.onSurface,
    fontSize: 16,
    marginBottom: spacing.sm,
  },
  subHeading: {
    ...textStyles.bodyMd,
    color: colors.onSurface,
    fontWeight: '600',
    marginTop: spacing.sm,
    marginBottom: 2,
  },
  paragraph: {
    ...textStyles.bodyMd,
    color: colors.onSurfaceVariant,
    lineHeight: 21,
    marginBottom: spacing.xs,
  },
  bulletRow: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
    paddingRight: spacing.xs,
  },
  bulletDot: {
    ...textStyles.bodyMd,
    color: colors.primaryContainer,
    width: 16,
    lineHeight: 21,
    textAlign: 'center',
  },
  bulletText: {
    ...textStyles.bodyMd,
    color: colors.onSurfaceVariant,
    lineHeight: 21,
    flex: 1,
  },
});
