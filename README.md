# dsh-ifc-qto

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DeepSeek Harness（DSH）的纯本地 IFC（ISO-10303-21 / IFC4）文本级构件清点与工程量（QTO）汇总插件，自动校验 SI 单位声明、清点 14 类建筑构件与 3 类工程量实体，并导出带 SHA-256 摘要的 CSV 清单。

![dsh-ifc-qto 工具卡片](docs/assets/dsh-ifc-qto-tool-card-2026-12-13.png)

## 简介

`dsh-ifc-qto` 提供 4 个离线文本级 BIM 清点工具（`ifc_unit_check`、`ifc_ingest`、`ifc_qto_summary`、`ifc_export_csv`），读取本地 `.ifc` 文本文件，检查 `IfcUnitAssignment` 与长度/面积/体积的 `IfcSIUnit` 单位声明，统计 14 类构件实体（墙、板、门、窗、柱、梁、基础、楼梯等）及 `IfcQuantityLength` / `IfcQuantityArea` / `IfcQuantityVolume` 工程量，按计量类型汇总笔数、合计、最小/最大值，标出 0 或负数的数据质量问题（`E_IFC_QUANTITY_NON_POSITIVE`），并导出可核对的 CSV。全程零网络、零模型调用，原 `.ifc` 文件只读不改。当前处于公开合成样例 `alpha` 阶段。

## 快速上手

1. 在 DSH profile 中安装插件：

```bash
dsh plugin --profile <profile> add dsh-ifc-qto
```

2. 构建并运行随包合成样例（依次调用 `ifc_unit_check` → `ifc_ingest` → `ifc_qto_summary` → `ifc_export_csv`）：

```bash
pnpm install --frozen-lockfile && pnpm build
node samples/quickstart/run.mjs
```

3. 装完后第一句试试：在会话中传入本地 `.ifc` 文本，先执行 `ifc_unit_check` 与 `ifc_ingest` 拿到 `model_id`，再调用 `ifc_qto_summary` 与 `ifc_export_csv`。

