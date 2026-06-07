import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import { lightImpact } from '@/lib/haptics';
import { useProjectMessages } from '@/hooks/useProjectData';
import { useProjectStore } from '@/stores/projectStore';
import { colors, radii, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

export default function ProjectChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { project, messages } = useProjectMessages(id);
  const addMessage = useProjectStore((s) => s.addMessage);
  const [text, setText] = useState('');

  const send = async () => {
    if (!text.trim() || !id) return;
    await lightImpact();
    try {
      await addMessage({
        projectId: id,
        sender: 'You',
        text: text.trim(),
        timestamp: 'Now',
        isOwn: true,
      });
      setText('');
    } catch (err) {
      console.warn('addMessage failed', err);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={insets.top}
    >
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <Pressable
          onPress={() => router.back()}
          style={styles.back}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <MaterialIcon name="arrow-back" size={24} color={colors.onSurfaceVariant} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{project?.title ?? 'Project Chat'}</Text>
          <Text style={styles.headerSub}>Site team</Text>
        </View>
        <View style={styles.back} />
      </View>

      <View style={styles.messages}>
        {messages.map((msg) => (
          <View
            key={msg.id}
            style={[styles.bubbleWrap, msg.isOwn && styles.bubbleWrapOwn]}
            accessibilityLabel={`${msg.sender} at ${msg.timestamp}: ${msg.text}`}
          >
            {!msg.isOwn && <Text style={styles.sender}>{msg.sender}</Text>}
            <View style={[styles.bubble, msg.isOwn ? styles.bubbleOwn : styles.bubbleOther]}>
              <Text style={[styles.bubbleText, msg.isOwn && styles.bubbleTextOwn]}>{msg.text}</Text>
            </View>
            <Text style={styles.time}>{msg.timestamp}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.composer, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="Type a message..."
          placeholderTextColor={colors.outline}
          accessibilityLabel="Message input"
        />
        <Pressable
          onPress={send}
          style={styles.send}
          accessibilityRole="button"
          accessibilityLabel="Send message"
        >
          <MaterialIcon name="send" size={22} color={colors.onPrimary} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    paddingHorizontal: spacing.marginMobile,
    backgroundColor: 'rgba(249,249,249,0.9)',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.outlineVariant,
  },
  back: { minWidth: 44, minHeight: 44, justifyContent: 'center' },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { ...textStyles.titleLg, color: colors.onSurface },
  headerSub: { ...textStyles.labelMd, color: colors.onSurfaceVariant },
  messages: { flex: 1, padding: spacing.marginMobile, gap: spacing.md },
  bubbleWrap: { alignItems: 'flex-start', maxWidth: '85%' },
  bubbleWrapOwn: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  sender: { ...textStyles.labelMd, color: colors.onSurfaceVariant, marginBottom: 4 },
  bubble: {
    padding: spacing.md,
    borderRadius: 16,
    maxWidth: '100%',
  },
  bubbleOwn: {
    backgroundColor: colors.secondary,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: colors.surfaceContainerLowest,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.surfaceContainerHigh,
  },
  bubbleText: { ...textStyles.bodyMd, color: colors.onSurface },
  bubbleTextOwn: { color: colors.onSecondary },
  time: { ...textStyles.labelMd, color: colors.onSurfaceVariant, marginTop: 4 },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.marginMobile,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.outlineVariant,
    backgroundColor: colors.surfaceContainerLowest,
  },
  input: {
    flex: 1,
    ...textStyles.bodyMd,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    minHeight: 44,
    color: colors.onSurface,
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
