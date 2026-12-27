/**
 * High-Resolution PNG Invitation Card Exporter (1200 x 1600 px · 3:4 Portrait)
 * Draws a crisp Tech Bento + Data Pipeline graduation card directly onto Canvas 2D
 * with an embedded scannable QR code for Google Maps directions to HCM-UTE.
 */
(function (global) {
  "use strict";

  const W = 1200;
  const H = 1600;

  const PALETTES = {
    light: {
      bg: "#F6F8FC",
      dot: "rgba(15, 43, 91, 0.085)",
      cardBg: "#FFFFFF",
      cardSubtle: "#F4F7FB",
      border: "rgba(15, 43, 91, 0.12)",
      borderStrong: "rgba(15, 43, 91, 0.22)",
      navy: "#0F2B5B",
      navySoft: "rgba(15, 43, 91, 0.09)",
      cyan: "#0284C7",
      cyanSoft: "rgba(2, 132, 199, 0.11)",
      gold: "#B8841E",
      goldBright: "#D99F2C",
      goldSoft: "rgba(217, 159, 44, 0.15)",
      emerald: "#059669",
      emeraldSoft: "rgba(5, 150, 105, 0.13)",
      textPrimary: "#0D1B2A",
      textSecondary: "#3D4F63",
      textMuted: "#687A8C",
      quoteBgStart: "#0F2B5B",
      quoteBgEnd: "#153D80",
      quoteText: "#F8FAFC",
      qrFg: "#0F2B5B",
      qrBg: "#FFFFFF"
    },
    dark: {
      bg: "#08101F",
      dot: "rgba(148, 163, 184, 0.12)",
      cardBg: "#0F1A2E",
      cardSubtle: "#14223B",
      border: "rgba(148, 163, 184, 0.16)",
      borderStrong: "rgba(148, 163, 184, 0.28)",
      navy: "#60A5FA",
      navySoft: "rgba(96, 165, 250, 0.16)",
      cyan: "#38BDF8",
      cyanSoft: "rgba(56, 189, 248, 0.16)",
      gold: "#FACC15",
      goldBright: "#FDE047",
      goldSoft: "rgba(250, 204, 21, 0.16)",
      emerald: "#34D399",
      emeraldSoft: "rgba(52, 211, 153, 0.16)",
      textPrimary: "#F8FAFC",
      textSecondary: "#CBD5E1",
      textMuted: "#8EA1B8",
      quoteBgStart: "#122952",
      quoteBgEnd: "#0D1E3D",
      quoteText: "#F8FAFC",
      qrFg: "#0D1B2A",
      qrBg: "#FFFFFF"
    }
  };

  function roundRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function fillRoundRect(ctx, x, y, w, h, r, fillStyle, strokeStyle, lineWidth) {
    roundRectPath(ctx, x, y, w, h, r);
    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }
    if (strokeStyle) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth || 1.5;
      ctx.stroke();
    }
  }

  function drawPill(ctx, x, y, text, opts) {
    ctx.save();
    ctx.font = opts.font;
    const textWidth = ctx.measureText(text).width;
    const padX = opts.padX || 18;
    const h = opts.height || 38;
    const w = textWidth + padX * 2 + (opts.dotColor ? 18 : 0);

    fillRoundRect(ctx, x, y, w, h, h / 2, opts.bg, opts.border || null, 1.5);

    let textX = x + padX;
    if (opts.dotColor) {
      ctx.beginPath();
      ctx.arc(x + padX + 5, y + h / 2, 5, 0, Math.PI * 2);
      ctx.fillStyle = opts.dotColor;
      ctx.fill();
      textX += 18;
    }

    ctx.fillStyle = opts.color;
    ctx.textBaseline = "middle";
    ctx.fillText(text, textX, y + h / 2 + 1);
    ctx.restore();
    return w;
  }

  function wrapLines(ctx, text, maxWidth) {
    const words = text.split(/\s+/);
    const lines = [];
    let current = "";
    for (let i = 0; i < words.length; i++) {
      const test = current ? current + " " + words[i] : words[i];
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        if (current) lines.push(current);
        current = words[i];
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
    const lines = wrapLines(ctx, text, maxWidth);
    let cursorY = y;
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], x, cursorY);
      cursorY += lineHeight;
    }
    return cursorY;
  }

  function drawGraduationEmblem(ctx, x, y, w, h, fontMono) {
    // Gradient border frame
    const frameGrad = ctx.createLinearGradient(x, y, x + w, y + h);
    frameGrad.addColorStop(0, "#0F2B5B");
    frameGrad.addColorStop(0.55, "#0284C7");
    frameGrad.addColorStop(1, "#D99F2C");
    fillRoundRect(ctx, x, y, w, h, 28, frameGrad);

    // Deep academic navy inner panel
    const innerGrad = ctx.createLinearGradient(x + 5, y + 5, x + w - 5, y + h - 5);
    innerGrad.addColorStop(0, "#0F2B5B");
    innerGrad.addColorStop(0.6, "#153A7A");
    innerGrad.addColorStop(1, "#0B2044");
    fillRoundRect(ctx, x + 5, y + 5, w - 10, h - 10, 23, innerGrad);

    const cx = x + w / 2;
    const cy = y + h / 2 - 12;

    // Subtle dashed data orbit ring
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 68, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(248, 250, 252, 0.18)";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 7]);
    ctx.stroke();
    ctx.restore();

    // Side data nodes + links
    ctx.strokeStyle = "rgba(56, 189, 248, 0.72)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - 56, cy + 20);
    ctx.lineTo(cx - 34, cy + 20);
    ctx.moveTo(cx + 34, cy + 20);
    ctx.lineTo(cx + 56, cy + 20);
    ctx.stroke();

    ctx.fillStyle = "#38BDF8";
    ctx.beginPath();
    ctx.arc(cx - 60, cy + 20, 5, 0, Math.PI * 2);
    ctx.arc(cx + 60, cy + 20, 5, 0, Math.PI * 2);
    ctx.fill();

    // Cap diamond top (Gold)
    ctx.fillStyle = "#EAB308";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 44);
    ctx.lineTo(cx - 58, cy - 16);
    ctx.lineTo(cx, cy + 12);
    ctx.lineTo(cx + 58, cy - 16);
    ctx.closePath();
    ctx.fill();

    // Cap base (Crisp White)
    ctx.fillStyle = "#F8FAFC";
    ctx.beginPath();
    ctx.moveTo(cx - 36, cy + 2);
    ctx.lineTo(cx - 36, cy + 26);
    ctx.quadraticCurveTo(cx, cy + 44, cx + 36, cy + 26);
    ctx.lineTo(cx + 36, cy + 2);
    ctx.lineTo(cx, cy + 20);
    ctx.closePath();
    ctx.fill();

    // Tassel
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx + 46, cy - 10);
    ctx.lineTo(cx + 46, cy + 18);
    ctx.stroke();

    ctx.fillStyle = "#FACC15";
    ctx.beginPath();
    ctx.arc(cx + 46, cy + 22, 6, 0, Math.PI * 2);
    ctx.fill();

    // Monogram footer inside crest
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 18px ${fontMono}`;
    ctx.fillStyle = "rgba(248, 250, 252, 0.86)";
    ctx.fillText("DE · 2027", cx, y + h - 28);
    ctx.textAlign = "left";
  }

  function drawQrCode(ctx, text, x, y, boxSize, fg, bg) {
    if (!global.SimpleQR) return;
    const matrix = global.SimpleQR.generateMatrix(text);
    const count = matrix.length;
    const quiet = 4;
    const totalModules = count + quiet * 2;
    const cell = boxSize / totalModules;

    fillRoundRect(ctx, x, y, boxSize, boxSize, 16, bg, "rgba(15, 43, 91, 0.14)", 2);

    ctx.fillStyle = fg;
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (matrix[r][c]) {
          const px = Math.floor(x + (c + quiet) * cell);
          const py = Math.floor(y + (r + quiet) * cell);
          const pw = Math.ceil(x + (c + 1 + quiet) * cell) - px;
          const ph = Math.ceil(y + (r + 1 + quiet) * cell) - py;
          ctx.fillRect(px, py, pw, ph);
        }
      }
    }
  }

  async function renderInvitationCard(canvas, config, options) {
    const theme = (options && options.theme === "dark") ? "dark" : "light";
    const recipient = (options && options.recipient && options.recipient.trim())
      ? options.recipient.trim()
      : config.greeting.defaultRecipient;

    const p = PALETTES[theme];
    const ctx = canvas.getContext("2d");
    canvas.width = W;
    canvas.height = H;

    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const fontSans = '"Be Vietnam Pro", "Segoe UI", sans-serif';
    const fontMono = '"JetBrains Mono", Consolas, monospace';

    // 1. Background + Ambient Glows + Dot Grid
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, W, H);

    const g1 = ctx.createRadialGradient(180, 120, 40, 180, 120, 560);
    g1.addColorStop(0, theme === "dark" ? "rgba(56, 189, 248, 0.16)" : "rgba(2, 132, 199, 0.1)");
    g1.addColorStop(1, "transparent");
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    const g2 = ctx.createRadialGradient(1040, 260, 40, 1040, 260, 520);
    g2.addColorStop(0, theme === "dark" ? "rgba(250, 204, 21, 0.12)" : "rgba(217, 159, 44, 0.11)");
    g2.addColorStop(1, "transparent");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = p.dot;
    for (let y = 24; y < H; y += 28) {
      for (let x = 24; x < W; x += 28) {
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Outer Card Container
    const pad = 48;
    const cardX = pad;
    const cardY = pad;
    const cardW = W - pad * 2;
    const cardH = H - pad * 2;
    fillRoundRect(ctx, cardX, cardY, cardW, cardH, 34, p.cardBg, p.borderStrong, 2);

    // Top accent bar inside frame
    ctx.save();
    roundRectPath(ctx, cardX, cardY, cardW, cardH, 34);
    ctx.clip();
    const topGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY);
    topGrad.addColorStop(0, "#0F2B5B");
    topGrad.addColorStop(0.55, "#0284C7");
    topGrad.addColorStop(1, "#D99F2C");
    ctx.fillStyle = topGrad;
    ctx.fillRect(cardX, cardY, cardW, 10);
    ctx.restore();

    const innerX = cardX + 52;
    const innerW = cardW - 104;

    // 3. Top Utility Bar
    let y = cardY + 52;
    drawPill(ctx, innerX, y, "PIPELINE SUCCEEDED · CLASS OF 2027", {
      font: `700 18px ${fontMono}`,
      bg: p.emeraldSoft,
      color: p.emerald,
      dotColor: p.emerald,
      height: 42,
      padX: 18
    });

    ctx.font = `700 18px ${fontMono}`;
    const mssvText = `MSSV · ${config.graduate.studentId}`;
    const mssvW = ctx.measureText(mssvText).width + 32;
    drawPill(ctx, innerX + innerW - mssvW, y, mssvText, {
      font: `700 18px ${fontMono}`,
      bg: p.cardSubtle,
      border: p.border,
      color: p.textMuted,
      height: 42,
      padX: 16
    });

    // 4. Hero Identity Block (Data Graduation Crest + Name + Tags)
    y += 76;
    const avW = 192;
    const avH = 224;

    drawGraduationEmblem(ctx, innerX, y, avW, avH, fontMono);

    // K22 tag on emblem corner
    drawPill(ctx, innerX + avW - 68, y + avH - 26, "K22", {
      font: `700 17px ${fontMono}`,
      bg: "#0F2B5B",
      border: p.cardBg,
      color: "#FACC15",
      height: 36,
      padX: 14
    });

    // Right column of Hero
    const infoX = innerX + avW + 36;
    ctx.textBaseline = "top";
    ctx.fillStyle = p.gold;
    ctx.font = `700 20px ${fontSans}`;
    ctx.fillText("THIỆP MỜI LỄ TỐT NGHIỆP", infoX, y + 12);

    ctx.fillStyle = p.textPrimary;
    ctx.font = `800 54px ${fontSans}`;
    ctx.fillText(config.graduate.fullName, infoX, y + 48);

    // Degree / Faculty / School chips
    let chipY = y + 132;
    const w1 = drawPill(ctx, infoX, chipY, `${config.graduate.major} · ${config.graduate.majorEn}`, {
      font: `600 19px ${fontSans}`,
      bg: p.cyanSoft,
      color: p.cyan,
      height: 42,
      padX: 18
    });
    void w1;

    chipY += 54;
    const w2 = drawPill(ctx, infoX, chipY, config.graduate.faculty, {
      font: `600 19px ${fontSans}`,
      bg: p.cardSubtle,
      border: p.border,
      color: p.textSecondary,
      height: 42,
      padX: 18
    });
    drawPill(ctx, infoX + w2 + 12, chipY, config.graduate.university, {
      font: `700 19px ${fontSans}`,
      bg: p.navySoft,
      color: p.navy,
      height: 42,
      padX: 18
    });

    // 5. Invitation Letter Panel
    y += avH + 40;
    const letterBoxH = 304;
    fillRoundRect(ctx, innerX, y, innerW, letterBoxH, 24, p.cardSubtle, p.border, 1.5);

    const lx = innerX + 34;
    const lw = innerW - 68;
    let ly = y + 30;

    ctx.textBaseline = "top";
    ctx.font = `600 24px ${fontSans}`;
    ctx.fillStyle = p.textPrimary;
    const prefixStr = `${config.greeting.prefix} `;
    ctx.fillText(prefixStr, lx, ly);
    const prefixW = ctx.measureText(prefixStr).width;

    ctx.font = `700 24px ${fontSans}`;
    ctx.fillStyle = p.navy;
    const recipientFull = `${recipient},`;
    if (prefixW + ctx.measureText(recipientFull).width <= lw) {
      ctx.fillText(recipientFull, lx + prefixW, ly);
      ly += 46;
    } else {
      ly += 36;
      ly = drawWrappedText(ctx, recipientFull, lx, ly, lw, 34) + 12;
    }

    ctx.font = `400 21px ${fontSans}`;
    ctx.fillStyle = p.textSecondary;
    const shortInvite =
      "Vậy là hành trình đại học tại mái trường HCM-UTE cũng sắp khép lại bằng một cột mốc thật đặc biệt. " +
      "Thắng trân trọng kính mời Gia đình, Thầy Cô và các bạn đến chung vui, lưu lại cùng Thắng những khoảnh khắc đáng nhớ trong ngày Lễ Tốt Nghiệp sắp tới!";
    ly = drawWrappedText(ctx, shortInvite, lx, ly, lw, 34);

    ctx.font = `700 21px ${fontSans}`;
    ctx.fillStyle = p.textPrimary;
    ctx.fillText(config.greeting.signOff, lx, y + letterBoxH - 48);

    // 6. Data Pipeline Journey Strip (4 stages)
    y += letterBoxH + 28;
    const pipeH = 148;
    fillRoundRect(ctx, innerX, y, innerW, pipeH, 22, p.cardBg, p.border, 1.5);

    ctx.font = `700 15px ${fontMono}`;
    ctx.fillStyle = p.cyan;
    ctx.fillText("DATA_JOURNEY.DAG  ·  2022 → 2027", innerX + 26, y + 20);

    const stages = config.pipeline;
    const segW = (innerW - 52) / stages.length;
    const lineY = y + 72;

    // Connecting gradient line
    const pipeGrad = ctx.createLinearGradient(innerX + 52, lineY, innerX + innerW - 52, lineY);
    pipeGrad.addColorStop(0, p.navy);
    pipeGrad.addColorStop(0.65, p.cyan);
    pipeGrad.addColorStop(1, p.goldBright);
    ctx.strokeStyle = pipeGrad;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(innerX + 46, lineY);
    ctx.lineTo(innerX + innerW - 46, lineY);
    ctx.stroke();

    for (let i = 0; i < stages.length; i++) {
      const st = stages[i];
      const cx = innerX + 26 + segW * i + segW / 2;
      const isDeploy = st.status === "deploy";

      // Node circle
      ctx.beginPath();
      ctx.arc(cx, lineY, isDeploy ? 13 : 10, 0, Math.PI * 2);
      ctx.fillStyle = isDeploy ? p.goldBright : p.cyan;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = p.cardBg;
      ctx.stroke();

      // Stage label & year
      ctx.textAlign = "center";
      ctx.font = `700 16px ${fontMono}`;
      ctx.fillStyle = isDeploy ? p.gold : p.textPrimary;
      ctx.fillText(`${st.step}. ${st.stage}`, cx, lineY + 24);

      ctx.font = `600 15px ${fontSans}`;
      ctx.fillStyle = p.textMuted;
      ctx.fillText(st.year, cx, lineY + 48);
    }
    ctx.textAlign = "left";

    // 7. Quote Band
    y += pipeH + 28;
    const quoteH = 196;
    const qGrad = ctx.createLinearGradient(innerX, y, innerX + innerW, y + quoteH);
    qGrad.addColorStop(0, p.quoteBgStart);
    qGrad.addColorStop(1, p.quoteBgEnd);
    fillRoundRect(ctx, innerX, y, innerW, quoteH, 24, qGrad, "rgba(250, 204, 21, 0.35)", 2);

    ctx.font = `italic 500 22px ${fontSans}`;
    ctx.fillStyle = p.quoteText;
    drawWrappedText(ctx, `“${config.quote.text}”`, innerX + 34, y + 32, innerW - 68, 34);

    ctx.font = `600 16px ${fontMono}`;
    ctx.fillStyle = "#FACC15";
    ctx.fillText(`— ${config.graduate.fullName.toUpperCase()} · ${config.graduate.university}`, innerX + 34, y + quoteH - 38);

    // 8. Event Details + Scannable QR Code Footer
    y += quoteH + 28;
    const footerH = cardY + cardH - 42 - y;
    fillRoundRect(ctx, innerX, y, innerW, footerH, 24, p.cardSubtle, p.border, 1.5);

    const qrSize = 186;
    const qrX = innerX + innerW - qrSize - 30;
    const qrY = y + Math.max(22, (footerH - qrSize - 34) / 2);
    drawQrCode(ctx, config.event.qrMapsUrl || config.event.mapsUrl, qrX, qrY, qrSize, p.qrFg, p.qrBg);

    ctx.textAlign = "center";
    ctx.font = `700 14px ${fontMono}`;
    ctx.fillStyle = p.textMuted;
    ctx.fillText("QUÉT CHỈ ĐƯỜNG MAPS", qrX + qrSize / 2, qrY + qrSize + 14);
    ctx.textAlign = "left";

    // Event metadata left side
    const evX = innerX + 32;
    const evMaxW = qrX - evX - 28;
    let evY = y + 30;

    ctx.font = `700 15px ${fontMono}`;
    ctx.fillStyle = p.cyan;
    ctx.fillText("THỜI GIAN DỰ LỄ", evX, evY);
    evY += 26;

    ctx.font = `800 28px ${fontSans}`;
    ctx.fillStyle = p.textPrimary;
    ctx.fillText(`${config.event.dateDisplay}`, evX, evY);
    evY += 38;

    ctx.font = `600 21px ${fontSans}`;
    ctx.fillStyle = p.gold;
    ctx.fillText(`${config.event.session} · ${config.event.batch}`, evX, evY);
    evY += 42;

    ctx.font = `700 15px ${fontMono}`;
    ctx.fillStyle = p.cyan;
    ctx.fillText("ĐỊA ĐIỂM TỔ CHỨC", evX, evY);
    evY += 26;

    ctx.font = `700 24px ${fontSans}`;
    ctx.fillStyle = p.textPrimary;
    ctx.fillText(config.event.venue, evX, evY);
    evY += 34;

    ctx.font = `500 19px ${fontSans}`;
    ctx.fillStyle = p.textSecondary;
    evY = drawWrappedText(ctx, config.event.address, evX, evY, evMaxW, 27);

    if (config.graduate.phone) {
      ctx.font = `600 18px ${fontMono}`;
      ctx.fillStyle = p.navy;
      ctx.fillText(`LIÊN HỆ: ${config.graduate.phone}`, evX, evY + 10);
    }
  }

  global.CardExporter = {
    render: renderInvitationCard
  };
})(window);
