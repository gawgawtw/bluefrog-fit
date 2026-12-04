# `classes.json` 資料規格與自動化更新說明

## 1. JSON 陣列格式

部署於 `public/classes.json`（或使用者透過介面「匯入 JSON」載入）的課表資料為 JSON 陣列，每筆課程物件欄位如下：

| 欄位 | 型別 | 必填 | 說明 | 範例 |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `string` | 是 | 唯一課程識別碼（建議含日期、分店、時間與老師雜湊） | `"2026-12-04-new-taipei-sanchong-1840-a1b2c3d4"` |
| `region` | `string` | 是 | 縣市名稱（對應 16 縣市分組） | `"新北市"` |
| `branch` | `string` | 是 | 分店顯示名稱 | `"新北三重店"` |
| `slug` | `string` | 否 | World Gym 官網分店 slug（利於對照官網） | `"new-taipei-sanchong"` |
| `date` | `string` | 是 | 上課日期（台灣時間 `YYYY-MM-DD`） | `"2026-12-04"` |
| `weekday` | `number` | 否 | 星期幾（`0`=日 ～ `6`=六；省略時前端自動推算） | `5` |
| `start_time` | `string` | 是 | 開始時間（`HH:mm`） | `"18:40"` |
| `end_time` | `string` | 否 | 結束時間（`HH:mm`；省略時依 `duration` 自動計算） | `"19:40"` |
| `duration` | `number` | 否 | 時長（分鐘；預設 60，飛輪預設 50） | `60` |
| `course_name` | `string` | 是 | 獨立課程名稱（前端會自動合併新課名至篩選按鈕） | `"Body Balance"` |
| `room` | `string` | 否 | 教室名稱 | `"2F團體有氧教室"` |
| `instructor` | `string` | 是 | 老師姓名 | `"嘉圖"` |
| `instructor_id` | `string` | 否 | 老師員編（用於區分跨分店同名老師） | `"E12345"` |
| `is_exclusive` | `boolean` | 否 | 是否標記為「獨家」課程 | `false` |
| `need_booking` | `boolean` | 否 | 是否標記為「預約」課程（例如飛輪） | `false` |
| `is_sub` | `boolean` | 否 | 是否為代課異動（「代」標籤） | `true` |

## 2. 本機抓取與驗證指令

```bash
# 僅抓單店測試（新北三重店，未來 7 天）
npm run fetch:sanchong

# 抓取全台 111 間免費團課分店並輸出至 public/classes.json
npm run fetch:classes

# 驗證 public/classes.json 欄位完整性
npm run validate:classes

# 重新打包 Cloudflare Pages 部署包
npm run build:zip
```

## 3. 自動化定時更新（GitHub Actions + Cloudflare Pages）

已內建 `.github/workflows/update-classes.yml`，設定於**每日台灣時間 03:00 與 17:00**（UTC 19:00 / 09:00）執行：

1. 執行 `node scripts/fetch-classes.mjs` 抓取全台 111 店未來 7 天課表。
2. 執行 `node scripts/validate-classes.mjs` 確認格式無誤。
3. 自動保留「抓取失敗分店」的既有資料；若超過一半失敗則中止、不覆蓋舊檔。
4. 若設定了 GitHub Secrets（`CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`、`CF_PAGES_PROJECT`），可直接部署 `public/` 至 Cloudflare Pages，或自動 commit `public/classes.json` 觸發 Cloudflare Git 整合部署。

## 4. 參考來源與授權說明

- 全台 111 間免費團課分店清單（`scripts/branches.mjs`）與 World Gym 官網公開課表查詢端點規格，參考自開源專案 [LionsKao/worldgym](https://github.com/LionsKao/worldgym)（MIT License）。
- 本工具為非官方輔助搜尋介面，實際開課、預約名額與臨時異動請一律以 World Gym 官方 App 及各分店公告為準。
