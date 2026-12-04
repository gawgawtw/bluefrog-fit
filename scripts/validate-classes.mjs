#!/usr/bin/env node
/**
 * 驗證 classes.json 資料格式是否符合藍鑽蛙課表 v3 規格
 * 用法：node scripts/validate-classes.mjs [path/to/classes.json]
 */

import fs from "node:fs";
import path from "node:path";

const target = process.argv[2] || path.resolve(process.cwd(), "public/classes.json");

if (!fs.existsSync(target)) {
  console.error(`找不到檔案：${target}`);
  process.exit(1);
}

let data;
try {
  data = JSON.parse(fs.readFileSync(target, "utf8"));
} catch (err) {
  console.error(`JSON 解析失敗：${err.message}`);
  process.exit(1);
}

if (!Array.isArray(data) || data.length === 0) {
  console.error("根節點必須是非空陣列");
  process.exit(1);
}

const requiredStrings = ["id", "region", "branch", "date", "start_time", "course_name", "instructor"];
const errors = [];
const seenIds = new Set();
const branches = new Set();
const courses = new Set();
const dates = new Set();

data.forEach((item, idx) => {
  if (!item || typeof item !== "object") {
    errors.push(`第 ${idx} 筆不是物件`);
    return;
  }
  for (const key of requiredStrings) {
    if (typeof item[key] !== "string" || !item[key].trim()) {
      errors.push(`第 ${idx} 筆缺少必填字串欄位：${key}`);
    }
  }
  if (item.date && !/^\d{4}-\d{2}-\d{2}$/.test(item.date)) {
    errors.push(`第 ${idx} 筆 date 格式錯誤：${item.date}`);
  }
  if (item.start_time && !/^\d{2}:\d{2}$/.test(item.start_time)) {
    errors.push(`第 ${idx} 筆 start_time 格式錯誤：${item.start_time}`);
  }
  if (item.end_time && !/^\d{2}:\d{2}$/.test(item.end_time)) {
    errors.push(`第 ${idx} 筆 end_time 格式錯誤：${item.end_time}`);
  }
  if (item.id) {
    if (seenIds.has(item.id)) errors.push(`第 ${idx} 筆 id 重複：${item.id}`);
    seenIds.add(item.id);
  }
  if (item.branch) branches.add(item.branch);
  if (item.course_name) courses.add(item.course_name);
  if (item.date) dates.add(item.date);
});

if (errors.length > 0) {
  console.error(`驗證失敗，共 ${errors.length} 項錯誤（顯示前 15 項）：`);
  errors.slice(0, 15).forEach((e) => console.error(`  - ${e}`));
  process.exit(1);
}

const sortedDates = [...dates].sort();
console.log("驗證通過！");
console.log(`- 總堂數：${data.length}`);
console.log(`- 涵蓋分店：${branches.size} 店`);
console.log(`- 涵蓋課程：${courses.size} 種`);
console.log(`- 日期區間：${sortedDates[0]} ~ ${sortedDates[sortedDates.length - 1]}（共 ${sortedDates.length} 天）`);
