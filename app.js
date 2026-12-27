(function () {
  "use strict";

  const cfg = window.INVITATION_CONFIG;
  if (!cfg) return;

  const $ = (id) => document.getElementById(id);

  // =========================================================================
  // 1. HYDRATE CONTENT FROM config.js + OPTIONAL ?to= PERSONALIZATION
  // =========================================================================
  const params = new URLSearchParams(window.location.search);
  const customRecipient = (params.get("to") || params.get("guest") || "").trim();
  const activeRecipient = customRecipient || cfg.greeting.defaultRecipient;

  function hydrateContent() {
    $("coverUniversity").textContent = cfg.graduate.universityFull.toUpperCase();
    $("coverName").textContent = cfg.graduate.fullName;
    $("coverMeta").textContent = `${cfg.graduate.major} · ${cfg.graduate.faculty}`;
    $("coverDate").textContent = cfg.event.dateDisplay;
    $("coverSession").textContent = cfg.event.session;
    $("coverVenue").textContent = cfg.event.venue;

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

    $("quoteText").textContent = cfg.quote.text;
    $("quoteCaption").textContent = cfg.quote.caption;

    $("eventDateTime").textContent = `${cfg.event.dateDisplay} · ${cfg.event.session}`;
    $("eventTimeNote").textContent = cfg.event.timeNote;
    $("eventVenue").textContent = cfg.event.venue;
    $("eventAddress").textContent = cfg.event.address;
    $("eventMeetupNote").textContent = cfg.event.meetupNote;

    $("googleMapsLink").href = cfg.event.mapsUrl;
    $("googleCalLink").href = buildGoogleCalendarUrl();

    if (cfg.graduate.phone) {
      const phoneLink = $("contactPhoneLink");
      phoneLink.href = `tel:${cfg.graduate.phone.replace(/\s+/g, "")}`;
      $("contactPhoneText").textContent = `Gọi ${cfg.graduate.shortName}`;
      phoneLink.classList.remove("hidden");
    }
    if (cfg.graduate.zaloUrl) {
      const zaloLink = $("contactZaloLink");
      zaloLink.href = cfg.graduate.zaloUrl;
      zaloLink.classList.remove("hidden");
    }

    if (customRecipient) {
      $("cardRecipientInput").value = customRecipient;
    }
  }

  // =========================================================================
  // 2. SLIDER NAVIGATION (ARROWS, DOTS, SWIPE, KEYBOARD)
  // =========================================================================
  const totalSlides = 4;
  let currentSlide = 0;

  function goToSlide(index) {
    currentSlide = Math.max(0, Math.min(totalSlides - 1, index));
    $("sliderTrack").style.transform = `translateX(-${currentSlide * 100}%)`;
    $("slideCounter").textContent = `0${currentSlide + 1} / 0${totalSlides}`;

    const isFirst = currentSlide === 0;
    const isLast = currentSlide === totalSlides - 1;

    $("prevSlideBtn").disabled = isFirst;
    $("nextSlideBtn").disabled = isLast;
    $("mobilePrevBtn").disabled = isFirst;
    $("mobileNextBtn").disabled = isLast;

    document.querySelectorAll("#sliderDots .dot").forEach((dot, i) => {
      const active = i === currentSlide;
      dot.classList.toggle("active", active);
      dot.setAttribute("aria-selected", String(active));
    });

    if (currentSlide === totalSlides - 1) {
      renderPreviewCard();
    }
  }

  function initSlider() {
    $("prevSlideBtn").addEventListener("click", () => goToSlide(currentSlide - 1));
    $("nextSlideBtn").addEventListener("click", () => goToSlide(currentSlide + 1));
    $("mobilePrevBtn").addEventListener("click", () => goToSlide(currentSlide - 1));
    $("mobileNextBtn").addEventListener("click", () => goToSlide(currentSlide + 1));
    $("openInvitationBtn").addEventListener("click", () => goToSlide(1));

    document.querySelectorAll("#sliderDots .dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        const idx = Number(dot.dataset.slide);
        if (!Number.isNaN(idx)) goToSlide(idx);
      });
    });

    // Keyboard navigation (ignore when typing inside input)
    document.addEventListener("keydown", (e) => {
      if (document.activeElement && document.activeElement.tagName === "INPUT") return;
      if (e.key === "ArrowRight") goToSlide(currentSlide + 1);
      else if (e.key === "ArrowLeft") goToSlide(currentSlide - 1);
    });

    // Touch swipe support
    const viewport = $("sliderViewport");
    let startX = 0;
    let startY = 0;
    let tracking = false;

    viewport.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      tracking = true;
    }, { passive: true });

    viewport.addEventListener("touchend", (e) => {
      if (!tracking) return;
      tracking = false;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        if (dx < 0) goToSlide(currentSlide + 1);
        else goToSlide(currentSlide - 1);
      }
    }, { passive: true });

    goToSlide(0);
  }

  // =========================================================================
  // 3. COUNTDOWN
  // =========================================================================
  const targetTime = new Date(cfg.event.dateISO).getTime();

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, "0");
  }

  function updateCountdown() {
    const diff = targetTime - Date.now();
    if (diff <= 0) {
      $("countdownGrid").classList.add("hidden");
      $("countdownDoneBanner").classList.remove("hidden");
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
  // 4. GOOGLE CALENDAR & .ICS DOWNLOAD
  // =========================================================================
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
    const escapeIcs = (s) =>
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

    showToast("Đã tải file lịch (.ics)!");
  }

  // =========================================================================
  // 5. PNG CARD EXPORT & COPY LINK
  // =========================================================================
  let renderTimer = null;

  function renderPreviewCard() {
    const canvas = $("cardPreviewCanvas");
    const recipient = $("cardRecipientInput").value.trim();
    if (window.CardExporter) {
      window.CardExporter.render(canvas, cfg, {
        recipient: recipient || activeRecipient
      });
    }
  }

  async function downloadPngCard() {
    const canvas = $("cardPreviewCanvas");
    const recipient = $("cardRecipientInput").value.trim();
    await window.CardExporter.render(canvas, cfg, {
      recipient: recipient || activeRecipient
    });

    const link = document.createElement("a");
    link.download = "Thiep-Moi-Le-Tot-Nghiep-Nguyen-Van-Thang.png";
    link.href = canvas.toDataURL("image/png");
    link.click();

    showToast("Đã tải thiệp ảnh PNG (1200×1600)!");
  }

  let toastTimeout = null;
  function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.remove("hidden");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.add("hidden");
    }, 2600);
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
      showToast("Hãy sao chép đường dẫn trực tiếp trên thanh địa chỉ.");
    }
  }

  // =========================================================================
  // 6. INIT
  // =========================================================================
  function init() {
    hydrateContent();
    initSlider();
    updateCountdown();
    setInterval(updateCountdown, 1000);
    renderPreviewCard();

    $("downloadIcsBtn").addEventListener("click", downloadIcsFile);
    $("downloadPngBtn").addEventListener("click", downloadPngCard);
    $("copyLinkBtn").addEventListener("click", copyInvitationLink);

    $("cardRecipientInput").addEventListener("input", () => {
      clearTimeout(renderTimer);
      renderTimer = setTimeout(renderPreviewCard, 180);
    });
  }

  init();
})();
