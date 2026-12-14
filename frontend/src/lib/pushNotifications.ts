/**
 * Push notification registration + lifecycle for Capacitor Android app.
 *
 * Flow:
 * 1. On login: initPushNotifications() → check/request permission → register → send token to backend
 * 2. On app resume: syncPushPermission() → check current permission status → update backend
 * 3. On logout: unregisterPush() → remove token from backend
 *
 * Only runs inside native Capacitor shell — no-op on web/PWA.
 */

import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { apiFetch } from './api';

const FCM_TOKEN_KEY = 'one_fcm_token';

/** Check if push notifications are available (native app only) */
function isPushAvailable(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('PushNotifications');
}

export type PushDeviceState = 'granted' | 'prompt' | 'denied' | 'unavailable';

/**
 * Actual notification permission on THIS device (not the account-level push_notifications flag).
 * 'unavailable' on web/PWA or if the plugin can't be queried.
 */
export async function getPushDeviceState(): Promise<PushDeviceState> {
  if (!isPushAvailable()) return 'unavailable';
  try {
    const { receive } = await PushNotifications.checkPermissions();
    if (receive === 'granted') return 'granted';
    if (receive === 'prompt') return 'prompt'; // never asked on this device
    // 'denied', or Android 13+ 'prompt-with-rationale' (the user already said no once) → show the
    // "turned off on this device" guidance rather than One's first-time "Yes" prompt
    return 'denied';
  } catch {
    return 'unavailable';
  }
}

/** True if this device has already received and stored a push token (set in initPushNotifications). */
export function hasLocalPushToken(): boolean {
  try {
    return !!localStorage.getItem(FCM_TOKEN_KEY);
  } catch {
    return false;
  }
}

let listenersAdded = false;

/** Register the push listeners once per app session (before register(), so the token event is never missed). */
async function addPushListenersOnce(): Promise<void> {
  if (listenersAdded) return;
  listenersAdded = true;

  // Listen for registration token
  await PushNotifications.addListener('registration', async (token) => {
    console.log('[push] FCM token received');

    // Save locally for logout cleanup
    try {
      localStorage.setItem(FCM_TOKEN_KEY, token.value);
    } catch {}

    // Send to backend
    try {
      await apiFetch('/push/register', {
        method: 'POST',
        body: JSON.stringify({
          token: token.value,
          platform: Capacitor.getPlatform(),
          permission_status: 'granted',
        }),
      });
      console.log('[push] Token registered with backend');
    } catch (err) {
      console.error('[push] Failed to register token with backend:', err);
    }
  });

  // Handle registration error
  await PushNotifications.addListener('registrationError', (err) => {
    console.error('[push] Registration error:', err);
  });

  // Handle notification received while app is in foreground
  await PushNotifications.addListener('pushNotificationReceived', (notification) => {
    console.log('[push] Notification received (foreground):', notification.title);
    // Dispatch event for App.tsx to show in-app notification
    window.dispatchEvent(new CustomEvent('push-notification', {
      detail: {
        title: notification.title,
        body: notification.body,
        data: notification.data,
      },
    }));
  });

  // Handle notification tap (app was in background)
  await PushNotifications.addListener('pushNotificationActionPerformed', (action) => {
    console.log('[push] Notification tapped:', action.notification.data);
    // Dispatch event for App.tsx to handle navigation
    window.dispatchEvent(new CustomEvent('push-navigate', {
      detail: action.notification.data,
    }));
  });
}

/**
 * Register this device for push.
 *  - requestIfNeeded = true  → may show the OS permission dialog (ONLY for an explicit user action:
 *                              One's "Yes" button or the Settings toggle)
 *  - requestIfNeeded = false → never asks; registers only if permission is already granted
 * Returns the device's permission state after the call.
 */
async function registerPush(requestIfNeeded: boolean): Promise<PushDeviceState> {
  if (!isPushAvailable()) return 'unavailable';
  try {
    let permStatus = await PushNotifications.checkPermissions();
    const neverAsked = permStatus.receive === 'prompt' || permStatus.receive === 'prompt-with-rationale';

    if (neverAsked) {
      if (!requestIfNeeded) return 'prompt'; // leave the first request to One's own prompt
      permStatus = await PushNotifications.requestPermissions();
    }

    if (permStatus.receive !== 'granted') {
      console.log('[push] Permission not granted:', permStatus.receive);
      await syncPermissionToBackend('denied');
      return 'denied'; // the user just declined (or the OS refused) → settings guidance, not the "Yes" prompt
    }

    await addPushListenersOnce();
    await PushNotifications.register();
    return 'granted';
  } catch (err) {
    console.error('[push] Registration failed:', err);
    return 'unavailable';
  }
}

/** Explicit user action (One's "Yes" button / Settings toggle): may show the OS permission dialog. */
export async function initPushNotifications(): Promise<PushDeviceState> {
  return registerPush(true);
}

/** Automatic (after sign-in / session restore / app resume): registers only if already granted, never asks. */
export async function registerPushIfGranted(): Promise<PushDeviceState> {
  return registerPush(false);
}

/**
 * Sync push permission status with backend — call on app resume.
 * Per device: only this device's token is updated, so one device (e.g. a new iPhone that was never
 * asked, or one with notifications turned off) can't switch push off for the user's other devices.
 */
export async function syncPushPermission(): Promise<void> {
  if (!isPushAvailable()) return;

  try {
    const permStatus = await PushNotifications.checkPermissions();
    if (permStatus.receive === 'granted' && !hasLocalPushToken()) {
      // Turned on in system settings (or granted earlier) but not registered on this device yet
      await registerPushIfGranted();
      return;
    }
    await syncPermissionToBackend(permStatus.receive);
  } catch (err) {
    console.error('[push] Permission sync failed:', err);
  }
}

/**
 * Unregister push token — call on logout.
 */
export async function unregisterPush(): Promise<void> {
  if (!isPushAvailable()) return;

  try {
    const savedToken = localStorage.getItem(FCM_TOKEN_KEY);
    if (savedToken) {
      await apiFetch('/push/unregister', {
        method: 'POST',
        body: JSON.stringify({ token: savedToken }),
      });
      localStorage.removeItem(FCM_TOKEN_KEY);
      console.log('[push] Token unregistered');
    }
  } catch (err) {
    console.error('[push] Unregister failed:', err);
  }

  try {
    await PushNotifications.removeAllListeners();
  } catch {}
  // Listeners are gone — let the next registration (sign-in in the same app session) add them again
  listenersAdded = false;
}

/** Helper: send permission status to backend */
async function syncPermissionToBackend(status: string): Promise<void> {
  // Only this device's token is updated. A device without a registered token has nothing to update —
  // and must not change the account-level setting used by the user's other devices.
  let token: string | null = null;
  try { token = localStorage.getItem(FCM_TOKEN_KEY); } catch {}
  if (!token) return;
  try {
    await apiFetch('/push/sync-permission', {
      method: 'POST',
      body: JSON.stringify({ permission_status: status, token }),
    });
  } catch (err) {
    console.error('[push] Permission sync to backend failed:', err);
  }
}
