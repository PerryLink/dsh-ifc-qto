# dsh-ifc-qto 配置、工具参数与错误码参考

## 环境变量与存储路径

本插件不暴露 Schemastery `Config` 配置项（`cordis.patch.yml` 仅插入加载行），通过环境变量控制数据根目录：

| 环境变量 / 路径 | 默认值 | 说明 |
| --- | --- | --- |
| `DSH_IFC_HOME` | `$DSH_HOME/storages/dsh-ifc-qto`（若均未设则为 cwd） | 本地数据根目录 |
| `DSH_HOME` | 未设置 | 宿主目录，决定默认数据根目录 |
| 导出目录 | `<数据根目录>/exports` | CSV 导出路径，文件名固定为 `ifc_<sha256前16位>.csv` |
| 存储表 | 存储域 `ifc`（v1）的 `models` 表 | 按 `model_id`（`ifc_<sha16>`）保存清点后的构件与工程量记录 |

## 4 个注册工具

| 工具名 | 风险级别 | 主要参数 | 说明 |
| --- | --- | --- | --- |
| `ifc_ingest` | R1（本地写入） | `ifc_text`（必填）、`source_name`（默认 `inline.ifc`） | 解析 ISO-10303-21 / IFC4 文本，清点 14 类构件与 3 类 `IfcQuantity*`，返回 `model_id` |
| `ifc_export_csv` | R1（本地写入） | `model_id`（必填） | 导出构件类型计数与工程量明细 CSV 至 `exports/ifc_<sha16>.csv`，返回行数与 SHA-256 |
| `ifc_qto_summary` | R0（只读） | `model_id`（必填） | 按长度/面积/体积汇总笔数、合计、最小/最大，并标出非正数数据质量问题 |
| `ifc_unit_check` | R0（只读） | `ifc_text`（必填） | 检查 `IfcUnitAssignment` 及长度/面积/体积 `IfcSIUnit` 声明 |

## 支持的 14 类构件与 3 类工程量实体

- **构件实体**：`IFCWALL`、`IFCSLAB`、`IFCDOOR`、`IFCWINDOW`、`IFCCOLUMN`、`IFCBEAM`、`IFCFOOTING`、`IFCSTAIR`、`IFCRAILING`、`IFCRAMP`、`IFCPILE`、`IFCMEMBER`、`IFCPLATE`、`IFCCOVERING`。
- **工程量实体**：`IfcQuantityLength`、`IfcQuantityArea`、`IfcQuantityVolume`。

## 错误码清单

统一格式为 `<一句人话>（E_IFC_*）｜下一步：<动作>`：

| 错误码 | 含义 |
| --- | --- |
| `E_IFC_UNREADABLE` | 文本不符合 IFC 特征、无可统计构件/工程量，或 `model_id` 未入库 |
| `E_IFC_EMPTY` | 输入文件为空（0 字节或仅空白） |
| `E_IFC_EXPORT_FAILED` | CSV 写入失败（权限、只读挂载或磁盘满） |
| `E_IFC_QUANTITY_NON_POSITIVE` | 工程量存在 0 或负数（数据质量提示，不阻断其余汇总） |
| `E_IFC_UNITASSIGNMENT_MISSING` | 缺少 `IfcUnitAssignment` 声明 |
| `E_IFC_LENGTHUNIT_MISSING` / `E_IFC_AREAUNIT_MISSING` / `E_IFC_VOLUMEUNIT_MISSING` | 缺少对应计量类型的 `IfcSIUnit` 声明 |
