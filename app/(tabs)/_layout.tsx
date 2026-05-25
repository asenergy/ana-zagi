import { useCallback } from 'react';
import { Tabs } from 'expo-router';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { MobileBottomNav } from '@/components/ui/MobileBottomNav';
import { useAuthStore } from '@/stores/authStore';
import { colors } from '@/theme/tokens';

export default function TabsLayout() {
  const role = useAuthStore((s) => s.role);

  const variant =
    role === 'admin' ? 'admin' : role === 'contractor' ? 'contractor' : 'client';
  const isClient = variant === 'client';
  const isContractor = variant === 'contractor';
  const isAdmin = variant === 'admin';

  const initialRouteName =
    variant === 'admin' ? 'admin' : variant === 'contractor' ? 'contractor' : 'home';

  const renderTabBar = useCallback(
    (props: BottomTabBarProps) => <MobileBottomNav {...props} variant={variant} />,
    [variant],
  );

  return (
    <Tabs
      initialRouteName={initialRouteName}
      tabBar={renderTabBar}
      screenOptions={{
        headerShown: false,
        lazy: true,
        tabBarStyle: {
          backgroundColor: colors.secondary,
          borderTopWidth: 0,
          elevation: 8,
        },
      }}
    >
      <Tabs.Screen name="home" options={{ href: isClient ? undefined : null }} />
      <Tabs.Screen name="contractor" options={{ href: isContractor ? undefined : null }} />
      <Tabs.Screen
        name="projects"
        options={{ href: isClient || isContractor ? undefined : null }}
      />
      <Tabs.Screen name="calculator" options={{ href: isClient ? undefined : null }} />
      <Tabs.Screen name="messages" options={{ href: isContractor ? undefined : null }} />
      <Tabs.Screen
        name="profile"
        options={{ href: isClient || isContractor ? undefined : null }}
      />
      <Tabs.Screen name="admin" options={{ href: isAdmin ? undefined : null }} />
      <Tabs.Screen name="verification" options={{ href: isAdmin ? undefined : null }} />
      <Tabs.Screen name="admin-profile" options={{ href: isAdmin ? undefined : null }} />
    </Tabs>
  );
}
