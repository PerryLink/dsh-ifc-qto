# dsh-ifc-qto

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Offline text-level IFC (ISO-10303-21 / IFC4) element inventory and quantity takeoff (QTO) plugin for DeepSeek Harness (DSH). Checks SI unit declarations, inventories 14 building element types and 3 `IfcQuantity*` entity families, flags non-positive data-quality issues, and exports SHA-256-hashed CSVs.

![dsh-ifc-qto tool card](docs/assets/dsh-ifc-qto-tool-card-2026-12-13.png)

## Overview

`dsh-ifc-qto` registers 4 offline tools (`ifc_unit_check`, `ifc_ingest`, `ifc_qto_summary`, `ifc_export_csv`) to parse local `.ifc` text files, verify `IfcUnitAssignment` and length/area/volume `IfcSIUnit` declarations, count 14 element types (walls, slabs, doors, windows, columns, beams, footings, stairs, etc.), aggregate `IfcQuantityLength` / `IfcQuantityArea` / `IfcQuantityVolume` (count, total, min, max), flag zero/negative quantities (`E_IFC_QUANTITY_NON_POSITIVE`), and export CSV takeoffs. Zero network or model calls; input `.ifc` files remain untouched. Currently in `alpha` with public synthetic fixtures.

## Quick Start

1. Install the plugin in your DSH profile:

```bash
dsh plugin --profile <profile> add dsh-ifc-qto
```

2. Build and run the bundled synthetic quickstart (`ifc_unit_check` → `ifc_ingest` → `ifc_qto_summary` → `ifc_export_csv`):

```bash
pnpm install --frozen-lockfile && pnpm build
node samples/quickstart/run.mjs
```

3. Pass local `.ifc` text to `ifc_unit_check` and `ifc_ingest` to obtain a `model_id`, then call `ifc_qto_summary` and `ifc_export_csv`.

![dsh-ifc-qto quickstart output](docs/assets/quickstart.png)

## Core Capabilities

- **SI Unit Declaration Check**: `ifc_unit_check` verifies `IfcUnitAssignment` and length/area/volume `IfcSIUnit` entries, listing any missing units (`E_IFC_*UNIT*_MISSING`).
- **14-Class Element & Quantity Extraction**: `ifc_ingest` validates `ISO-10303-21` / `FILE_SCHEMA`, counts 14 structural/architectural element types with GUIDs and names, and extracts `IfcQuantityLength`, `IfcQuantityArea`, and `IfcQuantityVolume` values.
- **Rollup & Data-Quality Flagging**: `ifc_qto_summary` reports per-measure count, total, min, and max while flagging zero or negative values (`E_IFC_QUANTITY_NON_POSITIVE`) without blocking valid rows.
- **Content-Addressed CSV Export**: `ifc_export_csv` writes type counts and quantity lines to `<data root>/exports/ifc_<sha16>.csv` and returns row count plus CSV SHA-256.

## How It Works

![dsh-ifc-qto workflow diagram](docs/assets/dsh-ifc-qto-flow-v5-light.svg)

Local `.ifc` text feeds both the read-only `ifc_unit_check` validator and the local-write `ifc_ingest` parser, which persists element counts and quantities under `model_id` (`ifc_<sha16>`) in the `ifc` storage domain's `models` table. Downstream `ifc_qto_summary` and `ifc_export_csv` read strictly by `model_id`.

## Commands, Tools & UI

This plugin registers 4 DSH tools (R0 read-only, R1 local write) and no custom Web UI or slash commands:

| Tool | Risk Level | Purpose |
| --- | --- | --- |
| `ifc_unit_check` | R0 (read-only) | Verify `IfcUnitAssignment` and length/area/volume `IfcSIUnit` declarations |
| `ifc_ingest` | R1 (local write) | Parse IFC text, count 14 element types and 3 quantity types, store in `models`, return `model_id` |
| `ifc_qto_summary` | R0 (read-only) | Summarize length/area/volume statistics by `model_id` and list non-positive issues |
| `ifc_export_csv` | R1 (local write) | Export `exports/ifc_<sha16>.csv` by `model_id`, returning row count and SHA-256 |

See [docs/configuration.md](docs/configuration.md) for all 14 element classes, tool parameters, and error codes.

## Configuration

No Schemastery `Config` keys are defined; override the local storage root via environment variable:

| Environment Variable | Default | Description |
| --- | --- | --- |
| `DSH_IFC_HOME` | `$DSH_HOME/storages/dsh-ifc-qto` | Local storage and `exports/` root (falls back to `cwd` if both unset) |

See [docs/configuration.md](docs/configuration.md) for full details.

## Security Boundaries, Permissions & Known Limitations

- **Offline Only**: Zero network calls, zero model calls, zero telemetry; input `.ifc` files are read-only, and writes stay inside the `ifc` storage domain and `<data root>/exports/`.
- **Text-Level Inventory Only**: Extracts explicit `IfcQuantity*` entities without 3D geometric kernel computation; models lacking `IfcQuantity` declarations will not yield computed areas or volumes.
- **Format & Alpha Scope**: Supports single UTF-8 ISO-10303-21 (IFC4) text files (recommended ≤ 50 MB); does not support RVT, DWG, PDF, or scans. Validated on public/synthetic fixtures only and does not replace formal quantity surveying or billing.

## Compatibility

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · License: Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **6,289** (2026-10-31 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-ifc-qto); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

Runtime dependencies: `fflate`, `zod`. Requires host `tools` and `storageDomain` services.

## Extensions & Advanced Usage

- **Cost & Progress Payment Cross-Check**: Export CSV takeoffs with `dsh-ifc-qto` and reconcile them against BOQ or payment schedules using `dsh-excel-reconcile` or `dsh-progress-payment`.
- **Per-Project Isolation**: Set `DSH_IFC_HOME` per construction project to keep `models` tables and CSV exports separated.

## FAQ

**Can this plugin compute area or volume from pure 3D geometry without `IfcQuantity` entities?**
No. It performs text-level entity parsing only and reads explicit `IfcQuantityLength`, `IfcQuantityArea`, and `IfcQuantityVolume` values.

**Why did `ifc_export_csv` return `E_IFC_UNREADABLE`?**
`ifc_export_csv` and `ifc_qto_summary` accept only an ingested `model_id` (`ifc_<sha16>`), not a raw file path. Run `ifc_ingest` first.

**Does `E_IFC_QUANTITY_NON_POSITIVE` abort the takeoff summary?**
No. It surfaces zero or negative quantity anomalies as data-quality issues while summarizing all valid entries.

## Ecosystem & Interoperability

`dsh-ifc-qto` is the BIM quantity takeoff component in PerryLink's DSH construction suite, pairing with `dsh-progress-payment`, `dsh-excel-reconcile`, `dsh-construction-doc-check`, and `dsh-deliverables`. Browse the full catalog in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm run check
```

Released under the [Apache-2.0](LICENSE) license. Community plugin, not affiliated with DeepSeek.

<!-- automd:footer -->
<!-- /automd:footer -->
