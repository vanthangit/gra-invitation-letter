/**
 * Lightweight, zero-dependency ISO/IEC 18004 QR Code Generator (Byte Mode, ECC Level M, Versions 1-6).
 * Generates a boolean 2D matrix [row][col] (true = dark module) for crisp Canvas rendering.
 */
(function (global) {
  "use strict";

  // Version specs for Error Correction Level M (Versions 1..6)
  // [version, size, totalDataCodewords, ecPerBlock, numBlocks, alignmentCoords]
  const VERSION_SPECS = [
    { version: 1, size: 21, dataCw: 16, ecPerBlock: 10, blocks: 1, align: [] },
    { version: 2, size: 25, dataCw: 28, ecPerBlock: 16, blocks: 1, align: [6, 18] },
    { version: 3, size: 29, dataCw: 44, ecPerBlock: 26, blocks: 1, align: [6, 22] },
    { version: 4, size: 33, dataCw: 64, ecPerBlock: 18, blocks: 2, align: [6, 26] },
    { version: 5, size: 37, dataCw: 86, ecPerBlock: 24, blocks: 2, align: [6, 30] },
    { version: 6, size: 41, dataCw: 108, ecPerBlock: 16, blocks: 4, align: [6, 34] }
  ];

  // GF(256) log/antilog tables with primitive polynomial 0x11D
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) {
      GF_EXP[i] = GF_EXP[i - 255];
    }
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeRemainder(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const rem = new Uint8Array(ecCount);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ rem[0];
      for (let j = 0; j < ecCount - 1; j++) {
        rem[j] = rem[j + 1];
      }
      rem[ecCount - 1] = 0;
      if (factor !== 0) {
        for (let j = 0; j < ecCount; j++) {
          rem[j] ^= gfMul(gen[j + 1], factor);
        }
      }
    }
    return rem;
  }

  function utf8Bytes(str) {
    if (typeof TextEncoder !== "undefined") {
      return Array.from(new TextEncoder().encode(str));
    }
    const bytes = [];
    for (let i = 0; i < str.length; i++) {
      bytes.push(str.charCodeAt(i) & 0xff);
    }
    return bytes;
  }

  function selectSpec(byteLen) {
    for (let i = 0; i < VERSION_SPECS.length; i++) {
      // Byte mode header (4 bits) + char count (8 bits for V1-9) = 12 bits -> max bytes = dataCw - 2
      if (byteLen <= VERSION_SPECS[i].dataCw - 2) {
        return VERSION_SPECS[i];
      }
    }
    throw new Error("QR payload too long for Versions 1-6");
  }

  function buildCodewords(bytes, spec) {
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) {
        bits.push((val >>> i) & 1);
      }
    };

    // Mode indicator: Byte mode = 0100
    pushBits(0b0100, 4);
    // Character count indicator (8 bits for V1-9)
    pushBits(bytes.length, 8);
    // Data bytes
    for (let i = 0; i < bytes.length; i++) {
      pushBits(bytes[i], 8);
    }
    // Terminator (up to 4 zero bits)
    const maxBits = spec.dataCw * 8;
    const termLen = Math.min(4, maxBits - bits.length);
    pushBits(0, termLen);
    // Pad to byte boundary
    while (bits.length % 8 !== 0) bits.push(0);

    // Convert bits to bytes
    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      data.push(b);
    }

    // Pad codewords 0xEC, 0x11 alternating
    const pads = [0xec, 0x11];
    let p = 0;
    while (data.length < spec.dataCw) {
      data.push(pads[p++ % 2]);
    }

    // Split into blocks (all V1-V6 Level M have equal-sized blocks)
    const blockDataLen = spec.dataCw / spec.blocks;
    const dataBlocks = [];
    const ecBlocks = [];
    for (let b = 0; b < spec.blocks; b++) {
      const slice = data.slice(b * blockDataLen, (b + 1) * blockDataLen);
      dataBlocks.push(slice);
      ecBlocks.push(rsComputeRemainder(slice, spec.ecPerBlock));
    }

    // Interleave data codewords, then EC codewords
    const finalCw = [];
    for (let i = 0; i < blockDataLen; i++) {
      for (let b = 0; b < spec.blocks; b++) finalCw.push(dataBlocks[b][i]);
    }
    for (let i = 0; i < spec.ecPerBlock; i++) {
      for (let b = 0; b < spec.blocks; b++) finalCw.push(ecBlocks[b][i]);
    }
    return finalCw;
  }

  function makeEmptyMatrix(size) {
    return Array.from({ length: size }, () => new Array(size).fill(null));
  }

  function drawFinder(matrix, reserved, r0, c0) {
    const size = matrix.length;
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr;
        const c = c0 + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const isDark =
          dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6 &&
          (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        matrix[r][c] = isDark;
        reserved[r][c] = true;
      }
    }
  }

  function drawAlignment(matrix, reserved, cr, cc) {
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        const r = cr + dr;
        const c = cc + dc;
        const isDark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
        matrix[r][c] = isDark;
        reserved[r][c] = true;
      }
    }
  }

  function formatInfoBits(maskId) {
    // Level M = 00
    const data = (0b00 << 3) | (maskId & 0x7);
    let rem = data << 10;
    const gen = 0x537;
    for (let i = 14; i >= 10; i--) {
      if ((rem >>> i) & 1) {
        rem ^= gen << (i - 10);
      }
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function applyFormatBits(matrix, maskId) {
    const size = matrix.length;
    const fmt = formatInfoBits(maskId);
    const bit = (idx) => Boolean((fmt >>> idx) & 1);

    // Around top-left
    const colsTop = [0, 1, 2, 3, 4, 5, 7, 8];
    for (let i = 0; i < 8; i++) {
      matrix[8][colsTop[i]] = bit(14 - i);
    }
    const rowsLeft = [7, 5, 4, 3, 2, 1, 0];
    for (let i = 0; i < 7; i++) {
      matrix[rowsLeft[i]][8] = bit(6 - i);
    }

    // Bottom-left & top-right
    for (let i = 0; i < 7; i++) {
      matrix[size - 1 - i][8] = bit(14 - i);
    }
    matrix[size - 8][8] = true; // Fixed dark module
    for (let i = 0; i < 8; i++) {
      matrix[8][size - 8 + i] = bit(7 - i);
    }
  }

  function reserveFormatAreas(reserved) {
    const size = reserved.length;
    for (let i = 0; i <= 8; i++) {
      reserved[8][i] = true;
      reserved[i][8] = true;
    }
    for (let i = 0; i < 8; i++) {
      reserved[8][size - 1 - i] = true;
      reserved[size - 1 - i][8] = true;
    }
    reserved[size - 8][8] = true;
  }

  function maskFn(maskId, r, c) {
    switch (maskId) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function penaltyScore(matrix) {
    const n = matrix.length;
    let score = 0;

    // Rule 1: runs of 5+ same color in rows and cols
    for (let r = 0; r < n; r++) {
      let runLen = 1;
      for (let c = 1; c < n; c++) {
        if (matrix[r][c] === matrix[r][c - 1]) {
          runLen++;
          if (runLen === 5) score += 3;
          else if (runLen > 5) score += 1;
        } else {
          runLen = 1;
        }
      }
    }
    for (let c = 0; c < n; c++) {
      let runLen = 1;
      for (let r = 1; r < n; r++) {
        if (matrix[r][c] === matrix[r - 1][c]) {
          runLen++;
          if (runLen === 5) score += 3;
          else if (runLen > 5) score += 1;
        } else {
          runLen = 1;
        }
      }
    }

    // Rule 2: 2x2 blocks of same color
    for (let r = 0; r < n - 1; r++) {
      for (let c = 0; c < n - 1; c++) {
        const v = matrix[r][c];
        if (v === matrix[r][c + 1] && v === matrix[r + 1][c] && v === matrix[r + 1][c + 1]) {
          score += 3;
        }
      }
    }

    // Rule 4: dark/light balance
    let dark = 0;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) if (matrix[r][c]) dark++;
    }
    const pct = (dark * 100) / (n * n);
    score += Math.floor(Math.abs(pct - 50) / 5) * 10;

    return score;
  }

  function generateQRMatrix(text) {
    const bytes = utf8Bytes(text);
    const spec = selectSpec(bytes.length);
    const size = spec.size;
    const codewords = buildCodewords(bytes, spec);

    const base = makeEmptyMatrix(size);
    const reserved = Array.from({ length: size }, () => new Array(size).fill(false));

    // Finder patterns
    drawFinder(base, reserved, 0, 0);
    drawFinder(base, reserved, 0, size - 7);
    drawFinder(base, reserved, size - 7, 0);

    // Alignment patterns
    const coords = spec.align;
    for (let i = 0; i < coords.length; i++) {
      for (let j = 0; j < coords.length; j++) {
        const cr = coords[i];
        const cc = coords[j];
        if (reserved[cr][cc]) continue;
        drawAlignment(base, reserved, cr, cc);
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      if (!reserved[6][i]) {
        base[6][i] = i % 2 === 0;
        reserved[6][i] = true;
      }
      if (!reserved[i][6]) {
        base[i][6] = i % 2 === 0;
        reserved[i][6] = true;
      }
    }

    reserveFormatAreas(reserved);

    // Place data bits in upward/downward zigzag
    const bitStream = [];
    for (let i = 0; i < codewords.length; i++) {
      for (let b = 7; b >= 0; b--) {
        bitStream.push(Boolean((codewords[i] >>> b) & 1));
      }
    }

    let bitIdx = 0;
    let upward = true;
    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col = 5; // Skip timing column
      for (let step = 0; step < size; step++) {
        const row = upward ? size - 1 - step : step;
        for (let dx = 0; dx < 2; dx++) {
          const c = col - dx;
          if (!reserved[row][c]) {
            base[row][c] = bitIdx < bitStream.length ? bitStream[bitIdx++] : false;
          }
        }
      }
      upward = !upward;
    }

    // Evaluate masks 0..7 and pick lowest penalty
    let bestMatrix = null;
    let bestScore = Infinity;

    for (let maskId = 0; maskId < 8; maskId++) {
      const candidate = base.map((row) => row.slice());
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!reserved[r][c] && maskFn(maskId, r, c)) {
            candidate[r][c] = !candidate[r][c];
          }
        }
      }
      applyFormatBits(candidate, maskId);
      const sc = penaltyScore(candidate);
      if (sc < bestScore) {
        bestScore = sc;
        bestMatrix = candidate;
      }
    }

    return bestMatrix;
  }

  global.SimpleQR = {
    generateMatrix: generateQRMatrix
  };
})(window);
