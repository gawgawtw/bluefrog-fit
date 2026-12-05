彩鑽蛙萵苣有氧 (BlueFrog Fit) v3.4 — Cloudflare Pages 部署包
========================================================

【v3.1 專業視覺重塑與功能總覽】
1. 品牌視覺全面升級：
   - 導入「六色彩虹鑽石眼金蛙」雙版本視覺（特寫版用於 App Icon、頂部品牌標誌與課表分享圖；山巔祥雲意境版用於夥伴養成主視覺）。
   - 採用「深墨青綠 × 暖金 × 六色彩虹稜鏡微光」專業運動設計系統，全面汰換 Emoji 改用統一線性 SVG 圖示，並支援一鍵切換淺色／深色模式。
   - 採用等寬數字時間軸與 RWD 響應式雙欄排布，手機與桌機皆俐落易讀。
2. 核心功能與品質強化：
   - 整合全台 16 縣市 111 間 World Gym 免費團課分店，支援常用分店群組收藏與一鍵切換。
   - 支援單日、多日複選與全週檢視、智慧連寫搜尋（含防抖）、同館衝堂與跨館轉場偵測。
   - 支援一鍵生成高解析「我的課表」PNG 分享圖、標準 VTIMEZONE `.ics` 行事曆匯出、個人資料備份還原與離線 PWA 快取。

【直接拖曳上傳到 Cloudflare Pages】
1. 登入 Cloudflare 控制台 (https://dash.cloudflare.com/)
2. Workers & Pages → 點進現有專案（或新建 Pages 專案）→ Upload assets
3. 直接拖曳「bluefrog-fit-cloudflare-v3.zip」上傳並 Deploy 即可更新。
4. 若有使用 scripts/fetch-classes.mjs 抓出最新 classes.json，放進壓縮包根目錄一併上傳即會自動載入。