![dsh-ifc-qto 快速上手输出](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **单位声明核查**：`ifc_unit_check` 检查 `IfcUnitAssignment` 及长度、面积、体积三类 `IfcSIUnit`，缺失时返回明确的 `E_IFC_*UNIT*_MISSING` 列表。
- **14 类构件文本清点**：`ifc_ingest` 识别 `ISO-10303-21` / `FILE_SCHEMA`，提取 14 类常见建筑构件的 GUID、名称与类型计数，并提取 `IfcQuantityLength` / `IfcQuantityArea` / `IfcQuantityVolume` 数值。
- **工程量汇总与异常标出**：`ifc_qto_summary` 按长度、面积、体积汇总笔数、合计、最小/最大值，自动将 0 或负数工程量标为 `E_IFC_QUANTITY_NON_POSITIVE`（不阻断其余正常汇总）。
- **内容寻址 CSV 导出**：`ifc_export_csv` 将类型计数与工程量明细写入 `<数据根目录>/exports/ifc_<sha16>.csv` 并返回行数与 CSV SHA-256；相同文本重复导入复用同一 `model_id`。

## 工作原理

![dsh-ifc-qto 工作流程图](docs/assets/dsh-ifc-qto-flow-v5-light.svg)

本地 `.ifc` 文本分别进入只读的 `ifc_unit_check`（校验三项 SI 单位声明）与写入型的 `ifc_ingest`（清点 14 类构件与 3 类工程量并以 `ifc_<sha16>` 作为 `model_id` 持久化至存储域 `ifc` 的 `models` 表）；随后 `ifc_qto_summary` 与 `ifc_export_csv` 按 `model_id` 读取已入库模型，产出汇总指标、非正数质量告警与带哈希的 CSV 清单。

## 命令、工具与界面

插件注册 4 个工具（R0 只读，R1 本地写入），无独立 Web UI 或斜杠命令：

| 工具名 | 风险级别 | 作用 |
| --- | --- | --- |
| `ifc_unit_check` | R0（只读） | 检查 `IfcUnitAssignment` 及长度/面积/体积 `IfcSIUnit` 声明 |
| `ifc_ingest` | R1（本地写入） | 解析 IFC 文本，清点 14 类构件与 3 类工程量并存入 `models` 表，返回 `model_id` |
| `ifc_qto_summary` | R0（只读） | 按 `model_id` 汇总长度/面积/体积统计指标并标出非正数质量问题 |
| `ifc_export_csv` | R1（本地写入） | 按 `model_id` 导出 `exports/ifc_<sha16>.csv`，返回行数与 SHA-256 |

完整 14 类构件列表、工具参数与错误码清单见 [docs/configuration.md](docs/configuration.md)。

## 配置

本插件无 Schemastery `Config` 配置项，可通过环境变量覆盖本地存储与导出根目录：

| 环境变量 | 默认值 | 说明 |
| --- | --- | --- |
| `DSH_IFC_HOME` | `$DSH_HOME/storages/dsh-ifc-qto` | 本地数据与 `exports/` 根目录（均未设时回退 cwd） |

详细参数、存储表说明与错误码见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯本地离线执行**：零网络请求、零模型调用、零遥测；原始 `.ifc` 文件只读不改，仅写存储域 `ifc` 与 `<数据根目录>/exports/`。
- **仅文本级清点，不做三维几何核量**：直接读取文件中已声明的 `IfcQuantity*` 实体，不从三维几何体重新推算面积或体积；若模型未导出 `IfcQuantity`，则无法统计对应工程量。
- **格式与规模限制**：仅支持 UTF-8 编码的 ISO-10303-21（IFC4）文本文件（单文件建议 ≤ 50 MB，一次处理一份）；不支持 RVT、DWG、PDF 或扫描件。处于公开合成样例 `alpha` 阶段，不构成正式报量或结算结论。

## 兼容性

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · License: Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**6,289**（2026-10-31 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-ifc-qto)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

运行期依赖为 `fflate` 与 `zod`；宿主 profile 需提供 `tools` 与 `storageDomain` 服务。

## 扩展与进阶

- **造价与进度款前置核对**：先用 `dsh-ifc-qto` 导出构件与工程量 CSV，再通过 `dsh-excel-reconcile` 或 `dsh-progress-payment` 与招标工程量清单或进度款台账对账。
- **自定义存储路径**：在多项目 BIM 环境中设置 `DSH_IFC_HOME` 隔离各项目的 `models` 索引与导出 CSV。

## FAQ

**插件能从没有 `IfcQuantity` 的纯几何 IFC 模型里算出面积和体积吗？**
不能。本插件只执行文本级实体清点，提取模型中已写入的 `IfcQuantityLength` / `IfcQuantityArea` / `IfcQuantityVolume`，不做三维几何内核算量。

**为什么 `ifc_export_csv` 报错 `E_IFC_UNREADABLE`？**
`ifc_export_csv` 与 `ifc_qto_summary` 只接受 `ifc_ingest` 返回并已入库的 `model_id`（形如 `ifc_<sha16>`），不直接接受本地文件路径。请先调用 `ifc_ingest`。

**出现 `E_IFC_QUANTITY_NON_POSITIVE` 会中断整个汇总吗？**
不会。该编码用于标出值为 0 或负数的工程量数据质量问题，其余正常工程量仍会完整汇总并导出。

## 生态与互操作

`dsh-ifc-qto` 是 PerryLink DSH 工程造价与建设合规套件中的 BIM 清点组件，可与 `dsh-progress-payment`、`dsh-excel-reconcile`、`dsh-construction-doc-check`、`dsh-deliverables` 协同工作。完整插件清单见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可证发布。本插件为社区作品，与 DeepSeek 官方无关。

<!-- automd:footer -->
<!-- /automd:footer -->
