import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.github.keriveram.morssing',
  appName: 'Morssing',
  webDir: 'dist',
  backgroundColor: '#0b0b0a',
  android: {
    allowMixedContent: false,
  },
};

export default config;
