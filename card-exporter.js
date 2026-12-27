/**
 * Invitation card renderer (1200 x 1800 px, 2:3).
 * The SAME canvas is shown on the web page and used for PNG download,
 * so the web card and the downloaded image always look identical.
 */
(function (global) {
  "use strict";

  const W = 1200;
  const H = 1800;

  const FONT_SCRIPT = '"Great Vibes", cursive';
  const FONT_SERIF = '"Cormorant Garamond", Georgia, serif';
  const FONT_SANS = '"Be Vietnam Pro", "Segoe UI", sans-serif';

  let bgPromise = null;
  function loadBackground() {
    if (!bgPromise) {
      bgPromise = new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = "assets/card-bg.jpg";
      });
    }
    return bgPromise;
  }

  // Google Fonts load per unicode-range, so request Vietnamese glyphs explicitly
  async function ensureFonts() {
    if (!document.fonts || !document.fonts.load) return;
    const sample = "Nguyễn Văn Thắng Thứ Bảy Hội trường lớn ạệẻồữ Graduation Invitation";
    const specs = [
      `400 116px ${FONT_SCRIPT}`,
      `700 76px ${FONT_SERIF}`,
      `600 50px ${FONT_SERIF}`,
      `italic 600 40px ${FONT_SERIF}`,
      `400 26px ${FONT_SANS}`,
      `500 22px ${FONT_SANS}`,
      `600 30px ${FONT_SANS}`
    ];
    await Promise.all(specs.map((s) => document.fonts.load(s, sample).catch(() => null)));
  }

  function wrapLines(ctx, text, maxWidth) {
    const words = text.split(/\s+/);
    const lines = [];
    let current = "";
    for (const word of words) {
      const test = current ? current + " " + word : word;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function drawCenteredWrapped(ctx, text, cx, y, maxWidth, lineHeight) {
    const lines = wrapLines(ctx, text, maxWidth);
    lines.forEach((line, i) => ctx.fillText(line, cx, y + i * lineHeight));
    return y + lines.length * lineHeight;
  }

  function fitFont(ctx, text, weightStyle, startSize, family, maxWidth) {
    let size = startSize;
    ctx.font = `${weightStyle} ${size}px ${family}`;
    while (ctx.measureText(text).width > maxWidth && size > 22) {
      size -= 2;
      ctx.font = `${weightStyle} ${size}px ${family}`;
    }
    return size;
  }

  function drawCap(ctx, cx, topY) {
    ctx.save();
    ctx.shadowColor = "rgba(44, 30, 14, 0.24)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 10;

    const crown = ctx.createLinearGradient(cx - 72, topY + 54, cx + 72, topY + 128);
    crown.addColorStop(0, "#1C1C1E");
    crown.addColorStop(0.45, "#3A3A3E");
    crown.addColorStop(1, "#121214");
    ctx.beginPath();
    ctx.moveTo(cx - 72, topY + 62);
    ctx.lineTo(cx - 72, topY + 114);
    ctx.quadraticCurveTo(cx, topY + 144, cx + 72, topY + 114);
    ctx.lineTo(cx + 72, topY + 62);
    ctx.closePath();
    ctx.fillStyle = crown;
    ctx.fill();

    ctx.shadowColor = "transparent";
    ctx.beginPath();
    ctx.moveTo(cx - 72, topY + 112);
    ctx.quadraticCurveTo(cx, topY + 140, cx + 72, topY + 112);
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 2;
    ctx.stroke();

    const board = ctx.createLinearGradient(cx - 150, topY, cx + 150, topY + 96);
    board.addColorStop(0, "#2A2A2D");
    board.addColorStop(0.5, "#19191B");
    board.addColorStop(1, "#0E0E10");
    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx - 154, topY + 52);
    ctx.lineTo(cx, topY + 94);
    ctx.lineTo(cx + 154, topY + 52);
    ctx.closePath();
    ctx.fillStyle = board;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(cx, topY + 46, 9, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#3E3B35";
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx, topY + 46);
    ctx.quadraticCurveTo(cx + 58, topY + 50, cx + 102, topY + 72);
    ctx.lineTo(cx + 110, topY + 128);
    ctx.strokeStyle = "#C7973A";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx + 110, topY + 132, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = "#E4BC64";
    ctx.fill();

    const tassel = ctx.createLinearGradient(cx + 100, topY + 136, cx + 120, topY + 178);
    tassel.addColorStop(0, "#DFB459");
    tassel.addColorStop(1, "#9B6D1F");
    ctx.beginPath();
    ctx.moveTo(cx + 105, topY + 137);
    ctx.lineTo(cx + 115, topY + 137);
    ctx.lineTo(cx + 121, topY + 176);
    ctx.lineTo(cx + 101, topY + 176);
    ctx.closePath();
    ctx.fillStyle = tassel;
    ctx.fill();
    ctx.restore();
  }

  async function render(canvas, config, recipient) {
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const [bg] = await Promise.all([loadBackground(), ensureFonts()]);

    if (bg) {
      ctx.drawImage(bg, 0, 0, W, H);
    } else {
      ctx.fillStyle = "#FAF4E8";
      ctx.fillRect(0, 0, W, H);
    }

    const cx = W / 2;
    const name = (recipient || "").trim();

    drawCap(ctx, cx, 196);

    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    // Title
    ctx.fillStyle = "#191512";
    ctx.font = `400 116px ${FONT_SCRIPT}`;
    ctx.fillText("Graduation", cx, 378);
    ctx.fillText("Invitation", cx, 478);

    // From + graduate
    ctx.fillStyle = "#A47B52";
    ctx.font = `700 40px ${FONT_SERIF}`;
    ctx.fillText("From", cx, 616);

    ctx.fillStyle = "#6C4C2D";
    ctx.font = `700 76px ${FONT_SERIF}`;
    ctx.fillText(config.graduate.fullName, cx, 662);

    // Date & time
    ctx.fillStyle = "#9C754D";
    ctx.font = `600 52px ${FONT_SERIF}`;
    ctx.fillText(config.event.weekday, cx, 770);
    ctx.font = `700 60px ${FONT_SERIF}`;
    ctx.fillText(config.event.datePiped, cx, 830);

    ctx.fillStyle = "#8C653E";
    ctx.font = `700 38px ${FONT_SERIF}`;
    ctx.fillText(`—  ${config.event.timeRange}  —`, cx, 904);

    // Venue
    ctx.fillStyle = "#4A3623";
    ctx.font = `600 33px ${FONT_SANS}`;
    ctx.fillText(`📍 ${config.event.venue}`, cx, 982);
    ctx.fillStyle = "#7D6248";
    ctx.font = `500 24px ${FONT_SANS}`;
    ctx.fillText(config.event.address, cx, 1030);

    // Recipient
    let y = 1096;
    if (name) {
      ctx.fillStyle = "#9C754D";
      ctx.font = `500 25px ${FONT_SANS}`;
      ctx.fillText("Trân trọng kính mời", cx, y);
      ctx.fillStyle = "#6C4C2D";
      fitFont(ctx, name, "italic 600", 54, FONT_SERIF, 640);
      ctx.fillText(name, cx, y + 32);
      y += 112;
    }

    // Message
    const body = config.message.body.replace(/\{name\}/g, name || "mọi người");
    ctx.fillStyle = "#6D543B";
    ctx.font = `400 29px ${FONT_SANS}`;
    y = drawCenteredWrapped(ctx, body, cx, y, 680, 43);

    // Closing
    ctx.fillStyle = "#9C754D";
    ctx.font = `700 38px ${FONT_SERIF}`;
    ctx.fillText(config.message.closing, cx, y + 24);

    // Contact phone directly on the invitation card
    const phone = config.contact && config.contact.phone ? config.contact.phone.trim() : "";
    if (phone) {
      ctx.fillStyle = "#7D6248";
      ctx.font = `500 24px ${FONT_SANS}`;
      ctx.fillText(`Liên hệ: ${phone}`, cx, y + 84);
    }

    return canvas;
  }

  global.CardExporter = { render };
})(window);
