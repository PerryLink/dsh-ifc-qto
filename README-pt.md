# dsh-ifc-qto

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin offline de inventário de elementos e levantamento de quantitativos (QTO) em nível de texto para IFC (ISO-10303-21 / IFC4) no DeepSeek Harness (DSH). Verifica declarações de unidades SI, inventaria 14 tipos de elementos construtivos e 3 famílias de entidades `IfcQuantity*`, sinaliza problemas de qualidade de dados não positivos e exporta CSVs com hash SHA-256.

![dsh-ifc-qto tool card](docs/assets/dsh-ifc-qto-tool-card-2026-12-13.png)

## Visão geral

`dsh-ifc-qto` registra 4 ferramentas offline (`ifc_unit_check`, `ifc_ingest`, `ifc_qto_summary`, `ifc_export_csv`) para analisar arquivos de texto `.ifc` locais, verificar `IfcUnitAssignment` e declarações `IfcSIUnit` de comprimento/área/volume, contar 14 tipos de elementos (paredes, lajes, portas, janelas, pilares, vigas, sapatas, escadas etc.), agregar `IfcQuantityLength` / `IfcQuantityArea` / `IfcQuantityVolume` (contagem, total, mínimo, máximo), sinalizar quantidades zero ou negativas (`E_IFC_QUANTITY_NON_POSITIVE`) e exportar levantamentos em CSV. Zero chamadas de rede ou de modelo; os arquivos `.ifc` de entrada permanecem intactos. Atualmente em `alpha` com fixtures sintéticos públicos.

## Início rápido

1. Instale o plugin no seu perfil DSH:

```bash
dsh plugin --profile <profile> add dsh-ifc-qto
```

2. Compile e execute o início rápido sintético incluído (`ifc_unit_check` → `ifc_ingest` → `ifc_qto_summary` → `ifc_export_csv`):

```bash
pnpm install --frozen-lockfile && pnpm build
node samples/quickstart/run.mjs
```

3. Passe o texto `.ifc` local para `ifc_unit_check` e `ifc_ingest` para obter um `model_id`, depois chame `ifc_qto_summary` e `ifc_export_csv`.

![dsh-ifc-qto quickstart output](docs/assets/quickstart.png)

## Recursos principais

- **Verificação de declarações de unidades SI**: `ifc_unit_check` verifica `IfcUnitAssignment` e entradas `IfcSIUnit` de comprimento/área/volume, listando quaisquer unidades ausentes (`E_IFC_*UNIT*_MISSING`).
- **Extração de 14 classes de elementos e quantidades**: `ifc_ingest` valida `ISO-10303-21` / `FILE_SCHEMA`, conta 14 tipos de elementos estruturais/arquitetônicos com GUIDs e nomes, e extrai valores de `IfcQuantityLength`, `IfcQuantityArea` e `IfcQuantityVolume`.
- **Consolidação e sinalização de qualidade de dados**: `ifc_qto_summary` informa contagem, total, mínimo e máximo por medida enquanto sinaliza valores zero ou negativos (`E_IFC_QUANTITY_NON_POSITIVE`) sem bloquear linhas válidas.
- **Exportação CSV endereçada por conteúdo**: `ifc_export_csv` grava contagens de tipos e linhas de quantidade em `<data root>/exports/ifc_<sha16>.csv` e retorna a contagem de linhas mais o SHA-256 do CSV.

## Como funciona

![dsh-ifc-qto workflow diagram](docs/assets/dsh-ifc-qto-flow-v5-light.svg)

O texto `.ifc` local alimenta tanto o validador somente leitura `ifc_unit_check` quanto o analisador de escrita local `ifc_ingest`, que persiste contagens de elementos e quantidades sob `model_id` (`ifc_<sha16>`) na tabela `models` do domínio de armazenamento `ifc`. As etapas seguintes `ifc_qto_summary` e `ifc_export_csv` leem estritamente por `model_id`.

## Comandos, ferramentas e interface

Este plugin registra 4 ferramentas DSH (R0 somente leitura, R1 escrita local) e não possui Web UI personalizada nem comandos slash:

