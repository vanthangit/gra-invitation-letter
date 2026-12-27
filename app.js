(function () {
  "use strict";

  const cfg = window.INVITATION_CONFIG;
  if (!cfg) return;

  const $ = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const STORAGE_KEY = "gra-invitation-guest";

  let guestName = "";
  let player = null;
  let revealObserver = null;

  const withName = (text) => text.replace(/\{name\}/g, guestName);

  // =========================================================================
  // NAME GATE
  // =========================================================================
  function initGate() {
    const params = new URLSearchParams(window.location.search);
    let preset = (params.get("to") || "").trim();
    if (!preset) {
      try { preset = localStorage.getItem(STORAGE_KEY) || ""; } catch (_) {}
    }
    $("guestName").value = preset;

    $("gateForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const value = $("guestName").value.trim().replace(/\s+/g, " ");
      if (!value) {
        $("gateError").textContent = "Bạn nhập tên giúp Thắng nhé ♡";
        $("guestName").focus();
        return;
      }
      $("gateError").textContent = "";
      openInvitation(value);
    });

    $("changeNameBtn").addEventListener("click", () => {
      $("guestName").value = guestName;
      document.body.classList.add("is-locked");
      $("main").setAttribute("aria-hidden", "true");
      const gate = $("gate");
      gate.classList.remove("hidden");
      // force reflow so the fade-in transition runs
      void gate.offsetWidth;
      gate.classList.remove("is-leaving");
      setTimeout(() => $("guestName").focus(), 400);
    });

    if (!preset) setTimeout(() => $("guestName").focus(), 900);
  }

  function openInvitation(name) {
    guestName = name;
    try { localStorage.setItem(STORAGE_KEY, name); } catch (_) {}

    applyName();

    // Start music on this user gesture (browsers require a click to play audio)
    if (player && !player.isPlaying()) {
      player.start().then(setMusicUi);
    }
    $("musicToggleBtn").classList.remove("hidden");

    window.scrollTo({ top: 0, behavior: "auto" });
    const gate = $("gate");
    gate.classList.add("is-leaving");
    document.body.classList.remove("is-locked");
    $("main").setAttribute("aria-hidden", "false");
    setTimeout(() => gate.classList.add("hidden"), 950);
  }

  // =========================================================================
  // CONTENT
  // =========================================================================
  function applyName() {
    document.querySelectorAll("[data-name]").forEach((el) => {
      el.textContent = guestName;
    });
    renderTimeline();
    renderCard();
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

      if (item.final) {
        const cta = document.createElement("a");
        cta.href = "#invite";
        cta.className = "gold-btn tl-final-cta";
        cta.textContent = "Mở thiệp mời ↓";
        card.appendChild(cta);
      }

      li.append(dot, card);
      list.appendChild(li);
    });

    observeReveals();
  }

  async function renderCard() {
    if (!window.CardExporter) return;
    await window.CardExporter.render($("cardCanvas"), cfg, guestName);
  }

  // =========================================================================
  // SCROLL REVEAL + TIMELINE PROGRESS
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
        { threshold: 0.18, rootMargin: "0px 0px -6% 0px" }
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
  // 3D CARD TILT + GOLD GLARE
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
  // GOLD DUST BACKGROUND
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

    const count = Math.min(34, Math.max(16, Math.floor(window.innerWidth / 42)));
    const ps = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.1 + Math.random() * 2.4,
      vx: (Math.random() - 0.5) * 0.2,
      vy: -0.12 - Math.random() * 0.26,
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
        const a = 0.2 + ((Math.sin(p.ph) + 1) / 2) * 0.5;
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
  // MUSIC
  // =========================================================================
  function setMusicUi() {
    const playing = player && player.isPlaying();
    $("musicToggleBtn").classList.toggle("playing", !!playing);
    $("musicToggleBtn").setAttribute("aria-pressed", String(!!playing));
    $("musicBtnText").textContent = playing ? "Đang phát nhạc" : "Phát nhạc";
  }

  function initMusic() {
    if (!window.GraduationMusic) return;
    player = window.GraduationMusic.create(cfg.music && cfg.music.customAudioUrl);
    $("musicToggleBtn").addEventListener("click", async () => {
      await player.toggle();
      setMusicUi();
    });
  }

  // =========================================================================
  // CALENDAR + PNG
  // =========================================================================
  const pad2 = (n) => String(Math.max(0, Math.floor(n))).padStart(2, "0");

  function toUtc(iso) {
    const d = new Date(iso);
    return `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}T${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}${pad2(d.getUTCSeconds())}Z`;
  }

  function googleCalendarUrl() {
    const url = new URL("https://calendar.google.com/calendar/render");
    url.searchParams.set("action", "TEMPLATE");
    url.searchParams.set("text", cfg.calendar.summary);
    url.searchParams.set("dates", `${toUtc(cfg.event.dateISO)}/${toUtc(cfg.event.endISO)}`);
    url.searchParams.set("details", cfg.calendar.description);
    url.searchParams.set("location", cfg.calendar.location);
    return url.toString();
  }

  function downloadIcs() {
    const esc = (s) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//HCM-UTE Graduation//Nguyen Van Thang//VI",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:graduation-${cfg.graduate.studentId}-2027@hcmute`,
      `DTSTAMP:${toUtc(new Date().toISOString())}`,
      `DTSTART:${toUtc(cfg.event.dateISO)}`,
      `DTEND:${toUtc(cfg.event.endISO)}`,
      `SUMMARY:${esc(cfg.calendar.summary)}`,
      `DESCRIPTION:${esc(cfg.calendar.description)}`,
      `LOCATION:${esc(cfg.calendar.location)}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Le-Tot-Nghiep-Nguyen-Van-Thang.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast("Đã tải file lịch — mở file để thêm vào lịch của bạn!");
  }

  async function downloadPng() {
    toast("Đang tạo ảnh thiệp…");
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
    toastTimer = setTimeout(() => el.classList.add("hidden"), 2600);
  }

  // =========================================================================
  // INIT
  // =========================================================================
  $("quoteText").textContent = cfg.message.quote;
  $("googleMapsLink").href = cfg.event.mapsUrl;
  $("googleCalLink").href = googleCalendarUrl();
  $("downloadIcsBtn").addEventListener("click", downloadIcs);
  $("downloadPngBtn").addEventListener("click", downloadPng);

  initMusic();
  initGate();
  initTimelineProgress();
  initTilt();
  initGoldDust();
})();
