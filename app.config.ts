import { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'A.N.A Zagi',
  slug: 'ana-zagi',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  scheme: 'anazagi',
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'com.anazagi.constructionmonitor',
    buildNumber: '1',
    infoPlist: {
      UISupportedInterfaceOrientations: ['UIInterfaceOrientationPortrait'],
      NSCameraUsageDescription:
        'A.N.A Zagi needs access to your camera to attach site progress photos to your project.',
      NSPhotoLibraryUsageDescription:
        'A.N.A Zagi needs access to your photo library to attach site progress photos to your project.',
    },
  },
  android: {
    adaptiveIcon: {
      backgroundColor: '#4c56af',
      foregroundImage: './assets/android-icon-foreground.png',
    },
  },
  plugins: [
    'expo-router',
    'expo-font',
    [
      'expo-build-properties',
      {
        ios: {
          deploymentTarget: '17.0',
        },
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission:
          'A.N.A Zagi needs access to your photo library to attach site progress photos to your project.',
        cameraPermission:
          'A.N.A Zagi needs access to your camera to attach site progress photos to your project.',
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    privacyPolicyUrl: 'https://anazagi.example.com/privacy',
    apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://192.168.1.38:4000',
  },
});
