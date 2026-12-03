import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseWakeLockResult {
  isSupported: boolean;
  isActive: boolean;
  error: string | null;
  toggle: () => Promise<void>;
  request: () => Promise<void>;
  release: () => Promise<void>;
}

/**
 * Manages the Screen Wake Lock API so tablets and phones stay awake
 * during hands-free Torah reading practice, with automatic re-acquisition
 * when the browser tab returns to the foreground.
 */
export function useWakeLock(): UseWakeLockResult {
  const isSupported =
    typeof navigator !== 'undefined' &&
    'wakeLock' in navigator &&
    typeof navigator.wakeLock?.request === 'function';

  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sentinelRef = useRef<WakeLockSentinel | null>(null);
  const desiredActiveRef = useRef(false);

  const handleSentinelRelease = useCallback(() => {
    sentinelRef.current = null;
    setIsActive(false);
  }, []);

  const request = useCallback(async () => {
    if (!isSupported) {
      setError('Screen Wake Lock is not supported in this browser.');
      return;
    }
    desiredActiveRef.current = true;
    setError(null);

    try {
      if (sentinelRef.current && !sentinelRef.current.released) {
        setIsActive(true);
        return;
      }
      const sentinel = await navigator.wakeLock.request('screen');
      sentinelRef.current = sentinel;
      sentinel.addEventListener('release', handleSentinelRelease);
      setIsActive(true);
    } catch {
      desiredActiveRef.current = false;
      setIsActive(false);
      setError('Could not keep screen awake in this mode.');
    }
  }, [handleSentinelRelease, isSupported]);

  const release = useCallback(async () => {
    desiredActiveRef.current = false;
    setError(null);
    const sentinel = sentinelRef.current;
    sentinelRef.current = null;
    if (sentinel && !sentinel.released) {
      sentinel.removeEventListener('release', handleSentinelRelease);
      try {
        await sentinel.release();
      } catch {
        // Ignore release errors when browser already released lock
      }
    }
    setIsActive(false);
  }, [handleSentinelRelease]);

  const toggle = useCallback(async () => {
    if (isActive || desiredActiveRef.current) {
      await release();
    } else {
      await request();
    }
  }, [isActive, release, request]);

  useEffect(() => {
    if (!isSupported) return;
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && desiredActiveRef.current && !sentinelRef.current) {
        void request();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [isSupported, request]);

  useEffect(() => {
    return () => {
      desiredActiveRef.current = false;
      const sentinel = sentinelRef.current;
      sentinelRef.current = null;
      if (sentinel && !sentinel.released) {
        sentinel.removeEventListener('release', handleSentinelRelease);
        void sentinel.release().catch(() => {});
      }
    };
  }, [handleSentinelRelease]);

  return {
    isSupported,
    isActive,
    error,
    toggle,
    request,
    release,
  };
}
