# dsh-ifc-qto

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Офлайн-плагин текстовой инвентаризации элементов IFC (ISO-10303-21 / IFC4) и подсчета объемов работ (QTO) для DeepSeek Harness (DSH). Проверяет объявления единиц СИ, учитывает 14 классов строительных элементов и 3 семейства сущностей `IfcQuantity*`, отмечает неположительные аномалии и экспортирует CSV с хешем SHA-256.

![Карточка инструментов dsh-ifc-qto](docs/assets/dsh-ifc-qto-tool-card-2026-12-13.png)

## Обзор

`dsh-ifc-qto` регистрирует 4 офлайн-инструмента (`ifc_unit_check`, `ifc_ingest`, `ifc_qto_summary`, `ifc_export_csv`) для разбора локальных текстовых файлов `.ifc`, проверки `IfcUnitAssignment` и объявлений `IfcSIUnit` (длина/площадь/объем), подсчета 14 классов элементов, агрегации `IfcQuantityLength` / `IfcQuantityArea` / `IfcQuantityVolume`, выявления нулевых и отрицательных значений (`E_IFC_QUANTITY_NON_POSITIVE`) и экспорта ведомостей в CSV. Сетевые и модельные вызовы отсутствуют; исходные `.ifc` не изменяются. Стадия `alpha` на публичных синтетических данных.

## Быстрый старт

1. Установите плагин в профиль DSH:

```bash
dsh plugin --profile <profile> add dsh-ifc-qto
```

2. Соберите проект и запустите встроенный пример:

```bash
pnpm install --frozen-lockfile && pnpm build
node samples/quickstart/run.mjs
```

3. Передайте локальный текст `.ifc` в `ifc_unit_check` и `ifc_ingest`, получите `model_id`, затем вызовите `ifc_qto_summary` и `ifc_export_csv`.

![Результат быстрого старта dsh-ifc-qto](docs/assets/quickstart.png)

## Основные возможности

- **Проверка единиц СИ**: `ifc_unit_check` проверяет `IfcUnitAssignment` и записи `IfcSIUnit` для длины, площади и объема, выводя список отсутствующих (`E_IFC_*UNIT*_MISSING`).
- **Инвентаризация 14 классов и объемов**: `ifc_ingest` проверяет `ISO-10303-21` / `FILE_SCHEMA`, подсчитывает 14 классов элементов (GUID, имя, количество) и извлекает `IfcQuantityLength`, `IfcQuantityArea` и `IfcQuantityVolume`.
- **Сводка и контроль качества**: `ifc_qto_summary` рассчитывает количество, сумму, минимум и максимум по каждой метрике, отмечая нулевые или отрицательные значения (`E_IFC_QUANTITY_NON_POSITIVE`) без блокировки корректных строк.
- **Контентно-адресуемый экспорт CSV**: `ifc_export_csv` записывает `<корень данных>/exports/ifc_<sha16>.csv` и возвращает число строк и SHA-256.

## Как это работает

![Схема работы dsh-ifc-qto](docs/assets/dsh-ifc-qto-flow-v5-light.svg)

Локальный текст `.ifc` передается в `ifc_unit_check` (только чтение) и `ifc_ingest` (локальная запись), сохраняя данные под `model_id` (`ifc_<sha16>`) в таблице `models` домена `ifc`. Далее `ifc_qto_summary` и `ifc_export_csv` читают данные строго по `model_id`.

## Команды, инструменты и интерфейс

Плагин регистрирует 4 инструмента DSH (R0 только чтение, R1 локальная запись) без Web UI и слеш-команд:

| Инструмент | Уровень риска | Назначение |
| --- | --- | --- |
| `ifc_unit_check` | R0 (только чтение) | Проверка `IfcUnitAssignment` и объявлений `IfcSIUnit` длины/площади/объема |
| `ifc_ingest` | R1 (локальная запись) | Разбор IFC, подсчет 14 классов и 3 типов объемов, запись в `models`, возврат `model_id` |
| `ifc_qto_summary` | R0 (только чтение) | Сводка по длине/площади/объему по `model_id` и список неположительных проблем |
| `ifc_export_csv` | R1 (локальная запись) | Экспорт `exports/ifc_<sha16>.csv` по `model_id` с числом строк и SHA-256 |

Полный список 14 классов, параметров и кодов ошибок см. в [docs/configuration.md](docs/configuration.md).

## Конфигурация

Ключи Schemastery `Config` не заданы; локальный каталог хранения можно переопределить переменной среды:

| Переменная среды | По умолчанию | Описание |
| --- | --- | --- |
| `DSH_IFC_HOME` | `$DSH_HOME/storages/dsh-ifc-qto` | Локальный каталог данных и `exports/` (иначе `cwd`) |

Подробнее в [docs/configuration.md](docs/configuration.md).

## Границы безопасности, разрешения и ограничения

- **Полностью офлайн**: Нет сетевых запросов, вызовов моделей и телеметрии; входные `.ifc` доступны только для чтения, запись идет только в домен `ifc` и `<корень данных>/exports/`.
- **Только текстовый учет**: Извлекает явно заданные сущности `IfcQuantity*` без 3D-геометрического пересчета; модели без `IfcQuantity` не дают расчетных площадей или объемов.
- **Формат и стадия Alpha**: Поддерживает один текстовый файл UTF-8 ISO-10303-21 (IFC4) за раз (рекомендуется ≤ 50 МБ); не поддерживает RVT, DWG, PDF или сканы. Проверено на публичных синтетических данных и не заменяет официальную сметную ведомость.

## Совместимость

Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0` (адаптировано к режиму PTC по умолчанию в `0.4.1-alpha.1`) · License: Apache-2.0

Зависимости среды выполнения: `fflate`, `zod`. Требуются хост-сервисы `tools` и `storageDomain`.

## Расширения и продвинутое использование

- **Сверка смет и актов**: Экспортируйте CSV и сверьте его со сметой или графиком платежей с помощью `dsh-excel-reconcile` или `dsh-progress-payment`.
- **Изоляция по проектам**: Задавайте отдельный `DSH_IFC_HOME` для каждого объекта строительства.

## Частые вопросы

**Может ли плагин вычислить площадь или объем из чистой 3D-геометрии без `IfcQuantity`?**
Нет. Выполняется только текстовый разбор явно записанных `IfcQuantityLength`, `IfcQuantityArea` и `IfcQuantityVolume`.

**Почему `ifc_export_csv` возвращает `E_IFC_UNREADABLE`?**
`ifc_export_csv` и `ifc_qto_summary` принимают только `model_id` (`ifc_<sha16>`) из `ifc_ingest`, а не путь к файлу. Сначала выполните `ifc_ingest`.

**Прерывает ли `E_IFC_QUANTITY_NON_POSITIVE` всю сводку?**
Нет. Нулевые или отрицательные объемы выводятся как проблемы качества данных, а все корректные строки полностью суммируются.

## Экосистема и совместимость

`dsh-ifc-qto` входит в строительную линейку PerryLink DSH и работает вместе с `dsh-progress-payment`, `dsh-excel-reconcile`, `dsh-construction-doc-check` и `dsh-deliverables`. Каталог: [docs/family.md](docs/family.md).

## Разработка и лицензия

```bash
pnpm install
pnpm run check
```

Распространяется под лицензией [Apache-2.0](LICENSE). Плагин сообщества, не связан с DeepSeek.
