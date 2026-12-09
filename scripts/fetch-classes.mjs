#!/usr/bin/env node
/**
 * World Gym 台灣官方團課爬蟲 → 產出藍鑽蛙課表 public/classes.json
 *
 * 參考 LionsKao/worldgym (MIT License) 之官網課表端點與避坑實務：
 * - 官網端點：POST https://www.worldgymtaiwan.com/find-a-club/{slug}/aerobics-class-schedule
 * - 錯誤回應仍為 HTTP 200（status:false 或含 exception），須視為抓取失敗並保留該分店舊課表
 * - 逐間循序抓取（每店間隔 500ms），避免造成官網負擔
 * - 全程使用台灣時區（Asia/Taipei, UTC+8）計算日期
 *
 * 用法：
 *   node scripts/fetch-classes.mjs
 *   node scripts/fetch-classes.mjs --days=7 --out=public/classes.json
 *   node scripts/fetch-classes.mjs --branches=new-taipei-sanchong,taipei-101
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BRANCH_LIST } from "./branches.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");

const EXCLUSIVE_COURSES = new Set([
  "GROOVE",
  "派對雙響炮",
  "極限戰鬥",
  "勁爆熱舞",
  "燃脂派對"
]);

const DEFAULT_DELAY_MS = 500;
const REQUEST_TIMEOUT_MS = 15000;
const USER_AGENT = "BlueFrogFitScheduleBot/3.0 (+https://github.com)";

function parseArgs(argv) {
  const opts = {
    days: 7,
    delayMs: DEFAULT_DELAY_MS,
    out: path.join(ROOT_DIR, "public", "classes.json"),
    branches: null
  };
  for (const arg of argv.slice(2)) {
    if (arg.startsWith("--days=")) opts.days = Math.max(1, Math.min(14, Number(arg.slice(7)) || 7));
    else if (arg.startsWith("--delay=")) opts.delayMs = Math.max(100, Number(arg.slice(8)) || DEFAULT_DELAY_MS);
    else if (arg.startsWith("--out=")) opts.out = path.resolve(process.cwd(), arg.slice(6));
    else if (arg.startsWith("--branches=")) {
      opts.branches = new Set(arg.slice(11).split(",").map((s) => s.trim()).filter(Boolean));
    }
  }
  return opts;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

/** 取得台灣時間（Asia/Taipei）的今日 YYYY-MM-DD 與時間戳 */
function getTaipeiDateParts(offsetDays = 0) {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Taipei",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });
  const parts = Object.fromEntries(fmt.formatToParts(now).map((p) => [p.type, p.value]));
  const baseUtc = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day) + offsetDays);
  const d = new Date(baseUtc);
  const iso = `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
  return {
    iso,
    weekday: d.getUTCDay(),
    nowIso: `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}+08:00`
  };
}

function fnv1aHex(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

function normalizeTime(rawTime) {
  const cleaned = String(rawTime || "").trim();
  if (/^\d{2}:\d{2}$/.test(cleaned)) return cleaned;
  if (/^\d{4}$/.test(cleaned)) return `${cleaned.slice(0, 2)}:${cleaned.slice(2, 4)}`;
  const m = cleaned.match(/^(\d{1,2}):(\d{2})/);
  if (m) return `${pad2(Number(m[1]))}:${m[2]}`;
  return "";
}

function addMinutes(hhmm, mins) {
  const [h, m] = hhmm.split(":").map(Number);
  const total = h * 60 + m + mins;
  const nh = Math.floor(total / 60) % 24;
  const nm = total % 60;
  return `${pad2(nh)}:${pad2(nm)}`;
}

function diffMinutes(startHhmm, endHhmm) {
  const [sh, sm] = startHhmm.split(":").map(Number);
  const [eh, em] = endHhmm.split(":").map(Number);
  let diff = (eh * 60 + em) - (sh * 60 + sm);
  if (diff <= 0) diff += 24 * 60;
  return diff;
}

function parseOfficialDate(rawDate) {
  const s = String(rawDate || "").trim();
  const m = s.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})/);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const utc = new Date(Date.UTC(y, mo - 1, d));
  if (Number.isNaN(utc.getTime())) return null;
  return {
    iso: `${y}-${pad2(mo)}-${pad2(d)}`,
    weekday: utc.getUTCDay()
  };
}

function cleanCourseName(rawName) {
  return String(rawName || "")
    .replace(/®/g, "")
    .replace(/\bGROUP\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

function transformRawClass(raw, branchInfo) {
  const courseName = cleanCourseName(raw.other_class_name || raw.class_name);
  if (!courseName) return null;

  const parsedDate = parseOfficialDate(raw.class_date);
  if (!parsedDate) return null;

  const startTime = normalizeTime(raw.class_stime);
  if (!startTime) return null;

  const room = String(raw.room_name || "").trim() || "團體有氧教室";
  const isSpinRoom = room.includes("飛輪");
  const rawEndTime = normalizeTime(raw.class_etime);
  const defaultDuration = isSpinRoom ? 50 : 60;
  const duration = rawEndTime ? diffMinutes(startTime, rawEndTime) : defaultDuration;
  const endTime = rawEndTime || addMinutes(startTime, duration);

  const instructor = String(raw.teacher_name || "").trim() || "待公告";
  const instructorEmpNo = String(raw.teacher_emp_no || "").trim();
  const isSub = raw.is_sub === "Y" || raw.is_sub === true || raw.is_sub === 1;
  const needBooking =
    raw.need_booking === "Y" ||
    raw.is_book === "Y" ||
    raw.need_booking === true ||
    isSpinRoom;
  const isExclusive =
    raw.is_exclusive === "Y" ||
    raw.is_exclusive === true ||
    EXCLUSIVE_COURSES.has(courseName);

  const idSeed = `${branchInfo.slug}|${parsedDate.iso}|${startTime}|${courseName}|${instructorEmpNo || instructor}|${room}`;
  const id = `${parsedDate.iso}-${branchInfo.slug}-${startTime.replace(":", "")}-${fnv1aHex(idSeed)}`;

  return {
    id,
    slug: branchInfo.slug,
    region: branchInfo.region,
    branch: branchInfo.branch,
    date: parsedDate.iso,
    weekday: parsedDate.weekday,
    start_time: startTime,
    end_time: endTime,
    duration,
    course_name: courseName,
    room,
    instructor,
    ...(instructorEmpNo ? { instructor_id: instructorEmpNo } : {}),
    is_exclusive: isExclusive,
    need_booking: needBooking,
    is_sub: isSub
  };
}

async function fetchBranchSchedule(slug, firstDateIso, lastDateIso) {
  const url = `https://www.worldgymtaiwan.com/find-a-club/${slug}/aerobics-class-schedule`;
  const body = new URLSearchParams({
    func: "queryWeekSchedule",
    scheduleType: "week",
    first_date: firstDateIso.replaceAll("-", "/"),
    last_date: lastDateIso.replaceAll("-", "/")
  });

  const res = await fetch(url, {
    method: "POST",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": USER_AGENT
    },
    body: body.toString()
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const json = await res.json();
  if (!json || json.status === false || json.exception || !Array.isArray(json.data)) {
    throw new Error(`Invalid response: ${json?.exception || "missing data array"}`);
  }
  return json.data;
}

