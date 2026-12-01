// 1. LIGHT & DARK THEME SWITCHER
(function initTheme() {
  const htmlEl = document.documentElement;
  const themeToggleBtn = document.getElementById("theme-toggle-btn");
  const themeThumb = document.getElementById("theme-thumb");
  const themeIcon = document.getElementById("theme-icon");

  const savedTheme = localStorage.getItem("aerolink-theme") || "dark";

  function applyTheme(theme) {
    if (theme === "dark") {
      htmlEl.classList.add("dark");
      if (themeThumb) {
        themeThumb.classList.remove("translate-x-8");
        themeThumb.classList.add("translate-x-0");
      }
      if (themeIcon) themeIcon.textContent = "dark_mode";
    } else {
      htmlEl.classList.remove("dark");
      if (themeThumb) {
        themeThumb.classList.remove("translate-x-0");
        themeThumb.classList.add("translate-x-8");
      }
      if (themeIcon) themeIcon.textContent = "light_mode";
    }
    localStorage.setItem("aerolink-theme", theme);
    window.dispatchEvent(new CustomEvent("aerolink-theme-change", { detail: { theme } }));
  }

  applyTheme(savedTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const nextTheme = htmlEl.classList.contains("dark") ? "light" : "dark";
      applyTheme(nextTheme);
    });
  }
})();

// 2. MULTI-COUNTRY LIVE DIGITAL CLOCKS (US, CA, DXB, SA)
(function initAviationClocks() {
  const clockUS = document.getElementById("clock-us");
  const clockCA = document.getElementById("clock-ca");
  const clockAE = document.getElementById("clock-ae");
  const clockSA = document.getElementById("clock-sa");

  const timeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  };

  function updateClocks() {
    const now = new Date();
    try {
      if (clockUS) clockUS.textContent = new Intl.DateTimeFormat("en-US", { ...timeFormatOptions, timeZone: "America/New_York" }).format(now) + " EDT";
      if (clockCA) clockCA.textContent = new Intl.DateTimeFormat("en-CA", { ...timeFormatOptions, timeZone: "America/Toronto" }).format(now) + " EDT";
      if (clockAE) clockAE.textContent = new Intl.DateTimeFormat("en-GB", { ...timeFormatOptions, timeZone: "Asia/Dubai" }).format(now) + " GST";
      if (clockSA) clockSA.textContent = new Intl.DateTimeFormat("en-GB", { ...timeFormatOptions, timeZone: "Asia/Riyadh" }).format(now) + " AST";
    } catch (err) {
      console.error("Timezone formatting error:", err);
    }
  }

  updateClocks();
  setInterval(updateClocks, 1000);
})();

