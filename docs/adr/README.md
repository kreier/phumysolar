# Architecture Decision Records (ADRs)

This directory records the key architectural and engineering decisions for the Phu My Hung solar station (`phumy2` / `PHUMY`) and its documentation/explorer repository (`kreier/phumysolar`).

## Index

| ADR | Title | Status | Date | Summary |
| :--- | :--- | :--- | :--- | :--- |
| [0001](0001-lolin32-lite-deep-sleep-power-budget.md) | WEMOS LOLIN32 Lite & 0.063 mA Deep Sleep Power Budget | Accepted | 2020-06-15 | Selects LOLIN32 Lite (63 µA sleep) + 2000 mAh LiPo, achieving 36 days (2020) and >150 days (2026). |
| [0002](0002-migration-from-ifttt-to-cloudflare-edge.md) | Migration from IFTTT + Google Sheets to Cloudflare Edge & D1 | Accepted | 2026-11-18 | Replaces rate-limited IFTTT (1,000/month) and 2,000-row Sheets with `kreier/solar` + OTA. |
| [0003](0003-esp32-adc-calibration-and-static-ohmic-load.md) | ESP32 ADC Calibration, Deadband Filter & 48 Ω Static Load | Accepted | 2026-11-23 | 100× multisampling, ≤145 mV deadband, and $P = V^2 / R$ (48 Ω) solar power derivation. |
| [0004](0004-static-github-pages-and-bundled-historic-data.md) | Static GitHub Pages Explorer with Bundled Historic CSVs | Accepted | 2026-12-14 | Bundles 2020–2026 `phumy2` CSVs in a zero-build multilingual (`en`/`de`/`vi`) static site. |
| [0005](0005-future-programmable-load-and-switchable-lipo-charger.md) | Future Programmable Solar Load & Switchable LiPo Charger | Proposed | 2026-12-14 | Upgrades from 48 Ω fixed resistor to ESP32-controlled load + switchable solar LiPo charging. |
