/**
 * High-Resolution PNG Exporter (1200 x 1800 px · 2:3 Portrait)
 * Composites assets/card-bg.jpg + classic graduation cap + formal calligraphy & details
 * so the downloaded PNG matches the web invitation card seamlessly.
 */
(function (global) {
  "use strict";

  const W = 1200;
  const H = 1800;

  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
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

  function drawCenteredWrapped(ctx, text, cx, y, maxWidth, lineHeight) {
    const lines = wrapLines(ctx, text, maxWidth);
    let cursorY = y;
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], cx, cursorY);
      cursorY += lineHeight;
    }
    return cursorY;
  }

  function drawRealisticCap(ctx, cx, topY) {
    ctx.save();
    // Soft ground shadow beneath cap
    ctx.shadowColor = "rgba(44, 30, 14, 0.22)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 10;

    // Crown cylinder base
    const crownGrad = ctx.createLinearGradient(cx - 72, topY + 54, cx + 72, topY + 128);
    crownGrad.addColorStop(0, "#1C1C1E");
    crownGrad.addColorStop(0.45, "#3A3A3E");
    crownGrad.addColorStop(1, "#121214");

    ctx.beginPath();
    ctx.moveTo(cx - 72, topY + 62);
    ctx.lineTo(cx - 72, topY + 114);
    ctx.quadraticCurveTo(cx, topY + 144, cx + 72, topY + 114);
    ctx.lineTo(cx + 72, topY + 62);
    ctx.closePath();
    ctx.fillStyle = crownGrad;
    ctx.fill();

    // Subtle rim highlight on bottom of crown
    ctx.shadowColor = "transparent";
    ctx.beginPath();
    ctx.moveTo(cx - 72, topY + 112);
    ctx.quadraticCurveTo(cx, topY + 140, cx + 72, topY + 112);
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Mortarboard diamond top
    const boardGrad = ctx.createLinearGradient(cx - 150, topY, cx + 150, topY + 96);
    boardGrad.addColorStop(0, "#2A2A2D");
    boardGrad.addColorStop(0.5, "#19191B");
    boardGrad.addColorStop(1, "#0E0E10");

    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx - 154, topY + 52);
    ctx.lineTo(cx, topY + 94);
    ctx.lineTo(cx + 154, topY + 52);
    ctx.closePath();
    ctx.fillStyle = boardGrad;
    ctx.fill();

    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Center button
    ctx.beginPath();
    ctx.ellipse(cx, topY + 46, 9, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#3E3B35";
    ctx.fill();

    // Gold tassel cord from button to side & hanging down
    ctx.beginPath();
    ctx.moveTo(cx, topY + 46);
    ctx.quadraticCurveTo(cx + 58, topY + 50, cx + 102, topY + 72);
    ctx.lineTo(cx + 110, topY + 128);
    ctx.strokeStyle = "#C7973A";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.stroke();

    // Gold tassel bead + fringe
    ctx.beginPath();
    ctx.arc(cx + 110, topY + 132, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = "#E4BC64";
    ctx.fill();

    const tasselGrad = ctx.createLinearGradient(cx + 100, topY + 136, cx + 120, topY + 178);
    tasselGrad.addColorStop(0, "#DFB459");
    tasselGrad.addColorStop(1, "#9B6D1F");
    ctx.beginPath();
    ctx.moveTo(cx + 105, topY + 137);
    ctx.lineTo(cx + 115, topY + 137);
    ctx.lineTo(cx + 121, topY + 176);
    ctx.lineTo(cx + 101, topY + 176);
    ctx.closePath();
    ctx.fillStyle = tasselGrad;
    ctx.fill();

    ctx.restore();
  }

  async function exportCardPng(config, customRecipient) {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const bgImg = await loadImage("assets/card-bg.jpg");
    if (bgImg) {
      ctx.drawImage(bgImg, 0, 0, W, H);
    } else {
      ctx.fillStyle = "#FAF4E8";
      ctx.fillRect(0, 0, W, H);
    }

    const cx = W / 2;
    const fontScript = '"Great Vibes", "Dancing Script", cursive';
    const fontSerif = '"Cormorant Garamond", Georgia, serif';
    const fontSans = '"Be Vietnam Pro", "Segoe UI", sans-serif';

    // 1. Graduation Cap
    drawRealisticCap(ctx, cx, 212);

    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    // 2. Calligraphy Header: Graduation / Invitation
    ctx.fillStyle = "#191512";
    ctx.font = `400 116px ${fontScript}`;
    ctx.fillText("Graduation", cx, 392);
    ctx.fillText("Invitation", cx, 496);

    // 3. "From" + Name
    ctx.fillStyle = "#A47B52";
    ctx.font = `700 40px ${fontSerif}`;
    ctx.fillText("From", cx, 648);

    ctx.fillStyle = "#6C4C2D";
    ctx.font = `700 76px ${fontSerif}`;
    ctx.fillText(config.graduate.fullName, cx, 704);

    ctx.fillStyle = "#91704F";
    ctx.font = `500 24px ${fontSans}`;
    ctx.fillText(`${config.graduate.major} · ${config.graduate.faculty}`, cx, 796);

    // 4. Date & Session Block
    ctx.fillStyle = "#9C754D";
    ctx.font = `600 50px ${fontSerif}`;
    ctx.fillText(config.event.weekday, cx, 858);

    ctx.font = `700 56px ${fontSerif}`;
    ctx.fillText(config.event.datePiped, cx, 922);

    ctx.fillStyle = "#8C653E";
    ctx.font = `700 36px ${fontSerif}`;
    ctx.fillText(`—  ${config.event.timeRange}  —`, cx, 998);

    // 5. Location
    ctx.fillStyle = "#4A3623";
    ctx.font = `600 30px ${fontSans}`;
    ctx.fillText(`📍  ${config.event.venue}`, cx, 1082);

    ctx.fillStyle = "#7D6248";
    ctx.font = `400 22px ${fontSans}`;
    ctx.fillText(config.event.address, cx, 1126);

    // 6. Optional recipient salutation + heartfelt invitation message
    let y = 1192;
    if (customRecipient) {
      ctx.fillStyle = "#7D5833";
      ctx.font = `600 25px ${fontSans}`;
      ctx.fillText(`Thân gửi ${customRecipient},`, cx, y);
      y += 42;
    }

    ctx.fillStyle = "#6D543B";
    ctx.font = `400 26px ${fontSans}`;
    y = drawCenteredWrapped(ctx, config.message.body, cx, y, 740, 42);

    // Subtle divider + quote
    const divY = y + 18;
    const divGrad = ctx.createLinearGradient(cx - 120, divY, cx + 120, divY);
    divGrad.addColorStop(0, "rgba(184, 137, 51, 0)");
    divGrad.addColorStop(0.5, "rgba(164, 123, 82, 0.7)");
    divGrad.addColorStop(1, "rgba(184, 137, 51, 0)");
    ctx.strokeStyle = divGrad;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - 120, divY);
    ctx.lineTo(cx + 120, divY);
    ctx.stroke();

    ctx.fillStyle = "#816244";
    ctx.font = `italic 600 27px ${fontSerif}`;
    y = drawCenteredWrapped(ctx, `“${config.message.quote}”`, cx, divY + 20, 720, 36);

    // 7. Closing
    ctx.fillStyle = "#9C754D";
    ctx.font = `700 34px ${fontSerif}`;
    ctx.fillText(config.message.closing, cx, Math.min(y + 24, 1554));

    return canvas.toDataURL("image/png");
  }

  global.CardExporter = {
    exportPng: exportCardPng
  };
})(window);
