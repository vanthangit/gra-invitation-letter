(function () {
  "use strict";

  const cfg = window.INVITATION_CONFIG;
  if (!cfg) return;

  const $ = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let guestName = "";
  let player = null;
  let revealObserver = null;
  let autoRollRaf = null;
  let autoRollActive = false;

  const withName = (text) => text.replace(/\{name\}/g, guestName);

  // =========================================================================
  // 1. NAME GATE
  // =========================================================================
  function initGate() {
    const params = new URLSearchParams(window.location.search);
    const preset = (params.get("to") || "").trim();
    const input = $("guestName");
    input.value = preset;

    // Clear input cleanly on browser back/refresh (including Safari BFCache)
    window.addEventListener("pageshow", () => {
      if (document.body.classList.contains("is-locked")) {
        input.value = preset;
      }
    });

    $("gateForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const value = input.value.trim().replace(/\s+/g, " ");
      if (!value) {
        $("gateError").textContent = "Bạn nhập tên giúp Thắng nhé";
        input.focus();
        return;
      }
      $("gateError").textContent = "";
      openInvitation(value);
    });

    if (!preset) setTimeout(() => input.focus(), 850);
  }

  function openInvitation(name) {
    guestName = name;

    applyName();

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
      el.textContent = guestName;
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
  function setMusicUi(playing) {
    const title = (cfg.music && cfg.music.title) || "Nhạc nền";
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

  function renderContact() {
    const c = cfg.contact;
    if (!c) return;
    const links = [];

    if (c.phone && c.phone.trim()) {
      const clean = c.phone.trim();
      links.push({
        href: `tel:${clean.replace(/\s+/g, "")}`,
        label: clean,
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>'
      });
    }
    if (c.zaloUrl && c.zaloUrl.trim()) {
      links.push({
        href: c.zaloUrl.trim(),
        label: "Zalo",
        external: true,
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>'
      });
    }
    if (c.email && c.email.trim()) {
      const email = c.email.trim();
      links.push({
        href: `mailto:${email}`,
        label: email,
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"></rect><polyline points="22,6 12,13 2,6"></polyline></svg>'
      });
    }

    if (!links.length) return;
    const wrap = $("contactLinks");
    wrap.innerHTML = "";
    links.forEach((item) => {
      const a = document.createElement("a");
      a.className = "contact-link";
      a.href = item.href;
      if (item.external) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      a.innerHTML = `${item.icon}<span>${item.label}</span>`;
      wrap.appendChild(a);
    });
    $("contactBar").classList.remove("hidden");
  }

  // =========================================================================
  // INIT
  // =========================================================================
  $("quoteText").textContent = `“${cfg.message.quote}”`;
  $("googleMapsLink").href = cfg.event.mapsUrl;
  $("downloadPngBtn").addEventListener("click", downloadPng);
  renderContact();

  initMusic();
  initGate();
  initAutoRollControls();
  initTimelineProgress();
  initTilt();
  initGoldDust();
})();
