import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  LayoutAnimation,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  TextInput,
  UIManager,
  View,
} from 'react-native';
import { MobileTopBar } from '@/components/ui/MobileTopBar';
import { Card } from '@/components/ui/Card';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import { SelectableCard } from '@/components/ui/SelectableCard';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import {
  BUILDING_CATEGORIES,
  getBuildingPathLabel,
  getDefaultSpecValues,
  getVariant,
  resolveCoefficients,
} from '@/lib/calculator/buildingTypes';
import {
  estimateMaterials,
  formatNaira,
  type MaterialType,
} from '@/lib/calculator/materialEstimator';
import { lightImpact } from '@/lib/haptics';
import { colors, radii, shadows, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const MATERIAL_OPTIONS: {
  id: MaterialType;
  label: string;
  sublabel: string;
  icon: keyof typeof import('@expo/vector-icons').MaterialIcons.glyphMap;
}[] = [
  { id: 'concrete', label: 'Concrete', sublabel: 'Mix 1:2:4', icon: 'foundation' },
  { id: 'sand', label: 'Sharp Sand', sublabel: 'Filling', icon: 'grain' },
  { id: 'gravel', label: 'Gravel', sublabel: '20mm aggregate', icon: 'terrain' },
];

const STEPS = ['Building type', 'Variant', 'Specifications', 'Dimensions'] as const;

export default function MaterialEstimatorScreen() {
  const [step, setStep] = useState(0);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [variantId, setVariantId] = useState<string | null>(null);
  const [specs, setSpecs] = useState<Record<string, string | number>>({});

  const [length, setLength] = useState('12.5');
  const [width, setWidth] = useState('8.0');
  const [depth, setDepth] = useState('0.15');
  const [materialType, setMaterialType] = useState<MaterialType>('concrete');
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [wastage, setWastage] = useState('5');
  const [mixRatio, setMixRatio] = useState('1:2:4');

  const variant = categoryId && variantId ? getVariant(categoryId, variantId) : undefined;
  const buildingPath =
    categoryId && variantId ? getBuildingPathLabel(categoryId, variantId, specs) : '';

  useEffect(() => {
    if (!variant) return;
    const defaults = getDefaultSpecValues(variant);
    setSpecs((prev) => ({ ...defaults, ...prev }));
    if (variant.defaultDimensions) {
      setLength(String(variant.defaultDimensions.length));
      setWidth(String(variant.defaultDimensions.width));
      setDepth(String(variant.defaultDimensions.height));
    }
    const coeffs = resolveCoefficients(categoryId!, variantId!, defaults, materialType, mixRatio);
    setWastage(String(coeffs.defaultWastagePercent));
    setMixRatio(coeffs.defaultMixRatio);
  }, [categoryId, variantId]);

  const result = useMemo(
    () =>
      estimateMaterials({
        length: parseFloat(length) || 0,
        width: parseFloat(width) || 0,
        height: parseFloat(depth) || 0,
        wastagePercent: parseFloat(wastage) || 0,
        materialType,
        mixRatio,
        categoryId: categoryId ?? undefined,
        variantId: variantId ?? undefined,
        specs,
      }),
    [length, width, depth, wastage, materialType, mixRatio, categoryId, variantId, specs],
  );

  const resetWizard = async () => {
    await lightImpact();
    setStep(0);
    setCategoryId(null);
    setVariantId(null);
    setSpecs({});
  };

  const goNext = async () => {
    await lightImpact();
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setStep((s) => Math.min(s + 1, 3));
  };

  const goBack = async () => {
    await lightImpact();
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setStep((s) => Math.max(s - 1, 0));
  };

  const toggleAdvanced = async () => {
    await lightImpact();
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setAdvancedOpen((open) => !open);
  };

  const exportPdf = async () => {
    await lightImpact();
    Alert.alert('Export to PDF', 'PDF export will be available in a future update.');
  };

  const shareWithClient = async () => {
    await lightImpact();
    const summary = [
      buildingPath ? `Building: ${buildingPath}` : '',
      `Material estimate — ${materialType}`,
      `Volume: ${result.totalVolumeM3.toFixed(2)} m³`,
      `Cement: ${result.cementBags} bags (50kg)`,
      `Sand: ${result.sandTonnes.toFixed(2)} tonnes`,
      `Gravel: ${result.gravelTonnes.toFixed(2)} tonnes`,
      `Est. labor & logistics: ${formatNaira(result.laborCostNaira)}`,
    ]
      .filter(Boolean)
      .join('\n');
    await Share.share({ message: summary, title: 'Material Estimate' });
  };

  const dimLabels = variant?.dimensionLabels ?? {
    length: 'Length (m)',
    width: 'Width (m)',
    height: 'Depth (m)',
  };

  return (
    <View style={styles.root}>
      <MobileTopBar />
      <ScreenContainer>
        <Text style={styles.pageTitle}>Material Estimator</Text>
        <Text style={styles.intro}>
          Select your building type first, then refine specifications for accurate quantities.
        </Text>

        <View style={styles.stepRow}>
          {STEPS.map((label, i) => (
            <View key={label} style={styles.stepItem}>
              <View style={[styles.stepDot, i <= step && styles.stepDotActive]}>
                <Text style={[styles.stepNum, i <= step && styles.stepNumActive]}>{i + 1}</Text>
              </View>
              <Text style={[styles.stepLabel, i === step && styles.stepLabelActive]} numberOfLines={1}>
                {label}
              </Text>
            </View>
          ))}
        </View>

        {buildingPath ? (
          <Pressable onPress={resetWizard} style={styles.breadcrumb}>
            <Text style={styles.breadcrumbText}>{buildingPath}</Text>
            <Text style={styles.breadcrumbChange}>Change</Text>
          </Pressable>
        ) : null}

        {step === 0 && (
          <Card style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Choose building category</Text>
            {BUILDING_CATEGORIES.map((cat) => (
              <SelectableCard
                key={cat.id}
                label={cat.label}
                icon={cat.icon}
                selected={categoryId === cat.id}
                onPress={async () => {
                  setCategoryId(cat.id);
                  setVariantId(null);
                  setSpecs({});
                  await lightImpact();
                  LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                  setStep(1);
                }}
              />
            ))}
          </Card>
        )}

        {step === 1 && categoryId && (
          <Card style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Choose building type</Text>
            {BUILDING_CATEGORIES.find((c) => c.id === categoryId)?.variants.map((v) => (
              <SelectableCard
                key={v.id}
                label={v.label}
                selected={variantId === v.id}
                onPress={async () => {
                  setVariantId(v.id);
                  setSpecs(getDefaultSpecValues(v));
                  await lightImpact();
                  LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                  setStep(2);
                }}
              />
            ))}
            <PrimaryButton label="Back" onPress={goBack} style={{ marginTop: spacing.sm }} />
          </Card>
        )}

        {step === 2 && variant && (
          <Card style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Specifications</Text>
            {variant.specs.map((field) =>
              field.kind === 'choice' ? (
                <View key={field.key} style={styles.specGroup}>
                  <Text style={styles.specLabel}>{field.label}</Text>
                  <View style={styles.chipRow}>
                    {field.options.map((opt) => (
                      <Pressable
                        key={opt.id}
                        style={[styles.specChip, specs[field.key] === opt.id && styles.specChipOn]}
                        onPress={() => setSpecs((s) => ({ ...s, [field.key]: opt.id }))}
                      >
                        <Text
                          style={[
                            styles.specChipText,
                            specs[field.key] === opt.id && styles.specChipTextOn,
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ) : (
                <View key={field.key} style={styles.specGroup}>
                  <Text style={styles.specLabel}>
                    {field.label}
                    {field.unit ? ` (${field.unit})` : ''}
                  </Text>
                  <TextInput
                    style={styles.dimensionInput}
                    value={String(specs[field.key] ?? field.default ?? '')}
                    onChangeText={(t) =>
                      setSpecs((s) => ({ ...s, [field.key]: parseFloat(t) || 0 }))
                    }
                    keyboardType="decimal-pad"
                  />
                </View>
              ),
            )}
            <View style={styles.navRow}>
              <PrimaryButton label="Back" onPress={goBack} style={styles.navHalf} />
              <PrimaryButton label="Continue" showArrow onPress={goNext} style={styles.navHalf} />
            </View>
          </Card>
        )}

        {step === 3 && categoryId && variantId && (
          <>
            <Card style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <MaterialIcon name="straighten" size={22} color={colors.secondary} />
                <Text style={styles.sectionTitle}>Project Dimensions</Text>
              </View>
              <DimensionField label={dimLabels.length} value={length} onChangeText={setLength} />
              <DimensionField label={dimLabels.width} value={width} onChangeText={setWidth} />
              <DimensionField label={dimLabels.height} value={depth} onChangeText={setDepth} />
              <View style={styles.volumeRow}>
                <Text style={styles.volumeLabel}>Total Volume</Text>
                <Text style={styles.volumeValue}>{result.totalVolumeM3.toFixed(2)} m³</Text>
              </View>
            </Card>

            <Card style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <MaterialIcon name="layers" size={22} color={colors.secondary} />
                <Text style={styles.sectionTitle}>Material Type</Text>
              </View>
              <View style={styles.materialGrid}>
                {MATERIAL_OPTIONS.map((option) => (
                  <MaterialOption
                    key={option.id}
                    {...option}
                    selected={materialType === option.id}
                    onPress={() => setMaterialType(option.id)}
                  />
                ))}
              </View>
            </Card>

            <Pressable
              onPress={toggleAdvanced}
              style={styles.advancedBar}
              accessibilityRole="button"
              accessibilityState={{ expanded: advancedOpen }}
            >
              <View style={styles.advancedLeft}>
                <MaterialIcon name="tune" size={22} color={colors.onSurfaceVariant} />
                <Text style={styles.advancedLabel}>Advanced (Wastage, Mix)</Text>
              </View>
              <MaterialIcon
                name={advancedOpen ? 'expand-less' : 'expand-more'}
                size={24}
                color={colors.onSurfaceVariant}
              />
            </Pressable>

            {advancedOpen && (
              <Card style={styles.advancedCard}>
                <View style={styles.advancedField}>
                  <Text style={styles.advancedFieldLabel}>Wastage %</Text>
                  <TextInput
                    style={styles.advancedInput}
                    value={wastage}
                    onChangeText={setWastage}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={styles.advancedField}>
                  <Text style={styles.advancedFieldLabel}>Mix ratio</Text>
                  <TextInput style={styles.advancedInput} value={mixRatio} onChangeText={setMixRatio} />
                </View>
              </Card>
            )}

            <View style={styles.resultsCard}>
              <View style={styles.resultsDecor} />
              <View style={styles.sectionHeader}>
                <MaterialIcon name="analytics" size={22} color={colors.onPrimaryContainer} />
                <Text style={styles.resultsTitle}>Estimated Requirements</Text>
              </View>
              <View style={styles.resultBlock}>
                <Text style={styles.resultLabel}>Cement (50kg Bags)</Text>
                <Text style={styles.resultHero}>
                  {result.cementBags} <Text style={styles.resultUnit}>bags</Text>
                </Text>
              </View>
              <View style={styles.resultDivider} />
              <View style={styles.resultBlock}>
                <Text style={styles.resultLabel}>Sand Quantity</Text>
                <Text style={styles.resultMd}>
                  {result.sandTonnes.toFixed(2)} <Text style={styles.resultUnit}>tonnes</Text>
                </Text>
              </View>
              <View style={styles.resultBlock}>
                <Text style={styles.resultLabel}>Gravel Quantity</Text>
                <Text style={styles.resultMd}>
                  {result.gravelTonnes.toFixed(2)} <Text style={styles.resultUnit}>tonnes</Text>
                </Text>
              </View>
              <View style={styles.laborRow}>
                <Text style={styles.resultLabel}>Est. Labor & Logistics</Text>
                <Text style={styles.laborValue}>{formatNaira(result.laborCostNaira)}</Text>
              </View>
            </View>

            <View style={styles.actions}>
              <Pressable onPress={exportPdf} style={styles.exportBtn}>
                <MaterialIcon name="picture-as-pdf" size={20} color={colors.onPrimary} />
                <Text style={styles.exportLabel}>Export to PDF</Text>
              </Pressable>
              <Pressable onPress={shareWithClient} style={styles.shareBtn}>
                <MaterialIcon name="share" size={20} color={colors.secondary} />
                <Text style={styles.shareLabel}>Share with Client</Text>
              </Pressable>
            </View>
            <PrimaryButton label="Back to specifications" onPress={goBack} />
          </>
        )}
      </ScreenContainer>
    </View>
  );
}

function DimensionField({
  label,
  value,
  onChangeText,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
}) {
  return (
    <View style={styles.dimensionField}>
      <Text style={styles.dimensionLabel}>{label}</Text>
      <TextInput
        style={styles.dimensionInput}
        value={value}
        onChangeText={onChangeText}
        keyboardType="decimal-pad"
        accessibilityLabel={label}
      />
    </View>
  );
}

function MaterialOption({
  label,
  sublabel,
  icon,
  selected,
  onPress,
}: {
  label: string;
  sublabel: string;
  icon: keyof typeof import('@expo/vector-icons').MaterialIcons.glyphMap;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.materialOption, selected && styles.materialOptionSelected]}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
    >
      {selected && <View style={styles.materialDot} />}
      <MaterialIcon
        name={icon}
        size={28}
        color={selected ? colors.secondary : colors.onSurfaceVariant}
      />
      <Text style={styles.materialLabel}>{label}</Text>
      <Text style={styles.materialSublabel}>{sublabel}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  pageTitle: { ...textStyles.headlineMd, color: colors.onSurface, marginBottom: spacing.sm },
  intro: { ...textStyles.bodyMd, color: colors.onSurfaceVariant, marginBottom: spacing.md },
  stepRow: { flexDirection: 'row', marginBottom: spacing.md, gap: 4 },
  stepItem: { flex: 1, alignItems: 'center' },
  stepDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotActive: { backgroundColor: colors.primaryContainer },
  stepNum: { ...textStyles.labelMd, color: colors.onSurfaceVariant },
  stepNumActive: { color: colors.onPrimary, fontWeight: '700' },
  stepLabel: { ...textStyles.labelMd, color: colors.onSurfaceVariant, fontSize: 9, marginTop: 4 },
  stepLabelActive: { color: colors.primary, fontWeight: '600' },
  breadcrumb: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.secondaryFixed,
    padding: spacing.sm,
    borderRadius: radii.md,
    marginBottom: spacing.md,
  },
  breadcrumbText: { ...textStyles.bodyMd, color: colors.onSecondaryFixed, flex: 1 },
  breadcrumbChange: { ...textStyles.labelMd, color: colors.secondary, fontWeight: '700' },
  sectionCard: { marginBottom: spacing.lg, gap: spacing.md },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  sectionTitle: { ...textStyles.titleLg, color: colors.onSurface },
  specGroup: { marginBottom: spacing.md },
  specLabel: { ...textStyles.labelMd, color: colors.onSurfaceVariant, marginBottom: spacing.sm },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  specChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.surface,
  },
  specChipOn: { borderColor: colors.primaryContainer, backgroundColor: 'rgba(245,124,0,0.12)' },
  specChipText: { ...textStyles.labelMd, color: colors.onSurface },
  specChipTextOn: { color: colors.primary, fontWeight: '700' },
  navRow: { flexDirection: 'row', gap: spacing.sm },
  navHalf: { flex: 1 },
  dimensionField: { gap: spacing.xs },
  dimensionLabel: { ...textStyles.labelLg, color: colors.onSurfaceVariant },
  dimensionInput: {
    ...textStyles.bodyLg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: 12,
    minHeight: 48,
    color: colors.onSurface,
  },
  volumeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.surfaceVariant,
  },
  volumeLabel: { ...textStyles.bodyMd, color: colors.onSurfaceVariant },
  volumeValue: { ...textStyles.titleLg, color: colors.primary },
  materialGrid: { flexDirection: 'row', gap: spacing.sm },
  materialOption: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.sm,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    minHeight: 100,
  },
  materialOptionSelected: { borderWidth: 2, borderColor: colors.secondary },
  materialDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.secondary,
  },
  materialLabel: { ...textStyles.labelLg, color: colors.onSurface, fontSize: 11 },
  materialSublabel: { ...textStyles.labelMd, color: colors.onSurfaceVariant, fontSize: 10 },
  advancedBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.lg,
    padding: spacing.sm,
    marginBottom: spacing.lg,
  },
  advancedLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  advancedLabel: { ...textStyles.bodyMd, color: colors.onSurface },
  advancedCard: { marginTop: -spacing.md, marginBottom: spacing.lg, gap: spacing.md },
  advancedField: { gap: spacing.xs },
  advancedFieldLabel: { ...textStyles.labelMd, color: colors.onSurfaceVariant },
  advancedInput: {
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.sm,
    minHeight: 44,
    color: colors.onSurface,
  },
  resultsCard: {
    backgroundColor: colors.primaryContainer,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.lg,
    overflow: 'hidden',
    ...shadows.card,
  },
  resultsDecor: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 128,
    height: 128,
    backgroundColor: 'rgba(87, 40, 0, 0.05)',
    borderBottomLeftRadius: 128,
  },
  resultsTitle: { ...textStyles.titleLg, color: colors.onPrimaryContainer },
  resultBlock: { marginTop: spacing.lg },
  resultLabel: { ...textStyles.labelLg, color: colors.onPrimaryContainer, opacity: 0.8 },
  resultHero: { ...textStyles.displayLg, color: colors.onPrimaryContainer },
  resultMd: { ...textStyles.headlineMd, color: colors.onPrimaryContainer },
  resultUnit: { ...textStyles.headlineSm, opacity: 0.8 },
  resultDivider: { height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(87,40,0,0.2)', marginTop: spacing.lg },
  laborRow: { marginTop: spacing.lg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(87,40,0,0.2)' },
  laborValue: { ...textStyles.titleLg, color: colors.onPrimaryContainer, fontWeight: '700' },
  actions: { gap: spacing.sm, marginBottom: spacing.md },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    minHeight: 48,
  },
  exportLabel: { ...textStyles.labelLg, color: colors.onPrimary },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: colors.secondary,
    minHeight: 48,
  },
  shareLabel: { ...textStyles.labelLg, color: colors.secondary },
});
