# dsh-ifc-qto

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DeepSeek Harness（DSH）的純本地 IFC（ISO-10303-21 / IFC4）文字級構件清點與工程量（QTO）彙總外掛，自動檢核 SI 單位宣告、清點 14 類建築構件與 3 類工程量實體，並匯出帶 SHA-256 摘要的 CSV 清單。

![dsh-ifc-qto 工具卡片](docs/assets/dsh-ifc-qto-tool-card-2026-12-13.png)

## 簡介

`dsh-ifc-qto` 提供 4 個離線文字級 BIM 清點工具（`ifc_unit_check`、`ifc_ingest`、`ifc_qto_summary`、`ifc_export_csv`），讀取本地 `.ifc` 文字檔，檢查 `IfcUnitAssignment` 與長度/面積/體積 `IfcSIUnit` 宣告，統計 14 類構件與 `IfcQuantityLength` / `IfcQuantityArea` / `IfcQuantityVolume` 工程量，標出 0 或負數資料品質問題（`E_IFC_QUANTITY_NON_POSITIVE`），並匯出可核對的 CSV。全程零網路、零模型呼叫，原 `.ifc` 檔唯讀不改。目前處於公開合成範例 `alpha` 階段。

## 快速上手

1. 在 DSH profile 中安裝外掛：

```bash
dsh plugin --profile <profile> add dsh-ifc-qto
```

2. 建置並執行隨附合成範例：

```bash
pnpm install --frozen-lockfile && pnpm build
node samples/quickstart/run.mjs
```

3. 傳入本地 `.ifc` 文字先執行 `ifc_unit_check` 與 `ifc_ingest` 取得 `model_id`，再呼叫 `ifc_qto_summary` 與 `ifc_export_csv`。

![dsh-ifc-qto 快速上手輸出](docs/assets/quickstart.png)

## 核心能力

- **單位宣告核查**：`ifc_unit_check` 檢查 `IfcUnitAssignment` 與長度/面積/體積 `IfcSIUnit`，缺失時回傳 `E_IFC_*UNIT*_MISSING`。
- **14 類構件文字清點**：`ifc_ingest` 辨識 `ISO-10303-21` / `FILE_SCHEMA`，提取 14 類常見建築構件 GUID、名稱與計數，以及 3 類 `IfcQuantity*` 數值。
- **工程量彙總與異常標出**：`ifc_qto_summary` 彙總筆數、合計、最小/最大值，將 0 或負數標為 `E_IFC_QUANTITY_NON_POSITIVE`（不阻斷正常彙總）。
- **內容尋址 CSV 匯出**：`ifc_export_csv` 寫入 `<資料根目錄>/exports/ifc_<sha16>.csv` 並回傳列數與 SHA-256；相同文字重複匯入重用同一 `model_id`。

## 工作原理

![dsh-ifc-qto 工作流程圖](docs/assets/dsh-ifc-qto-flow-v5-light.svg)

本地 `.ifc` 文字進入唯讀的 `ifc_unit_check` 與寫入型的 `ifc_ingest`，以 `ifc_<sha16>` 作為 `model_id` 寫入儲存域 `ifc` 的 `models` 表；後續 `ifc_qto_summary` 與 `ifc_export_csv` 皆依 `model_id` 讀取並產出結果。

## 命令、工具與介面

外掛註冊 4 個工具（R0 唯讀，R1 本地寫入），無獨立 Web UI 或斜線命令：

| 工具名 | 風險級別 | 作用 |
| --- | --- | --- |
| `ifc_unit_check` | R0（唯讀） | 檢查 `IfcUnitAssignment` 及長度/面積/體積 `IfcSIUnit` 宣告 |
| `ifc_ingest` | R1（本地寫入） | 解析 IFC 文字，清點 14 類構件與 3 類工程量並存入 `models` 表，回傳 `model_id` |
| `ifc_qto_summary` | R0（唯讀） | 依 `model_id` 彙總長度/面積/體積統計指標並標出非正數問題 |
| `ifc_export_csv` | R1（本地寫入） | 依 `model_id` 匯出 `exports/ifc_<sha16>.csv`，回傳列數與 SHA-256 |

完整明細見 [docs/configuration.md](docs/configuration.md)。

## 設定

本外掛無 Schemastery `Config` 設定項，可透過環境變數覆寫本地儲存根目錄：

| 環境變數 | 預設值 | 說明 |
| --- | --- | --- |
| `DSH_IFC_HOME` | `$DSH_HOME/storages/dsh-ifc-qto` | 本地資料與 `exports/` 根目錄（皆未設時回退 cwd） |

詳細說明見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純本地離線執行**：零網路請求、零模型呼叫、零遙測；原 `.ifc` 檔唯讀不改，僅寫入儲存域 `ifc` 與 `<資料根目錄>/exports/`。
- **僅文字級清點，不做三維幾何核量**：直接讀取已宣告的 `IfcQuantity*` 實體，不從三維幾何體重算面積或體積。
- **格式與規模限制**：僅支援 UTF-8 編碼的 ISO-10303-21（IFC4）文字檔（建議 ≤ 50 MB）；不支援 RVT、DWG、PDF 或掃描件。目前為 `alpha` 階段，不構成正式報量或結算結論。

## 相容性

Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · License: Apache-2.0

執行期依賴為 `fflate` 與 `zod`；宿主 profile 需提供 `tools` 與 `storageDomain` 服務。

## 擴充與進階

- **造價與進度款前置核對**：匯出 CSV 後可與 `dsh-excel-reconcile` 或 `dsh-progress-payment` 進行工程量或進度款對帳。
- **自訂儲存路徑**：多專案環境可設定 `DSH_IFC_HOME` 隔離各專案 `models` 與匯出檔。

## FAQ

**能從沒有 `IfcQuantity` 的純幾何 IFC 模型算出面積與體積嗎？**
不能。本外掛僅執行文字級實體清點，讀取已寫入的 `IfcQuantityLength` / `IfcQuantityArea` / `IfcQuantityVolume`。

**為何 `ifc_export_csv` 報錯 `E_IFC_UNREADABLE`？**
`ifc_export_csv` 與 `ifc_qto_summary` 僅接受 `ifc_ingest` 回傳的 `model_id`（`ifc_<sha16>`），請先呼叫 `ifc_ingest`。

**出現 `E_IFC_QUANTITY_NON_POSITIVE` 會中斷彙總嗎？**
不會。該編碼標出 0 或負數工程量問題，其餘正常資料仍會完整彙總並匯出。

## 生態與互操作

`dsh-ifc-qto` 可與 `dsh-progress-payment`、`dsh-excel-reconcile`、`dsh-construction-doc-check`、`dsh-deliverables` 協同運作。完整清單見 [docs/family.md](docs/family.md)。

## 開發與授權

```bash
pnpm install
pnpm run check
```

依 [Apache-2.0](LICENSE) 授權條款發布。本外掛為社群作品，與 DeepSeek 官方無關。
