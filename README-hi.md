# dsh-ifc-qto

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness (DSH) के लिए ऑफ़लाइन टेक्स्ट-स्तरीय IFC (ISO-10303-21 / IFC4) तत्व इन्वेंटरी और मात्रा टेकऑफ़ (QTO) प्लगइन। SI इकाई घोषणाओं की जांच करता है, 14 भवन तत्व प्रकारों और 3 `IfcQuantity*` इकाई परिवारों की सूची बनाता है, गैर-सकारात्मक डेटा-गुणवत्ता समस्याओं को चिह्नित करता है, और SHA-256-हैश किए गए CSV निर्यात करता है।

![dsh-ifc-qto tool card](docs/assets/dsh-ifc-qto-tool-card-2026-12-13.png)

## अवलोकन

`dsh-ifc-qto` स्थानीय `.ifc` टेक्स्ट फ़ाइलों को पार्स करने, `IfcUnitAssignment` और लंबाई/क्षेत्रफल/आयतन `IfcSIUnit` घोषणाओं को सत्यापित करने, 14 तत्व प्रकारों (दीवारें, स्लैब, दरवाजे, खिड़कियां, कॉलम, बीम, फ़ुटिंग्स, सीढ़ियां आदि) की गणना करने, `IfcQuantityLength` / `IfcQuantityArea` / `IfcQuantityVolume` (गणना, कुल, न्यूनतम, अधिकतम) को एकत्र करने, शून्य/ऋणात्मक मात्राओं (`E_IFC_QUANTITY_NON_POSITIVE`) को चिह्नित करने और CSV टेकऑफ़ निर्यात करने के लिए 4 ऑफ़लाइन टूल (`ifc_unit_check`, `ifc_ingest`, `ifc_qto_summary`, `ifc_export_csv`) पंजीकृत करता है। शून्य नेटवर्क या मॉडल कॉल; इनपुट `.ifc` फ़ाइलें अपरिवर्तित रहती हैं। वर्तमान में सार्वजनिक सिंथेटिक फ़िक्स्चर के साथ `alpha` में है।

## त्वरित प्रारंभ

1. अपने DSH प्रोफ़ाइल में प्लगइन इंस्टॉल करें:

```bash
dsh plugin --profile <profile> add dsh-ifc-qto
```

2. शामिल सिंथेटिक क्विकस्टार्ट को बिल्ड और रन करें (`ifc_unit_check` → `ifc_ingest` → `ifc_qto_summary` → `ifc_export_csv`):

```bash
pnpm install --frozen-lockfile && pnpm build
node samples/quickstart/run.mjs
```

3. `model_id` प्राप्त करने के लिए स्थानीय `.ifc` टेक्स्ट को `ifc_unit_check` और `ifc_ingest` में पास करें, फिर `ifc_qto_summary` और `ifc_export_csv` कॉल करें।

![dsh-ifc-qto quickstart output](docs/assets/quickstart.png)

## मुख्य क्षमताएं

- **SI इकाई घोषणा जांच**: `ifc_unit_check` `IfcUnitAssignment` और लंबाई/क्षेत्रफल/आयतन `IfcSIUnit` प्रविष्टियों को सत्यापित करता है, तथा किसी भी लापता इकाई (`E_IFC_*UNIT*_MISSING`) को सूचीबद्ध करता है।
- **14-वर्ग तत्व और मात्रा निष्कर्षण**: `ifc_ingest` `ISO-10303-21` / `FILE_SCHEMA` को मान्य करता है, GUID और नामों के साथ 14 संरचनात्मक/वास्तुशिल्प तत्व प्रकारों की गणना करता है, और `IfcQuantityLength`, `IfcQuantityArea`, तथा `IfcQuantityVolume` मान निकालता है।
- **सारांश और डेटा-गुणवत्ता चिह्नांकन**: `ifc_qto_summary` वैध पंक्तियों को अवरुद्ध किए बिना शून्य या ऋणात्मक मानों (`E_IFC_QUANTITY_NON_POSITIVE`) को चिह्नित करते हुए प्रति-माप गणना, कुल, न्यूनतम और अधिकतम की रिपोर्ट करता है।
- **सामग्री-संबोधित CSV निर्यात**: `ifc_export_csv` प्रकार गणना और मात्रा पंक्तियों को `<data root>/exports/ifc_<sha16>.csv` में लिखता है और पंक्ति गणना तथा CSV SHA-256 लौटाता है।

## यह कैसे काम करता है

![dsh-ifc-qto workflow diagram](docs/assets/dsh-ifc-qto-flow-v5-light.svg)

स्थानीय `.ifc` टेक्स्ट केवल-पठन सत्यापनकर्ता `ifc_unit_check` और स्थानीय-लेखन पार्सर `ifc_ingest` दोनों को फ़ीड करता है, जो `ifc` संग्रहण डोमेन की `models` तालिका में `model_id` (`ifc_<sha16>`) के अंतर्गत तत्व गणना और मात्राओं को सहेजता है। डाउनस्ट्रीम `ifc_qto_summary` और `ifc_export_csv` सख्ती से `model_id` द्वारा पढ़ते हैं।

## कमांड, टूल और UI

यह प्लगइन 4 DSH टूल (R0 केवल-पठन, R1 स्थानीय लेखन) पंजीकृत करता है और इसमें कोई कस्टम Web UI या स्लैश कमांड नहीं है:

