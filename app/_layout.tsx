import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { MenuProvider } from '@/contexts/MenuContext';
import { AppMenuDrawer } from '@/components/ui/AppMenuDrawer';
import { useAuthStore } from '@/stores/authStore';
import { useLegalStore } from '@/stores/legalStore';
import { useAuthRouting } from '@/hooks/useAuthRouting';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const hydrated = useAuthStore((s) => s.hydrated);
  const legalHydrated = useLegalStore((s) => s.hydrated);
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    void useAuthStore.getState().hydrate();
    void useLegalStore.getState().hydrate();
  }, []);

  useEffect(() => {
    if (fontsLoaded && hydrated && legalHydrated) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, hydrated, legalHydrated]);

  // Auth routing must run while the navigator is mounted — never return null here.
  useAuthRouting();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <MenuProvider>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }} />
          <AppMenuDrawer />
        </MenuProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
