# dsh-ifc-qto

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Complemento sin conexión de inventario de elementos y medición de cantidades (QTO) a nivel de texto para IFC (ISO-10303-21 / IFC4) en DeepSeek Harness (DSH). Comprueba declaraciones de unidades SI, inventaría 14 tipos de elementos constructivos y 3 familias de entidades `IfcQuantity*`, marca problemas de calidad de datos no positivos y exporta archivos CSV con hash SHA-256.

![dsh-ifc-qto tool card](docs/assets/dsh-ifc-qto-tool-card-2026-12-13.png)

## Descripción general

`dsh-ifc-qto` registra 4 herramientas sin conexión (`ifc_unit_check`, `ifc_ingest`, `ifc_qto_summary`, `ifc_export_csv`) para analizar archivos locales de texto `.ifc`, verificar `IfcUnitAssignment` y las declaraciones `IfcSIUnit` de longitud/área/volumen, contar 14 tipos de elementos (muros, losas, puertas, ventanas, columnas, vigas, zapatas, escaleras, etc.), agregar `IfcQuantityLength` / `IfcQuantityArea` / `IfcQuantityVolume` (conteo, total, mínimo, máximo), marcar cantidades cero o negativas (`E_IFC_QUANTITY_NON_POSITIVE`) y exportar mediciones en CSV. Cero llamadas de red o de modelo; los archivos `.ifc` de entrada permanecen intactos. Actualmente en `alpha` con datos sintéticos públicos.

## Inicio rápido

1. Instala el complemento en tu perfil de DSH:

```bash
dsh plugin --profile <profile> add dsh-ifc-qto
```

2. Compila y ejecuta el inicio rápido sintético incluido (`ifc_unit_check` → `ifc_ingest` → `ifc_qto_summary` → `ifc_export_csv`):

```bash
pnpm install --frozen-lockfile && pnpm build
node samples/quickstart/run.mjs
```

3. Pasa texto `.ifc` local a `ifc_unit_check` y `ifc_ingest` para obtener un `model_id`, luego llama a `ifc_qto_summary` y `ifc_export_csv`.

![dsh-ifc-qto quickstart output](docs/assets/quickstart.png)

## Capacidades principales

- **Verificación de declaraciones de unidades SI**: `ifc_unit_check` verifica `IfcUnitAssignment` y las entradas `IfcSIUnit` de longitud/área/volumen, listando cualquier unidad faltante (`E_IFC_*UNIT*_MISSING`).
- **Extracción de 14 clases de elementos y cantidades**: `ifc_ingest` valida `ISO-10303-21` / `FILE_SCHEMA`, cuenta 14 tipos de elementos estructurales/arquitectónicos con GUIDs y nombres, y extrae valores de `IfcQuantityLength`, `IfcQuantityArea` e `IfcQuantityVolume`.
- **Resumen y detección de problemas de calidad**: `ifc_qto_summary` informa conteo, total, mínimo y máximo por medida mientras marca valores cero o negativos (`E_IFC_QUANTITY_NON_POSITIVE`) sin bloquear las filas válidas.
- **Exportación CSV con direccionamiento por contenido**: `ifc_export_csv` escribe conteos de tipos y líneas de cantidades en `<data root>/exports/ifc_<sha16>.csv` y devuelve el conteo de filas más el SHA-256 del CSV.

## Cómo funciona

![dsh-ifc-qto workflow diagram](docs/assets/dsh-ifc-qto-flow-v5-light.svg)

El texto `.ifc` local alimenta tanto al validador de solo lectura `ifc_unit_check` como al analizador de escritura local `ifc_ingest`, que persiste los conteos de elementos y cantidades bajo `model_id` (`ifc_<sha16>`) en la tabla `models` del dominio de almacenamiento `ifc`. Las herramientas posteriores `ifc_qto_summary` e `ifc_export_csv` leen estrictamente por `model_id`.

## Comandos, herramientas e interfaz

Este complemento registra 4 herramientas DSH (R0 solo lectura, R1 escritura local) y no incluye interfaz web personalizada ni comandos slash:

