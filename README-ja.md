# dsh-ifc-qto

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness（DSH）向けの完全オフライン IFC（ISO-10303-21 / IFC4）テキストレベル部材集計・数量積算（QTO）プラグイン。SI 単位宣言を検証し、14 種類の建築要素と 3 種類の `IfcQuantity*` 数量を集計、非正の数量異常を検出し、SHA-256 ハッシュ付き CSV を出力します。

![dsh-ifc-qto ツールカード](docs/assets/dsh-ifc-qto-tool-card-2026-12-13.png)

## 概要

`dsh-ifc-qto` は 4 つのオフラインツール（`ifc_unit_check`、`ifc_ingest`、`ifc_qto_summary`、`ifc_export_csv`）を登録し、ローカル `.ifc` テキストを解析して `IfcUnitAssignment` および長さ／面積／体積の `IfcSIUnit` 宣言を検証、14 種類の要素と `IfcQuantityLength` / `IfcQuantityArea` / `IfcQuantityVolume` を集計し、0 または負の数量（`E_IFC_QUANTITY_NON_POSITIVE`）を報告して CSV を出力します。ネットワーク通信・モデル呼び出しはゼロで、元ファイルは変更されません。現在は公開合成サンプルによる `alpha` 段階です。

## クイックスタート

1. DSH プロファイルにプラグインをインストールします：

```bash
dsh plugin --profile <profile> add dsh-ifc-qto
```

2. ビルドして同梱の合成サンプルを実行します：

```bash
pnpm install --frozen-lockfile && pnpm build
node samples/quickstart/run.mjs
```

3. ローカル `.ifc` テキストに対して `ifc_unit_check` と `ifc_ingest` を実行して `model_id` を取得し、`ifc_qto_summary` と `ifc_export_csv` を呼び出します。

![dsh-ifc-qto クイックスタート出力](docs/assets/quickstart.png)

## 主な機能

- **SI 単位宣言チェック**：`ifc_unit_check` が `IfcUnitAssignment` と長さ／面積／体積の `IfcSIUnit` を検証し、不足単位を `E_IFC_*UNIT*_MISSING` で返します。
- **14 要素・3 数量のテキスト抽出**：`ifc_ingest` が `ISO-10303-21` / `FILE_SCHEMA` を検証し、14 種類の要素の GUID・名称・件数と `IfcQuantity*` 値を抽出します。
- **数量集計と品質フラグ**：`ifc_qto_summary` が件数・合計・最小／最大を集計し、0 や負値を `E_IFC_QUANTITY_NON_POSITIVE` として報告します（正常行の集計は継続）。
- **コンテンツアドレス CSV 出力**：`ifc_export_csv` が `<データルート>/exports/ifc_<sha16>.csv` に書き出し、行数と CSV SHA-256 を返します。

## 動作の仕組み

![dsh-ifc-qto ワークフロー図](docs/assets/dsh-ifc-qto-flow-v5-light.svg)

ローカル `.ifc` テキストを `ifc_unit_check` と `ifc_ingest` に渡し、`ifc_<sha16>` を `model_id` としてストレージドメイン `ifc` の `models` テーブルに保存します。後続の `ifc_qto_summary` と `ifc_export_csv` は `model_id` 指定で読み出します。

## コマンド・ツール・UI

4 つの DSH ツール（R0 読み取り専用、R1 ローカル書き込み）を登録します。独自 Web UI やスラッシュコマンドはありません：

| ツール | リスクレベル | 役割 |
| --- | --- | --- |
| `ifc_unit_check` | R0（読み取り専用） | `IfcUnitAssignment` および長さ／面積／体積 `IfcSIUnit` 宣言を検証 |
| `ifc_ingest` | R1（ローカル書き込み） | IFC テキストを解析し 14 要素と 3 数量を `models` に保存、`model_id` を返却 |
| `ifc_qto_summary` | R0（読み取り専用） | `model_id` ごとに長さ／面積／体積統計と非正数問題を出力 |
| `ifc_export_csv` | R1（ローカル書き込み） | `model_id` から `exports/ifc_<sha16>.csv` を出力し行数と SHA-256 を返却 |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

Schemastery `Config` キーはなく、環境変数で保存先ルートを変更できます：

| 環境変数 | デフォルト | 説明 |
| --- | --- | --- |
| `DSH_IFC_HOME` | `$DSH_HOME/storages/dsh-ifc-qto` | ローカルデータと `exports/` のルート（未設定時は `cwd`） |

詳細は [docs/configuration.md](docs/configuration.md) をご覧ください。

## セキュリティ境界・権限・既知の制限

- **完全オフライン実行**：ネットワーク通信・モデル呼び出し・テレメトリはゼロ。元 `.ifc` ファイルは読み取り専用で、書き込み先は `ifc` ドメインと `<データルート>/exports/` のみです。
- **テキストレベル集計のみ**：明示された `IfcQuantity*` エンティティのみを抽出し、3D ジオメトリからの面積・体積再計算は行いません。
- **形式と Alpha 範囲**：UTF-8 の ISO-10303-21（IFC4）単一ファイル（推奨 ≤ 50 MB）に対応し、RVT・DWG・PDF・スキャンには非対応です。公開合成サンプル向けの `alpha` ツールであり、正式な積算・精算の代替にはなりません。

## 互換性

Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · License: Apache-2.0

ランタイム依存は `fflate` と `zod` です。ホストプロファイルに `tools` と `storageDomain` サービスが必要です。

## 拡張と応用

- **積算・出来高照合の前処理**：出力 CSV を `dsh-excel-reconcile` や `dsh-progress-payment` で内訳書や出来高台帳と突合できます。
- **プロジェクト別分離**：`DSH_IFC_HOME` をプロジェクト単位で切り替えて `models` と CSV を分離できます。

## FAQ

**`IfcQuantity` が含まれない純粋な 3D 形状 IFC から面積や体積を算出できますか？**
いいえ。テキストレベルのエンティティ解析のみを行い、明示された `IfcQuantityLength` / `IfcQuantityArea` / `IfcQuantityVolume` を読み取ります。

**`ifc_export_csv` で `E_IFC_UNREADABLE` になるのはなぜですか？**
`ifc_export_csv` と `ifc_qto_summary` はファイルパスではなく `ifc_ingest` が返す `model_id`（`ifc_<sha16>`）を受け付けます。先に `ifc_ingest` を実行してください。

**`E_IFC_QUANTITY_NON_POSITIVE` が出ると集計全体が止まりますか？**
いいえ。0 または負の数量異常を品質問題として報告しつつ、正常な行はすべて集計・出力されます。

## エコシステムと相互運用

`dsh-ifc-qto` は PerryLink DSH 建設スイートの一部で、`dsh-progress-payment`、`dsh-excel-reconcile`、`dsh-construction-doc-check`、`dsh-deliverables` と連携できます。一覧は [docs/family.md](docs/family.md) をご覧ください。

## 開発とライセンス

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスで公開されています。本プラグインはコミュニティ製であり、DeepSeek 公式とは無関係です。
