export interface AnalyticsContextOptions {
  pathname?: string;
  hostname?: string;
  isTestEnv?: boolean;
}

export interface ClarityInitOptions extends AnalyticsContextOptions {
  projectId?: string;
}

export interface GoogleTagInitOptions extends AnalyticsContextOptions {
  tagId?: string;
}

const CLARITY_SCRIPT_ID = 'zn-deferred-clarity-script';
const GTM_SCRIPT_ID = 'zn-deferred-gtm-script';
export const DEFAULT_GTM_ID = 'GTM-NZXLXNKT';

function isRestrictedAnalyticsPath(pathname: string): boolean {
  const normalized = pathname.toLowerCase();
  return normalized.startsWith('/admin') || normalized.startsWith('/kurator');
}

function isLocalHostname(hostname: string): boolean {
  const normalized = hostname.toLowerCase();
  return (
    normalized === 'localhost' ||
    normalized === '127.0.0.1' ||
    normalized === '0.0.0.0' ||
    normalized.endsWith('.local')
  );
}

function isAnalyticsAllowedInContext(options?: AnalyticsContextOptions): boolean {
  const hasExplicitLocation =
    options?.pathname !== undefined && options?.hostname !== undefined;

  if (!hasExplicitLocation && (typeof window === 'undefined' || typeof document === 'undefined')) {
    return false;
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
    return false;
  }

  const pathname =
    options?.pathname ?? (typeof window !== 'undefined' ? window.location?.pathname : '/') ?? '/';
  if (isRestrictedAnalyticsPath(pathname)) {
    return false;
  }

  const hostname =
    options?.hostname ?? (typeof window !== 'undefined' ? window.location?.hostname : '') ?? '';
  if (isLocalHostname(hostname)) {
    return false;
  }

  return true;
}

function scheduleDeferredScriptInjection(scriptId: string, inject: () => void): boolean {
  if (document.getElementById(scriptId)) {
    return true;
  }

  let injected = false;
  const runInjection = () => {
    if (injected || typeof document === 'undefined') return;
    const currentPath = window.location?.pathname ?? '/';
    if (isRestrictedAnalyticsPath(currentPath)) {
      return;
    }
    if (document.getElementById(scriptId)) {
      injected = true;
      return;
    }
    injected = true;
    cleanupListeners();
    inject();
  };

  const scheduleIdleInjection = (delayMs: number) => {
    window.setTimeout(() => {
      if (injected) return;
      const w = window as Window & {
        requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number;
      };
      if (typeof w.requestIdleCallback === 'function') {
        w.requestIdleCallback(() => runInjection(), { timeout: 2500 });
      } else {
        runInjection();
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

  if (!isAnalyticsAllowedInContext(options)) {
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

  return scheduleDeferredScriptInjection(CLARITY_SCRIPT_ID, () => {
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
  });
}

export function getGoogleTagScriptUrl(tagId: string): string {
  const normalized = String(tagId || '').trim();
  if (normalized.toUpperCase().startsWith('GTM-')) {
    return `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(normalized)}`;
  }
  return `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(normalized)}`;
}

export function shouldEnableGoogleTag(options?: GoogleTagInitOptions): {
  enabled: boolean;
  tagId: string;
} {
  const envTagId = (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    ?.VITE_GTM_ID;
  const rawId =
    options?.tagId !== undefined
      ? options.tagId
      : envTagId !== undefined
        ? envTagId
        : DEFAULT_GTM_ID;
  const tagId = String(rawId || '').trim();

  if (!tagId || !/^(GTM|G|AW|DC)-[A-Z0-9_-]{4,24}$/i.test(tagId)) {
    return { enabled: false, tagId: '' };
  }

  if (!isAnalyticsAllowedInContext(options)) {
    return { enabled: false, tagId };
  }

  return { enabled: true, tagId };
}

/**
 * Deferred Google Tag (`gtm.js` / `gtag.js`) loader (0 ms impact on LCP, FCP, and TBT).
 * - Defaults to `GTM-NZXLXNKT` when `VITE_GTM_ID` is unset; set `VITE_GTM_ID=""` to disable.
 * - Does nothing on `/admin` or `/kurator` routes, or in localhost/test environments.
 * - Defers script injection until 3,500 ms after `window.load` (or 1,200 ms after first
 *   user interaction) inside `requestIdleCallback`.
 */
export function initDeferredGoogleTag(options?: GoogleTagInitOptions): boolean {
  const { enabled, tagId } = shouldEnableGoogleTag(options);
  if (!enabled) {
    return false;
  }

  return scheduleDeferredScriptInjection(GTM_SCRIPT_ID, () => {
    const w = window as unknown as Record<string, any>;
    w.dataLayer = w.dataLayer || [];
    if (typeof w.gtag !== 'function') {
      w.gtag = function () {
        // Google Tag / GTM requires pushing the native Arguments object into dataLayer.
        // eslint-disable-next-line prefer-rest-params
        w.dataLayer.push(arguments);
      };
    }
    w.gtag('js', new Date());
    if (!tagId.toUpperCase().startsWith('GTM-')) {
      w.gtag('config', tagId, { send_page_view: true });
    }

    const script = document.createElement('script');
    script.id = GTM_SCRIPT_ID;
    script.async = true;
    script.defer = true;
    script.src = getGoogleTagScriptUrl(tagId);
    document.head.appendChild(script);
  });
}

/**
 * Emits a custom SPA navigation event (`page_view_spa`) into `window.dataLayer`
 * so GTM can track client-side route transitions without double-counting built-in
 * GA4 Enhanced Measurement `page_view` events.
 */
export function trackSpaPageView(pathname: string, search = '', pageTitle?: string): boolean {
  const { enabled } = shouldEnableGoogleTag({ pathname });
  if (!enabled) {
    return false;
  }

  const w = window as unknown as Record<string, any>;
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({
    event: 'page_view_spa',
    page_path: `${pathname}${search}`,
    page_title: pageTitle ?? (typeof document !== 'undefined' ? document.title : ''),
    page_location: typeof window !== 'undefined' ? window.location?.href ?? '' : '',
  });
  return true;
}
