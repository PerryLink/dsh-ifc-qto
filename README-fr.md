# dsh-ifc-qto

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin hors ligne d'inventaire d'éléments et de métré (QTO) au niveau texte pour IFC (ISO-10303-21 / IFC4) dans DeepSeek Harness (DSH). Vérifie les déclarations d'unités SI, recense 14 classes d'éléments de construction et 3 familles d'entités `IfcQuantity*`, signale les valeurs non positives et exporte des CSV avec empreinte SHA-256.

![Carte d'outils dsh-ifc-qto](docs/assets/dsh-ifc-qto-tool-card-2026-12-13.png)

## Présentation

`dsh-ifc-qto` enregistre 4 outils hors ligne (`ifc_unit_check`, `ifc_ingest`, `ifc_qto_summary`, `ifc_export_csv`) pour analyser des fichiers texte `.ifc` locaux, vérifier `IfcUnitAssignment` et les déclarations `IfcSIUnit` (longueur/surface/volume), compter 14 types d'éléments, agréger `IfcQuantityLength` / `IfcQuantityArea` / `IfcQuantityVolume`, signaler les quantités nulles ou négatives (`E_IFC_QUANTITY_NON_POSITIVE`) et exporter des métrés CSV. Aucun appel réseau ni modèle ; les fichiers `.ifc` sources restent intacts. Actuellement en phase `alpha` avec des jeux synthétiques publics.

## Démarrage rapide

1. Installez le plugin dans votre profil DSH :

```bash
dsh plugin --profile <profile> add dsh-ifc-qto
```

2. Compilez et lancez l'exemple synthétique fourni :

```bash
pnpm install --frozen-lockfile && pnpm build
node samples/quickstart/run.mjs
```

3. Passez un texte `.ifc` local à `ifc_unit_check` et `ifc_ingest` pour obtenir un `model_id`, puis appelez `ifc_qto_summary` et `ifc_export_csv`.

![Sortie de démarrage rapide dsh-ifc-qto](docs/assets/quickstart.png)

## Fonctionnalités clés

- **Contrôle des unités SI** : `ifc_unit_check` vérifie `IfcUnitAssignment` et les entrées `IfcSIUnit` longueur/surface/volume, listant les unités manquantes (`E_IFC_*UNIT*_MISSING`).
- **Extraction de 14 classes d'éléments et quantités** : `ifc_ingest` valide `ISO-10303-21` / `FILE_SCHEMA`, recense 14 types d'éléments (GUID, nom, compte) et extrait `IfcQuantityLength`, `IfcQuantityArea` et `IfcQuantityVolume`.
- **Agrégation et contrôle qualité** : `ifc_qto_summary` calcule nombre, total, min et max par mesure tout en signalant les valeurs nulles ou négatives (`E_IFC_QUANTITY_NON_POSITIVE`) sans bloquer le reste.
- **Export CSV adressé par contenu** : `ifc_export_csv` écrit `<racine>/exports/ifc_<sha16>.csv` et renvoie le nombre de lignes et le SHA-256.

## Fonctionnement

![Diagramme de flux dsh-ifc-qto](docs/assets/dsh-ifc-qto-flow-v5-light.svg)

Le texte `.ifc` alimente `ifc_unit_check` (lecture seule) et `ifc_ingest` (écriture locale), qui enregistre les comptages et quantités sous `model_id` (`ifc_<sha16>`) dans la table `models` du domaine `ifc`. `ifc_qto_summary` et `ifc_export_csv` lisent ensuite par `model_id`.

## Commandes, outils et interface

Ce plugin enregistre 4 outils DSH (R0 lecture seule, R1 écriture locale) sans Web UI ni commande slash :

| Outil | Niveau de risque | Rôle |
| --- | --- | --- |
| `ifc_unit_check` | R0 (lecture seule) | Vérifier `IfcUnitAssignment` et les déclarations `IfcSIUnit` longueur/surface/volume |
| `ifc_ingest` | R1 (écriture locale) | Analyser l'IFC, compter 14 éléments et 3 quantités, stocker dans `models`, retourner `model_id` |
| `ifc_qto_summary` | R0 (lecture seule) | Synthétiser longueur/surface/volume par `model_id` et lister les anomalies non positives |
| `ifc_export_csv` | R1 (écriture locale) | Exporter `exports/ifc_<sha16>.csv` par `model_id` avec nombre de lignes et SHA-256 |

Voir [docs/configuration.md](docs/configuration.md) pour la liste des 14 classes, paramètres et codes d'erreur.

## Configuration

Aucune clé Schemastery `Config` ; surchargez le répertoire local via une variable d'environnement :

| Variable d'environnement | Valeur par défaut | Description |
| --- | --- | --- |
| `DSH_IFC_HOME` | `$DSH_HOME/storages/dsh-ifc-qto` | Racine locale de stockage et `exports/` (`cwd` si absente) |

Voir [docs/configuration.md](docs/configuration.md) pour plus de détails.

## Limites de sécurité, permissions et restrictions connues

- **100 % hors ligne** : Zéro appel réseau, zéro appel modèle, zéro télémétrie ; les fichiers `.ifc` sont en lecture seule et les écritures restent dans le domaine `ifc` et `<racine>/exports/`.
- **Inventaire texte uniquement** : Lit uniquement les entités `IfcQuantity*` déclarées sans calcul géométrique 3D ; un modèle sans `IfcQuantity` ne produira pas de surfaces ou volumes recalculés.
- **Format et portée Alpha** : Prend en charge un fichier texte UTF-8 ISO-10303-21 (IFC4) à la fois (recommandé ≤ 50 Mo) ; ne prend pas en charge RVT, DWG, PDF ou scans. Validé sur jeux synthétiques publics et ne remplace pas un métré contractuel.

## Compatibilité

Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · License: Apache-2.0

Dépendances d'exécution : `fflate`, `zod`. Requiert les services hôtes `tools` et `storageDomain`.

## Extensions et usage avancé

- **Rapprochement coûts et situations** : Exportez le CSV puis rapprochez-le d'un DPGF ou d'une situation de travaux avec `dsh-excel-reconcile` ou `dsh-progress-payment`.
- **Isolation par projet** : Définissez `DSH_IFC_HOME` par chantier pour isoler les tables `models` et les CSV.

## FAQ

**Ce plugin peut-il calculer des surfaces ou volumes depuis une géométrie 3D pure sans `IfcQuantity` ?**
Non. Il effectue uniquement une analyse texte des entités `IfcQuantityLength`, `IfcQuantityArea` et `IfcQuantityVolume` existantes.

**Pourquoi `ifc_export_csv` renvoie-t-il `E_IFC_UNREADABLE` ?**
`ifc_export_csv` et `ifc_qto_summary` acceptent uniquement un `model_id` (`ifc_<sha16>`) issu de `ifc_ingest`, et non un chemin de fichier brut.

**`E_IFC_QUANTITY_NON_POSITIVE` interrompt-il la synthèse ?**
Non. Il signale les quantités nulles ou négatives comme anomalies qualité tout en agrégeant toutes les lignes valides.

## Écosystème et interopérabilité

`dsh-ifc-qto` appartient à la suite construction PerryLink DSH et s'intègre à `dsh-progress-payment`, `dsh-excel-reconcile`, `dsh-construction-doc-check` et `dsh-deliverables`. Catalogue dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run check
```

Publié sous licence [Apache-2.0](LICENSE). Plugin communautaire, non affilié à DeepSeek.
