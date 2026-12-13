/**
 * Mobile / iOS PWA native-feel guards:
 * - Blocks pinch-to-zoom on iOS Safari (which ignores user-scalable=no since iOS 10)
 * - Blocks multi-touch zoom gestures and double-tap zoom
 * - Smoothly scrolls focused inputs into view on mobile when the virtual keyboard opens
 * - Does NOT restrict desktop Ctrl +/- browser zoom
 */
export function setupMobileNativeGuard(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (!isTouchDevice) return;

  // 1. Block iOS Safari gesture zoom events
  const preventGesture = (event: Event) => {
    event.preventDefault();
  };
  document.addEventListener('gesturestart', preventGesture, { passive: false });
  document.addEventListener('gesturechange', preventGesture, { passive: false });
  document.addEventListener('gestureend', preventGesture, { passive: false });

  // 2. Block multi-touch pinch-zoom on touchmove
  document.addEventListener(
    'touchmove',
    (event: TouchEvent) => {
      if (event.touches.length > 1) {
        event.preventDefault();
      }
    },
    { passive: false }
  );

  // 3. Block double-tap zoom fallback on iOS (without blocking fast taps on buttons/inputs)
  let lastTouchEnd = 0;
  document.addEventListener(
    'touchend',
    (event: TouchEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.closest('button, a, input, textarea, select, label')
      ) {
        return;
      }
      const now = Date.now();
      if (now - lastTouchEnd <= 300) {
        event.preventDefault();
      }
      lastTouchEnd = now;
    },
    { passive: false }
  );

  // 4. Gently scroll focused input into view when virtual keyboard appears
  document.addEventListener('focusin', (event: FocusEvent) => {
    const target = event.target;
    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target instanceof HTMLSelectElement
    ) {
      window.setTimeout(() => {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 250);
    }
  });
}
