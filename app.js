(function () {
  "use strict";

  const cfg = window.INVITATION_CONFIG;
  if (!cfg) return;

  const $ = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function decodeToken(token) {
    if (!token) return "";
    try {
      const b64 = token.replace(/-/g, "+").replace(/_/g, "/");
      const pad = b64.length % 4 ? "=".repeat(4 - (b64.length % 4)) : "";
      const bin = atob(b64 + pad);
      const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
      return new TextDecoder().decode(bytes);
    } catch (_) {
      return "";
    }
  }

  const params = new URLSearchParams(window.location.search);
  const decodedG = decodeToken(params.get("g") || "");
  const rawName = (decodedG || params.get("to") || params.get("guest") || params.get("n") || "")
    .trim()
    .replace(/\s+/g, " ");
  const guestName = rawName;
  const displayPronoun = rawName || cfg.message.defaultPronoun || "mọi người";
  const coverName = rawName || cfg.message.defaultCoverName || "Gia đình, Thầy Cô & Các bạn";

  let player = null;
  let revealObserver = null;
  let autoRollRaf = null;
  let autoRollActive = false;

  const withName = (text) => text.replace(/\{name\}/g, displayPronoun);

  // =========================================================================
  // 1. PERSONALIZED 1-TAP COVER
  // =========================================================================
  function initGate() {
    const recEl = $("coverRecipient");
    recEl.textContent = coverName;
    if (coverName.length > 18) {
      recEl.classList.add("is-long");
    }

    if (rawName) {
      document.title = `Thiệp Mời Lễ Tốt Nghiệp · Thân gửi ${rawName}`;
    }

    // Pre-hydrate timeline & card immediately so everything is ready on tap
    applyName();

    $("openBtn").addEventListener("click", openInvitation);
  }

  function openInvitation() {
    if (player && !player.isPlaying()) {
      player.start();
    }
    $("musicToggleBtn").classList.remove("hidden");

    window.scrollTo(0, 0);
    const gate = $("gate");
    gate.classList.add("is-leaving");
    document.body.classList.remove("is-locked");
    $("main").setAttribute("aria-hidden", "false");

    setTimeout(() => {
      gate.classList.add("hidden");
      startAutoRoll();
    }, 900);
  }

  // =========================================================================
  // 2. CONTENT
  // =========================================================================
  function applyName() {
    document.querySelectorAll("[data-name]").forEach((el) => {
      el.textContent = displayPronoun;
    });
    renderTimeline();
    if (window.CardExporter) {
      window.CardExporter.render($("cardCanvas"), cfg, guestName);
    }
  }

  function renderTimeline() {
    const list = $("timelineList");
    list.innerHTML = "";

    cfg.timeline.forEach((item) => {
      const li = document.createElement("li");
      li.className = "tl-item" + (item.final ? " tl-final" : "");

      const dot = document.createElement("span");
      dot.className = "tl-dot";
      dot.setAttribute("aria-hidden", "true");

      const card = document.createElement("div");
      card.className = "tl-card";

      const date = document.createElement("p");
      date.className = "tl-date";
      date.textContent = item.date;

      const title = document.createElement("h3");
      title.className = "tl-title";
      title.textContent = item.title;

      const text = document.createElement("p");
      text.className = "tl-text";
      text.textContent = withName(item.text);

      card.append(date, title, text);
      li.append(dot, card);
      list.appendChild(li);
    });

    observeReveals();
  }

  // =========================================================================
  // 3. SMOOTH AUTO-ROLL THROUGH TIMELINE -> STOPS AT FINAL CARD
  // =========================================================================
  function stopAutoRoll() {
    autoRollActive = false;
    if (autoRollRaf) {
      cancelAnimationFrame(autoRollRaf);
      autoRollRaf = null;
    }
    $("skipRollBtn").classList.add("hidden");
  }

  function getInviteScrollTarget() {
    const invite = $("invite");
    const rect = invite.getBoundingClientRect();
    const inviteTop = window.scrollY + rect.top;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    return Math.min(maxScroll, Math.max(0, inviteTop));
  }

  function startAutoRoll() {
    if (reduceMotion) return;
    stopAutoRoll();
    autoRollActive = true;
    $("skipRollBtn").classList.remove("hidden");

    const SPEED = 148; // px per second — brisk, smooth reading pace
    let lastTime = 0;

    function step(now) {
      if (!autoRollActive) return;
      if (!lastTime) lastTime = now;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const targetY = getInviteScrollTarget();
      const remaining = targetY - window.scrollY;

      if (remaining <= 2) {
        window.scrollTo(0, targetY);
        stopAutoRoll();
        return;
      }

      // Gentle deceleration in the final 220px as the invitation card centers
      const easeFactor = remaining < 220 ? Math.max(0.24, remaining / 220) : 1;
      window.scrollBy(0, SPEED * easeFactor * dt);
      autoRollRaf = requestAnimationFrame(step);
    }

    // Brief 0.3s beat at top header before rolling smoothly
    setTimeout(() => {
      if (autoRollActive) {
        autoRollRaf = requestAnimationFrame(step);
      }
    }, 300);
  }

  function initAutoRollControls() {
    const cancelIfUserInteracts = () => {
      if (autoRollActive) stopAutoRoll();
    };
    window.addEventListener("wheel", cancelIfUserInteracts, { passive: true });
    window.addEventListener("touchstart", cancelIfUserInteracts, { passive: true });
    window.addEventListener("keydown", (e) => {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Space", " "].includes(e.key)) {
        cancelIfUserInteracts();
      }
    });

    $("skipRollBtn").addEventListener("click", () => {
      stopAutoRoll();
      window.scrollTo({ top: getInviteScrollTarget(), behavior: "smooth" });
    });
  }

  // =========================================================================
  // 4. SCROLL REVEAL + TIMELINE PROGRESS LINE
  // =========================================================================
  function observeReveals() {
    const targets = document.querySelectorAll(".reveal:not(.in-view), .tl-item:not(.in-view)");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("in-view"));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in-view");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.16, rootMargin: "0px 0px -6% 0px" }
      );
    }
    targets.forEach((el) => revealObserver.observe(el));
  }

  function initTimelineProgress() {
    const wrap = $("timelineWrap");
    const bar = $("timelineProgress");
    let ticking = false;

    function update() {
      ticking = false;
      const rect = wrap.getBoundingClientRect();
      const anchor = window.innerHeight * 0.62;
      const ratio = Math.max(0, Math.min(1, (anchor - rect.top) / rect.height));
      bar.style.height = (ratio * 100).toFixed(2) + "%";
    }

    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  // =========================================================================
  // 5. 3D CARD TILT + GOLD GLARE
  // =========================================================================
  function initTilt() {
    const scene = $("cardScene");
    const card = $("cardTilt");
    const glare = $("cardGlare");
    if (reduceMotion) return;

    const MAX = 10;
    let tRx = 0, tRy = 0, cRx = 0, cRy = 0;
    let tGx = 50, tGy = 35, cGx = 50, cGy = 35;
    let active = false;

    function point(x, y) {
      const r = scene.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((x - r.left) / r.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((y - r.top) / r.height) * 2 - 1));
      tRy = nx * MAX;
      tRx = -ny * MAX;
      tGx = 50 + nx * 35;
      tGy = 50 + ny * 35;
    }

    scene.addEventListener("pointermove", (e) => { active = true; point(e.clientX, e.clientY); });
    scene.addEventListener("pointerleave", () => { active = false; });
    scene.addEventListener("touchmove", (e) => {
      if (e.touches.length === 1) { active = true; point(e.touches[0].clientX, e.touches[0].clientY); }
    }, { passive: true });
    scene.addEventListener("touchend", () => { active = false; });

    function frame(now) {
      if (!active) {
        const t = now * 0.001;
        tRy = Math.sin(t * 0.7) * 4;
        tRx = Math.cos(t * 0.5) * 2.6;
        tGx = 50 + Math.sin(t * 0.7) * 22;
        tGy = 38 + Math.cos(t * 0.5) * 16;
      }
      cRx += (tRx - cRx) * 0.08;
      cRy += (tRy - cRy) * 0.08;
      cGx += (tGx - cGx) * 0.08;
      cGy += (tGy - cGy) * 0.08;

      card.style.transform = `rotateX(${cRx.toFixed(2)}deg) rotateY(${cRy.toFixed(2)}deg)`;
      card.style.boxShadow =
        `${(-cRy * 2.2).toFixed(1)}px ${(30 + cRx * 1.8).toFixed(1)}px 70px -22px rgba(58, 40, 18, 0.45), ` +
        `0 12px 26px -12px rgba(96, 68, 30, 0.22), 0 0 0 1px rgba(184, 137, 51, 0.3)`;
      glare.style.background =
        `radial-gradient(circle at ${cGx.toFixed(1)}% ${cGy.toFixed(1)}%, ` +
        `rgba(255, 248, 224, 0.5) 0%, rgba(224, 186, 108, 0.12) 34%, transparent 64%)`;

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // =========================================================================
  // 6. AMBIENT GOLD DUST
  // =========================================================================
  function initGoldDust() {
    if (reduceMotion) return;
    const canvas = $("goldDustCanvas");
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const count = Math.min(30, Math.max(14, Math.floor(window.innerWidth / 46)));
    const ps = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.1 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.2,
      vy: -0.12 - Math.random() * 0.24,
      ph: Math.random() * Math.PI * 2,
      sp: 0.012 + Math.random() * 0.018
    }));

    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.x += p.vx;
        p.y += p.vy;
        p.ph += p.sp;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        const a = 0.2 + ((Math.sin(p.ph) + 1) / 2) * 0.48;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.4);
        g.addColorStop(0, `rgba(222, 184, 102, ${a.toFixed(2)})`);
        g.addColorStop(1, "rgba(222, 184, 102, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // =========================================================================
  // 7. MUSIC + PNG DOWNLOAD
  // =========================================================================
  function setMusicUi(playing, mode) {
    const activeMode = mode || (player && player.getMode && player.getMode());
    const title = activeMode === "synth" ? "Nhạc nền" : ((cfg.music && cfg.music.title) || "Nhạc nền");
    $("musicToggleBtn").classList.toggle("playing", !!playing);
    $("musicToggleBtn").setAttribute("aria-pressed", String(!!playing));
    $("musicBtnText").textContent = playing ? title : "Phát nhạc";
  }

  function initMusic() {
    if (!window.GraduationMusic) return;
    player = window.GraduationMusic.create(cfg.music, setMusicUi);
    setMusicUi(false);
    $("musicToggleBtn").addEventListener("click", async () => {
      await player.toggle();
    });
  }

  async function downloadPng() {
    toast("Đang tải ảnh thiệp…");
    const canvas = $("cardCanvas");
    await window.CardExporter.render(canvas, cfg, guestName);
    const a = document.createElement("a");
    a.download = "Thiep-Moi-Tot-Nghiep-Nguyen-Van-Thang.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
    toast("Đã tải ảnh thiệp!");
  }

  let toastTimer = null;
  function toast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 2400);
  }

  // =========================================================================
  // INIT
  // =========================================================================
  $("quoteText").textContent = `“${cfg.message.quote}”`;
  $("googleMapsLink").href = cfg.event.mapsUrl;
  $("downloadPngBtn").addEventListener("click", downloadPng);

  if (cfg.event.parkingNote) {
    const note = $("parkingNote");
    note.textContent = cfg.event.parkingNote;
    note.classList.remove("hidden");
  }

  initMusic();
  initGate();
  initAutoRollControls();
  initTimelineProgress();
  initTilt();
  initGoldDust();
})();
