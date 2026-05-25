import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AmbientBackground } from '@/components/ui/AmbientBackground';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { TextField } from '@/components/ui/TextField';
import { PhoneInput, isValidNationalNumber } from '@/components/ui/PhoneInput';
import { getCountryByCode, DEFAULT_COUNTRY_CODE } from '@/data/countries';
import { lightImpact } from '@/lib/haptics';
import { useAuthStore } from '@/stores/authStore';
import type { UserRole } from '@/data/mock/types';
import { colors, radii, shadows, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

export default function CompleteProfileScreen() {
  const completeProfile = useAuthStore((s) => s.completeProfile);
  const skipProfile = useAuthStore((s) => s.skipProfile);
  const defaultDial = getCountryByCode(DEFAULT_COUNTRY_CODE)?.dialCode ?? '+234';
  const [phoneCountryCode, setPhoneCountryCode] = useState(defaultDial);
  const [phoneNational, setPhoneNational] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [role, setRole] = useState<UserRole | null>(null);

  const phoneValid = isValidNationalNumber(phoneNational);

  const finish = async () => {
    if (!phoneValid || !role) return;
    await completeProfile({
      phoneCountryCode,
      phoneNational,
      businessName: businessName.trim(),
      role,
    });
  };

  const skip = async () => {
    await skipProfile();
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <AmbientBackground />
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <MaterialIcon name="how-to-reg" size={32} color={colors.primaryContainer} />
            </View>
            <Text style={styles.title}>Just a few more details</Text>
            <Text style={styles.subtitle}>
              Complete your profile to personalize your SiteSync experience.
            </Text>
          </View>

          <PhoneInput
            required
            countryCode={phoneCountryCode}
            nationalNumber={phoneNational}
            onCountryCodeChange={(dial) => setPhoneCountryCode(dial)}
            onNationalNumberChange={setPhoneNational}
          />

          <TextField
            label="Business Name"
            icon="domain"
            optional
            value={businessName}
            onChangeText={setBusinessName}
            placeholder="Company Name Ltd."
          />

          <Text style={styles.roleLabel}>
            I am primarily a... <Text style={styles.required}>*</Text>
          </Text>
          <View style={styles.roleGrid}>
            <RoleCard
              label="Contractor / Developer"
              icon="construction"
              selected={role === 'contractor'}
              accent="primary"
              onPress={() => setRole('contractor')}
            />
            <RoleCard
              label="Client / Homeowner"
              icon="store"
              selected={role === 'client'}
              accent="secondary"
              onPress={() => setRole('client')}
            />
          </View>
          <RoleCard
            label="Site Admin"
            icon="admin-panel-settings"
            selected={role === 'admin'}
            accent="primary"
            onPress={() => setRole('admin')}
            fullWidth
          />

          <View style={styles.actions}>
            <PrimaryButton
              label="Finish Setup"
              showArrow
              onPress={finish}
              disabled={!phoneValid || !role}
            />
            <Pressable
              onPress={skip}
              style={styles.skip}
              accessibilityRole="button"
              accessibilityLabel="Skip for now"
            >
              <Text style={styles.skipText}>Skip for now</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function RoleCard({
  label,
  icon,
  selected,
  accent,
  onPress,
  fullWidth,
}: {
  label: string;
  icon: keyof typeof import('@expo/vector-icons').MaterialIcons.glyphMap;
  selected: boolean;
  accent: 'primary' | 'secondary';
  onPress: () => void;
  fullWidth?: boolean;
}) {
  return (
    <Pressable
      onPress={async () => {
        await lightImpact();
        onPress();
      }}
      style={[
        styles.roleCard,
        fullWidth && styles.roleCardFull,
        selected &&
          (accent === 'primary'
            ? styles.roleCardPrimary
            : styles.roleCardSecondary),
      ]}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
    >
      {selected && (
        <View style={styles.check}>
          <MaterialIcon
            name="check-circle"
            size={20}
            color={accent === 'primary' ? colors.primaryContainer : colors.onSecondaryFixed}
          />
        </View>
      )}
      <MaterialIcon
        name={icon}
        size={32}
        color={selected ? (accent === 'primary' ? colors.primaryContainer : colors.onSecondaryFixed) : colors.outline}
      />
      <Text style={styles.roleCardLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.marginMobile,
  },
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: 'rgba(222, 193, 175, 0.3)',
    padding: spacing.lg,
    gap: spacing.lg,
    ...shadows.card,
  },
  header: {
    alignItems: 'center',
    paddingTop: spacing.xl,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(245, 124, 0, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(245, 124, 0, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...textStyles.headlineMd,
    color: colors.onSurface,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...textStyles.bodyMd,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    maxWidth: 280,
  },
  roleLabel: {
    ...textStyles.labelMd,
    color: colors.onSurface,
  },
  required: {
    color: colors.error,
  },
  roleGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  roleCardFull: {
    flex: undefined,
    width: '100%',
    height: 72,
    flexDirection: 'row',
    gap: spacing.md,
  },
  roleCard: {
    flex: 1,
    height: 120,
    borderWidth: 2,
    borderColor: colors.outlineVariant,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    gap: spacing.sm,
  },
  roleCardPrimary: {
    borderColor: colors.primaryContainer,
    backgroundColor: 'rgba(245, 124, 0, 0.1)',
  },
  roleCardSecondary: {
    borderColor: colors.onSecondaryFixed,
    backgroundColor: 'rgba(224, 224, 255, 0.3)',
  },
  check: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  roleCardLabel: {
    ...textStyles.labelLg,
    color: colors.onSurface,
    textAlign: 'center',
    textTransform: 'none',
    letterSpacing: 0,
    fontSize: 12,
  },
  actions: {
    gap: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(222, 193, 175, 0.2)',
  },
  skip: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipText: {
    ...textStyles.labelMd,
    color: colors.onSurfaceVariant,
  },
});
