# 藍鑽蛙課表全自動更新設定指南（3 分鐘完成，永久免費）

本專案已內建 GitHub Actions 排程（`.github/workflows/update-classes.yml`），每天台灣時間 **03:00** 與 **17:00** 自動向 World Gym 官網抓取全台 111 店未來 7 天最新課表、驗證格式並自動更新上線。

## 步驟一：建立 GitHub 儲存庫並推送專案

1. 前往 https://github.com/new 建立一個新儲存庫（例如命名為 `bluefrog-fit`，設為 Public 或 Private 皆可，**不要**勾選 Add a README）。
2. 在終端機執行（把網址換成你剛建好的 Repo 網址）：
   ```bash
   cd "/Users/paipitao/Documents/反重力/有氧/bluefrog-fit-v3"
   git remote add origin https://github.com/<你的帳號>/bluefrog-fit.git
   git push -u origin main
   ```

## 步驟二：確認 GitHub Actions 寫入權限

1. 打開你的 GitHub Repo → **Settings** → **Actions** → **General**。
2. 拉到最下方 **Workflow permissions**，確認勾選 **Read and write permissions** → 點 **Save**。
3. 切到上方 **Actions** 分頁 → 點左側 **Update World Gym Classes** → 可隨時按右上角 **Run workflow** 測試手動立即抓取。

## 步驟三：在 Cloudflare Pages 連結這個 GitHub Repo

1. 登入 Cloudflare 控制台：https://dash.cloudflare.com/
2. 進入 **Workers & Pages** → **Create** → **Pages** → **Connect to Git**。
3. 選擇剛剛建立的 `bluefrog-fit` 儲存庫，設定如下（完全不需要建置指令）：
   - **Production branch**：`main`
   - **Build command**：留空
   - **Build output directory**：`public`
4. 點擊 **Save and Deploy**！

完成後，每天 03:00 與 17:00 GitHub Actions 會自動更新 `public/classes.json` 並 push，Cloudflare Pages 會在約 30 秒內自動發佈最新課表到網站上，電腦關機也完全不受影響。
