import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MobileTopBar } from '@/components/ui/MobileTopBar';
import { Card } from '@/components/ui/Card';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { useProjectStore } from '@/stores/projectStore';
import { colors, spacing } from '@/theme/tokens';
import { textStyles } from '@/theme/typography';

export default function MessagesScreen() {
  const router = useRouter();
  const conversations = useProjectStore((s) => s.conversations);

  return (
    <View style={styles.root}>
      <MobileTopBar title="Messages" showMenu={false} />
      <ScreenContainer>
        {conversations.map((conv) => (
          <Pressable
            key={conv.id}
            onPress={() => router.push(`/project/${conv.projectId}/chat`)}
            accessibilityRole="button"
            accessibilityLabel={`Conversation for ${conv.projectTitle}`}
          >
            <Card style={styles.card}>
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{conv.projectTitle}</Text>
                  <Text style={styles.preview} numberOfLines={1}>
                    {conv.lastMessage}
                  </Text>
                </View>
                <View style={styles.meta}>
                  <Text style={styles.time}>{conv.timestamp}</Text>
                  {conv.unread > 0 && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{conv.unread}</Text>
                    </View>
                  )}
                </View>
              </View>
            </Card>
          </Pressable>
        ))}
      </ScreenContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.level0 },
  card: { marginBottom: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center' },
  title: { ...textStyles.titleLg, color: colors.onSurface, marginBottom: 4 },
  preview: { ...textStyles.bodyMd, color: colors.onSurfaceVariant },
  meta: { alignItems: 'flex-end', gap: spacing.xs },
  time: { ...textStyles.labelMd, color: colors.onSurfaceVariant },
  badge: {
    backgroundColor: colors.primaryContainer,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    ...textStyles.labelMd,
    color: colors.onPrimary,
    fontSize: 10,
  },
});
