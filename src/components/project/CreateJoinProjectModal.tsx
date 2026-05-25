import { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { TextField } from '@/components/ui/TextField';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import { useAuthStore } from '@/stores/authStore';
import { useProjectStore } from '@/stores/projectStore';
import { colors, radii, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

type Mode = 'create' | 'join' | null;

type Props = {
  visible: boolean;
  initialMode: Mode;
  onClose: () => void;
};

export function CreateJoinProjectModal({ visible, initialMode, onClose }: Props) {
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId);
  const displayName = useAuthStore((s) => s.displayName);
  const role = useAuthStore((s) => s.role);
  const createProject = useProjectStore((s) => s.createProject);
  const joinProject = useProjectStore((s) => s.joinProject);

  const [mode, setMode] = useState<Mode>(initialMode);
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [createdCode, setCreatedCode] = useState<string | null>(null);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (visible) setMode(initialMode);
  }, [visible, initialMode]);

  const reset = () => {
    setTitle('');
    setLocation('');
    setJoinCode('');
    setCreatedCode(null);
    setCreatedId(null);
    setMode(initialMode);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const member = {
    userId: userId || 'guest',
    displayName,
    role: role ?? 'client',
  };

  const doCreate = async () => {
    if (!title.trim() || !location.trim()) return;
    setBusy(true);
    try {
      const project = await createProject(
        { title, location },
        member as { userId: string; displayName: string; role: typeof member.role },
      );
      setCreatedCode(project.joinCode);
      setCreatedId(project.id);
      setMode(null);
    } finally {
      setBusy(false);
    }
  };

  const doJoin = async () => {
    setBusy(true);
    try {
      const result = await joinProject(joinCode, member as { userId: string; displayName: string; role: typeof member.role });
      if (!result.ok) {
        Alert.alert('Could not join', result.error);
        return;
      }
      handleClose();
      router.push(`/project/${result.project.id}`);
    } finally {
      setBusy(false);
    }
  };

  const shareCode = async () => {
    if (!createdCode) return;
    await Share.share({
      message: `Join my SiteSync project with code: ${createdCode}`,
      title: 'Project invite code',
    });
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <Pressable style={styles.overlay} onPress={handleClose}>
        <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
          {createdCode ? (
            <>
              <View style={styles.successIcon}>
                <MaterialIcon name="check-circle" size={48} color={colors.success} />
              </View>
              <Text style={styles.title}>Project created</Text>
              <Text style={styles.subtitle}>
                Share this 8-digit code with clients and contractors. Cloud sync across devices
                coming soon.
              </Text>
              <Text style={styles.code}>{createdCode}</Text>
              <PrimaryButton label="Copy & Share Code" onPress={shareCode} />
              <PrimaryButton
                label="Open Project"
                showArrow
                onPress={() => {
                  handleClose();
                  if (createdId) router.push(`/project/${createdId}`);
                }}
                style={{ marginTop: spacing.sm }}
              />
              <Pressable onPress={handleClose} style={styles.textBtn}>
                <Text style={styles.textBtnLabel}>Done</Text>
              </Pressable>
            </>
          ) : mode === 'create' ? (
            <>
              <Text style={styles.title}>Create project</Text>
              <Text style={styles.subtitle}>Start a new site and invite your team with a code.</Text>
              <TextField label="Project name" required value={title} onChangeText={setTitle} placeholder="e.g. Villa Asokoro" />
              <TextField label="Location" required value={location} onChangeText={setLocation} placeholder="City, country" icon="location-on" />
              <PrimaryButton
                label="Create & get code"
                showArrow
                onPress={doCreate}
                disabled={!title.trim() || !location.trim() || busy}
              />
              <Pressable onPress={() => setMode('join')} style={styles.textBtn}>
                <Text style={styles.textBtnLabel}>Have a code? Join instead</Text>
              </Pressable>
            </>
          ) : mode === 'join' ? (
            <>
              <Text style={styles.title}>Join project</Text>
              <Text style={styles.subtitle}>Enter the 8-digit code shared by your project owner.</Text>
              <TextInput
                style={styles.codeInput}
                value={joinCode}
                onChangeText={(t) => setJoinCode(t.replace(/\D/g, '').slice(0, 8))}
                keyboardType="number-pad"
                maxLength={8}
                placeholder="00000000"
                placeholderTextColor={colors.onSurfaceVariant}
                accessibilityLabel="8 digit project code"
              />
              <Text style={styles.digitHint}>{joinCode.length}/8 digits</Text>
              <PrimaryButton
                label="Join project"
                onPress={doJoin}
                disabled={joinCode.length !== 8 || busy}
              />
              <Pressable onPress={() => setMode('create')} style={styles.textBtn}>
                <Text style={styles.textBtnLabel}>Create a new project instead</Text>
              </Pressable>
            </>
          ) : null}
          <Pressable onPress={handleClose} style={styles.close}>
            <MaterialIcon name="close" size={24} color={colors.onSurfaceVariant} />
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: { ...textStyles.headlineSm, color: colors.onSurface },
  subtitle: { ...textStyles.bodyMd, color: colors.onSurfaceVariant },
  code: {
    ...textStyles.headlineMd,
    color: colors.primary,
    textAlign: 'center',
    letterSpacing: 4,
    fontWeight: '700',
    marginVertical: spacing.md,
  },
  codeInput: {
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.md,
    fontSize: 28,
    letterSpacing: 6,
    textAlign: 'center',
    color: colors.onSurface,
    fontWeight: '700',
  },
  digitHint: { ...textStyles.labelMd, color: colors.onSurfaceVariant, textAlign: 'center' },
  successIcon: { alignItems: 'center' },
  textBtn: { alignItems: 'center', paddingVertical: spacing.sm },
  textBtnLabel: { ...textStyles.bodyMd, color: colors.secondary, fontWeight: '600' },
  close: { position: 'absolute', top: spacing.md, right: spacing.md },
});