// 3. 118-FRAME SCROLL-SYNCHRONIZED CINEMATIC AIRCRAFT & CLOUD CANVAS ENGINE
(function initScrollFrameSequence() {
  const TOTAL_FRAMES = 118;
  const LETTERBOX_CROP_Y = 36;

  const section = document.getElementById("hero-sequence");
  const canvas = document.getElementById("aero-scroll-canvas");
  if (!section || !canvas) return;

  const ctx = canvas.getContext("2d", { alpha: false });
  const heroIntro = document.getElementById("hero-intro");
  const scrollCue = document.getElementById("scroll-cue");

  const hudStatus = document.getElementById("hud-flight-status");
  const hudAltitude = document.getElementById("hud-altitude");
  const hudMach = document.getElementById("hud-mach");
  const hudFrameCounter = document.getElementById("hud-frame-counter");
  const hudPreloadStatus = document.getElementById("hud-preload-status");
  const progressTrack = document.getElementById("flight-progress-track");
  const progressFill = document.getElementById("flight-progress-fill");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const frames = new Array(TOTAL_FRAMES).fill(null);
  const loadedFlags = new Array(TOTAL_FRAMES).fill(false);
  let loadedCount = 0;

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Pre-bake volumetric cloud textures for both Dark (midnight) and Light (daylight) themes
  function createCloudSprite(seed, width, height, palette) {
    const off = document.createElement("canvas");
    off.width = width;
    off.height = height;
    const octx = off.getContext("2d");
    const rng = mulberry32(seed);

    // Underside shadow lobes
    for (let i = 0; i < 16; i++) {
      const cx = width * (0.18 + rng() * 0.64);
      const cy = height * (0.48 + rng() * 0.24);
      const r = width * (0.14 + rng() * 0.18);
      const g = octx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
      g.addColorStop(0, palette.shadow0);
      g.addColorStop(0.55, palette.shadow1);
      g.addColorStop(1, palette.shadowOut);
      octx.fillStyle = g;
      octx.beginPath();
      octx.arc(cx, cy, r, 0, Math.PI * 2);
      octx.fill();
    }

    // Mid-body volumetric cloud puffs
    for (let i = 0; i < 20; i++) {
      const cx = width * (0.15 + rng() * 0.70);
      const cy = height * (0.34 + rng() * 0.28);
      const r = width * (0.12 + rng() * 0.16);
      const g = octx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r);
      g.addColorStop(0, palette.mid0);
      g.addColorStop(0.55, palette.mid1);
      g.addColorStop(1, palette.midOut);
      octx.fillStyle = g;
      octx.beginPath();
      octx.arc(cx, cy, r, 0, Math.PI * 2);
      octx.fill();
    }

    // Upper lit rim highlights
    for (let i = 0; i < 14; i++) {
      const cx = width * (0.20 + rng() * 0.60);
      const cy = height * (0.24 + rng() * 0.22);
      const r = width * (0.09 + rng() * 0.13);
      const g = octx.createRadialGradient(cx, cy, r * 0.05, cx, cy, r);
      g.addColorStop(0, palette.rim0);
      g.addColorStop(0.5, palette.rim1);
      g.addColorStop(1, palette.rimOut);
      octx.fillStyle = g;
      octx.beginPath();
      octx.arc(cx, cy, r, 0, Math.PI * 2);
      octx.fill();
    }

    return off;
  }

  const darkCloudPalette = {
    shadow0: "rgba(10, 20, 48, 0.58)",
    shadow1: "rgba(18, 34, 72, 0.28)",
    shadowOut: "rgba(10, 20, 48, 0)",
    mid0: "rgba(74, 110, 168, 0.42)",
    mid1: "rgba(44, 72, 124, 0.20)",
    midOut: "rgba(44, 72, 124, 0)",
    rim0: "rgba(195, 222, 255, 0.26)",
    rim1: "rgba(118, 168, 228, 0.12)",
    rimOut: "rgba(118, 168, 228, 0)"
  };

  const lightCloudPalette = {
    shadow0: "rgba(148, 179, 214, 0.42)",
    shadow1: "rgba(186, 212, 240, 0.22)",
    shadowOut: "rgba(186, 212, 240, 0)",
    mid0: "rgba(241, 247, 255, 0.72)",
    mid1: "rgba(226, 239, 253, 0.42)",
    midOut: "rgba(226, 239, 253, 0)",
    rim0: "rgba(255, 255, 255, 0.88)",
    rim1: "rgba(240, 249, 255, 0.45)",
    rimOut: "rgba(240, 249, 255, 0)"
  };

  const darkCloudSprites = [
    createCloudSprite(104729, 560, 340, darkCloudPalette),
    createCloudSprite(224737, 640, 380, darkCloudPalette),
    createCloudSprite(350377, 500, 300, darkCloudPalette)
  ];

  const lightCloudSprites = [
    createCloudSprite(104729, 560, 340, lightCloudPalette),
    createCloudSprite(224737, 640, 380, lightCloudPalette),
    createCloudSprite(350377, 500, 300, lightCloudPalette)
  ];

  // Offscreen feather buffer for clean zoomed-out aircraft integration
  const aircraftBuffer = document.createElement("canvas");
  const actx = aircraftBuffer.getContext("2d");

  // Deterministic starfield & 3D floating atmospheric particles
  const starRng = mulberry32(7372026);
  const stars = Array.from({ length: 55 }, () => ({
    x: starRng(),
    y: starRng() * 0.72,
    r: 0.6 + starRng() * 1.4,
    alpha: 0.2 + starRng() * 0.55
  }));

  const partRng = mulberry32(900142);
  const particles = Array.from({ length: 85 }, () => ({
    nx: (partRng() - 0.5) * 2.1,
    ny: (partRng() - 0.5) * 1.7,
    z0: partRng(),
    size: 0.9 + partRng() * 2.2,
    toneType: partRng() > 0.78 ? 2 : partRng() > 0.68 ? 1 : 0
  }));

  function frameUrl(index) {
    const num = String(index + 1).padStart(3, "0");
    return `frames/ezgif-frame-${num}.jpg`;
  }

  function updatePreloadBadge() {
    if (!hudPreloadStatus) return;
    if (loadedCount >= TOTAL_FRAMES) {
      hudPreloadStatus.textContent = "118/118 SYNCED";
    } else {
      hudPreloadStatus.textContent = `${loadedCount}/${TOTAL_FRAMES} CACHED`;
    }
  }

  let currentFrameTarget = 0;

  function loadSingleFrame(index) {
    return new Promise((resolve) => {
      if (frames[index]) {
        resolve();
        return;
      }
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        loadedFlags[index] = true;
        loadedCount++;
        updatePreloadBadge();
        if (Math.abs(index - currentFrameTarget) <= 6) {
          requestTick();
        }
        resolve();
      };
      img.onerror = () => resolve();
      img.src = frameUrl(index);
      frames[index] = img;
    });
  }

  async function preloadAllFrames() {
    await loadSingleFrame(0);
    const priorityIndices = [];
    const restIndices = [];
    for (let i = 1; i < TOTAL_FRAMES; i++) {
      if (i % 6 === 0 || i === TOTAL_FRAMES - 1) {
        priorityIndices.push(i);
      } else {
        restIndices.push(i);
      }
    }
    const ordered = priorityIndices.concat(restIndices);
    const BATCH_SIZE = 8;
    for (let i = 0; i < ordered.length; i += BATCH_SIZE) {
      const batch = ordered.slice(i, i + BATCH_SIZE).map((idx) => loadSingleFrame(idx));
      await Promise.all(batch);
    }
  }

  let viewportWidth = 0;
  let viewportHeight = 0;

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewportWidth = Math.max(1, Math.round(rect.width));
    viewportHeight = Math.max(1, Math.round(rect.height));
    const backingW = Math.round(viewportWidth * dpr);
    const backingH = Math.round(viewportHeight * dpr);

    canvas.width = backingW;
    canvas.height = backingH;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    aircraftBuffer.width = backingW;
    aircraftBuffer.height = backingH;
    actx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function findNearestLoaded(targetIndex) {
    if (loadedFlags[targetIndex]) return targetIndex;
    for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
      if (targetIndex - offset >= 0 && loadedFlags[targetIndex - offset]) return targetIndex - offset;
      if (targetIndex + offset < TOTAL_FRAMES && loadedFlags[targetIndex + offset]) return targetIndex + offset;
    }
    return -1;
  }

  function isDarkMode() {
    return document.documentElement.classList.contains("dark");
  }

  function drawSkyBackground(p, isDark) {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, viewportHeight);
    if (isDark) {
      bgGrad.addColorStop(0, "#02050d");
      bgGrad.addColorStop(0.45, "#07122b");
      bgGrad.addColorStop(0.78, "#0c1c42");
      bgGrad.addColorStop(1, "#040814");
    } else {
      bgGrad.addColorStop(0, "#93c5fd");
      bgGrad.addColorStop(0.42, "#dbeafe");
      bgGrad.addColorStop(0.78, "#eff6ff");
      bgGrad.addColorStop(1, "#f8fafc");
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, viewportWidth, viewportHeight);

    // Horizon atmospheric bloom
    const horizonAlpha = (isDark ? 0.24 : 0.32) + smoothstep(0.05, 0.55, p) * 0.22;
    const horizonGrad = ctx.createRadialGradient(
      viewportWidth * 0.5,
      viewportHeight * 0.52,
      viewportWidth * 0.04,
      viewportWidth * 0.5,
      viewportHeight * 0.52,
      Math.max(viewportWidth, viewportHeight) * 0.65
    );
    if (isDark) {
      horizonGrad.addColorStop(0, `rgba(56, 130, 246, ${horizonAlpha})`);
      horizonGrad.addColorStop(0.45, `rgba(6, 182, 212, ${horizonAlpha * 0.45})`);
      horizonGrad.addColorStop(1, "rgba(4, 8, 20, 0)");
    } else {
      horizonGrad.addColorStop(0, `rgba(255, 255, 255, ${horizonAlpha * 1.4})`);
      horizonGrad.addColorStop(0.45, `rgba(125, 211, 252, ${horizonAlpha * 0.65})`);
      horizonGrad.addColorStop(1, "rgba(239, 246, 255, 0)");
    }
    ctx.fillStyle = horizonGrad;
    ctx.fillRect(0, 0, viewportWidth, viewportHeight);

    // Subtle high-altitude stars in Dark mode; crisp high-altitude light mist rays in Light mode
    if (isDark) {
      const starVisibility = 1 - smoothstep(0.08, 0.45, p);
      if (starVisibility > 0.01) {
        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          ctx.fillStyle = `rgba(219, 234, 254, ${(s.alpha * starVisibility).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(s.x * viewportWidth, s.y * viewportHeight, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  function drawEmergingAircraft(p, frameIdx, isDark) {
    const emerge = smoothstep(0.04, 0.40, p);
    if (emerge <= 0.005) return;

    const idx = findNearestLoaded(frameIdx);
    if (idx < 0) return;
    const img = frames[idx];
    if (!img || !img.naturalWidth || !img.naturalHeight) return;

    const sx = 0;
    const sy = LETTERBOX_CROP_Y;
    const sw = img.naturalWidth;
    const sh = img.naturalHeight - LETTERBOX_CROP_Y * 2;

    const flightT = clamp((p - 0.04) / 0.96, 0, 1);
    const aspect = viewportWidth / viewportHeight;

    // Zoomed-out framing so the entire aircraft stays cleanly visible with atmospheric breathing room
    const zoomStart = aspect >= 1.25 ? 0.72 : 0.86;
    const zoomEnd = aspect >= 1.25 ? 0.88 : 1.00;
    const cameraZoom = zoomStart + smoothstep(0, 1, flightT) * (zoomEnd - zoomStart);

    const cameraPanX = Math.sin(flightT * Math.PI) * (-viewportWidth * 0.016);
    const cameraPanY = (0.5 - flightT) * (viewportHeight * 0.02);
    const cameraRoll = Math.sin(flightT * Math.PI * 1.15) * 0.012;

    const containScale = Math.min(viewportWidth / sw, viewportHeight / sh);
    const dw = sw * containScale * cameraZoom;
    const dh = sh * containScale * cameraZoom;
    const cx = viewportWidth * 0.5 + cameraPanX;
    const cy = viewportHeight * 0.53 + cameraPanY;

    // Render and softly feather all 4 edges inside offscreen buffer
    actx.clearRect(0, 0, viewportWidth, viewportHeight);
    actx.save();
    actx.translate(cx, cy);
    actx.rotate(cameraRoll);
    actx.drawImage(img, sx, sy, sw, sh, -dw * 0.5, -dh * 0.5, dw, dh);

    // Theme-specific atmospheric tint confined to the airplane frame
    actx.globalCompositeOperation = "source-atop";
    if (isDark) {
      const darkWash = 0.48 - smoothstep(0.15, 0.85, p) * 0.32;
      actx.fillStyle = `rgba(6, 15, 38, ${darkWash.toFixed(3)})`;
      actx.fillRect(-dw * 0.5, -dh * 0.5, dw, dh);
    } else {
      const lightWash = 0.22 - smoothstep(0.15, 0.85, p) * 0.14;
      actx.fillStyle = `rgba(224, 242, 254, ${lightWash.toFixed(3)})`;
      actx.fillRect(-dw * 0.5, -dh * 0.5, dw, dh);
    }

    // Smooth 4-edge gradient fade so the zoomed-out frame melts seamlessly into sky & clouds
    actx.globalCompositeOperation = "destination-in";
    const hMask = actx.createLinearGradient(-dw * 0.5, 0, dw * 0.5, 0);
    hMask.addColorStop(0.0, "rgba(0,0,0,0)");
    hMask.addColorStop(0.12, "rgba(0,0,0,1)");
    hMask.addColorStop(0.88, "rgba(0,0,0,1)");
    hMask.addColorStop(1.0, "rgba(0,0,0,0)");
    actx.fillStyle = hMask;
    actx.fillRect(-dw * 0.5, -dh * 0.5, dw, dh);

    const vMask = actx.createLinearGradient(0, -dh * 0.5, 0, dh * 0.5);
    vMask.addColorStop(0.0, "rgba(0,0,0,0)");
    vMask.addColorStop(0.18, "rgba(0,0,0,1)");
    vMask.addColorStop(0.82, "rgba(0,0,0,1)");
    vMask.addColorStop(1.0, "rgba(0,0,0,0)");
    actx.fillStyle = vMask;
    actx.fillRect(-dw * 0.5, -dh * 0.5, dw, dh);
    actx.restore();

    // Composite feathered aircraft onto main canvas
    ctx.save();
    ctx.globalAlpha = emerge;
    ctx.drawImage(aircraftBuffer, 0, 0, viewportWidth, viewportHeight);
    ctx.restore();

    // Soft cast depth shadow underneath aircraft corridor
    const shadowGrad = ctx.createRadialGradient(
      cx,
      cy + dh * 0.28,
      dw * 0.05,
      cx,
      cy + dh * 0.28,
      dw * 0.55
    );
    if (isDark) {
      shadowGrad.addColorStop(0, `rgba(2, 5, 14, ${(0.34 * emerge).toFixed(3)})`);
      shadowGrad.addColorStop(1, "rgba(2, 5, 14, 0)");
    } else {
      shadowGrad.addColorStop(0, `rgba(100, 130, 175, ${(0.18 * emerge).toFixed(3)})`);
      shadowGrad.addColorStop(1, "rgba(100, 130, 175, 0)");
    }
    ctx.fillStyle = shadowGrad;
    ctx.fillRect(0, 0, viewportWidth, viewportHeight);

    // Realistic volumetric rim lighting & atmospheric bloom
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const lightX = viewportWidth * (0.28 + flightT * 0.44);
    const lightY = viewportHeight * (0.30 + Math.sin(flightT * Math.PI) * 0.08);
    const lightGrad = ctx.createRadialGradient(lightX, lightY, 10, lightX, lightY, Math.max(viewportWidth, viewportHeight) * 0.45);
    if (isDark) {
      lightGrad.addColorStop(0, `rgba(251, 191, 36, ${(0.12 * emerge).toFixed(3)})`);
      lightGrad.addColorStop(0.35, `rgba(56, 189, 248, ${(0.13 * emerge).toFixed(3)})`);
      lightGrad.addColorStop(1, "rgba(5, 8, 17, 0)");
    } else {
      lightGrad.addColorStop(0, `rgba(255, 247, 224, ${(0.28 * emerge).toFixed(3)})`);
      lightGrad.addColorStop(0.40, `rgba(186, 230, 253, ${(0.16 * emerge).toFixed(3)})`);
      lightGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
    }
    ctx.fillStyle = lightGrad;
    ctx.fillRect(0, 0, viewportWidth, viewportHeight);
    ctx.restore();
  }

  function drawCloudLayer(sprite, cx, cy, w, h, rotation, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.rotate(rotation);
    ctx.drawImage(sprite, -w * 0.5, -h * 0.5, w, h);
    ctx.restore();
  }

  function drawSwirlingClouds(p, isDark) {
    const sprites = isDark ? darkCloudSprites : lightCloudSprites;
    const partT = smoothstep(0.0, 0.68, p);
    const cloudW = Math.max(viewportWidth * 0.72, 540);
    const cloudH = cloudW * 0.58;
    const edgeFade = 1 - smoothstep(0.55, 0.96, p) * 0.52;

    // Left cloud bank: swirls counter-clockwise and glides left
    drawCloudLayer(
      sprites[0],
      viewportWidth * (0.28 - partT * 0.58),
      viewportHeight * (0.54 - partT * 0.06),
      cloudW * (1 + partT * 0.25),
      cloudH * (1 + partT * 0.25),
      -0.08 - p * 0.28,
      0.92 * edgeFade
    );
    drawCloudLayer(
      sprites[1],
      viewportWidth * (0.14 - partT * 0.46),
      viewportHeight * (0.38 + partT * 0.08),
      cloudW * 0.92,
      cloudH * 0.92,
      0.12 - p * 0.22,
      0.74 * edgeFade
    );

    // Right cloud bank: swirls clockwise and glides right
    drawCloudLayer(
      sprites[1],
      viewportWidth * (0.72 + partT * 0.58),
      viewportHeight * (0.52 + partT * 0.06),
      cloudW * (1 + partT * 0.25),
      cloudH * (1 + partT * 0.25),
      0.09 + p * 0.28,
      0.92 * edgeFade
    );
    drawCloudLayer(
      sprites[2],
      viewportWidth * (0.86 + partT * 0.46),
      viewportHeight * (0.36 - partT * 0.07),
      cloudW * 0.88,
      cloudH * 0.88,
      -0.11 + p * 0.22,
      0.74 * edgeFade
    );

    // Center veil mist that dissolves cleanly as the jet emerges
    const centerMistAlpha = (1 - smoothstep(0.05, 0.44, p)) * 0.78;
    drawCloudLayer(
      sprites[2],
      viewportWidth * 0.5,
      viewportHeight * 0.55,
      cloudW * (1.1 + partT * 0.4),
      cloudH * (1.05 + partT * 0.35),
      p * 0.18,
      centerMistAlpha
    );

    // Foreground parallax wisps sweeping faster across lower left/right
    const fgT = smoothstep(0.18, 1.0, p);
    if (fgT > 0.01) {
      const fgAlpha = Math.sin(fgT * Math.PI) * 0.48;
      drawCloudLayer(
        sprites[0],
        viewportWidth * (0.08 - fgT * 0.48),
        viewportHeight * 0.74,
        cloudW * (0.85 + fgT * 0.45),
        cloudH * (0.85 + fgT * 0.45),
        -0.15 - fgT * 0.32,
        fgAlpha
      );
      drawCloudLayer(
        sprites[2],
        viewportWidth * (0.92 + fgT * 0.48),
        viewportHeight * 0.72,
        cloudW * (0.85 + fgT * 0.45),
        cloudH * (0.85 + fgT * 0.45),
        0.15 + fgT * 0.32,
        fgAlpha
      );
    }
  }

  function drawAtmosphericParticles(p, isDark) {
    const originX = viewportWidth * 0.5;
    const originY = viewportHeight * 0.50;
    const spreadX = viewportWidth * 0.58;
    const spreadY = viewportHeight * 0.56;

    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i];
      const rawZ = (pt.z0 - p * 2.15) % 1;
      const z = rawZ < 0 ? rawZ + 1 : rawZ;
      const invZ = 1 / (0.18 + z * 1.45);
      const px = originX + pt.nx * spreadX * invZ * 0.55;
      const py = originY + pt.ny * spreadY * invZ * 0.55;

      if (px < -20 || px > viewportWidth + 20 || py < -20 || py > viewportHeight + 20) continue;

      const depthFade = Math.sin(z * Math.PI);
      const radius = pt.size * (0.45 + (1 - z) * 1.25);
      const alpha = clamp(depthFade * (isDark ? 0.55 : 0.48), 0, 0.58);

      let rgb;
      if (isDark) {
        rgb = pt.toneType === 2 ? "76, 215, 246" : pt.toneType === 1 ? "251, 191, 36" : "226, 238, 255";
      } else {
        rgb = pt.toneType === 2 ? "2, 132, 199" : pt.toneType === 1 ? "217, 119, 6" : "255, 255, 255";
      }

      ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawScene(p, frameIdx) {
    if (!viewportWidth || !viewportHeight) return;
    const dark = isDarkMode();
    drawSkyBackground(p, dark);
    drawEmergingAircraft(p, frameIdx, dark);
    drawSwirlingClouds(p, dark);
    drawAtmosphericParticles(p, dark);

    // Smooth edge transition vignette near 100% scroll completion
    const endFade = smoothstep(0.86, 1.0, p);
    if (endFade > 0.01) {
      ctx.fillStyle = dark
        ? `rgba(5, 8, 17, ${(endFade * 0.55).toFixed(3)})`
        : `rgba(248, 250, 252, ${(endFade * 0.60).toFixed(3)})`;
      ctx.fillRect(0, 0, viewportWidth, viewportHeight);
    }
  }

  function getScrollProgress() {
    const rect = section.getBoundingClientRect();
    const scrollable = section.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return 0;
    return clamp(-rect.top / scrollable, 0, 1);
  }

  function updateOverlays(p, rawTarget, frameIdx) {
    // Heading & subheading fade smoothly with upward movement and disappear completely by 30%
    if (heroIntro) {
      const textProgress = rawTarget >= 0.30 ? Math.max(p, rawTarget) : p;
      const fadeT = smoothstep(0.0, 0.30, textProgress);
      const isHidden = textProgress >= 0.30 || fadeT >= 0.999;
      heroIntro.style.opacity = isHidden ? "0" : String(1 - fadeT);
      heroIntro.style.transform = `translate3d(0, ${(-fadeT * 44).toFixed(2)}px, 0)`;
      heroIntro.style.visibility = isHidden ? "hidden" : "visible";
    }

    if (scrollCue) {
      const cueFade = smoothstep(0.0, 0.08, p);
      scrollCue.style.opacity = String(1 - cueFade);
      scrollCue.style.visibility = cueFade >= 0.99 ? "hidden" : "visible";
    }

    const displayFrame = frameIdx + 1;
    if (hudFrameCounter) hudFrameCounter.textContent = `${String(displayFrame).padStart(3, "0")} / ${TOTAL_FRAMES}`;
    if (progressFill) progressFill.style.width = `${(p * 100).toFixed(2)}%`;
    if (progressTrack) progressTrack.setAttribute("aria-valuenow", String(displayFrame));

    const altitude = Math.round(38000 - p * 25600);
    if (hudAltitude) hudAltitude.textContent = `${altitude.toLocaleString("en-US")} FT`;

    const mach = (0.85 - p * 0.07).toFixed(2);
    if (hudMach) hudMach.textContent = `MACH ${mach}`;

    if (hudStatus) {
      if (p < 0.18) hudStatus.textContent = "AL-737 · CLOUD APPROACH";
      else if (p < 0.55) hudStatus.textContent = "AL-737 · EMERGING VECTOR";
      else hudStatus.textContent = "AL-737 · FORWARD CRUISE";
    }
  }

  let targetProgress = 0;
  let smoothProgress = 0;
  let rafId = null;

  function renderLoop() {
    targetProgress = getScrollProgress();
    if (prefersReducedMotion) {
      smoothProgress = targetProgress;
    } else {
      const delta = targetProgress - smoothProgress;
      smoothProgress += Math.abs(delta) < 0.0003 ? delta : delta * 0.22;
    }

    const flightT = clamp((smoothProgress - 0.04) / 0.96, 0, 1);
    const frameIdx = clamp(Math.round(flightT * (TOTAL_FRAMES - 1)), 0, TOTAL_FRAMES - 1);
    currentFrameTarget = frameIdx;

    drawScene(smoothProgress, frameIdx);
    updateOverlays(smoothProgress, targetProgress, frameIdx);

    if (Math.abs(targetProgress - smoothProgress) > 0.0003) {
      rafId = requestAnimationFrame(renderLoop);
    } else {
      rafId = null;
    }
  }

  function requestTick() {
    if (!rafId) {
      rafId = requestAnimationFrame(renderLoop);
    }
  }

  if (progressTrack) {
    let isDragging = false;
    function scrubToPointer(clientX) {
      const rect = progressTrack.getBoundingClientRect();
      const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
      const sectionTop = window.scrollY + section.getBoundingClientRect().top;
      const scrollable = section.offsetHeight - window.innerHeight;
      window.scrollTo({ top: sectionTop + ratio * scrollable, behavior: "auto" });
    }
    progressTrack.addEventListener("pointerdown", (e) => {
      isDragging = true;
      progressTrack.setPointerCapture(e.pointerId);
      scrubToPointer(e.clientX);
    });
    progressTrack.addEventListener("pointermove", (e) => {
      if (isDragging) scrubToPointer(e.clientX);
    });
    progressTrack.addEventListener("pointerup", () => { isDragging = false; });
    progressTrack.addEventListener("pointercancel", () => { isDragging = false; });
  }

  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", () => {
    resizeCanvas();
    requestTick();
  });
  window.addEventListener("aerolink-theme-change", () => {
    drawScene(smoothProgress, currentFrameTarget);
    requestTick();
  });

  resizeCanvas();
  preloadAllFrames();
  renderLoop();
})();

// 4. SMOOTH ANCHOR SCROLLING & ACTIVE NAV HIGHLIGHT
(function initNavigation() {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href").slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
    });
  });

  const navPills = Array.from(document.querySelectorAll(".nav-pill"));
  const sections = navPills
    .map((pill) => document.getElementById(pill.dataset.section))
    .filter(Boolean);

  const activeClasses = ["bg-primary-container", "text-on-primary-container", "font-medium", "shadow-[0_0_20px_rgba(36,107,253,0.4)]"];
  const inactiveClasses = ["text-text-secondary", "hover:text-text-primary", "hover:bg-surface-variant/40", "font-body-sm"];

  function setActivePill(sectionId) {
    navPills.forEach((pill) => {
      const isMatch = pill.dataset.section === sectionId;
      if (isMatch) {
        pill.classList.remove(...inactiveClasses);
        pill.classList.add(...activeClasses);
        pill.setAttribute("aria-current", "page");
      } else {
        pill.classList.remove(...activeClasses);
        pill.classList.add(...inactiveClasses);
        pill.removeAttribute("aria-current");
      }
    });
  }

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActivePill(entry.target.id);
        }
      });
    },
    { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
  );

  sections.forEach((sec) => sectionObserver.observe(sec));
})();

// 5. SCROLL-TRIGGERED SECTION REVEALS & THROUGHPUT CHART BAR ANIMATION
(function initScrollAnimations() {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) {
    document.querySelectorAll(".reveal-on-scroll").forEach((el) => el.classList.add("is-revealed"));
    document.querySelectorAll(".throughput-bar").forEach((bar) => bar.classList.add("animate-bar-grow"));
    return;
  }

  const scrollObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    { root: null, rootMargin: "0px 0px -60px 0px", threshold: 0.08 }
  );

  document.querySelectorAll(".reveal-on-scroll").forEach((el) => scrollObserver.observe(el));

  const targetToObserve = document.querySelector(".throughput-card") || document.getElementById("operations");
  if (targetToObserve) {
    const barObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            document.querySelectorAll(".throughput-bar").forEach((bar) => bar.classList.add("animate-bar-grow"));
            observer.unobserve(entry.target);
          }
        });
      },
      { root: null, rootMargin: "0px 0px -40px 0px", threshold: 0.15 }
    );
    barObserver.observe(targetToObserve);
  }
})();
