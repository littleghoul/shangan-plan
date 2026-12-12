import release from '../../public/version.json';

export const CURRENT_APP_VERSION = release.version;
export const CURRENT_BUILD_ID = release.build;

export interface UpdateCheckResult {
  hasUpdate: boolean;
  currentVersion: string;
  remoteVersion: string;
  remoteBuild: string;
  notes: string;
  error?: string;
}

export async function checkForHotUpdate(): Promise<UpdateCheckResult> {
  try {
    const res = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const remoteVersion = String(data.version || CURRENT_APP_VERSION);
    const remoteBuild = String(data.build || CURRENT_BUILD_ID);
    const hasUpdate = remoteVersion !== CURRENT_APP_VERSION || remoteBuild !== CURRENT_BUILD_ID;
    return {
      hasUpdate,
      currentVersion: CURRENT_APP_VERSION,
      remoteVersion,
      remoteBuild,
      notes: String(data.notes || '优化界面与题库资源')
    };
  } catch (err) {
    return {
      hasUpdate: false,
      currentVersion: CURRENT_APP_VERSION,
      remoteVersion: CURRENT_APP_VERSION,
      remoteBuild: CURRENT_BUILD_ID,
      notes: '',
      error: err instanceof Error ? err.message : '网络异常，请检查网络连接'
    };
  }
}

export async function applyHotUpdate(): Promise<void> {
  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.filter(k => k.startsWith('quanneng-starpath-')).map(k => caches.delete(k)));
    }
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.update().catch(() => {})));
    }
  } catch {
    // Ignore cache clear failures
  }
  window.location.reload();
}

export function registerServiceWorker(): void {
  if (typeof window !== 'undefined' && location.protocol !== 'file:' && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
}
