# 閱讀之間｜圖書管理

「閱讀之間」是以 Vue 3、TypeScript 與 Tailwind CSS 開發的個人圖書管理網站，用來整理館藏、追蹤預約與借還書，並記錄圖書所在的分館、樓層與書架位置。支援瀏覽器本機儲存，也可串接 Supabase，透過帳號在不同裝置管理同一份個人館藏。

網站部署網址：[閱讀之間](https://zheeejun.github.io/collection-register/)。

開發時可從[元件導覽](#元件導覽)查找畫面、元件及對應的應用邏輯。

## 主要功能

- 全部圖書：書名、作者、索書號、館藏地點與閱讀狀態。
- 已預約清單：記錄預約日期，可登記借出。
- 已借書與到期日：記錄借書日與到期日，依到期日排序，標示今天到期、三天內到期與逾期，可標記歸還。
- 新借書的借期為 28 天，到期日自動計算。借閱清單可勾選「有人預約」並儲存，勾選後不能續借；無人預約時最多續借一次，從原到期日延長 28 天。歸還後重新借出會重設續借次數。舊紀錄保留原到期日，缺少的新欄位預設為無人預約、尚未續借。
- 實際館藏地點：新增、編輯及刪除地點，記錄地址、樓層、書架與備註。已被圖書使用的地點不能刪除。
- 搜尋與篩選：在圖書清單或館藏地點頁輸入關鍵字，會搜尋所有狀態的圖書，以及願望清單與已購書籍；館藏地點頁同時搜尋地點。未輸入關鍵字時，各頁只顯示自己的清單。
  - 圖書依書名、作者、索書號、地點名稱或備註比對；願望清單與已購書籍依書名、作者或備註比對，結果附上所屬清單的連結。
  - 可再依地點、作者（畫面標示為「借閱人」）與借閱到期狀態縮小範圍。套用地點或到期篩選時，不列出願望清單與已購書籍；套用到期篩選時，只搜尋借閱中的圖書。
  - 願望清單與已購書籍頁本身沒有搜尋框。「分享目前清單」不包含這兩份清單的搜尋結果。
- 分享與備份：分享目前篩選結果的唯讀清單，或匯出包含完整圖書與地點資料的 JSON 備份。

## 技術組成

| 項目 | 使用技術 |
| --- | --- |
| 前端介面 | Vue 3、TypeScript |
| 樣式 | Tailwind CSS 4、元件 scoped CSS |
| 開發與建置 | Vite、vue-tsc |
| 本機資料 | IndexedDB；舊版資料來源為 localStorage |
| 雲端服務 | Supabase Auth、PostgreSQL、Row Level Security（RLS） |
| 自動測試 | Node.js test runner、PGlite |
| 部署 | GitHub Actions、GitHub Pages |

## 快速開始

建議使用 Node.js 24 與 npm，與目前 GitHub Actions 環境一致。

```powershell
cd C:\Users\jessie.lin\collection-register
npm ci
npm run dev
```

開啟終端機顯示的開發網址，依下列流程開始使用：

1. 進入「實際館藏地點」，新增至少一個地點。
2. 回到「全部圖書」新增圖書，填入書名並選擇地點。
3. 依需求設定預約或登記借出，再於「已借書與到期日」管理續借及歸還。
4. 使用搜尋與篩選整理清單，按「分享目前清單」或「匯出備份」保存需要的內容。

未設定 Supabase 時使用本機模式；若現有 `.env.local` 已包含 Supabase 設定，啟動後會使用雲端模式。

### 可用指令

| 指令 | 用途 |
| --- | --- |
| `npm ci` | 依 lockfile 安裝依賴套件。 |
| `npm run dev` | 啟動 Vite 開發伺服器。 |
| `npm run start:lan` | 啟動開發伺服器，讓同一區域網路的裝置開啟終端機顯示的 Network 網址。 |
| `npm test` | 執行資料邏輯、元件、雲端資料與帳號驗證相關測試。 |
| `npm run build` | 執行 TypeScript 檢查並建置網站，輸出至 `dist/`。 |
| `npm run preview` | 在本機預覽已建置的網站。 |
| `npm run build:standalone` | 重新產生舊版獨立登記工具的 CSS。 |

### 環境變數

本機設定放在 `.env.local`，欄位可參考 [`.env.example`](.env.example)。修改後需重新啟動開發伺服器；正式網站需重新建置與部署。

| 變數 | 用途 |
| --- | --- |
| `VITE_PUBLIC_SITE_URL` | 分享連結使用的公開 HTTPS 網址，本機開發時可指向正式網站。 |
| `VITE_SUPABASE_URL` | Supabase 專案網址，須與公開金鑰一起設定。 |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase Publishable key，亦支援舊版 anon key。 |

只使用本機模式時，請同時省略或留空兩個 Supabase 變數，不要直接沿用範例中的佔位值。只設定其中一個或網址格式不正確時，網站會顯示設定錯誤。

## 資料儲存與分享

設定 Supabase 後，每位使用者可用 Email／密碼註冊登入，管理自己獨立的雲端館藏。在其他裝置登入同一帳號即可讀取已儲存的內容。每次進入會讀取最新館藏；已開啟的其他裝置需按「重新讀取」更新清單，目前不提供即時推播或離線編輯。不同裝置同時修改時會阻擋過期版本儲存，保留表單並提示先重新讀取，避免覆寫他人的更新。

未設定 Supabase 時維持本機模式：資料保存在同一來源、同一瀏覽器的 IndexedDB 資料庫 `library-manager`，不會跨裝置同步。清除網站資料或使用無痕模式可能失去本機紀錄。兩種模式都可用「匯出備份」下載完整 JSON 資料。

首次開啟會將原本 `collection-register-vue-v1` localStorage 中的館藏與地點遷移到新資料庫，舊資料保留作為復原來源。舊館藏狀態為「館藏中」，沒有地點的舊資料會顯示「未指定地點」，編輯時需補選地點。新增圖書前，請先建立館藏地點。

儲存會等待資料庫交易完成才更新清單；若儲存失敗會顯示錯誤並保留表單內容。

既有 `#share=` 分享連結仍可開啟唯讀快照，不會讀取或覆寫收件人的本機資料庫。

「分享目前清單」會分享目前篩選結果中的書名、館藏地點名稱與索書號，分享內容為唯讀快照。從本機產生分享連結時，可在 `.env.local` 設定 `VITE_PUBLIC_SITE_URL` 為正式網站網址。

分享連結保留產生當下的內容，後續編輯不會更新既有連結。JSON 備份包含完整圖書與地點資料；分享連結不能取代完整備份。

## 設定帳號登入與跨裝置館藏

1. 在 [Supabase](https://supabase.com/dashboard) 建立專案。在 SQL Editor 執行 [`supabase/migrations/202611190001_libraries.sql`](supabase/migrations/202611190001_libraries.sql) 一次，建立館藏資料表、每人獨立的 RLS 權限與儲存版本檢查。
2. 在專案的 Connect／API Keys 找到 Project URL 與 **Publishable key**（舊版 anon key 也可）。不要使用 secret key 或 service_role key，也不要把資料庫密碼放進網站。
3. 本機開發：參照 `.env.example`，在既有 `.env.local` 加入 `VITE_SUPABASE_URL` 與 `VITE_SUPABASE_PUBLISHABLE_KEY`，保留原本的網站網址設定，再重啟 `npm run dev`。
4. 正式網站：GitHub Actions 已設定此專案的 Supabase 網址與公開金鑰。若要切換專案，可在 GitHub repository → Settings → Secrets and variables → Actions → **Variables** 加入 `VITE_SUPABASE_URL` 與 `VITE_SUPABASE_PUBLISHABLE_KEY`，覆寫預設值。它們會公開在前端程式中，資料隔離由 RLS 與使用者的登入憑證負責。修改設定後必須重新執行部署才會生效。
5. 在 Supabase Authentication → URL Configuration 將 Site URL 設為 `https://zheeejun.github.io/collection-register/`，並在 Redirect URLs 加入相同網址。本機測試再加入實際使用的開發網址，例如 `http://localhost:5173/`。
6. 在 Authentication 啟用 Email／密碼及 Email 驗證；密碼最小長度設為至少 8。要開放其他人註冊與收驗證／重設密碼信，請設定可寄給一般使用者的 **Custom SMTP**，Supabase 預設寄信服務限制收件者與寄信量，僅適合測試。
7. 推送程式到 `main` 後由 GitHub Actions 執行測試、建置及部署。只有一個雲端變數或網址格式錯誤時會顯示設定錯誤，避免誤以為正在同步。

現有館藏不會自動歸給第一個登入的人。請先在原本使用的瀏覽器匯出備份，再登入正確帳號，確認搬移區顯示的圖書數、地點數與目標 Email，按「確認這是我的資料，搬入此帳號」。本機資料會保留，搬移僅允許空白的雲端館藏，避免覆寫既有資料。如果原本的資料在本機開發網址或另一個瀏覽器，先匯出 JSON，再於正式網站的空白帳號選擇該備份。

目前 JSON 匯入用於搬移至空白雲端帳號，不提供合併既有館藏，也不是本機模式的通用還原入口。

驗收請建立 A、B 兩個帳號：A 在電腦新增地點與圖書，在手機登入 A 應讀到相同內容；B 應為獨立館藏。兩個裝置同時編輯同一帳號時，先儲存的一方成功，後儲存的一方應收到版本衝突提示。另測試驗證信、忘記密碼及登出後不再顯示前個帳號的資料。

自動測試包含本機 PostgreSQL（PGlite）的真實 SQL 權限檢查、跨帳號讀寫隔離與版本觸發器；不需要連線到正式 Supabase。正式環境的寄信、登入回跳與跨裝置流程仍需上述專案設定後實測。

參考：[Vue 與 Supabase](https://supabase.com/docs/guides/getting-started/tutorials/with-vue-3)、[RLS 權限](https://supabase.com/docs/guides/database/postgres/row-level-security)、[Email 寄信設定](https://supabase.com/docs/guides/auth/auth-smtp)。

## 元件導覽

從 [`src/main.ts`](src/main.ts) 啟動後，`App` 依分享網址、雲端設定與登入狀態，決定進入帳號畫面或館藏主畫面。館藏主畫面透過網址 hash 切換全部圖書、借閱、預約、館藏地點、願望清單及已購書籍。

### 入口與館藏功能

| 元件 | 負責的畫面與行為 | 使用位置 |
| --- | --- | --- |
| [App](src/App.vue) | 處理應用程式入口、登入狀態、密碼復原、分享連結入口與帳號切換。 | `main.ts` |
| [LibraryApp](src/app/app.vue) | 組裝館藏主畫面，串接導覽、搜尋篩選、編輯、分享、匯出備份及搬入舊資料。 | App |
| [AuthPanel](src/components/auth-panel/auth-panel.vue) | 提供登入、註冊、寄送密碼重設信與設定新密碼的表單。 | App |
| [LibrarySidebar](src/components/library-sidebar/library-sidebar.vue) | 顯示分頁連結、各頁筆數、目前頁面及本機／雲端資料狀態。 | LibraryApp |
| [LibraryStats](src/components/library-stats/library-stats.vue) | 顯示預約、借閱、逾期或即將到期，以及館藏地點的統計卡。 | LibraryApp |
| [LibraryStatsCard](src/components/library-stats/library-stats-card.vue) | 顯示單項統計的標題、數字與單位，可附上連結、提醒文字及警示樣式。 | LibraryStats |
| [RecordsPanel](src/components/records-panel/records-panel.vue) | 提供搜尋、館藏地點與到期狀態篩選，顯示讀取及空清單狀態，並依頁面呈現圖書表格或地點卡片。 | LibraryApp 的全部圖書、借閱、預約與館藏地點頁 |
| [BookTable](src/components/book-table/book-table.vue) | 顯示圖書、館藏地點與借閱狀態，提供編輯、刪除、借出、歸還、續借及「有人預約」操作。 | RecordsPanel 的圖書頁 |
| [LocationList](src/components/location-list/location-list.vue) | 以卡片顯示地點名稱、地址、樓層、書架、備註與圖書數量，提供編輯和刪除操作。 | RecordsPanel 的館藏地點頁 |
| [BookForm](src/components/book-form/book-form.vue) | 提供新增及編輯圖書的草稿表單，依狀態顯示預約日、借書日、到期日和預約勾選。 | LibraryApp 的圖書編輯區 |
| [LocationForm](src/components/location-form/location-form.vue) | 提供新增及編輯館藏地點的草稿表單，包含名稱、地址、樓層、書架與備註。 | LibraryApp 的地點編輯區 |
| [ReadingList](src/components/reading-list/reading-list.vue) | 共用於願望清單與已購書籍，依清單類型顯示條目，提供新增、編輯與刪除。 | LibraryApp 的 `#book-wish`、`#purchased` |
| [ShareLinkDialog](src/components/share-link-dialog/share-link-dialog.vue) | 顯示已產生的分享網址，提供複製、開啟及手動複製提示。 | LibraryApp 產生分享網址後 |
| [SharedCollection](src/components/shared-collection/shared-collection.vue) | 顯示分享快照的書名、館藏地點與序號，處理讀取中及連結錯誤的畫面。 | LibraryApp 的 `#share=` 入口 |

### 共用介面元件

由 [`src/li-components/index.ts`](src/li-components/index.ts) 統一匯出。

| 元件 | 用途 |
| --- | --- |
| [LiButton](src/li-components/li-button/li-button.vue) | 共用按鈕，提供外觀變體、尺寸與待確認狀態。 |
| [LiIconButton](src/li-components/li-icon-button/li-icon-button.vue) | 圖示型按鈕，提供一般及危險操作樣式，例如複製與刪除。 |
| [LiForm](src/li-components/li-form/li-form.vue) | 表單外框，統一標題、欄位佈局、送出、取消與儲存中狀態。 |
| [LiFormField](src/li-components/li-form-field/li-form-field.vue) | 共用欄位標籤、必填標記及欄位間距，透過 slot 放入控制項。 |
| [LiInput](src/li-components/li-input/li-input.vue) | 單行輸入，支援文字、日期、搜尋、Email 與密碼等原生輸入類型。 |
| [LiSelect](src/li-components/li-select/li-select.vue) | 單選下拉選單，透過 slot 接收 `option` 或 `optgroup`，並顯示下拉箭頭。 |
| [LiTextarea](src/li-components/li-textarea/li-textarea.vue) | 多行文字輸入，用於備註等欄位。 |
| [LiCheckbox](src/li-components/li-checkbox/li-checkbox.vue) | 布林值勾選控制，支援標籤及原生 input 屬性。 |
| [LiBreadcrumbs](src/li-components/li-breadcrumbs/li-breadcrumbs.vue) | 顯示目前畫面的麵包屑路徑。 |
| [LiTag](src/li-components/li-tag/li-tag.vue) | 小型標籤，例如側欄各頁面的筆數。 |
| [LiToast](src/li-components/li-toast/li-toast.vue) | 顯示短訊息，可依設定提供復原操作。 |
| [LiIcon](src/li-components/li-icon/li-icon.vue) | 依圖示名稱呈現 SVG，支援尺寸及無障礙標籤。 |
| [ChevronDownIcon](src/li-components/li-icon/ChevronDownIcon.vue) | 封裝向下箭頭圖示，供下拉選單使用。 |
| [DragHandleIcon](src/li-components/li-icon/DragHandleIcon.vue) | 封裝拖曳握把圖示，供可排序的登記列使用。 |

`LiInput`、`LiSelect`、`LiTextarea` 使用字串 `v-model`，`LiCheckbox` 使用布林值 `v-model`。勾選元件會將 `disabled`、`required`、`name`、`id`、`aria-*` 等屬性傳給原生 input，`class` 與 `style` 套用在外層 label。

### 舊版 Vue 登記元件

這組元件保留在 `src/components/`。現行館藏頁面由 RecordsPanel 組裝。

| 元件 | 用途 |
| --- | --- |
| [RegisterList](src/components/register-list/register-list.vue) | 逐列編輯書名、地點和序號，支援拖曳或鍵盤排序，並向上層發出複製與刪除事件。 |
| [LocationInput](src/components/location-input/location-input.vue) | RegisterList 的地點欄位，支援自由輸入、篩選選項、鍵盤選取及新增／移除選項事件。 |
| [RegisterToolbar](src/components/register-toolbar/register-toolbar.vue) | 提供新增列、複製全部、分享、複製時序號遞增及兩段式清空操作。 |
| [EmptyState](src/components/empty-state/empty-state.vue) | 登記清單為空時顯示提示，並提供新增第一列的入口。 |

### 應用邏輯與資料層

部分元件將畫面、邏輯、型別和樣式拆為同名的 `.vue`、`.ts`、`.interface.ts` 與 `.css` 檔案。表單元件維護本機草稿，送出後由應用層驗證及儲存。要修改功能時，可依下表找到負責的檔案。

| 要修改的行為 | 檔案 |
| --- | --- |
| 分頁、網址 hash 與切頁時重設篩選 | [`app.navigation.ts`](src/app/app.navigation.ts) |
| 搜尋、篩選與館藏統計 | [`useLibraryCatalog.ts`](src/composables/useLibraryCatalog.ts) |
| 圖書與地點編輯、借還書、續借及刪除 | [`useLibraryEditor.ts`](src/composables/useLibraryEditor.ts) |
| 資料讀寫狀態、匯入與版本衝突處理 | [`useLibraryStore.ts`](src/composables/useLibraryStore.ts) |
| 帳號驗證與登入狀態 | [`useAuth.ts`](src/composables/useAuth.ts)、[`supabase.ts`](src/services/supabase.ts) |
| 本機與雲端館藏存取 | [`library-db.ts`](src/services/library-db.ts)、[`cloud-library.ts`](src/services/cloud-library.ts) |
| 分享連結與 JSON 備份 | [`useLibrarySharing.ts`](src/composables/useLibrarySharing.ts)、[`share.ts`](src/share.ts)、[`library-backup.ts`](src/services/library-backup.ts) |
| 館藏型別、日期規則與舊資料遷移 | [`library.interface.ts`](src/models/library.interface.ts)、[`library.ts`](src/library.ts) |
| Tailwind 主題與全域樣式 | [`theme.css`](src/styles/theme.css)、[`main.css`](src/styles/main.css) |

## 測試與驗收

```powershell
npm test
npm run build
```

自動測試涵蓋舊資料遷移、日期邊界、篩選、借還書、續借、地點保護、元件渲染、帳號驗證及雲端館藏。建置指令會先執行 TypeScript 檢查。正式服務的驗證信、登入回跳與跨裝置行為仍需依前述帳號設定流程人工驗收。

## 部署

推送到 `main` 或手動執行 [部署 workflow](.github/workflows/deploy.yml)，會由 GitHub Actions 安裝依賴、執行測試、建置並部署 `dist/` 到 [GitHub Pages 網站](https://zheeejun.github.io/collection-register/)。需先在 repository 的 Settings → Pages 將 Source 設為 GitHub Actions。

目前 workflow 內有 Supabase 網址與公開金鑰預設值；刪除 repository variables 會回到這些預設值。若要部署本機模式，需同步調整 workflow 中的雲端設定。更換部署網址時，也需更新 workflow 的 `VITE_PUBLIC_SITE_URL` 與 Supabase 登入回跳網址。

## 舊版獨立登記工具

`src/collection-register-standalone/` 集中存放舊版獨立登記工具：`collection-register-standalone.html` 負責畫面結構，`collection-register-standalone.js` 包含儲存、圖書列操作、地點選單、拖曳排序、複製與復原，`collection-register-standalone.css` 為樣式來源，`icons/` 存放所需 SVG 圖示。HTML 以一般 script 載入 JS，可直接開啟 HTML；搬移或分享時請保留整個資料夾，以及 HTML 引用的共用 JavaScript 檔案與相對路徑。直接開啟時使用 `collection-register-v1` localStorage，與新版館藏的資料來源不同。新版圖書管理請使用 Vite 網站。

獨立版的共用控制項樣式位於 `src/li-components/li-*/li-*.standalone.css`，由 `collection-register-standalone.css` 匯入。修改樣式來源或 HTML／JS 中的 Tailwind classes 後，執行 `npm run build:standalone`，產生 `collection-register-standalone.generated.css`，由 HTML 以外部樣式檔載入。Vue 元件則使用各自的 Tailwind classes 與 scoped styles。

目前獨立版 HTML 引用同層的 `li-button.js`，但來源檔位於 `src/li-components/li-button/li-button.js`。直接使用獨立版前，需將該檔案複製至 HTML 同層，或調整 script 路徑；`build:standalone` 只產生 CSS，不會複製 JavaScript。
