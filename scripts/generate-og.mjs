#!/usr/bin/env node
/**
 * 產生 1200x630 Open Graph / LINE / FB 分享預覽封面圖 public/og-cover.jpg
 * 使用本機 Google Chrome Headless 截圖 + sips 轉高品質 JPEG
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, "..", "public");
const CHROME_BIN = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const frogB64 = fs.readFileSync(path.join(PUBLIC_DIR, "frog-stage.jpg")).toString("base64");
const tmpDir = "/Users/paipitao/.gemini/antigravity/brain/8f9812fb-499f-4678-b7b4-a712a6289390/scratch/og-build";
fs.mkdirSync(tmpDir, { recursive: true });
const htmlPath = path.join(tmpDir, "og.html");
const pngPath = path.join(tmpDir, "og-cover.png");
const outJpg = path.join(PUBLIC_DIR, "og-cover.jpg");

const html = `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px; height: 630px; overflow: hidden;
    font-family: -apple-system, BlinkMacSystemFont, "PingFang TC", "STHeiti", "Noto Sans TC", sans-serif;
    background: radial-gradient(circle at 18% 22%, #135752 0%, #072929 52%, #041516 100%);
    color: #ffffff;
    position: relative;
  }
  .grid {
    position: absolute; inset: 0;
    background-image:
      linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px);
    background-size: 40px 40px;
  }
  .prism-top {
    position: absolute; top: 0; left: 0; right: 0; height: 8px;
    background: linear-gradient(90deg, #ef4444, #f97316, #eab308, #22c55e, #3b82f6, #a855f7);
  }
  .prism-bot {
    position: absolute; bottom: 0; left: 0; right: 0; height: 5px;
    background: linear-gradient(90deg, #ef4444, #f97316, #eab308, #22c55e, #3b82f6, #a855f7);
    opacity: 0.75;
  }
  .wrap {
    position: relative; z-index: 2;
    width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: space-between;
    padding: 58px 72px; gap: 56px;
  }
  .left { flex: 1; display: flex; flex-direction: column; justify-content: center; }
  .eyebrow {
    display: inline-flex; align-self: flex-start; align-items: center; gap: 10px;
    padding: 9px 20px; border-radius: 999px;
    background: rgba(245, 158, 11, 0.16);
    border: 1.5px solid rgba(253, 230, 138, 0.48);
    color: #fde68a; font-size: 22px; font-weight: 800; letter-spacing: 0.04em;
    margin-bottom: 22px;
  }
  h1 {
    font-size: 76px; font-weight: 900; line-height: 1.12; letter-spacing: -0.02em;
    margin-bottom: 18px;
    text-shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
  }
  .sub {
    font-size: 30px; font-weight: 600; color: rgba(226, 240, 238, 0.9);
    line-height: 1.45; margin-bottom: 32px;
  }
  .pills { display: flex; flex-wrap: wrap; gap: 12px; }
  .pill {
    background: rgba(255, 255, 255, 0.09);
    border: 1.5px solid rgba(45, 212, 191, 0.38);
    color: #f1f5f4; font-size: 22px; font-weight: 700;
    padding: 11px 20px; border-radius: 14px;
  }
  .right { flex-shrink: 0; }
  .frame {
    width: 400px; height: 400px; border-radius: 56px; padding: 8px;
    background: linear-gradient(135deg, #ef4444, #f97316, #eab308, #22c55e, #3b82f6, #a855f7);
    box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55), 0 0 50px rgba(245, 158, 11, 0.25);
  }
  .frame img {
    width: 100%; height: 100%; object-fit: cover; border-radius: 49px; display: block;
  }
</style>
</head>
<body>
  <div class="grid"></div>
  <div class="prism-top"></div>
  <div class="prism-bot"></div>
  <div class="wrap">
    <div class="left">
      <div class="eyebrow">免費・免註冊・每日自動更新</div>
      <h1>彩鑽蛙萵苣有氧</h1>
      <div class="sub">全台 16 縣市 111 間免費團課分店即時搜尋</div>
      <div class="pills">
        <div class="pill">跨分店多選 &amp; 群組收藏</div>
        <div class="pill">衝堂轉場偵測</div>
        <div class="pill">一鍵行事曆 &amp; 課表圖</div>
      </div>
    </div>
    <div class="right">
      <div class="frame"><img src="data:image/jpeg;base64,${frogB64}" alt="彩鑽蛙" /></div>
    </div>
  </div>
</body>
</html>`;

fs.writeFileSync(htmlPath, html, "utf8");

execFileSync(CHROME_BIN, [
  "--headless=new",
  "--disable-gpu",
  "--no-sandbox",
  "--hide-scrollbars",
  "--window-size=1200,630",
  "--force-device-scale-factor=1",
  `--screenshot=${pngPath}`,
  `file://${htmlPath}`
], { stdio: "ignore" });

execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "90", pngPath, "--out", outJpg], { stdio: "ignore" });
const stat = fs.statSync(outJpg);
console.log(`已產生 public/og-cover.jpg (1200x630, ${(stat.size / 1024).toFixed(1)} KB)`);
