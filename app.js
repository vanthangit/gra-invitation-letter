(function () {
  "use strict";

  const cfg = window.INVITATION_CONFIG;
  if (!cfg) return;

  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(window.location.search);
  const customRecipient = (params.get("to") || params.get("guest") || "").trim();

  // =========================================================================
  // 1. POPULATE INVITATION CONTENT
  // =========================================================================
  function hydrate() {
    $("graduateName").textContent = cfg.graduate.fullName;
    $("graduateMajor").textContent = `${cfg.graduate.major} · ${cfg.graduate.faculty}`;

    $("eventWeekday").textContent = cfg.event.weekday;
    $("eventDate").textContent = cfg.event.datePiped;
    $("eventTime").textContent = `— ${cfg.event.timeRange} —`;

    $("eventVenue").textContent = cfg.event.venue;
    $("eventAddress").textContent = cfg.event.address;

    if (customRecipient) {
      const recEl = $("recipientLine");
      recEl.textContent = `Thân gửi ${customRecipient},`;
      recEl.classList.remove("hidden");
    }

    $("inviteMessage").textContent = cfg.message.body;
    $("inviteQuote").textContent = `“${cfg.message.quote}”`;
    $("closingText").textContent = cfg.message.closing;

    $("googleMapsLink").href = cfg.event.mapsUrl;
    $("googleCalLink").href = buildGoogleCalendarUrl();
  }

  // =========================================================================
  // 2. INTERACTIVE 3D TILT + IDLE BREATHING FLOAT + GOLD FOIL GLARE
  // =========================================================================
  function init3DCard() {
    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const scene = $("cardScene");
    const card = $("invitationCard");
    const glare = $("cardGlare");

    let targetRx = 0;
    let targetRy = 0;
    let currentRx = 0;
    let currentRy = 0;
    let targetGlareX = 50;
    let targetGlareY = 35;
    let currentGlareX = 50;
    let currentGlareY = 35;
    let isPointerActive = false;

    const MAX_TILT = 9.5;

    function updateFromPoint(clientX, clientY) {
      const rect = scene.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1));

      targetRy = nx * MAX_TILT;
      targetRx = -ny * MAX_TILT;
      targetGlareX = 50 + nx * 32;
      targetGlareY = 50 + ny * 32;
    }

    scene.addEventListener("pointermove", (e) => {
      isPointerActive = true;
      updateFromPoint(e.clientX, e.clientY);
    });

    scene.addEventListener("pointerleave", () => {
      isPointerActive = false;
    });

    // Gentle mobile touch drag tilt
    scene.addEventListener("touchmove", (e) => {
      if (e.touches.length === 1) {
        isPointerActive = true;
        updateFromPoint(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    scene.addEventListener("touchend", () => {
      isPointerActive = false;
    });

    function animate(now) {
      if (!isPointerActive) {
        // Gentle, dignified breathing sway in 3D space when idle
        const t = now * 0.001;
        targetRy = Math.sin(t * 0.75) * 3.2;
        targetRx = Math.cos(t * 0.55) * 2.2;
        targetGlareX = 50 + Math.sin(t * 0.75) * 18;
        targetGlareY = 38 + Math.cos(t * 0.55) * 14;
      }

      currentRx += (targetRx - currentRx) * 0.085;
      currentRy += (targetRy - currentRy) * 0.085;
      currentGlareX += (targetGlareX - currentGlareX) * 0.085;
      currentGlareY += (targetGlareY - currentGlareY) * 0.085;

      const shadowX = (-currentRy * 2.1).toFixed(1);
      const shadowY = (30 + currentRx * 1.8).toFixed(1);

      card.style.transform = `rotateX(${currentRx.toFixed(2)}deg) rotateY(${currentRy.toFixed(2)}deg)`;
      card.style.boxShadow =
        `${shadowX}px ${shadowY}px 70px -22px rgba(58, 40, 18, 0.45), ` +
        `0 12px 26px -12px rgba(96, 68, 30, 0.25), ` +
        `0 0 0 1px rgba(184, 137, 51, 0.36)`;

      glare.style.background =
        `radial-gradient(circle at ${currentGlareX.toFixed(1)}% ${currentGlareY.toFixed(1)}%, ` +
        `rgba(255, 246, 218, 0.58) 0%, rgba(218, 178, 98, 0.16) 35%, transparent 68%)`;

      requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
  }

  // =========================================================================
  // 3. FLOATING AMBIENT GOLDEN SHIMMER DUST PARTICLES
  // =========================================================================
  function initGoldDust() {
    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const canvas = $("goldDustCanvas");
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const count = Math.min(36, Math.max(18, Math.floor(window.innerWidth / 40)));
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2.6,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.15 - Math.random() * 0.28,
      phase: Math.random() * Math.PI * 2,
      speed: 0.012 + Math.random() * 0.018
    }));

    function frame() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.speed;

        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        const alpha = 0.22 + ((Math.sin(p.phase) + 1) / 2) * 0.52;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.4);
        grad.addColorStop(0, `rgba(222, 184, 102, ${alpha.toFixed(2)})`);
        grad.addColorStop(1, "rgba(222, 184, 102, 0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  // =========================================================================
  // 4. MUSIC TOGGLE
  // =========================================================================
  function initMusic() {
    if (!window.GraduationMusic) return;
    const player = window.GraduationMusic.create(cfg.music && cfg.music.customAudioUrl);
    const btn = $("musicToggleBtn");
    const label = $("musicBtnText");

    function setUi(playing) {
      btn.classList.toggle("playing", playing);
      btn.setAttribute("aria-pressed", String(playing));
      label.textContent = playing ? "Đang phát nhạc" : "Phát nhạc nền";
    }

    btn.addEventListener("click", async () => {
      const playing = await player.toggle();
      setUi(playing);
    });
  }

  // =========================================================================
  // 5. CALENDAR (.ICS + GOOGLE CALENDAR) & PNG EXPORT
  // =========================================================================
  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, "0");
  }

  function formatUtcForCal(isoStr) {
    const d = new Date(isoStr);
    return (
      `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}` +
      `T${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}${pad2(d.getUTCSeconds())}Z`
    );
  }

  function buildGoogleCalendarUrl() {
    const startUtc = formatUtcForCal(cfg.event.dateISO);
    const endUtc = formatUtcForCal(cfg.event.endISO);
    const url = new URL("https://calendar.google.com/calendar/render");
    url.searchParams.set("action", "TEMPLATE");
    url.searchParams.set("text", cfg.calendar.summary);
    url.searchParams.set("dates", `${startUtc}/${endUtc}`);
    url.searchParams.set("details", cfg.calendar.description);
    url.searchParams.set("location", cfg.calendar.location);
    return url.toString();
  }

  function downloadIcsFile() {
    const startUtc = formatUtcForCal(cfg.event.dateISO);
    const endUtc = formatUtcForCal(cfg.event.endISO);
    const nowUtc = formatUtcForCal(new Date().toISOString());
    const esc = (s) =>
      s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//HCM-UTE Graduation//Nguyen Van Thang//VI",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:graduation-${cfg.graduate.studentId}-2027@hcmute`,
      `DTSTAMP:${nowUtc}`,
      `DTSTART:${startUtc}`,
      `DTEND:${endUtc}`,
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
    a.download = "Le-Tot-Nghiep-Nguyen-Van-Thang-HCMUTE.ics";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast("Đã tải file lịch (.ics)!");
  }

  async function handleDownloadPng() {
    if (!window.CardExporter) return;
    showToast("Đang tạo thiệp ảnh độ phân giải cao...");
    const dataUrl = await window.CardExporter.exportPng(cfg, customRecipient);
    const link = document.createElement("a");
    link.download = "Thiep-Moi-Le-Tot-Nghiep-Nguyen-Van-Thang.png";
    link.href = dataUrl;
    link.click();
    showToast("Đã tải thiệp ảnh PNG (1200×1800)!");
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 2600);
  }

  // =========================================================================
  // INIT
  // =========================================================================
  hydrate();
  init3DCard();
  initGoldDust();
  initMusic();

  $("downloadIcsBtn").addEventListener("click", downloadIcsFile);
  $("downloadPngBtn").addEventListener("click", handleDownloadPng);
})();
