import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MobileTopBar } from '@/components/ui/MobileTopBar';
import { TextField } from '@/components/ui/TextField';
import { PhoneInput, isValidNationalNumber } from '@/components/ui/PhoneInput';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { useAuthStore } from '@/stores/authStore';
import { colors, spacing } from '@/theme/tokens';

export default function EditProfileScreen() {
  const router = useRouter();
  const { phoneCountryCode, phoneNational, businessName, updateProfile } = useAuthStore();
  const [dial, setDial] = useState(phoneCountryCode);
  const [national, setNational] = useState(phoneNational);
  const [business, setBusiness] = useState(businessName);

  const valid = isValidNationalNumber(national);

  const save = async () => {
    if (!valid) return;
    await updateProfile({
      phoneCountryCode: dial,
      phoneNational: national,
      businessName: business.trim(),
    });
    Alert.alert('Saved', 'Your profile has been updated.');
    router.back();
  };

  return (
    <View style={styles.root}>
      <MobileTopBar
        title="Edit Profile"
        showMenu={false}
        showBack
        onBackPress={() => router.back()}
      />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScreenContainer withBottomNav={false}>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <PhoneInput
              required
              countryCode={dial}
              nationalNumber={national}
              onCountryCodeChange={(code) => setDial(code)}
              onNationalNumberChange={setNational}
            />
            <TextField
              label="Business Name"
              icon="domain"
              optional
              value={business}
              onChangeText={setBusiness}
              placeholder="Company Name Ltd."
            />
            <PrimaryButton label="Save Changes" onPress={save} disabled={!valid} />
          </ScrollView>
        </ScreenContainer>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.level0 },
});
