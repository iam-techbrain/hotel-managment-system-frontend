import { useState, useEffect, useCallback } from 'react';
import { hotelApi } from '@/lib/api';

let deferredPromptEvent = null;
const installListeners = new Set();

function notifyInstallListeners() {
  installListeners.forEach((cb) => cb(Boolean(deferredPromptEvent)));
}

export function initPwa() {
  if (typeof window === 'undefined') return;

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPromptEvent = e;
    notifyInstallListeners();
  });

  window.addEventListener('appinstalled', () => {
    deferredPromptEvent = null;
    notifyInstallListeners();
  });
}

export function usePwaInstall() {
  const [canInstall, setCanInstall] = useState(Boolean(deferredPromptEvent));
  const [isInstalled, setIsInstalled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.navigator?.standalone === true
    );
  });

  useEffect(() => {
    const handler = (next) => setCanInstall(next);
    installListeners.add(handler);

    const onInstalled = () => {
      setIsInstalled(true);
      setCanInstall(false);
    };
    window.addEventListener('appinstalled', onInstalled);

    return () => {
      installListeners.delete(handler);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const installApp = useCallback(async () => {
    if (!deferredPromptEvent) return false;
    deferredPromptEvent.prompt();
    const choice = await deferredPromptEvent.userChoice.catch(() => null);
    deferredPromptEvent = null;
    notifyInstallListeners();
    return choice?.outcome === 'accepted';
  }, []);

  return { canInstall: canInstall && !isInstalled, isInstalled, installApp };
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export async function enablePushNotifications() {
  if (
    typeof window === 'undefined' ||
    !('serviceWorker' in navigator) ||
    !('PushManager' in window) ||
    !('Notification' in window)
  ) {
    throw new Error('Push notifications are not supported on this browser.');
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    throw new Error('Notification permission was denied.');
  }

  const reg = await navigator.serviceWorker.ready;
  let subscription = await reg.pushManager.getSubscription();
  if (!subscription) {
    const { publicKey } = await hotelApi.getVapidPublicKey();
    subscription = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });
  }

  await hotelApi.subscribePush(subscription.toJSON());
  return true;
}
