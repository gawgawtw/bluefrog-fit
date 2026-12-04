#!/usr/bin/env node
/**
 * 零依賴純 Node.js PNG 產生器
 * 依 icon.svg 的藍鑽蛙幾何設計渲染高品質 512x512 / 192x192 / 180x180 PNG 圖示
 * 供 iOS apple-touch-icon (180x180) 與 PWA manifest 使用。
 */

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, "..", "public");

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpColor(c1, c2, t) {
  t = clamp(t, 0, 1);
  return [
    lerp(c1[0], c2[0], t),
    lerp(c1[1], c2[1], t),
    lerp(c1[2], c2[2], t),
    lerp(c1[3] ?? 255, c2[3] ?? 255, t)
  ];
}

function blend(dst, src) {
  const sa = src[3] / 255;
  const da = dst[3] / 255;
  const outA = sa + da * (1 - sa);
  if (outA <= 0) return [0, 0, 0, 0];
  return [
    (src[0] * sa + dst[0] * da * (1 - sa)) / outA,
    (src[1] * sa + dst[1] * da * (1 - sa)) / outA,
    (src[2] * sa + dst[2] * da * (1 - sa)) / outA,
    outA * 255
  ];
}

function pointInPoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0], yi = pts[i][1];
    const xj = pts[j][0], yj = pts[j][1];
    const intersect = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((px - x1) * dx + (py - y1) * dy) / len2;
  t = clamp(t, 0, 1);
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  return Math.hypot(px - cx, py - cy);
}

function distToQuadBezier(px, py, x0, y0, x1, y1, x2, y2) {
  let minD = Infinity;
  let prevX = x0;
  let prevY = y0;
  const steps = 20;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const cx = mt * mt * x0 + 2 * mt * t * x1 + t * t * x2;
    const cy = mt * mt * y0 + 2 * mt * t * y1 + t * t * y2;
    const d = distToSegment(px, py, prevX, prevY, cx, cy);
    if (d < minD) minD = d;
    prevX = cx;
    prevY = cy;
  }
  return minD;
}

function frogGradient(x, y) {
  const t = clamp((x + y) / 1024, 0, 1);
  if (t < 0.5) return lerpColor([103, 232, 249, 255], [14, 165, 233, 255], t * 2);
  return lerpColor([14, 165, 233, 255], [29, 78, 216, 255], (t - 0.5) * 2);
}

const STAR1 = [[110,110],[118,88],[126,110],[148,118],[126,126],[118,148],[110,126],[88,118]];
const STAR2 = [[395,130],[400,116],[405,130],[419,135],[405,140],[400,154],[395,140],[381,135]];
const FACET_TOP = [[256,192],[316,246],[256,282],[196,246]];
const FACET_R = [[256,282],[340,262],[356,336],[256,396]];
const FACET_L = [[256,282],[172,262],[156,336],[256,396]];
const BELLY = [[256,316],[306,356],[256,392],[206,356]];
const GEM = [[256,204],[274,226],[256,248],[238,226]];

