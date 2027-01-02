# dsh-ifc-qto

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Offline-Plugin für textbasierte IFC-Bauteilinventur (ISO-10303-21 / IFC4) und Mengenermittlung (QTO) in DeepSeek Harness (DSH). Prüft SI-Einheitendeklarationen, inventarisiert 14 Bauteilklassen und 3 `IfcQuantity*`-Typen, markiert nicht-positive Datenqualitätsprobleme und exportiert SHA-256-gehashte CSVs.

![dsh-ifc-qto Tool-Karte](docs/assets/dsh-ifc-qto-tool-card-2026-12-13.png)

## Überblick

`dsh-ifc-qto` registriert 4 Offline-Tools (`ifc_unit_check`, `ifc_ingest`, `ifc_qto_summary`, `ifc_export_csv`), um lokale `.ifc`-Textdateien zu parsen, `IfcUnitAssignment` sowie Längen-/Flächen-/Volumen-`IfcSIUnit`-Deklarationen zu prüfen, 14 Bauteilklassen zu zählen, `IfcQuantityLength` / `IfcQuantityArea` / `IfcQuantityVolume` zu aggregieren, Null-/Negativmengen (`E_IFC_QUANTITY_NON_POSITIVE`) zu melden und CSV-Auszüge zu exportieren. Keine Netzwerk- oder Modellaufrufe; Eingabedateien bleiben unverändert. Derzeit im `alpha`-Stadium mit öffentlichen synthetischen Beispieldaten.

## Schnellstart

1. Plugin im DSH-Profil installieren:

```bash
dsh plugin --profile <profile> add dsh-ifc-qto
```

2. Bauen und das mitgelieferte synthetische Beispiel ausführen:

```bash
pnpm install --frozen-lockfile && pnpm build
node samples/quickstart/run.mjs
```

3. Lokalen `.ifc`-Text an `ifc_unit_check` und `ifc_ingest` übergeben, um eine `model_id` zu erhalten, und anschließend `ifc_qto_summary` sowie `ifc_export_csv` aufrufen.

![dsh-ifc-qto Schnellstart-Ausgabe](docs/assets/quickstart.png)

## Kernfunktionen

- **SI-Einheitenprüfung**: `ifc_unit_check` prüft `IfcUnitAssignment` und Längen-/Flächen-/Volumen-`IfcSIUnit` und listet fehlende Einheiten (`E_IFC_*UNIT*_MISSING`).
- **14 Bauteilklassen & Mengenextraktion**: `ifc_ingest` prüft `ISO-10303-21` / `FILE_SCHEMA`, zählt 14 Bauteilklassen inkl. GUID/Name und liest `IfcQuantityLength`, `IfcQuantityArea` und `IfcQuantityVolume`.
- **Summierung & Qualitätsprüfung**: `ifc_qto_summary` liefert Anzahl, Summe, Min und Max je Messgröße und markiert Null-/Negativwerte (`E_IFC_QUANTITY_NON_POSITIVE`), ohne gültige Zeilen zu blockieren.
- **Inhaltsadressierter CSV-Export**: `ifc_export_csv` schreibt `<Datenwurzel>/exports/ifc_<sha16>.csv` und gibt Zeilenanzahl sowie CSV-SHA-256 zurück.

## Funktionsweise

![dsh-ifc-qto Ablaufdiagramm](docs/assets/dsh-ifc-qto-flow-v5-light.svg)

Lokaler `.ifc`-Text wird von `ifc_unit_check` (lesend) geprüft und von `ifc_ingest` (lokal schreibend) unter `model_id` (`ifc_<sha16>`) in der Tabelle `models` der Domäne `ifc` gespeichert. `ifc_qto_summary` und `ifc_export_csv` lesen strikt über `model_id`.

## Befehle, Tools & Oberfläche

Das Plugin registriert 4 DSH-Tools (R0 nur lesend, R1 lokal schreibend) ohne eigene Web-UI oder Slash-Befehle:

