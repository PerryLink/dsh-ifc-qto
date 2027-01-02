# IFC Quantity Takeoff

Turn a local IFC (ISO-10303-21 / IFC4) text model into a checkable element inventory and quantity takeoff CSV — 100% offline with zero network or model calls, verifying SI unit declarations, counting 14 element classes and 3 `IfcQuantity*` types, and flagging non-positive anomalies.

![dsh-ifc-qto quickstart output](assets/quickstart.png)

## Who It Is For

- Cost engineering, BIM, and construction audit teams who need to validate SI unit declarations and inventory 14 building element types from IFC4 text models.
- Analysts summarizing length, area, and volume quantities and flagging zero/negative data-quality issues (`E_IFC_QUANTITY_NON_POSITIVE`) before BOQ or payment reconciliation.
- Teams needing SHA-256-hashed CSV takeoffs locally without modifying original `.ifc` files.

## Key Capabilities

- **SI Unit Declaration Check**: `ifc_unit_check` verifies `IfcUnitAssignment` and length/area/volume `IfcSIUnit` entries, listing any missing units (`E_IFC_*UNIT*_MISSING`).
- **14-Class Element & Quantity Extraction**: `ifc_ingest` validates `ISO-10303-21` / `FILE_SCHEMA`, counts 14 element classes (walls, slabs, doors, windows, columns, beams, footings, stairs, etc.) with GUIDs/names, and extracts `IfcQuantityLength`, `IfcQuantityArea`, and `IfcQuantityVolume`.
- **Rollup & Anomaly Flagging**: `ifc_qto_summary` aggregates count, total, min, and max per measure while flagging zero or negative quantities without blocking valid rows.
- **Content-Addressed CSV Export**: `ifc_export_csv` writes `<data root>/exports/ifc_<sha16>.csv` and returns row count plus CSV SHA-256; identical inputs reuse the same `model_id`.

![dsh-ifc-qto workflow diagram](assets/dsh-ifc-qto-flow-v5-light.svg)

## Try This First After Install

> Extract elements and quantities from the bundled sample model, check whether SI unit declarations are complete, summarize by category, and export a CSV.

*(Bundled sample: `samples/quickstart/input/sample-building.ifc`, ready to run out of the box.)*

## Safety & Scope Boundaries

- **100% Offline Local Execution**: Zero network requests, zero model calls, zero telemetry; input `.ifc` files stay read-only and writes remain in the `ifc` storage domain and `<data root>/exports/`.
- **Text-Level Inventory Only**: Reads explicit `IfcQuantity*` entities without 3D geometric kernel recomputation; models without `IfcQuantity` declarations will not yield computed areas or volumes.
- **Format & Alpha Scope**: Supports single UTF-8 ISO-10303-21 (IFC4) text files (recommended ≤ 50 MB); does not support RVT, DWG, PDF, or scans. Validated on public synthetic fixtures only and does not replace formal quantity surveying or billing.
