(function () {
  "use strict";

  const cfg = window.INVITATION_CONFIG;
  if (!cfg) return;

  const $ = (id) => document.getElementById(id);

  // =========================================================================
  // 1. HYDRATE PAGE CONTENT FROM config.js + OPTIONAL ?to= PERSONALIZATION
  // =========================================================================
  const params = new URLSearchParams(window.location.search);
  const customRecipient = (params.get("to") || params.get("guest") || "").trim();
  const activeRecipient = customRecipient || cfg.greeting.defaultRecipient;

  function hydrateContent() {
    $("heroStudentId").textContent = `MSSV · ${cfg.graduate.studentId}`;
    $("graduateName").textContent = cfg.graduate.fullName;
    $("graduateMajor").textContent = cfg.graduate.major;
    $("graduateFaculty").textContent = cfg.graduate.faculty;
    $("graduateUniversity").textContent = cfg.graduate.university;

    $("greetingPrefix").textContent = cfg.greeting.prefix;
    $("recipientName").textContent = activeRecipient;

    const paraWrap = $("letterParagraphs");
    paraWrap.innerHTML = "";
    cfg.greeting.paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      paraWrap.appendChild(p);
    });
    $("letterSignoff").textContent = cfg.greeting.signOff;

    // Event metadata
    $("eventBatchBadge").textContent = cfg.event.batch;
    $("eventDateTime").textContent = `${cfg.event.dateDisplay} · ${cfg.event.session}`;
    $("eventTimeNote").textContent = cfg.event.timeNote;
    $("eventVenue").textContent = cfg.event.venue;
    $("eventAddress").textContent = cfg.event.address;
    $("eventMeetupNote").textContent = cfg.event.meetupNote;

    // Quote
    $("quoteText").textContent = `“${cfg.quote.text}”`;
    $("quoteSignature").textContent = cfg.graduate.fullName;
    $("quoteCaption").textContent = cfg.quote.caption;

    // Google Maps & Calendar links
    $("googleMapsLink").href = cfg.event.mapsUrl;
    $("googleCalLink").href = buildGoogleCalendarUrl();

    // Optional contact links if configured
    if (cfg.graduate.phone) {
      const phoneLink = $("contactPhoneLink");
      phoneLink.href = `tel:${cfg.graduate.phone.replace(/\s+/g, "")}`;
      $("contactPhoneText").textContent = `Gọi ${cfg.graduate.shortName} (${cfg.graduate.phone})`;
      phoneLink.classList.remove("hidden");
    }
    if (cfg.graduate.zaloUrl) {
      const zaloLink = $("contactZaloLink");
      zaloLink.href = cfg.graduate.zaloUrl;
      zaloLink.classList.remove("hidden");
    }

    // Pipeline Journey
    renderPipeline();
  }

  function renderPipeline() {
    const track = $("pipelineTrack");
    track.innerHTML = "";

    cfg.pipeline.forEach((item) => {
      const isDeploy = item.status === "deploy";
      const node = document.createElement("article");
      node.className = `pipeline-node${isDeploy ? " pipeline-node-deploy" : ""}`;
      node.setAttribute("role", "listitem");

      node.innerHTML = `
        <div class="node-top">
          <span class="node-stage">${item.step}. ${item.stage}</span>
          <span class="node-year">${item.year}</span>
        </div>
        <h3 class="node-title">${item.title}</h3>
        <p class="node-desc">${item.desc}</p>
        <div class="node-footer">
          <span>${isDeploy ? "★ READY TO DEPLOY" : "✓ COMPLETED"}</span>
        </div>
      `;
      track.appendChild(node);
    });
  }

  // =========================================================================
  // 2. LIVE COUNTDOWN & 2022->2027 JOURNEY PROGRESS
  // =========================================================================
  const targetTime = new Date(cfg.event.dateISO).getTime();
  const journeyStart = new Date("2022-09-05T00:00:00+07:00").getTime();

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, "0");
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = targetTime - now;

    // Progress percentage across the 2022 -> 2027 university journey
    const rawPct = ((now - journeyStart) / (targetTime - journeyStart)) * 100;
    const clampedPct = Math.max(0, Math.min(100, rawPct));
    const pctStr = clampedPct >= 100 ? "100%" : `${clampedPct.toFixed(1)}%`;
    $("journeyPercent").textContent = pctStr;
    $("journeyProgressFill").style.width = `${clampedPct}%`;

    if (diff <= 0) {
      $("countdownGrid").classList.add("hidden");
      $("countdownCompletedBanner").classList.remove("hidden");
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    $("cdDays").textContent = pad2(days);
    $("cdHours").textContent = pad2(hours);
    $("cdMinutes").textContent = pad2(minutes);
    $("cdSeconds").textContent = pad2(seconds);
  }

  // =========================================================================
  // 3. GOOGLE CALENDAR & .ICS DOWNLOAD
  // =========================================================================
  function formatUtcForCal(isoStr) {
    const d = new Date(isoStr);
    const yyyy = d.getUTCFullYear();
    const mm = pad2(d.getUTCMonth() + 1);
    const dd = pad2(d.getUTCDate());
    const hh = pad2(d.getUTCHours());
    const mi = pad2(d.getUTCMinutes());
    const ss = pad2(d.getUTCSeconds());
    return `${yyyy}${mm}${dd}T${hh}${mi}${ss}Z`;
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
    const escapeIcs = (s) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");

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
      `SUMMARY:${escapeIcs(cfg.calendar.summary)}`,
      `DESCRIPTION:${escapeIcs(cfg.calendar.description)}`,
      `LOCATION:${escapeIcs(cfg.calendar.location)}`,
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

    showToast("Đã tải file lịch (.ics) — mở để thêm vào lịch của bạn!");
  }

  // =========================================================================
  // 4. LIGHT / DARK THEME TOGGLE
  // =========================================================================
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    $("themeToggleLabel").textContent = theme === "dark" ? "Chế độ sáng" : "Chế độ tối";
    try {
      localStorage.setItem("gra-invitation-theme", theme);
    } catch (_) {}
  }

  function initTheme() {
    let saved = "light";
    try {
      const stored = localStorage.getItem("gra-invitation-theme");
      if (stored === "dark" || stored === "light") saved = stored;
    } catch (_) {}
    applyTheme(saved);

    $("themeToggleBtn").addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  // =========================================================================
  // 5. PNG CARD EXPORT MODAL
  // =========================================================================
  let selectedCardTheme = "light";
  let renderTimer = null;

  function renderPreviewCard() {
    const canvas = $("cardPreviewCanvas");
    const recipient = $("cardRecipientInput").value.trim();
    if (window.CardExporter) {
      window.CardExporter.render(canvas, cfg, {
        theme: selectedCardTheme,
        recipient: recipient || activeRecipient
      });
    }
  }

  function openExportModal() {
    const currentPageTheme = document.documentElement.getAttribute("data-theme");
    selectedCardTheme = currentPageTheme === "dark" ? "dark" : "light";
    updateCardThemeButtons();

    if (customRecipient && !$("cardRecipientInput").value) {
      $("cardRecipientInput").value = customRecipient;
    }

    $("exportModal").classList.remove("hidden");
    document.body.style.overflow = "hidden";
    renderPreviewCard();
  }

  function closeExportModal() {
    $("exportModal").classList.add("hidden");
    document.body.style.overflow = "";
  }

  function updateCardThemeButtons() {
    document.querySelectorAll("#cardStyleSelect .seg-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.cardTheme === selectedCardTheme);
    });
  }

  async function downloadPngCard() {
    const canvas = $("cardPreviewCanvas");
    const recipient = $("cardRecipientInput").value.trim();
    await window.CardExporter.render(canvas, cfg, {
      theme: selectedCardTheme,
      recipient: recipient || activeRecipient
    });

    const link = document.createElement("a");
    const suffix = selectedCardTheme === "dark" ? "TechDark" : "Light";
    link.download = `Thiep-Tot-Nghiep-Nguyen-Van-Thang-${suffix}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();

    showToast("Đã tải thiệp PNG sắc nét (1200×1600)!");
  }

  // =========================================================================
  // 6. COPY LINK & TOAST
  // =========================================================================
  let toastTimeout = null;
  function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.remove("hidden");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.add("hidden");
    }, 2800);
  }

  async function copyInvitationLink() {
    const url = window.location.href;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const tmp = document.createElement("textarea");
        tmp.value = url;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        document.body.removeChild(tmp);
      }
      showToast("Đã sao chép đường dẫn thiệp mời!");
    } catch (_) {
      showToast("Không thể sao chép tự động — hãy copy link trên thanh địa chỉ.");
    }
  }

  // =========================================================================
  // 7. WIRE EVENTS & INIT
  // =========================================================================
  function init() {
    hydrateContent();
    initTheme();
    updateCountdown();
    setInterval(updateCountdown, 1000);

    $("downloadIcsBtn").addEventListener("click", downloadIcsFile);
    $("copyLinkBtn").addEventListener("click", copyInvitationLink);

    $("openExportTopBtn").addEventListener("click", openExportModal);
    $("openExportCardBtn").addEventListener("click", openExportModal);
    $("closeExportModalBtn").addEventListener("click", closeExportModal);
    $("downloadPngBtn").addEventListener("click", downloadPngCard);

    $("exportModal").addEventListener("click", (e) => {
      if (e.target === $("exportModal")) closeExportModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !$("exportModal").classList.contains("hidden")) {
        closeExportModal();
      }
    });

    document.querySelectorAll("#cardStyleSelect .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedCardTheme = btn.dataset.cardTheme;
        updateCardThemeButtons();
        renderPreviewCard();
      });
    });

    $("cardRecipientInput").addEventListener("input", () => {
      clearTimeout(renderTimer);
      renderTimer = setTimeout(renderPreviewCard, 180);
    });
  }

  init();
})();
