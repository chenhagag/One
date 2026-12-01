import { Capacitor } from '@capacitor/core';

/** True when running inside a native Capacitor shell (Android / iOS) */
export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform();
}

/** Returns the platform: 'android' | 'ios' | 'web' */
export function getPlatform(): string {
  return Capacitor.getPlatform();
}

/**
 * Base URL for API calls.
 * - Web: '' (relative, handled by Vite proxy or same-origin in prod)
 * - Native: absolute URL to production backend
 */
export function getApiBaseUrl(): string {
  if (isNativeApp()) {
    // Native shell loads the frontend from server.url (joinone.io in production, staging URL in test builds),
    // so talk to the backend that served it. Fall back to production for bundled/localhost builds.
    const { protocol, hostname, origin } = window.location;
    if (protocol === 'https:' && hostname !== 'localhost') return origin;
    return 'https://joinone.io';
  }
  return '';
}

/**
 * OAuth redirect URL.
 * - Web: same origin /auth/callback
 * - Native: custom scheme for deep link
 */
export function getOAuthRedirectUrl(): string {
  if (isNativeApp()) {
    // iOS: a server redirect inside SFSafariViewController never opens a universal link,
    // so use the app's custom URL scheme (registered in ios/App/App/Info.plist).
    if (getPlatform() === 'ios') return 'io.joinone.app://auth/callback';
    return 'https://joinone.io/auth/callback';
  }
  return `${window.location.origin}/auth/callback`;
}