| Herramienta | Nivel de riesgo | Propósito |
| --- | --- | --- |
| `ifc_unit_check` | R0 (solo lectura) | Verificar `IfcUnitAssignment` y declaraciones `IfcSIUnit` de longitud/área/volumen |
| `ifc_ingest` | R1 (escritura local) | Analizar texto IFC, contar 14 tipos de elementos y 3 tipos de cantidades, almacenar en `models` y devolver `model_id` |
| `ifc_qto_summary` | R0 (solo lectura) | Resumir estadísticas de longitud/área/volumen por `model_id` y listar incidencias no positivas |
| `ifc_export_csv` | R1 (escritura local) | Exportar `exports/ifc_<sha16>.csv` por `model_id`, devolviendo conteo de filas y SHA-256 |

Consulta [docs/configuration.md](docs/configuration.md) para ver las 14 clases de elementos, parámetros de herramientas y códigos de error.

## Configuración

No se definen claves de `Config` de Schemastery; puedes anular la raíz de almacenamiento local mediante variable de entorno:

| Variable de entorno | Valor por defecto | Descripción |
| --- | --- | --- |
| `DSH_IFC_HOME` | `$DSH_HOME/storages/dsh-ifc-qto` | Raíz de almacenamiento local y de `exports/` (usa `cwd` si ambas no están definidas) |

Consulta [docs/configuration.md](docs/configuration.md) para todos los detalles.

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo sin conexión**: Cero llamadas de red, cero llamadas de modelo, cero telemetría; los archivos `.ifc` de entrada son de solo lectura y las escrituras permanecen dentro del dominio de almacenamiento `ifc` y `<data root>/exports/`.
- **Solo inventario a nivel de texto**: Extrae entidades explícitas `IfcQuantity*` sin cálculo de núcleo geométrico 3D; los modelos sin declaraciones `IfcQuantity` no generarán áreas o volúmenes calculados.
- **Formato y alcance Alpha**: Admite archivos de texto individuales UTF-8 ISO-10303-21 (IFC4) (recomendado ≤ 50 MB); no admite RVT, DWG, PDF ni escaneos. Validado solo con datos públicos/sintéticos y no sustituye mediciones de obra ni facturación formal.

## Compatibilidad

<!-- automd:compat -->
Node >=24.9.0 <25 | DSH >=0.4.0-rc.1 <0.5.0-0 | License: Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **6,289** (2026-10-31 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-ifc-qto); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

Dependencias en tiempo de ejecución: `fflate`, `zod`. Requiere los servicios del host `tools` y `storageDomain`.

## Extensiones y uso avanzado

- **Cruce de costos y certificaciones de avance**: Exporta mediciones CSV con `dsh-ifc-qto` y concílialas contra presupuestos (BOQ) o cronogramas de pago usando `dsh-excel-reconcile` o `dsh-progress-payment`.
- **Aislamiento por proyecto**: Define `DSH_IFC_HOME` por proyecto de construcción para mantener separadas las tablas `models` y las exportaciones CSV.

## Preguntas frecuentes

**¿Puede este complemento calcular área o volumen a partir de geometría 3D pura sin entidades `IfcQuantity`?**
No. Realiza únicamente análisis de entidades a nivel de texto y lee valores explícitos de `IfcQuantityLength`, `IfcQuantityArea` e `IfcQuantityVolume`.

**¿Por qué devolvió `ifc_export_csv` el error `E_IFC_UNREADABLE`?**
`ifc_export_csv` e `ifc_qto_summary` aceptan solo un `model_id` ingerido (`ifc_<sha16>`), no una ruta de archivo sin procesar. Ejecuta `ifc_ingest` primero.

**¿`E_IFC_QUANTITY_NON_POSITIVE` aborta el resumen de mediciones?**
No. Señala las anomalías de cantidades cero o negativas como incidencias de calidad de datos mientras resume todas las entradas válidas.

## Ecosistema e interoperabilidad

`dsh-ifc-qto` es el componente de medición de cantidades BIM en la suite de construcción de PerryLink para DSH, combinándose con `dsh-progress-payment`, `dsh-excel-reconcile`, `dsh-construction-doc-check` y `dsh-deliverables`. Explora el catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run check
```

Publicado bajo la licencia [Apache-2.0](LICENSE). Complemento comunitario, no afiliado a DeepSeek.

<!-- automd:footer -->
