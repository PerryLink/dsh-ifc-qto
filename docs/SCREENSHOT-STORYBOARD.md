# dsh-ifc-qto 市场截图分镜（Screenshot Storyboard）

| 序号 | 画面主题 | 对应资产 | 画面重点 |
| --- | --- | --- | --- |
| 1 | 快速上手首图 | `docs/assets/quickstart.png` | 展示随包样例 `sample-building.ifc` 的单位核查、14 类构件清点、工程量汇总与 CSV 导出摘要 |
| 2 | 4 工具能力总览卡片 | `docs/assets/dsh-ifc-qto-tool-card-2026-12-13.png` | 展示 `ifc_unit_check`、`ifc_ingest`、`ifc_qto_summary`、`ifc_export_csv` 与 R0/R1 权限边界 |
| 3 | 文本级清点流程图 | `docs/assets/dsh-ifc-qto-flow-v5-light.svg` | 展示本地 `.ifc` 文本入库 `ifc_<sha16>`、汇总告警与带哈希 CSV 导出的全离线流程 |
| 4 | 交互演示动图 | `docs/assets/dsh-ifc-qto-demo.gif` | 展示单次对话完成单位检查、非正数工程量告警识别与 CSV 落盘 |

## 脱敏与合规要求

- 截图与样例仅使用随包公开合成模型（`samples/quickstart/input/sample-building.ifc`），不含真实工程图纸、项目名称或敏感造价信息。
- 明确保留「仅文本级实体清点、不做三维几何核量」与 `alpha` 阶段非正式报量/结算声明。
