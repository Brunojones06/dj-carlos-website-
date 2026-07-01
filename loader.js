(function () {
  'use strict';

  /* ── Styles ────────────────────────────────────────────────── */
  const css = `
    #page-loader {
      position: fixed;
      inset: 0;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: #050505;
      opacity: 1;
      transition: opacity 0.55s ease;
      pointer-events: all;
    }

    #page-loader.pl-done {
      opacity: 0;
      pointer-events: none;
    }

    /* Logo block */
    .pl-logo {
      display: flex;
      flex-direction: column;
      align-items: center;
      opacity: 0;
      transform: translateY(12px) scale(0.94);
      animation: pl-rise 0.55s cubic-bezier(0.34, 1.3, 0.64, 1) 0.05s forwards;
    }

    .pl-dj {
      font-family: 'Anybody', system-ui, sans-serif;
      font-size: clamp(0.9rem, 3vw, 1.1rem);
      font-weight: 700;
      letter-spacing: 0.45em;
      text-transform: uppercase;
      color: rgba(219, 252, 255, 0.45);
      line-height: 1;
      margin-bottom: 0.15em;
    }

    .pl-carlos {
      font-family: 'Anybody', system-ui, sans-serif;
      font-size: clamp(3.2rem, 14vw, 6rem);
      font-weight: 900;
      letter-spacing: -0.025em;
      text-transform: uppercase;
      color: #00f0ff;
      line-height: 1;
      text-shadow:
        0 0 8px  rgba(0, 240, 255, 0.75),
        0 0 28px rgba(0, 240, 255, 0.4),
        0 0 55px rgba(0, 240, 255, 0.18);
      animation: pl-pulse 2.4s ease-in-out infinite;
    }

    /* Loading bar */
    .pl-bar-wrap {
      width: min(260px, 68vw);
      height: 2px;
      background: rgba(255, 255, 255, 0.07);
      border-radius: 1px;
      margin-top: 2.4rem;
      overflow: hidden;
      opacity: 0;
      animation: pl-rise 0.35s ease 0.45s forwards;
    }

    .pl-bar-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #00f0ff, #ff4b89);
      border-radius: 1px;
      /* runs to ~70% then JS takes over for the final sprint */
      animation: pl-progress 2s cubic-bezier(0.08, 0.5, 0.5, 1) 0.5s forwards;
    }

    .pl-label {
      font-family: 'Geist', system-ui, sans-serif;
      font-size: 0.6rem;
      font-weight: 600;
      letter-spacing: 0.3em;
      text-transform: uppercase;
      color: rgba(185, 202, 203, 0.28);
      margin-top: 1.1rem;
      opacity: 0;
      animation: pl-rise 0.3s ease 0.65s forwards;
    }

    /* Keyframes */
    @keyframes pl-rise {
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    @keyframes pl-progress {
      0%   { width: 0%; }
      100% { width: 70%; }
    }

    @keyframes pl-pulse {
      0%, 100% {
        text-shadow:
          0 0 8px  rgba(0, 240, 255, 0.75),
          0 0 28px rgba(0, 240, 255, 0.4),
          0 0 55px rgba(0, 240, 255, 0.18);
      }
      50% {
        text-shadow:
          0 0 12px rgba(0, 240, 255, 0.95),
          0 0 40px rgba(0, 240, 255, 0.55),
          0 0 80px rgba(0, 240, 255, 0.25);
      }
    }
  `;

  const styleEl = document.createElement('style');
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  /* ── Markup ────────────────────────────────────────────────── */
  const loader = document.createElement('div');
  loader.id = 'page-loader';
  loader.setAttribute('aria-hidden', 'true');
  loader.innerHTML = `
    <div class="pl-logo">
      <span class="pl-dj">DJ</span>
      <span class="pl-carlos">CARLOS</span>
    </div>
    <div class="pl-bar-wrap">
      <div class="pl-bar-fill" id="pl-bar-fill"></div>
    </div>
    <span class="pl-label">Loading</span>
  `;

  // Insert as very first element so it covers all page content immediately
  document.body.insertAdjacentElement('afterbegin', loader);

  // Block scroll while the loader is up
  document.documentElement.style.overflow = 'hidden';

  /* ── Dismiss logic ─────────────────────────────────────────── */
  const startTime = Date.now();
  const MIN_SHOW  = 750; // always show for at least this long (ms)

  function dismiss() {
    // Sprint the bar to 100%
    const bar = document.getElementById('pl-bar-fill');
    if (bar) {
      bar.style.animation   = 'none';
      bar.style.transition  = 'width 0.28s ease-out';
      bar.style.width       = '100%';
    }

    // Short pause, then fade the overlay out
    setTimeout(function () {
      loader.classList.add('pl-done');
      document.documentElement.style.overflow = '';

      // Remove from DOM after the fade finishes
      loader.addEventListener('transitionend', function () {
        loader.remove();
        styleEl.remove();
      }, { once: true });
    }, 300);
  }

  // Safety net: never block the page for more than 5 seconds
  const safetyNet = setTimeout(dismiss, 5000);

  window.addEventListener('load', function () {
    clearTimeout(safetyNet);
    const elapsed  = Date.now() - startTime;
    const waitMore = Math.max(0, MIN_SHOW - elapsed);
    setTimeout(dismiss, waitMore);
  });
})();
