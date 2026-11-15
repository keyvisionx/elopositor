import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.leo.elopositor',
  appName: 'El Opositor',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;