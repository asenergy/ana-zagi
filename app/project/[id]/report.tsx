import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MobileTopBar } from '@/components/ui/MobileTopBar';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { TextField } from '@/components/ui/TextField';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { useProjectStore } from '@/stores/projectStore';
import { colors, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

export default function DailySiteReportScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const addSiteUpdate = useProjectStore((s) => s.addSiteUpdate);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [weather, setWeather] = useState('');
  const [workers, setWorkers] = useState('');

  const submit = async () => {
    if (!id || !title.trim()) return;
    try {
      await addSiteUpdate({
        projectId: id,
        title: title.trim(),
        body: [body, weather && `Weather: ${weather}`, workers && `Workers on site: ${workers}`]
          .filter(Boolean)
          .join('\n'),
        author: 'You',
        timestamp: 'Just now',
      });
      router.back();
    } catch (err) {
      console.warn('addSiteUpdate failed', err);
    }
  };

  return (
    <View style={styles.root}>
      <MobileTopBar title="Daily Site Report" showBack showMenu={false} onBackPress={() => router.back()} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScreenContainer withBottomNav={false}>
          <Text style={styles.intro}>Document today&apos;s progress for the project team.</Text>
          <View style={styles.form}>
            <TextField label="Report Title" required value={title} onChangeText={setTitle} />
            <TextField
              label="Work Completed"
              value={body}
              onChangeText={setBody}
              multiline
              numberOfLines={4}
              style={{ minHeight: 100, textAlignVertical: 'top' }}
            />
            <TextField label="Weather" value={weather} onChangeText={setWeather} placeholder="Sunny, 32°C" />
            <TextField
              label="Workers on Site"
              value={workers}
              onChangeText={setWorkers}
              keyboardType="number-pad"
            />
            <PrimaryButton label="Submit Report" onPress={submit} showArrow />
          </View>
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
  form: { gap: spacing.md },
});
