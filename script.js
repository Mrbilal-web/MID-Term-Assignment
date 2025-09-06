(function () {
  const preloaderElement = document.getElementById('preloader');
  const appElement = document.getElementById('app');
  const characterElement = document.getElementById('character-anim');

  if (!preloaderElement || !appElement) {
    return;
  }

  let rafId = null;
  let startTimeMs = 0;
  let durationMs = 1100;
  let isRunning = false;
  let onCompleteCb = null;

  function setProgress(progress) {
    const clamped = Math.max(0, Math.min(1, progress));
    preloaderElement.style.setProperty('--fill-progress', String(clamped));
    if (characterElement) {
      characterElement.style.setProperty('--character-progress', String(clamped));
    }
  }

  function step(now) {
    if (!isRunning) return;
    if (startTimeMs === 0) startTimeMs = now;
    const elapsed = now - startTimeMs;
    const t = Math.max(0, Math.min(1, elapsed / durationMs));
    // EaseOutCubic for a quick start and smooth end
    const eased = 1 - Math.pow(1 - t, 3);
    setProgress(eased);
    if (t >= 1) {
      complete();
      return;
    }
    rafId = requestAnimationFrame(step);
  }

  function start(opts) {
    if (isRunning) return;
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    durationMs = Math.max(200, Number(opts && opts.duration) || 1100);
    if (reduceMotion) {
      setProgress(1);
      complete();
      return;
    }
    isRunning = true;
    startTimeMs = 0;
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(step);
  }

  function complete() {
    isRunning = false;
    cancelAnimationFrame(rafId);
    setProgress(1);
    // Reveal app
    appElement.hidden = false;
    // Fade out preloader
    preloaderElement.classList.add('is-hidden');
    preloaderElement.setAttribute('aria-busy', 'false');
    preloaderElement.setAttribute('aria-hidden', 'true');
    // Remove from flow after transition for safety
    const removeAfter = () => {
      preloaderElement.style.display = 'none';
      preloaderElement.removeEventListener('transitionend', removeAfter);
    };
    preloaderElement.addEventListener('transitionend', removeAfter);
    if (typeof onCompleteCb === 'function') {
      try { onCompleteCb(); } catch (_) {}
    }
  }

  const Preloader = {
    start,
    setProgress,
    complete,
    onComplete(cb) { onCompleteCb = cb; },
  };

  // Expose for custom character animations to sync with
  window.Preloader = Preloader;

  // Start immediately once DOM is ready for fast UX
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => start({ duration: 1100 }), { once: true });
  } else {
    start({ duration: 1100 });
  }
})();