| Tool | Risikostufe | Zweck |
| --- | --- | --- |
| `ifc_unit_check` | R0 (nur lesend) | `IfcUnitAssignment` und Längen-/Flächen-/Volumen-`IfcSIUnit` prüfen |
| `ifc_ingest` | R1 (lokal schreibend) | IFC-Text parsen, 14 Bauteilklassen & 3 Mengentypen in `models` speichern, `model_id` zurückgeben |
| `ifc_qto_summary` | R0 (nur lesend) | Längen-/Flächen-/Volumenstatistiken per `model_id` summieren und Probleme listen |
| `ifc_export_csv` | R1 (lokal schreibend) | `exports/ifc_<sha16>.csv` per `model_id` exportieren inkl. Zeilenzahl und SHA-256 |

Alle 14 Bauteilklassen, Parameter und Fehlercodes siehe [docs/configuration.md](docs/configuration.md).

## Konfiguration

Keine Schemastery-`Config`-Schlüssel; das lokale Datenverzeichnis kann per Umgebungsvariable gesetzt werden:

| Umgebungsvariable | Standard | Beschreibung |
| --- | --- | --- |
| `DSH_IFC_HOME` | `$DSH_HOME/storages/dsh-ifc-qto` | Lokales Daten- und `exports/`-Stammverzeichnis (sonst `cwd`) |

Siehe [docs/configuration.md](docs/configuration.md) für Details.

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Rein offline**: Keine Netzwerkanfragen, Modellaufrufe oder Telemetrie; `.ifc`-Eingabedateien sind schreibgeschützt, Schreibzugriffe bleiben in `ifc` und `<Datenwurzel>/exports/`.
- **Nur textbasierte Inventur**: Liest explizite `IfcQuantity*`-Entitäten ohne 3D-Geometriekern-Berechnung; Modelle ohne `IfcQuantity` liefern keine neu berechneten Flächen oder Volumina.
- **Format- & Alpha-Umfang**: Unterstützt einzelne UTF-8-ISO-10303-21-(IFC4)-Textdateien (empfohlen ≤ 50 MB); kein RVT, DWG, PDF oder Scan. Nur mit öffentlichen synthetischen Daten validiert und ersetzt keine formelle Mengenermittlung oder Abrechnung.

## Kompatibilität

Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0` (angepasst an `0.4.1-alpha.1` PTC-Standardmodus) · License: Apache-2.0

Laufzeitabhängigkeiten: `fflate`, `zod`. Erfordert die Host-Dienste `tools` und `storageDomain`.

## Erweiterungen & Fortgeschrittene Nutzung

- **LV- & Abschlagsabgleich**: CSV-Export erstellen und anschließend mit `dsh-excel-reconcile` oder `dsh-progress-payment` gegen Leistungsverzeichnis oder Abschlagsrechnungen abgleichen.
- **Projekttrennung**: `DSH_IFC_HOME` pro Bauprojekt setzen, um `models`-Tabellen und CSV-Exporte zu isolieren.

## FAQ

**Kann das Plugin Flächen oder Volumina aus reiner 3D-Geometrie ohne `IfcQuantity` berechnen?**
Nein. Es führt nur textbasiertes Entitäts-Parsing durch und liest explizite `IfcQuantityLength`-, `IfcQuantityArea`- und `IfcQuantityVolume`-Werte.

**Warum meldet `ifc_export_csv` den Fehler `E_IFC_UNREADABLE`?**
`ifc_export_csv` und `ifc_qto_summary` akzeptieren nur eine eingelesene `model_id` (`ifc_<sha16>`), keinen Dateipfad. Bitte zuerst `ifc_ingest` ausführen.

**Bricht `E_IFC_QUANTITY_NON_POSITIVE` die gesamte Mengenermittlung ab?**
Nein. Null- oder Negativmengen werden als Qualitätsprobleme ausgewiesen, während alle gültigen Zeilen vollständig summiert werden.

## Ökosystem & Interoperabilität

`dsh-ifc-qto` gehört zur PerryLink-DSH-Bausuite und arbeitet mit `dsh-progress-payment`, `dsh-excel-reconcile`, `dsh-construction-doc-check` und `dsh-deliverables` zusammen. Katalog unter [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run check
```

Veröffentlicht unter der [Apache-2.0](LICENSE)-Lizenz. Community-Plugin, nicht mit DeepSeek verbunden.
