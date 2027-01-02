# IFC 工程量清单

把本地 IFC（ISO-10303-21 / IFC4）模型文本清点成可核对的构件清单和工程量 CSV——纯本地离线运行，零网络、零模型调用，自动校验 SI 单位声明、统计 14 类构件与 3 类工程量并标出非正数异常。

![dsh-ifc-qto 快速上手输出](assets/quickstart.png)

## 适用场景

- 造价、BIM 与施工审计团队在收到 IFC4 文本模型后，快速核查单位声明是否完整并提取 14 类建筑构件计数。
- 需要在对接招标清单或进度款对账前，按长度、面积、体积汇总工程量并定位 0 或负数异常项（`E_IFC_QUANTITY_NON_POSITIVE`）。
- 希望在完全离线、不修改原 `.ifc` 文件的前提下，导出带 SHA-256 摘要的可复核 CSV 清单。

## 核心能力

- **SI 单位声明核查**：`ifc_unit_check` 检查 `IfcUnitAssignment` 及长度、面积、体积三类 `IfcSIUnit`，缺失时返回明确错误码（`E_IFC_*UNIT*_MISSING`）。
- **14 类构件文本清点**：`ifc_ingest` 识别 `ISO-10303-21` / `FILE_SCHEMA`，清点墙、板、门、窗、柱、梁、基础、楼梯等 14 类构件（含 GUID 与名称）及 `IfcQuantityLength` / `IfcQuantityArea` / `IfcQuantityVolume`。
- **工程量汇总与异常标出**：`ifc_qto_summary` 按长度、面积、体积汇总笔数、合计、最小/最大值，自动标出 0 或负数工程量（不阻断正常汇总）。
- **内容寻址 CSV 导出**：`ifc_export_csv` 输出 `<数据根目录>/exports/ifc_<sha16>.csv` 并返回行数与 CSV SHA-256，重复导入相同文本复用同一 `model_id`。

![dsh-ifc-qto 工作流程图](assets/dsh-ifc-qto-flow-v5-light.svg)

## 装完后第一句试试

> 帮我从自带样例的模型里提取构件和工程量，看看单位声明全不全，再按类别汇总并导出一份 CSV。

（随包自带样例：`samples/quickstart/input/sample-building.ifc`，零准备即可验证。）

## 安全与边界

- **100% 本地离线**：零网络请求、零模型调用、零遥测；原始 `.ifc` 文件只读不改，仅写入存储域 `ifc` 与 `<数据根目录>/exports/`。
- **仅文本级清点，不做三维几何核量**：直接提取文件中已声明的 `IfcQuantity*` 实体，不从三维几何体重新推算面积或体积。
- **格式与阶段声明**：支持单份 UTF-8 编码的 ISO-10303-21（IFC4）文本文件（建议 ≤ 50 MB），不支持 RVT、DWG、PDF 或扫描件；当前处于公开合成样例 `alpha` 阶段，不构成正式报量或结算结论。