function sampleIcon(x, y) {
  // 背景漸層 (#0f172a -> #0284c7)
  let col = lerpColor([15, 23, 42, 255], [2, 132, 199, 255], (x + y) / 1024);

  // 星星光點
  if (pointInPoly(x, y, STAR1)) col = blend(col, [186, 230, 253, 230]);
  if (pointInPoly(x, y, STAR2)) col = blend(col, [125, 211, 252, 217]);

  // 眼窩外框 + 填充
  const dEyeL = Math.hypot(x - 176, y - 192);
  const dEyeR = Math.hypot(x - 336, y - 192);
  const inEyeL = dEyeL <= 54;
  const inEyeR = dEyeR <= 54;
  if (dEyeL <= 57 || dEyeR <= 57) {
    if (inEyeL || inEyeR) col = blend(col, frogGradient(x, y));
    else col = blend(col, [186, 230, 253, 255]);
  }

  // 主體橢圓 (cx=256, cy=296, rx=144, ry=116)
  const ex = (x - 256) / 144;
  const ey = (y - 296) / 116;
  const eDist = Math.hypot(ex, ey);
  const eOut = Math.hypot((x - 256) / 147, (y - 296) / 119);
  if (eOut <= 1) {
    if (eDist <= 1) col = blend(col, frogGradient(x, y));
    else col = blend(col, [186, 230, 253, 255]);
  }

  // 鑽石切面
  if (pointInPoly(x, y, FACET_TOP)) {
    const t = clamp((y - 192) / 90, 0, 1);
    col = blend(col, lerpColor([224, 242, 254, 217], [56, 189, 248, 51], t));
  }
  if (pointInPoly(x, y, FACET_R)) col = blend(col, [3, 105, 161, 89]);
  if (pointInPoly(x, y, FACET_L)) col = blend(col, [56, 189, 248, 64]);
  if (pointInPoly(x, y, BELLY)) col = blend(col, [224, 242, 254, 191]);

  // 眼白、瞳孔、反光
  if (dEyeL <= 28 || dEyeR <= 28) col = blend(col, [255, 255, 255, 255]);
  if (Math.hypot(x - 182, y - 190) <= 14 || Math.hypot(x - 330, y - 190) <= 14) {
    col = blend(col, [15, 23, 42, 255]);
  }
  if (Math.hypot(x - 187, y - 184) <= 5 || Math.hypot(x - 335, y - 184) <= 5) {
    col = blend(col, [255, 255, 255, 255]);
  }

  // 腮紅
  if (Math.hypot((x - 158) / 20, (y - 284) / 11) <= 1 || Math.hypot((x - 354) / 20, (y - 284) / 11) <= 1) {
    col = blend(col, [125, 211, 252, 191]);
  }

  // 微笑曲線 M214 282 Q256 318 298 282 stroke-width 10
  if (x >= 204 && x <= 308 && y >= 272 && y <= 328) {
    if (distToQuadBezier(x, y, 214, 282, 256, 318, 298, 282) <= 5.2) {
      col = blend(col, [15, 23, 42, 255]);
    }
  }

  // 額頭藍鑽
  if (pointInPoly(x, y, GEM)) {
    col = blend(col, [224, 242, 254, 255]);
  } else {
    for (let i = 0; i < GEM.length; i++) {
      const a = GEM[i];
      const b = GEM[(i + 1) % GEM.length];
      if (distToSegment(x, y, a[0], a[1], b[0], b[1]) <= 2.2) {
        col = blend(col, [2, 132, 199, 255]);
        break;
      }
    }
  }

  return col;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });

  return Buffer.concat([
    signature,
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", idat),
    makeChunk("IEND", Buffer.alloc(0))
  ]);
}

function renderPng(size, outPath) {
  const rgba = Buffer.alloc(size * size * 4);
  const scale = 512 / size;
  const offsets = [0.25, 0.75];

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (const oy of offsets) {
        for (const ox of offsets) {
          const c = sampleIcon((px + ox) * scale, (py + oy) * scale);
          r += c[0]; g += c[1]; b += c[2]; a += c[3];
        }
      }
      const idx = (py * size + px) * 4;
      rgba[idx] = Math.round(r / 4);
      rgba[idx + 1] = Math.round(g / 4);
      rgba[idx + 2] = Math.round(b / 4);
      rgba[idx + 3] = Math.round(a / 4);
    }
  }
  fs.writeFileSync(outPath, encodePng(size, size, rgba));
  console.log(`已產生 ${path.basename(outPath)} (${size}x${size})`);
}

fs.mkdirSync(PUBLIC_DIR, { recursive: true });
renderPng(512, path.join(PUBLIC_DIR, "icon-512.png"));
renderPng(192, path.join(PUBLIC_DIR, "icon-192.png"));
renderPng(180, path.join(PUBLIC_DIR, "icon-180.png"));
