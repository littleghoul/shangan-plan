import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.quanneng.starpath',
  appName: '全能星途径',
  webDir: 'dist',
  server: {
    url: 'https://littleghoul.github.io/shangan-plan/',
    cleartext: false
  },
  android: {
    backgroundColor: '#050807'
  }
};

export default config;
