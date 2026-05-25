import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialIcon } from './MaterialIcon';
import { CountryPickerModal } from './CountryPickerModal';
import {
  COUNTRIES,
  DEFAULT_COUNTRY_CODE,
  getCountryByCode,
  isValidNationalNumber,
  type Country,
} from '@/data/countries';
import { colors, radii, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

type Props = {
  countryCode: string;
  nationalNumber: string;
  onCountryCodeChange: (dialCode: string) => void;
  onNationalNumberChange: (value: string) => void;
  label?: string;
  required?: boolean;
};

export function PhoneInput({
  countryCode,
  nationalNumber,
  onCountryCodeChange,
  onNationalNumberChange,
  label = 'Phone Number',
  required,
}: Props) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const country =
    getCountryByCode(
      COUNTRIES.find((c) => c.dialCode === countryCode)?.code ?? DEFAULT_COUNTRY_CODE,
    ) ?? COUNTRIES[0];
  const iso =
    COUNTRIES.find((c) => c.dialCode === countryCode)?.code ??
    getCountryByCode(DEFAULT_COUNTRY_CODE)?.code ??
    'NG';

  const valid = isValidNationalNumber(nationalNumber);

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>
        {label}
        {required ? <Text style={styles.req}> *</Text> : null}
      </Text>
      <View style={styles.row}>
        <Pressable
          style={styles.countryBtn}
          onPress={() => setPickerOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={`Country code ${country.dialCode}`}
        >
          <Text style={styles.flag}>{country.flag}</Text>
          <Text style={styles.dial}>{countryCode}</Text>
          <MaterialIcon name="arrow-drop-down" size={20} color={colors.onSurfaceVariant} />
        </Pressable>
        <TextInput
          style={[styles.input, !valid && nationalNumber.length > 0 && styles.inputError]}
          value={nationalNumber}
          onChangeText={onNationalNumberChange}
          placeholder="801 234 5678"
          placeholderTextColor={colors.onSurfaceVariant}
          keyboardType="phone-pad"
          accessibilityLabel="Phone number"
        />
      </View>
      {nationalNumber.length > 0 && !valid ? (
        <Text style={styles.hint}>Enter 7–15 digits</Text>
      ) : null}
      <CountryPickerModal
        visible={pickerOpen}
        selectedCode={iso}
        onSelect={(c: Country) => onCountryCodeChange(c.dialCode)}
        onClose={() => setPickerOpen(false)}
      />
    </View>
  );
}

export { isValidNationalNumber };

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.md },
  label: { ...textStyles.labelMd, color: colors.onSurfaceVariant, marginBottom: spacing.xs },
  req: { color: colors.error },
  row: { flexDirection: 'row', gap: spacing.sm },
  countryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.surfaceContainerLowest,
    minHeight: 48,
  },
  flag: { fontSize: 20 },
  dial: { ...textStyles.bodyMd, color: colors.onSurface, fontWeight: '600' },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 48,
    ...textStyles.bodyMd,
    color: colors.onSurface,
    backgroundColor: colors.surfaceContainerLowest,
  },
  inputError: { borderColor: colors.error },
  hint: { ...textStyles.labelMd, color: colors.error, marginTop: 4 },
});
