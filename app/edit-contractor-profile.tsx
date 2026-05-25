import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { MobileTopBar } from '@/components/ui/MobileTopBar';
import { TextField } from '@/components/ui/TextField';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import { BUILDING_CATEGORIES } from '@/lib/calculator/buildingTypes';
import { useAuthStore } from '@/stores/authStore';
import { useContractorProfileStore } from '@/stores/contractorProfileStore';
import { colors, radii, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

const EXPERTISE_SUGGESTIONS = [
  'RCC',
  'Finishing',
  'Structural',
  'MEP',
  'BOQ',
  'Project Management',
  'Renovation',
  'Steel work',
];

export default function EditContractorProfileScreen() {
  const router = useRouter();
  const role = useAuthStore((s) => s.role);
  const profile = useContractorProfileStore((s) => s.profile);
  const hydrate = useContractorProfileStore((s) => s.hydrate);
  const updateProfile = useContractorProfileStore((s) => s.updateProfile);
  const addPortfolioItem = useContractorProfileStore((s) => s.addPortfolioItem);
  const removePortfolioItem = useContractorProfileStore((s) => s.removePortfolioItem);

  const [headline, setHeadline] = useState(profile.headline);
  const [bio, setBio] = useState(profile.bio);
  const [years, setYears] = useState(String(profile.yearsExperience));
  const [serviceAreas, setServiceAreas] = useState(profile.serviceAreas.join(', '));
  const [expertise, setExpertise] = useState<string[]>(profile.expertise);
  const [certName, setCertName] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newYear, setNewYear] = useState(new Date().getFullYear().toString());
  const [newBuilding, setNewBuilding] = useState('residential:bungalow');

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    setHeadline(profile.headline);
    setBio(profile.bio);
    setYears(String(profile.yearsExperience));
    setServiceAreas(profile.serviceAreas.join(', '));
    setExpertise(profile.expertise);
  }, [profile]);

  useEffect(() => {
    if (role && role !== 'contractor') {
      router.replace('/(tabs)/profile');
    }
  }, [role, router]);

  const toggleExpertise = (tag: string) => {
    setExpertise((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const save = async () => {
    await updateProfile({
      headline: headline.trim(),
      bio: bio.trim(),
      yearsExperience: parseInt(years, 10) || 0,
      serviceAreas: serviceAreas
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      expertise,
    });
    Alert.alert('Saved', 'Your professional profile has been updated.');
    router.back();
  };

  const addCert = async () => {
    if (!certName.trim()) return;
    await updateProfile({
      certifications: [
        ...profile.certifications,
        { name: certName.trim(), year: new Date().getFullYear().toString() },
      ],
    });
    setCertName('');
  };

  const addProject = async () => {
    if (!newTitle.trim()) return;
    await addPortfolioItem({
      title: newTitle.trim(),
      buildingTypeId: newBuilding,
      location: newLocation.trim() || 'Nigeria',
      year: newYear,
      description: '',
    });
    setNewTitle('');
    setNewLocation('');
  };

  const pickPortfolioImage = async (itemId: string) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.8 });
    if (!result.canceled && result.assets[0]) {
      const items = profile.portfolioItems.map((p) =>
        p.id === itemId ? { ...p, imageUri: result.assets[0].uri } : p,
      );
      await updateProfile({ portfolioItems: items });
    }
  };

  const buildingOptions = BUILDING_CATEGORIES.flatMap((cat) =>
    cat.variants.map((v) => ({
      id: `${cat.id}:${v.id}`,
      label: `${cat.label} · ${v.label}`,
    })),
  );

  return (
    <View style={styles.root}>
      <MobileTopBar
        title="Edit Profile"
        showBack
        showMenu={false}
        onBackPress={() => router.back()}
      />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScreenContainer withBottomNav={false}>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Text style={styles.intro}>
              Build a LinkedIn-style profile clients can browse — headline, expertise, portfolio
              projects, and certifications.
            </Text>
            <TextField label="Professional headline" value={headline} onChangeText={setHeadline} icon="work" required />
            <Text style={styles.label}>Bio</Text>
            <TextInput
              style={styles.textArea}
              value={bio}
              onChangeText={setBio}
              multiline
              numberOfLines={4}
              placeholder="Describe your experience and approach..."
            />
            <TextField label="Years of experience" value={years} onChangeText={setYears} keyboardType="number-pad" />
            <TextField
              label="Service areas (comma-separated)"
              value={serviceAreas}
              onChangeText={setServiceAreas}
              icon="location-on"
            />

            <Text style={styles.sectionTitle}>Expertise</Text>
            <View style={styles.chipRow}>
              {EXPERTISE_SUGGESTIONS.map((tag) => (
                <Pressable
                  key={tag}
                  style={[styles.chip, expertise.includes(tag) && styles.chipOn]}
                  onPress={() => toggleExpertise(tag)}
                >
                  <Text style={[styles.chipText, expertise.includes(tag) && styles.chipTextOn]}>
                    {tag}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.sectionTitle}>Portfolio projects</Text>
            {profile.portfolioItems.map((item) => (
              <View key={item.id} style={styles.portfolioRow}>
                <Text style={styles.portfolioTitle}>{item.title}</Text>
                <Pressable onPress={() => pickPortfolioImage(item.id)}>
                  <MaterialIcon name="photo-camera" size={22} color={colors.secondary} />
                </Pressable>
                <Pressable onPress={() => removePortfolioItem(item.id)}>
                  <MaterialIcon name="delete-outline" size={22} color={colors.error} />
                </Pressable>
              </View>
            ))}
            <TextField label="New project title" value={newTitle} onChangeText={setNewTitle} />
            <TextField label="Location" value={newLocation} onChangeText={setNewLocation} />
            <Text style={styles.label}>Building type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.buildingScroll}>
              {buildingOptions.slice(0, 12).map((opt) => (
                <Pressable
                  key={opt.id}
                  style={[styles.buildingChip, newBuilding === opt.id && styles.chipOn]}
                  onPress={() => setNewBuilding(opt.id)}
                >
                  <Text style={styles.chipText}>{opt.label}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <PrimaryButton label="Add portfolio item" onPress={addProject} disabled={!newTitle.trim()} />

            <Text style={styles.sectionTitle}>Certifications</Text>
            {profile.certifications.map((c) => (
              <Text key={c.name} style={styles.certItem}>
                • {c.name}
              </Text>
            ))}
            <TextField label="Add certification" value={certName} onChangeText={setCertName} />
            <PrimaryButton label="Add certification" onPress={addCert} disabled={!certName.trim()} />

            <PrimaryButton label="Save profile" showArrow onPress={save} style={{ marginTop: spacing.lg }} />
            <PrimaryButton
              label="Preview public profile"
              onPress={() => router.push('/contractor-profile?id=me')}
              style={{ marginTop: spacing.sm, backgroundColor: colors.surfaceContainerHigh }}
            />
          </ScrollView>
        </ScreenContainer>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.level0 },
  intro: {
    ...textStyles.bodyMd,
    color: colors.onSurfaceVariant,
    marginBottom: spacing.lg,
  },
  label: { ...textStyles.labelMd, color: colors.onSurfaceVariant, marginBottom: spacing.xs },
  textArea: {
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.md,
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: spacing.md,
    color: colors.onSurface,
  },
  sectionTitle: { ...textStyles.titleLg, color: colors.onSurface, marginVertical: spacing.md },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  chipOn: { borderColor: colors.primaryContainer, backgroundColor: 'rgba(245,124,0,0.1)' },
  chipText: { ...textStyles.labelMd, color: colors.onSurface },
  chipTextOn: { color: colors.primary, fontWeight: '700' },
  portfolioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  portfolioTitle: { ...textStyles.bodyMd, color: colors.onSurface, flex: 1 },
  buildingScroll: { marginBottom: spacing.md },
  buildingChip: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    marginRight: spacing.sm,
  },
  certItem: { ...textStyles.bodyMd, color: colors.onSurfaceVariant, marginBottom: 4 },
});