| टूल | जोखिम स्तर | उद्देश्य |
| --- | --- | --- |
| `ifc_unit_check` | R0 (केवल-पठन) | `IfcUnitAssignment` और लंबाई/क्षेत्रफल/आयतन `IfcSIUnit` घोषणाओं को सत्यापित करें |
| `ifc_ingest` | R1 (स्थानीय लेखन) | IFC टेक्स्ट पार्स करें, 14 तत्व प्रकार और 3 मात्रा प्रकार गिनें, `models` में संग्रहीत करें, `model_id` लौटाएं |
| `ifc_qto_summary` | R0 (केवल-पठन) | `model_id` द्वारा लंबाई/क्षेत्रफल/आयतन सांख्यिकी का सारांश दें और गैर-सकारात्मक समस्याओं को सूचीबद्ध करें |
| `ifc_export_csv` | R1 (स्थानीय लेखन) | `model_id` द्वारा `exports/ifc_<sha16>.csv` निर्यात करें, पंक्ति गणना और SHA-256 लौटाएं |

सभी 14 तत्व वर्गों, टूल पैरामीटर और त्रुटि कोड के लिए [docs/configuration.md](docs/configuration.md) देखें।

## कॉन्फ़िगरेशन

कोई Schemastery `Config` कुंजी परिभाषित नहीं है; पर्यावरण चर के माध्यम से स्थानीय संग्रहण रूट को ओवरराइड करें:

| पर्यावरण चर | डिफ़ॉल्ट | विवरण |
| --- | --- | --- |
| `DSH_IFC_HOME` | `$DSH_HOME/storages/dsh-ifc-qto` | स्थानीय संग्रहण और `exports/` रूट (दोनों सेट न होने पर `cwd` पर वापस जाता है) |

पूर्ण विवरण के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **केवल ऑफ़लाइन**: शून्य नेटवर्क कॉल, शून्य मॉडल कॉल, शून्य टेलीमेट्री; इनपुट `.ifc` फ़ाइलें केवल-पठन हैं, और लेखन `ifc` संग्रहण डोमेन और `<data root>/exports/` के भीतर रहता है।
- **केवल टेक्स्ट-स्तरीय इन्वेंटरी**: 3D ज्यामितीय कर्नेल गणना के बिना स्पष्ट `IfcQuantity*` इकाइयां निकालता है; `IfcQuantity` घोषणाओं के बिना मॉडल गणना किए गए क्षेत्रफल या आयतन नहीं देंगे।
- **प्रारूप और अल्फ़ा दायरा**: एकल UTF-8 ISO-10303-21 (IFC4) टेक्स्ट फ़ाइलों का समर्थन करता है (अनुशंसित ≤ 50 MB); RVT, DWG, PDF, या स्कैन का समर्थन नहीं करता। केवल सार्वजनिक/सिंथेटिक फ़िक्स्चर पर सत्यापित और औपचारिक मात्रा सर्वेक्षण या बिलिंग का स्थान नहीं लेता।

## संगतता

<!-- automd:compat -->
Node >=24.9.0 <25 | DSH >=0.4.0-rc.1 <0.5.0-0 | License: Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **6,289** (2026-10-31 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-ifc-qto); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

रनटाइम निर्भरताएं: `fflate`, `zod`। होस्ट `tools` और `storageDomain` सेवाओं की आवश्यकता है।

## एक्सटेंशन और उन्नत उपयोग

- **लागत और प्रगति भुगतान क्रॉस-चेक**: `dsh-ifc-qto` के साथ CSV टेकऑफ़ निर्यात करें और `dsh-excel-reconcile` या `dsh-progress-payment` का उपयोग करके BOQ या भुगतान अनुसूचियों के विरुद्ध उनका मिलान करें।
- **प्रति-प्रोजेक्ट पृथक्करण**: `models` तालिकाओं और CSV निर्यात को अलग रखने के लिए प्रति निर्माण प्रोजेक्ट `DSH_IFC_HOME` सेट करें।

## सामान्य प्रश्न

**क्या यह प्लगइन `IfcQuantity` इकाइयों के बिना शुद्ध 3D ज्यामिति से क्षेत्रफल या आयतन की गणना कर सकता है?**
नहीं। यह केवल टेक्स्ट-स्तरीय इकाई पार्सिंग करता है और स्पष्ट `IfcQuantityLength`, `IfcQuantityArea`, तथा `IfcQuantityVolume` मान पढ़ता है।

**`ifc_export_csv` ने `E_IFC_UNREADABLE` क्यों लौटाया?**
`ifc_export_csv` और `ifc_qto_summary` केवल एक अंतर्ग्रहण किया गया `model_id` (`ifc_<sha16>`) स्वीकार करते हैं, कच्चा फ़ाइल पथ नहीं। पहले `ifc_ingest` चलाएं।

**क्या `E_IFC_QUANTITY_NON_POSITIVE` टेकऑफ़ सारांश को रोक देता है?**
नहीं। यह सभी वैध प्रविष्टियों का सारांश देते हुए शून्य या ऋणात्मक मात्रा विसंगतियों को डेटा-गुणवत्ता समस्याओं के रूप में दिखाता है।

## इकोसिस्टम और अंतरसंचालनीयता

`dsh-ifc-qto` PerryLink के DSH निर्माण सूट में BIM मात्रा टेकऑफ़ घटक है, जो `dsh-progress-payment`, `dsh-excel-reconcile`, `dsh-construction-doc-check`, और `dsh-deliverables` के साथ जुड़ता है। [docs/family.md](docs/family.md) में पूर्ण कैटलॉग ब्राउज़ करें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) लाइसेंस के तहत जारी। सामुदायिक प्लगइन, DeepSeek से संबद्ध नहीं।

<!-- automd:footer -->
