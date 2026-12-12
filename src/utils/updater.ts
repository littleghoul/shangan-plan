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
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`./version.json?t=${Date.now()}`, {
      cache: 'no-store', signal: controller.signal
    });
    if (!res.ok) throw new Error(`更新服务暂不可用（HTTP ${res.status}）`);
    const data = await res.json();
    const remoteVersion = data?.version;
    const remoteBuild = data?.build;
    if (typeof remoteVersion !== 'string' || !/^\d+\.\d+\.\d+$/.test(remoteVersion) ||
        typeof remoteBuild !== 'string' || !remoteBuild.trim()) {
      throw new Error('版本信息不完整，请稍后重试');
    }
    const order = remoteVersion.localeCompare(CURRENT_APP_VERSION, 'en', { numeric: true });
    if (order < 0) throw new Error('服务器版本尚未同步，请稍后重试');
    return {
      hasUpdate: order > 0 || remoteBuild !== CURRENT_BUILD_ID,
      currentVersion: CURRENT_APP_VERSION,
      remoteVersion,
      remoteBuild,
      notes: String(data.notes || '更新游戏内容与资源')
    };
  } catch (err) {
    return {
      hasUpdate: false, currentVersion: CURRENT_APP_VERSION,
      remoteVersion: '', remoteBuild: '', notes: '',
      error: controller.signal.aborted ? '检测超时，请检查网络后重试'
        : err instanceof TypeError ? '无法连接更新服务，请检查网络后重试'
        : err instanceof SyntaxError ? '版本文件读取失败，请稍后重试'
        : err instanceof Error ? err.message : '网络异常，请重试'
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export function applyHotUpdate(): void {
  // A fresh navigation avoids reusing the WebView's cached entry page. Keep saved progress intact.
  const next = new URL(location.href);
  next.searchParams.set('update', String(Date.now()));
  window.location.replace(next.href);
}

export function registerServiceWorker(): void {
  if (typeof window === 'undefined' || location.protocol === 'file:' || !('serviceWorker' in navigator)) return;
  const register = () => {
    void navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
  };
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}
