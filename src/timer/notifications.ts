import { SESSION_META } from './config';
import type { SessionType } from './types';

/**
 * Requests browser notification permission politely on user interaction if supported.
 */
export function requestNotificationPermissionIfSupported(): void {
  try {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission === 'default') {
      void Notification.requestPermission().catch(() => {});
    }
  } catch {
    // Ignore unsupported browser notification environments.
  }
}

/**
 * Displays a gentle native notification when a session completes, if permitted.
 */
export function notifySessionComplete(completedSession: SessionType): void {
  try {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    const body = SESSION_META[completedSession].completionMessage;
    new Notification('FocusBloom', {
      body,
      silent: false,
    });
  } catch {
    // Notification constructor may fail in restricted contexts; ignore gracefully.
  }
}
