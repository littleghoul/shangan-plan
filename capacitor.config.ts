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
  },
  ios: {
    backgroundColor: '#050807',
    contentInset: 'never',
    allowsLinkPreview: false,
    preferredContentMode: 'mobile'
  }
};

export default config;
