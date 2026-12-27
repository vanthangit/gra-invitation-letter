/**
 * Classic Champagne Gold & Ivory Graduation Card Exporter (1200 x 1600 px)
 * Draws a luxury foil-bordered graduation invitation PNG with embedded scannable QR code.
 */
(function (global) {
  "use strict";

  const W = 1200;
  const H = 1600;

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

  function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, align) {
    const lines = wrapLines(ctx, text, maxWidth);
    const prevAlign = ctx.textAlign;
    if (align) ctx.textAlign = align;
    let cursorY = y;
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], x, cursorY);
      cursorY += lineHeight;
    }
    ctx.textAlign = prevAlign;
    return cursorY;
  }

  function drawGoldDivider(ctx, cx, y, halfWidth) {
    const grad = ctx.createLinearGradient(cx - halfWidth, y, cx + halfWidth, y);
    grad.addColorStop(0, "rgba(184, 137, 51, 0)");
    grad.addColorStop(0.42, "#B88933");
    grad.addColorStop(0.58, "#B88933");
    grad.addColorStop(1, "rgba(184, 137, 51, 0)");

    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - halfWidth, y);
    ctx.lineTo(cx - 22, y);
    ctx.moveTo(cx + 22, y);
    ctx.lineTo(cx + halfWidth, y);
    ctx.stroke();

    // Small gold diamond star
    ctx.fillStyle = "#B88933";
    ctx.beginPath();
    ctx.moveTo(cx, y - 7);
    ctx.lineTo(cx + 6, y);
    ctx.lineTo(cx, y + 7);
    ctx.lineTo(cx - 6, y);
    ctx.closePath();
    ctx.fill();
  }

  function drawGoldCap(ctx, cx, topY) {
    const grad = ctx.createLinearGradient(cx - 60, topY, cx + 60, topY + 70);
    grad.addColorStop(0, "#9A6D1C");
    grad.addColorStop(0.5, "#DFBA62");
    grad.addColorStop(1, "#8E6319");

    // Top mortarboard diamond
    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx - 58, topY + 26);
    ctx.lineTo(cx, topY + 52);
    ctx.lineTo(cx + 58, topY + 26);
    ctx.closePath();
    ctx.fillStyle = "rgba(212, 175, 55, 0.16)";
    ctx.fill();
    ctx.strokeStyle = grad;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Base cap curve
    ctx.beginPath();
    ctx.moveTo(cx - 33, topY + 38);
    ctx.lineTo(cx - 33, topY + 58);
    ctx.quadraticCurveTo(cx, topY + 76, cx + 33, topY + 58);
    ctx.lineTo(cx + 33, topY + 38);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Tassel
    ctx.beginPath();
    ctx.moveTo(cx + 48, topY + 31);
    ctx.lineTo(cx + 48, topY + 56);
    ctx.strokeStyle = "#B88933";
    ctx.lineWidth = 2.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx + 48, topY + 60, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = "#B88933";
    ctx.fill();
  }

  function drawCornerAccent(ctx, x, y, dx, dy) {
    ctx.strokeStyle = "#B88933";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(x, y + dy * 34);
    ctx.lineTo(x, y);
    ctx.lineTo(x + dx * 34, y);
    ctx.stroke();
  }

  function drawQrCode(ctx, text, x, y, boxSize) {
    if (!global.SimpleQR) return;
    const matrix = global.SimpleQR.generateMatrix(text);
    const count = matrix.length;
    const quiet = 4;
    const totalModules = count + quiet * 2;
    const cell = boxSize / totalModules;

    fillRoundRect(ctx, x, y, boxSize, boxSize, 16, "#FFFFFF", "rgba(184, 137, 51, 0.55)", 2.2);

    ctx.fillStyle = "#2A2118";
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
    const recipient = (options && options.recipient && options.recipient.trim())
      ? options.recipient.trim()
      : config.greeting.defaultRecipient;

    const ctx = canvas.getContext("2d");
    canvas.width = W;
    canvas.height = H;

    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const fontSerif = '"Cormorant Garamond", Georgia, serif';
    const fontScript = '"Dancing Script", cursive';
    const fontSans = '"Be Vietnam Pro", "Segoe UI", sans-serif';

    // 1. Warm Ivory Paper Background + Soft Champagne Glow
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, "#FDF9F1");
    bgGrad.addColorStop(0.5, "#FAF3E4");
    bgGrad.addColorStop(1, "#F4E8D1");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const topGlow = ctx.createRadialGradient(W / 2, 160, 40, W / 2, 160, 620);
    topGlow.addColorStop(0, "rgba(216, 178, 92, 0.2)");
    topGlow.addColorStop(1, "transparent");
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, W, H);

    // 2. Luxury Double Gold Foil Border + Corner Ornaments
    fillRoundRect(ctx, 42, 42, W - 84, H - 84, 30, "rgba(255, 252, 245, 0.72)", "#C59B42", 2.6);
    fillRoundRect(ctx, 58, 58, W - 116, H - 116, 22, null, "rgba(184, 137, 51, 0.42)", 1.5);

    drawCornerAccent(ctx, 74, 74, 1, 1);
    drawCornerAccent(ctx, W - 74, 74, -1, 1);
    drawCornerAccent(ctx, 74, H - 74, 1, -1);
    drawCornerAccent(ctx, W - 74, H - 74, -1, -1);

    const cx = W / 2;

    // 3. Graduation Cap Crest + Header Typography
    drawGoldCap(ctx, cx, 96);

    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    ctx.font = `600 18px ${fontSans}`;
    ctx.fillStyle = "#84735E";
    ctx.fillText(config.graduate.universityFull.toUpperCase(), cx, 186);

    ctx.font = `600 46px ${fontScript}`;
    ctx.fillStyle = "#8E6319";
    ctx.fillText("Trân trọng kính mời", cx, 224);

    // Metallic gold gradient title
    const titleGrad = ctx.createLinearGradient(cx - 260, 286, cx + 260, 360);
    titleGrad.addColorStop(0, "#9A6D1C");
    titleGrad.addColorStop(0.5, "#D9B155");
    titleGrad.addColorStop(1, "#8E6319");
    ctx.font = `700 84px ${fontSerif}`;
    ctx.fillStyle = titleGrad;
    ctx.fillText("LỄ TỐT NGHIỆP", cx, 286);

    ctx.font = `600 17px ${fontSans}`;
    ctx.fillStyle = "#84735E";
    ctx.fillText("GRADUATION INVITATION  ·  CLASS OF 2027", cx, 382);

    drawGoldDivider(ctx, cx, 424, 210);

    // Graduate Name & Major
    ctx.font = `700 62px ${fontSerif}`;
    ctx.fillStyle = "#2A2118";
    ctx.fillText(config.graduate.fullName, cx, 448);

    ctx.font = `500 22px ${fontSans}`;
    ctx.fillStyle = "#544637";
    ctx.fillText(`${config.graduate.major}  ·  ${config.graduate.faculty}`, cx, 524);

    // 4. Invitation Letter Box
    const boxX = 104;
    const boxW = W - 208;
    const letterY = 576;
    const letterH = 290;
    fillRoundRect(ctx, boxX, letterY, boxW, letterH, 22, "rgba(255, 255, 255, 0.72)", "rgba(184, 137, 51, 0.36)", 1.6);

    ctx.textAlign = "left";
    const lx = boxX + 38;
    const lw = boxW - 76;
    let ly = letterY + 30;

    ctx.font = `600 23px ${fontSans}`;
    ctx.fillStyle = "#2A2118";
    const prefix = `${config.greeting.prefix} `;
    ctx.fillText(prefix, lx, ly);
    const prefixW = ctx.measureText(prefix).width;

    ctx.font = `700 23px ${fontSans}`;
    ctx.fillStyle = "#8E6319";
    const recipientText = `${recipient},`;
    if (prefixW + ctx.measureText(recipientText).width <= lw) {
      ctx.fillText(recipientText, lx + prefixW, ly);
      ly += 44;
    } else {
      ly += 34;
      ly = drawWrappedText(ctx, recipientText, lx, ly, lw, 32) + 10;
    }

    ctx.font = `400 20px ${fontSans}`;
    ctx.fillStyle = "#544637";
    const bodyText =
      "Vậy là hành trình đại học tại mái trường HCM-UTE sắp khép lại bằng một cột mốc thật ý nghĩa. " +
      "Thắng trân trọng kính mời Gia đình, Thầy Cô và các bạn đến chung vui, lưu lại những khoảnh khắc đáng nhớ trong ngày Lễ Tốt Nghiệp sắp tới!";
    drawWrappedText(ctx, bodyText, lx, ly, lw, 33);

    ctx.font = `700 20px ${fontSans}`;
    ctx.fillStyle = "#2A2118";
    ctx.fillText(config.greeting.signOff, lx, letterY + letterH - 46);

    // 5. Quote Panel (Warm Champagne Gold)
    const quoteY = 894;
    const quoteH = 222;
    const qGrad = ctx.createLinearGradient(boxX, quoteY, boxX + boxW, quoteY + quoteH);
    qGrad.addColorStop(0, "#F8EED8");
    qGrad.addColorStop(1, "#F1E0BC");
    fillRoundRect(ctx, boxX, quoteY, boxW, quoteH, 22, qGrad, "rgba(184, 137, 51, 0.56)", 1.8);

    ctx.textAlign = "center";
    ctx.font = `italic 600 28px ${fontSerif}`;
    ctx.fillStyle = "#2A2118";
    drawWrappedText(ctx, `“${config.quote.text}”`, cx, quoteY + 34, boxW - 84, 38, "center");

    ctx.font = `600 18px ${fontSans}`;
    ctx.fillStyle = "#8E6319";
    ctx.fillText(`—  ${config.quote.caption}  —`, cx, quoteY + quoteH - 40);

    // 6. Event Details + Scannable QR Code Footer
    const evYStart = 1146;
    const evH = 348;
    fillRoundRect(ctx, boxX, evYStart, boxW, evH, 22, "rgba(255, 255, 255, 0.78)", "rgba(184, 137, 51, 0.42)", 1.6);

    const qrSize = 192;
    const qrX = boxX + boxW - qrSize - 34;
    const qrY = evYStart + Math.floor((evH - qrSize - 32) / 2);
    drawQrCode(ctx, config.event.qrMapsUrl || config.event.mapsUrl, qrX, qrY, qrSize);

    ctx.textAlign = "center";
    ctx.font = `600 14px ${fontSans}`;
    ctx.fillStyle = "#8E6319";
    ctx.fillText("QUÉT CHỈ ĐƯỜNG MAPS", qrX + qrSize / 2, qrY + qrSize + 14);

    // Left details column
    ctx.textAlign = "left";
    const evX = boxX + 36;
    const evMaxW = qrX - evX - 28;
    let ey = evYStart + 34;

    ctx.font = `700 15px ${fontSans}`;
    ctx.fillStyle = "#8E6319";
    ctx.fillText("THỜI GIAN DỰ LỄ", evX, ey);
    ey += 26;

    ctx.font = `700 34px ${fontSerif}`;
    ctx.fillStyle = "#2A2118";
    ctx.fillText(config.event.dateDisplay, evX, ey);
    ey += 44;

    ctx.font = `600 20px ${fontSans}`;
    ctx.fillStyle = "#8E6319";
    ctx.fillText(`${config.event.session}  ·  ${config.event.batch}`, evX, ey);
    ey += 44;

    ctx.font = `700 15px ${fontSans}`;
    ctx.fillStyle = "#8E6319";
    ctx.fillText("ĐỊA ĐIỂM TỔ CHỨC", evX, ey);
    ey += 26;

    ctx.font = `700 24px ${fontSans}`;
    ctx.fillStyle = "#2A2118";
    ctx.fillText(config.event.venue, evX, ey);
    ey += 34;

    ctx.font = `400 18px ${fontSans}`;
    ctx.fillStyle = "#544637";
    ey = drawWrappedText(ctx, config.event.address, evX, ey, evMaxW, 26);

    if (config.graduate.phone) {
      ctx.font = `600 17px ${fontSans}`;
      ctx.fillStyle = "#8E6319";
      ctx.fillText(`Liên hệ: ${config.graduate.phone}`, evX, ey + 10);
    }
  }

  global.CardExporter = {
    render: renderInvitationCard
  };
})(window);
