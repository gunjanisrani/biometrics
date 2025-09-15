import { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'SecureAuth',
  slug: 'secure-auth-app',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  scheme: 'secureauth',
  splash: {
    image: './assets/splash-icon.png',
    resizeMode: 'contain',
    backgroundColor: '#ffffff',
  },
  plugins: [
    [
      'expo-local-authentication',
      {
        faceIDPermission: 'This app uses Face ID for secure authentication.',
      },
    ],
  ],
  ios: {
    supportsTablet: true,
    infoPlist: {
      NSFaceIDUsageDescription: 'This app uses Face ID for secure authentication.',
    },
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#ffffff',
    },
    edgeToEdgeEnabled: true,
    permissions: [
      'USE_BIOMETRIC',
      'USE_FINGERPRINT',
      'USE_FACE_LOCK',
    ],
    package: 'com.secureauth.app',
  },
  web: {
    favicon: './assets/favicon.png',
  },
});
