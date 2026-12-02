export interface ClarityInitOptions {
  projectId?: string;
  pathname?: string;
  hostname?: string;
  isTestEnv?: boolean;
}

const CLARITY_SCRIPT_ID = 'zn-deferred-clarity-script';

export function shouldEnableClarity(options?: ClarityInitOptions): {
  enabled: boolean;
  projectId: string;
} {
  const rawEnvId =
    options?.projectId !== undefined
      ? options.projectId
      : ((import.meta as unknown as { env?: Record<string, string> }).env
          ?.VITE_CLARITY_PROJECT_ID ?? '');
  const projectId = String(rawEnvId || '').trim();

  if (!projectId || !/^[a-zA-Z0-9_-]{4,64}$/.test(projectId)) {
    return { enabled: false, projectId: '' };
  }

  const hasExplicitLocation =
    options?.pathname !== undefined && options?.hostname !== undefined;

  if (!hasExplicitLocation && (typeof window === 'undefined' || typeof document === 'undefined')) {
    return { enabled: false, projectId };
  }

  const isTestEnv =
    options?.isTestEnv !== undefined
      ? options.isTestEnv
      : ((import.meta as unknown as { env?: Record<string, string | boolean> }).env?.MODE ===
          'test' ||
        Boolean(
          (import.meta as unknown as { env?: Record<string, string | boolean> }).env?.VITEST
        ));

  if (isTestEnv) {
    return { enabled: false, projectId };
  }

  const pathname = (
    options?.pathname ?? (typeof window !== 'undefined' ? window.location?.pathname : '/') ?? '/'
  ).toLowerCase();
  if (pathname.startsWith('/admin') || pathname.startsWith('/kurator')) {
    return { enabled: false, projectId };
  }

  const hostname = (
    options?.hostname ?? (typeof window !== 'undefined' ? window.location?.hostname : '') ?? ''
  ).toLowerCase();
  if (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '0.0.0.0' ||
    hostname.endsWith('.local')
  ) {
    return { enabled: false, projectId };
  }

  return { enabled: true, projectId };
}

/**
 * Deferred Microsoft Clarity loader (0 ms impact on LCP, FCP, and TBT).
 * - Does nothing if `VITE_CLARITY_PROJECT_ID` is empty, on `/admin` or `/kurator` routes,
 *   or in localhost/test environments.
 * - Defers script injection (`https://www.clarity.ms/tag/${projectId}`) until 3,500 ms
 *   after `window.load` (or after first user interaction) inside `requestIdleCallback`.
 */
export function initDeferredClarity(options?: ClarityInitOptions): boolean {
  const { enabled, projectId } = shouldEnableClarity(options);
  if (!enabled) {
    return false;
  }

  if (document.getElementById(CLARITY_SCRIPT_ID)) {
    return true;
  }

  let injected = false;
  const injectClarityTag = () => {
    if (injected || typeof document === 'undefined') return;
    const currentPath = (window.location?.pathname ?? '/').toLowerCase();
    if (currentPath.startsWith('/admin') || currentPath.startsWith('/kurator')) {
      return;
    }
    if (document.getElementById(CLARITY_SCRIPT_ID)) {
      injected = true;
      return;
    }
    injected = true;
    cleanupListeners();

    const w = window as unknown as Record<string, any>;
    w.clarity =
      w.clarity ||
      function (...args: unknown[]) {
        (w.clarity.q = w.clarity.q || []).push(args);
      };

    const script = document.createElement('script');
    script.id = CLARITY_SCRIPT_ID;
    script.async = true;
    script.defer = true;
    script.src = `https://www.clarity.ms/tag/${encodeURIComponent(projectId)}`;
    document.head.appendChild(script);
  };

  const scheduleIdleInjection = (delayMs: number) => {
    window.setTimeout(() => {
      if (injected) return;
      const w = window as Window & {
        requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number;
      };
      if (typeof w.requestIdleCallback === 'function') {
        w.requestIdleCallback(() => injectClarityTag(), { timeout: 2500 });
      } else {
        injectClarityTag();
      }
    }, delayMs);
  };

  const onFirstInteraction = () => {
    cleanupListeners();
    scheduleIdleInjection(1200);
  };

  const onWindowLoad = () => {
    scheduleIdleInjection(3500);
  };

  const interactionEvents: (keyof WindowEventMap)[] = ['pointerdown', 'keydown', 'touchstart'];
  const cleanupListeners = () => {
    interactionEvents.forEach((evt) => window.removeEventListener(evt, onFirstInteraction));
    window.removeEventListener('load', onWindowLoad);
  };

  interactionEvents.forEach((evt) =>
    window.addEventListener(evt, onFirstInteraction, { passive: true, once: true })
  );

  if (document.readyState === 'complete') {
    scheduleIdleInjection(3500);
  } else {
    window.addEventListener('load', onWindowLoad, { once: true });
  }

  return true;
}
