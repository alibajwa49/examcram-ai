type PostHogClient = {
  capture: (event: string, props?: Record<string, unknown>) => void;
  identify?: (id: string, props?: Record<string, unknown>) => void;
};

declare global {
  interface Window {
    posthog?: PostHogClient;
  }
}

export function trackEvent(event: string, props?: Record<string, unknown>): void {
  if (typeof window === "undefined") return;
  try {
    if (window.posthog) window.posthog.capture(event, props);
  } catch {
    // ignore
  }
  if (process.env.NODE_ENV !== "production") {
    console.debug("[analytics]", event, props);
  }
}

export function identifyUser(id: string, props?: Record<string, unknown>): void {
  if (typeof window === "undefined") return;
  try {
    window.posthog?.identify?.(id, props);
  } catch {
    // ignore
  }
}

export function reportError(err: unknown, context?: Record<string, unknown>): void {
  console.error("[error]", err, context);
  if (typeof window === "undefined") return;
  try {
    const sentry = (window as unknown as { Sentry?: { captureException: (e: unknown, ctx?: unknown) => void } }).Sentry;
    if (sentry) sentry.captureException(err, { extra: context });
  } catch {
    // ignore
  }
}