| Ferramenta | Nível de risco | Finalidade |
| --- | --- | --- |
| `ifc_unit_check` | R0 (somente leitura) | Verificar `IfcUnitAssignment` e declarações `IfcSIUnit` de comprimento/área/volume |
| `ifc_ingest` | R1 (escrita local) | Analisar texto IFC, contar 14 tipos de elementos e 3 tipos de quantidade, armazenar em `models` e retornar `model_id` |
| `ifc_qto_summary` | R0 (somente leitura) | Resumir estatísticas de comprimento/área/volume por `model_id` e listar problemas não positivos |
| `ifc_export_csv` | R1 (escrita local) | Exportar `exports/ifc_<sha16>.csv` por `model_id`, retornando contagem de linhas e SHA-256 |

Consulte [docs/configuration.md](docs/configuration.md) para todas as 14 classes de elementos, parâmetros das ferramentas e códigos de erro.

## Configuração

Nenhuma chave de `Config` do Schemastery é definida; sobrescreva a raiz de armazenamento local por variável de ambiente:

| Variável de ambiente | Padrão | Descrição |
| --- | --- | --- |
| `DSH_IFC_HOME` | `$DSH_HOME/storages/dsh-ifc-qto` | Raiz de armazenamento local e de `exports/` (usa `cwd` se ambas não estiverem definidas) |

Consulte [docs/configuration.md](docs/configuration.md) para todos os detalhes.

## Limites de segurança, permissões e limitações conhecidas

- **Somente offline**: Zero chamadas de rede, zero chamadas de modelo, zero telemetria; os arquivos `.ifc` de entrada são somente leitura e as gravações permanecem no domínio de armazenamento `ifc` e em `<data root>/exports/`.
- **Apenas inventário em nível de texto**: Extrai entidades explícitas `IfcQuantity*` sem cálculo de núcleo geométrico 3D; modelos sem declarações `IfcQuantity` não produzirão áreas ou volumes calculados.
- **Formato e escopo Alpha**: Suporta arquivos de texto únicos UTF-8 ISO-10303-21 (IFC4) (recomendado ≤ 50 MB); não suporta RVT, DWG, PDF nem digitalizações. Validado apenas em fixtures públicos/sintéticos e não substitui levantamento formal de quantitativos ou faturamento.

## Compatibilidade

<!-- automd:compat -->
Node >=24.9.0 <25 | DSH >=0.4.0-rc.1 <0.5.0-0 | License: Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **6,289** (2026-10-31 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-ifc-qto); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

Dependências de execução: `fflate`, `zod`. Requer os serviços de host `tools` e `storageDomain`.

## Extensões e uso avançado

- **Conferência cruzada de custos e medições de avanço**: Exporte levantamentos CSV com `dsh-ifc-qto` e concilie-os contra planilhas orçamentárias (BOQ) ou cronogramas de pagamento usando `dsh-excel-reconcile` ou `dsh-progress-payment`.
- **Isolamento por projeto**: Defina `DSH_IFC_HOME` por projeto de construção para manter separadas as tabelas `models` e as exportações CSV.

## Perguntas frequentes

**Este plugin pode calcular área ou volume a partir de geometria 3D pura sem entidades `IfcQuantity`?**
Não. Ele realiza apenas análise de entidades em nível de texto e lê valores explícitos de `IfcQuantityLength`, `IfcQuantityArea` e `IfcQuantityVolume`.

**Por que `ifc_export_csv` retornou `E_IFC_UNREADABLE`?**
`ifc_export_csv` e `ifc_qto_summary` aceitam apenas um `model_id` ingerido (`ifc_<sha16>`), não um caminho de arquivo bruto. Execute `ifc_ingest` primeiro.

**`E_IFC_QUANTITY_NON_POSITIVE` interrompe o resumo do levantamento?**
Não. Ele sinaliza anomalias de quantidade zero ou negativa como problemas de qualidade de dados enquanto resume todas as entradas válidas.

## Ecossistema e interoperabilidade

`dsh-ifc-qto` é o componente de levantamento de quantitativos BIM na suíte de construção da PerryLink para DSH, integrando-se com `dsh-progress-payment`, `dsh-excel-reconcile`, `dsh-construction-doc-check` e `dsh-deliverables`. Explore o catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run check
```

Publicado sob a licença [Apache-2.0](LICENSE). Plugin comunitário, não afiliado à DeepSeek.

<!-- automd:footer -->