function loadExistingByBranch(outPath, minDateIso) {
  const map = new Map();
  if (!fs.existsSync(outPath)) return map;
  try {
    const existing = JSON.parse(fs.readFileSync(outPath, "utf8"));
    if (!Array.isArray(existing)) return map;
    for (const row of existing) {
      if (!row || !row.branch || (minDateIso && row.date < minDateIso)) continue;
      if (!map.has(row.branch)) map.set(row.branch, []);
      map.get(row.branch).push(row);
    }
  } catch {
    // 忽略無法解析的舊檔
  }
  return map;
}

async function main() {
  const opts = parseArgs(process.argv);
  const startInfo = getTaipeiDateParts(0);
  const endInfo = getTaipeiDateParts(opts.days - 1);

  const targets = opts.branches
    ? BRANCH_LIST.filter((b) => opts.branches.has(b.slug) || opts.branches.has(b.branch))
    : BRANCH_LIST;

  if (targets.length === 0) {
    console.error("找不到符合 --branches 條件的分店");
    process.exit(1);
  }

  const existingByBranch = loadExistingByBranch(opts.out, startInfo.iso);
  const results = [];
  const errors = [];
  let successCount = 0;

  console.log(`開始抓取 ${targets.length} 間分店課表（${startInfo.iso} ~ ${endInfo.iso}，台灣時間）...`);

  for (let i = 0; i < targets.length; i++) {
    const b = targets[i];
    try {
      const rawList = await fetchBranchSchedule(b.slug, startInfo.iso, endInfo.iso);
      const seenIds = new Set();
      let branchCount = 0;
      for (const raw of rawList) {
        const transformed = transformRawClass(raw, b);
        if (!transformed) continue;
        if (transformed.date < startInfo.iso || transformed.date > endInfo.iso) continue;
        if (seenIds.has(transformed.id)) continue;
        seenIds.add(transformed.id);
        results.push(transformed);
        branchCount++;
      }
      successCount++;
      console.log(`[${i + 1}/${targets.length}] OK ${b.branch} (${b.slug}): ${branchCount} 堂`);
    } catch (err) {
      errors.push({ branch: b.branch, slug: b.slug, error: err.message });
      const fallback = existingByBranch.get(b.branch) || [];
      if (fallback.length > 0) {
        results.push(...fallback);
        console.warn(`[${i + 1}/${targets.length}] FAIL ${b.branch} (${err.message}) → 保留舊資料 ${fallback.length} 堂`);
      } else {
        console.warn(`[${i + 1}/${targets.length}] FAIL ${b.branch} (${err.message})`);
      }
    }
    if (i < targets.length - 1) await sleep(opts.delayMs);
  }

  // 安全防護：若超過一半失敗且總堂數為 0，不覆寫原檔
  if (results.length === 0 || errors.length > targets.length / 2) {
    console.error(`抓取異常中止：成功 ${successCount}/${targets.length} 店，共 ${results.length} 堂，未覆寫 ${opts.out}`);
    process.exit(1);
  }

  results.sort((a, b) =>
    a.date.localeCompare(b.date) ||
    a.start_time.localeCompare(b.start_time) ||
    a.branch.localeCompare(b.branch)
  );

  fs.mkdirSync(path.dirname(opts.out), { recursive: true });
  fs.writeFileSync(opts.out, JSON.stringify(results), "utf8");

  const metaPath = opts.out.replace(/\.json$/i, ".meta.json");
  const meta = {
    updated_at: startInfo.nowIso,
    date_range: { from: startInfo.iso, to: endInfo.iso },
    total_classes: results.length,
    branches_attempted: targets.length,
    branches_succeeded: successCount,
    branches_failed: errors.length,
    errors: errors.slice(0, 20)
  };
  fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2), "utf8");

  // 同步更新同目錄 sitemap.xml 的 <lastmod> 日期（SEO 活躍信號）
  const sitemapPath = path.join(path.dirname(opts.out), "sitemap.xml");
  if (fs.existsSync(sitemapPath)) {
    const rawXml = fs.readFileSync(sitemapPath, "utf8");
    const updatedXml = rawXml.replace(
      /(<loc>https:\/\/[^<]+\/<\/loc>\s*<lastmod>)\d{4}-\d{2}-\d{2}(<\/lastmod>)/,
      `$1${startInfo.iso}$2`
    );
    if (updatedXml !== rawXml) {
      fs.writeFileSync(sitemapPath, updatedXml, "utf8");
      console.log(`已同步更新 ${sitemapPath} lastmod -> ${startInfo.iso}`);
    }
  }

  console.log(`\n完成！共輸出 ${results.length} 堂課至 ${opts.out}`);
  console.log(`摘要檔已寫入 ${metaPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
