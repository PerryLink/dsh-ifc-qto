# dsh-ifc-qto

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness(DSH)용 오프라인 텍스트 기반 IFC(ISO-10303-21 / IFC4) 부재 집계 및 물량 산출(QTO) 플러그인입니다. SI 단위 선언을 검증하고 14개 건축 부재 유형과 3종 `IfcQuantity*` 엔티티를 집계하며, 비양수 데이터 품질 이상을 표시하고 SHA-256 해시가 포함된 CSV를 내보냅니다.

![dsh-ifc-qto 도구 카드](docs/assets/dsh-ifc-qto-tool-card-2026-12-13.png)

## 개요

`dsh-ifc-qto`는 4개의 오프라인 도구(`ifc_unit_check`, `ifc_ingest`, `ifc_qto_summary`, `ifc_export_csv`)를 등록하여 로컬 `.ifc` 텍스트 파일을 파싱하고 `IfcUnitAssignment` 및 길이/면적/체적 `IfcSIUnit` 선언을 점검하며, 14종 부재와 `IfcQuantityLength` / `IfcQuantityArea` / `IfcQuantityVolume`을 집계하고 0 또는 음수 물량(`E_IFC_QUANTITY_NON_POSITIVE`)을 표시한 뒤 CSV로 내보냅니다. 네트워크·모델 호출은 없으며 원본 `.ifc` 파일은 변경되지 않습니다. 현재 공개 합성 샘플 기반 `alpha` 단계입니다.

## 빠른 시작

1. DSH 프로필에 플러그인을 설치합니다:

```bash
dsh plugin --profile <profile> add dsh-ifc-qto
```

2. 빌드 후 기본 합성 샘플을 실행합니다:

```bash
pnpm install --frozen-lockfile && pnpm build
node samples/quickstart/run.mjs
```

3. 로컬 `.ifc` 텍스트로 `ifc_unit_check`와 `ifc_ingest`를 실행해 `model_id`를 얻은 뒤 `ifc_qto_summary`와 `ifc_export_csv`를 호출합니다.

![dsh-ifc-qto 빠른 시작 출력](docs/assets/quickstart.png)

## 핵심 기능

- **SI 단위 선언 점검**: `ifc_unit_check`가 `IfcUnitAssignment` 및 길이/면적/체적 `IfcSIUnit`을 확인하고 누락 시 `E_IFC_*UNIT*_MISSING`을 반환합니다.
- **14종 부재 및 물량 추출**: `ifc_ingest`가 `ISO-10303-21` / `FILE_SCHEMA`를 확인하고 14종 부재의 GUID·이름·개수와 3종 `IfcQuantity*` 값을 추출합니다.
- **물량 집계 및 품질 경고**: `ifc_qto_summary`가 건수·합계·최소/최대값을 집계하며 0 또는 음수 물량을 `E_IFC_QUANTITY_NON_POSITIVE`로 표시합니다(정상 집계는 계속 진행).
- **콘텐츠 주소 기반 CSV 내보내기**: `ifc_export_csv`가 `<데이터 루트>/exports/ifc_<sha16>.csv`를 생성하고 행 수와 CSV SHA-256을 반환합니다.

## 작동 방식

![dsh-ifc-qto 워크플로 다이어그램](docs/assets/dsh-ifc-qto-flow-v5-light.svg)

로컬 `.ifc` 텍스트를 `ifc_unit_check`와 `ifc_ingest`에 전달하면 `ifc_<sha16>` 형태의 `model_id`로 스토리지 도메인 `ifc`의 `models` 테이블에 저장됩니다. 이후 `ifc_qto_summary`와 `ifc_export_csv`는 `model_id` 기준으로 조회합니다.

## 명령, 도구 및 UI

4개의 DSH 도구(R0 읽기 전용, R1 로컬 쓰기)를 등록하며 별도 Web UI나 슬래시 명령은 없습니다:

| 도구 | 위험 수준 | 용도 |
| --- | --- | --- |
| `ifc_unit_check` | R0(읽기 전용) | `IfcUnitAssignment` 및 길이/면적/체적 `IfcSIUnit` 선언 확인 |
| `ifc_ingest` | R1(로컬 쓰기) | IFC 텍스트 파싱, 14종 부재와 3종 물량을 `models`에 저장 후 `model_id` 반환 |
| `ifc_qto_summary` | R0(읽기 전용) | `model_id`별 길이/면적/체적 통계 집계 및 비양수 문제 표시 |
| `ifc_export_csv` | R1(로컬 쓰기) | `model_id`로 `exports/ifc_<sha16>.csv` 내보내기 및 행 수·SHA-256 반환 |

자세한 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 설정

Schemastery `Config` 키는 없으며 환경 변수로 로컬 저장 경로를 재정의할 수 있습니다:

| 환경 변수 | 기본값 | 설명 |
| --- | --- | --- |
| `DSH_IFC_HOME` | `$DSH_HOME/storages/dsh-ifc-qto` | 로컬 데이터 및 `exports/` 루트(미설정 시 `cwd`) |

상세 내용은 [docs/configuration.md](docs/configuration.md)를 확인하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **완전 오프라인 실행**: 네트워크 요청, 모델 호출, 텔레메트리가 없으며 원본 `.ifc` 파일은 읽기 전용이고 `ifc` 스토리지 도메인 및 `<데이터 루트>/exports/`에만 기록합니다.
- **텍스트 수준 집계 전용**: 파일에 명시된 `IfcQuantity*` 엔티티만 읽으며 3D 기하 커널로 면적이나 체적을 재계산하지 않습니다.
- **형식 및 Alpha 범위**: 단일 UTF-8 ISO-10303-21(IFC4) 텍스트 파일(권장 ≤ 50 MB)만 지원하며 RVT, DWG, PDF, 스캔 파일은 지원하지 않습니다. 공개 합성 샘플용 `alpha` 도구이며 공식 물량 산출·정산을 대체하지 않습니다.

## 호환성

Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 호환) · License: Apache-2.0

런타임 의존성은 `fflate`, `zod`이며 호스트 프로필에 `tools` 및 `storageDomain` 서비스가 필요합니다.

## 확장 및 고급 활용

- **내역·기성 사전 대조**: 내보낸 CSV를 `dsh-excel-reconcile` 또는 `dsh-progress-payment`로 내역서·기성 대장과 대조할 수 있습니다.
- **프로젝트별 격리**: 프로젝트마다 `DSH_IFC_HOME`을 다르게 지정해 `models`와 CSV 출력을 분리할 수 있습니다.

## FAQ

**`IfcQuantity`가 없는 순수 3D 형상 IFC에서 면적과 체적을 계산할 수 있나요?**
아니요. 텍스트 수준 엔티티 파싱만 수행하며 명시된 `IfcQuantityLength`, `IfcQuantityArea`, `IfcQuantityVolume` 값만 읽습니다.

**`ifc_export_csv`가 `E_IFC_UNREADABLE` 오류를 반환하는 이유는 무엇인가요?**
`ifc_export_csv`와 `ifc_qto_summary`는 파일 경로가 아니라 `ifc_ingest`가 반환한 `model_id`(`ifc_<sha16>`)만 허용합니다. 먼저 `ifc_ingest`를 실행하세요.

**`E_IFC_QUANTITY_NON_POSITIVE`가 발생하면 전체 집계가 중단되나요?**
아니요. 0 또는 음수 물량을 데이터 품질 문제로 표시할 뿐 나머지 정상 항목은 모두 집계·내보내기됩니다.

## 생태계 및 상호운용성

`dsh-ifc-qto`는 PerryLink DSH 건설 제품군의 일부이며 `dsh-progress-payment`, `dsh-excel-reconcile`, `dsh-construction-doc-check`, `dsh-deliverables`와 함께 사용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참조하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다. 커뮤니티 플러그인이며 DeepSeek 공식과 무관합니다.
