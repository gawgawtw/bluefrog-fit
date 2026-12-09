#!/usr/bin/env node
/**
 * 打包 public/ 成為可直接上傳 Cloudflare Pages 的 zip 部署包
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const OUT_ZIP = path.resolve(ROOT_DIR, "..", "bluefrog-fit-cloudflare-v3.zip");

const REQUIRED_FILES = [
  "index.html",
  "manifest.json",
  "sw.js",
  "robots.txt",
  "sitemap.xml",
  "llms.txt",
  "og-cover.jpg",
  "icon-180.png",
  "icon-192.png",
  "icon-512.png",
  "frog-avatar.jpg",
  "frog-stage.jpg",
  "_headers",
  "README.txt"
];

const missing = REQUIRED_FILES.filter((f) => !fs.existsSync(path.join(PUBLIC_DIR, f)));
if (missing.length > 0) {
  console.error("缺少必要發佈檔：", missing.join(", "));
  process.exit(1);
}

if (fs.existsSync(OUT_ZIP)) fs.unlinkSync(OUT_ZIP);

const files = fs
  .readdirSync(PUBLIC_DIR)
  .filter((f) => !f.startsWith(".") && f !== ".DS_Store");

execFileSync("zip", ["-q", "-r", OUT_ZIP, ...files], { cwd: PUBLIC_DIR });
const stat = fs.statSync(OUT_ZIP);
console.log(`已打包：${OUT_ZIP} (${(stat.size / 1024).toFixed(1)} KB，共 ${files.length} 個檔案)`);
