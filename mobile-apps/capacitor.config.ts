/**
 * FieldPlus Grid 2.0 — Cross-Platform Capacitor 6 Native Configuration
 * Bridges the Web (Angular 18 / React 19) Enterprise Bundle into Native iOS (Xcode / SwiftUI)
 * and Native Android (Android Studio / Jetpack Compose) packages with full offline SQLite sync,
 * background GPS location tracking, push notifications, and camera/barcode scanning.
 */
export interface CapacitorConfig {
  appId: string;
  appName: string;
  webDir: string;
  bundledWebRuntime: boolean;
  server: {
    androidScheme: string;
    iosScheme: string;
    cleartext: boolean;
  };
  plugins: Record<string, any>;
}

const config: CapacitorConfig = {
  appId: 'com.fieldplus.grid.partner',
  appName: 'FieldPlus Grid Partner',
  webDir: 'dist',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https',
    iosScheme: 'capacitor',
    cleartext: true
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      backgroundColor: '#283891',
      showSpinner: false
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert']
    },
    Geolocation: {
      enableHighAccuracy: true,
      backgroundLocationIndicator: true,
      region: 'RAK-Z01'
    },
    CapacitorSQLite: {
      iosDatabaseLocation: 'Library/CapacitorDatabase',
      iosIsEncryption: true,
      androidIsEncryption: true
    },
    BarcodeScanner: {
      formats: ['QR_CODE', 'CODE_128', 'EAN_13']
    }
  }
};

export default config;
