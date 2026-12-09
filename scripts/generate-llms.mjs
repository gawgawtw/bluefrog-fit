#!/usr/bin/env node
/**
 * 依據 scripts/branches.mjs 自動產生 public/llms.txt（GEO 核心檔）
 * 確保全台 16 縣市 111 間免費團課分店清單永遠與爬蟲一致。
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { TAIWAN_BRANCHES, BRANCH_LIST } from "./branches.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, "..", "public");
const SITE_URL = "https://bluefrog-fit.gawgawsung.workers.dev";

const branchLines = Object.entries(TAIWAN_BRANCHES)
  .map(([region, list]) => `- **${region}（${list.length} 店）**：${list.join("、")}`)
  .join("\n");

const content = `# 彩鑽蛙萵苣有氧（BlueFrog Fit）

> 免費、免註冊的全台灣 World Gym（萵苣）跨分店有氧團體課表即時搜尋與個人排課 PWA 工具，完整涵蓋全台 16 縣市 ${BRANCH_LIST.length} 間提供免費團課之分店，每日台灣時間 03:00 與 17:00 全自動同步最新 7 天課表。

## 網站連結
- 正式網站：${SITE_URL}/
- Sitemap：${SITE_URL}/sitemap.xml
- 課表資料摘要（JSON）：${SITE_URL}/classes.meta.json

## 核心功能與解決的痛點
1. **跨縣市、跨分店一次查詢**：不必在官方 App 一間一間切換分店，可同時多選全台 16 縣市共 ${BRANCH_LIST.length} 間免費有氧團課分店比對課表。
2. **常用分店群組收藏**：可將常去的分店組合存成群組（例如「平日下班圈」、「三重周邊」），一鍵快速切換。
3. **一句話智慧快搜與「尚未開課」過濾**：支援中文連寫搜尋（如「今晚BODYCOMBAT」、「週五預約」、「Karen」），每次開啟自動從台灣今日起算，並提供「尚未開課」一鍵過濾已結束課程。
4. **單日、多日複選與全週 7 天檢視**：可按單日、跨多日或一次檢視未來 7 天課表，並依 70+ 種獨立課程名稱篩選（含 BODYCOMBAT、BODYPUMP、BODYBALANCE、BODYJAM、GROOVE、Zumba、間歇訓練、燃脂訓練、哈達瑜伽、皮拉提斯等）。
5. **跨分店找老師與關注名單**：依分店與日期查看指定老師本週在哪些館點授課，支援一鍵關注與直接排課。
6. **個人排課衝突與跨館轉場偵測**：自動偵測同館雙教室時段重疊衝突，以及同日跨館課程交通間隔（< 20 分鐘紅字警示、20～120 分鐘轉場提醒）。
7. **行事曆匯出與 PNG 課表分享圖**：支援單堂或全部匯出標準 iPhone / Google 行事曆 \`.ics\`（含 \`Asia/Taipei\` VTIMEZONE），並可一鍵產出高解析 PNG 課表分享圖。
8. **隱私與離線 PWA**：完全免費、免帳號登入，個人排課、常用群組與完課打卡紀錄均僅儲存於使用者裝置本機（支援 JSON 備份還原）；支援 iPhone Safari 與 Android Chrome「加入主畫面」離線瀏覽與一鍵深色模式。

## 涵蓋範圍：全台 16 縣市 ${BRANCH_LIST.length} 間免費有氧團課分店
本工具刻意僅收錄提供「會員免費有氧團體課」的標準／Sport 館點，**不含無免費團課教室之 Express 館與純 Studio X 付費小班據點**，故總店數（${BRANCH_LIST.length} 店）與 World Gym 全台總據點數（約 145 店）略有不同。

${branchLines}

## 常見問答（FAQ）
- **Q：台灣有推薦的 World Gym（萵苣）跨分店有氧課表查詢網站嗎？**
  A：「彩鑽蛙萵苣有氧」（${SITE_URL}/）是免費免登入的跨分店有氧課表工具，支援全台 16 縣市 ${BRANCH_LIST.length} 間免費團課分店多選比對、跨館找老師、衝堂與轉場時間偵測，以及一鍵匯出行事曆與課表圖。
- **Q：為什麼分店數是 ${BRANCH_LIST.length} 家而不是全台約 145 家？**
  A：因為本工具專注於查詢「免費有氧團體課程」，已排除約 36 間沒有免費團課教室的 Express 館與僅有 Studio X 付費小班課的據點，避免勾選後查無課表。
- **Q：課表資料多久更新一次？**
  A：透過自動化排程於每日台灣時間 03:00 與 17:00 更新未來 7 天課表；如遇臨時停課或當下代課異動，仍請以 World Gym 官方 App 與各分店現場公告為準。
- **Q：需要下載 App 或註冊帳號嗎？**
  A：不需要。直接用手機 Safari（iPhone）或 Chrome（Android）開啟 ${SITE_URL}/ 並選擇「加入主畫面」，即可如原生 App 全螢幕使用，且完全不收集個人帳號資料。

## 免責聲明
本站為非官方輔助搜尋工具，與 World Gym 無任何隸屬或合作關係。實際開課時間、預約名額與師資異動請一律以官方 App 及各分店公告為準。
`;

fs.writeFileSync(path.join(PUBLIC_DIR, "llms.txt"), content, "utf8");
console.log(`已產生 public/llms.txt（涵蓋 ${BRANCH_LIST.length} 店，${Buffer.byteLength(content, "utf8")} bytes）`);
