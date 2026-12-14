# Changelog

All notable changes, hardware milestones, and firmware releases for the Phu My Hung solar station (`phumy2` / `PHUMY`) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and firmware versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [2026-12-14] — Repository Documentation & Interactive Archive

### Added
- **Agentic-Ready Documentation**: Added `AGENTS.md`, `docs/hardware.md`, `docs/firmware.md`, and 5 Architecture Decision Records in `docs/adr/` (`0001`–`0005`).
- **Firmware Archive**: Included legacy 2020 `.ino` sketches (`SolarAISVN_v0.1.ino`, `solarmeter_aisvn.ino`, `SolarAISVN_v0.9.ino`, `SolarAISVN2_v0.2.ino`), bench calibration sketch (`measure_phumy.ino`), and current `kreier/solar` entry point (`solar.ino`).
- **Interactive Multilingual Website**: Built static web application in `site/` with English (`en`), German (`de`), and Vietnamese (`vi`) language selector, Light/Dark mode toggle, and interactive historic data explorer for `phumy2` (2020–2026 daily & hourly CSVs, 419,525 readings).
- **GitHub Actions Deployment**: Configured `.github/workflows/deploy-pages.yml` to deploy `site/` to GitHub Pages.

---

## [2026-11-23] — `kreier/solar` v1.1.12 (PHUMY Calibration & Autonomy)

### Fixed & Enhanced
- **Solar Voltage Deadband Filter**: Resolved `0.284 V` nighttime reading artifact on `PHUMY` caused by ESP32 SAR ADC polynomial offset (~142 mV × 2:1 divider) by adding deadband filter (`raw == 0 || pin_mv <= 145`).
- **Temperature Sensor Multisampling & Register Fix**: Restored 100× multisampling and classic `SENS_SAR_READ_CTRL2_REG` initialization after sleep cycles.
- **Static Ohmic Load Power Derivation**: Added `48.0 Ω` default load resistance (two 24 Ω resistors in series) to derive solar power via $P = V^2 / R$ for stations without an INA3221 sensor.
- **Pure Battery Autonomy Benchmark**: Starting **2026-11-21 14:00**, `PHUMY` has been running purely on its 2000 mAh LiPo battery with a measured discharge rate of **4.9 mV/day**, projecting **>150 days** of runtime (up from 36 days in 2020).
- **OTA Updates**: Over-the-Air (OTA) firmware updates processed successfully multiple times on `PHUMY`.

---

## [2026-11-18] — `kreier/solar` v1.0.0–v1.1.5 (Migration from IFTTT)

### Changed
- **Replaced IFTTT + Google Sheets**: Legacy IFTTT account hit the **1,000 submissions/month** rate limit in November 2026. Migrated telemetry ingestion to Cloudflare Workers + Cloudflare D1 (`solar.kreier.workers.dev`) and static mirror at [`kreier.github.io/solar/`](https://kreier.github.io/solar/) (station `PHUMY`).
- **Web Serial Flasher & Dual-OTA**: Added browser-based flashing via ESP Web Tools and dual OTA partitions (`app0`/`app1`) with daily automatic OTA checks.
- **Zero-Trust Onboarding**: Added Soft-AP captive portal (`192.168.4.1`) with double-reset detection and per-device Bearer token provisioning.

---

## [2026-10-02] — End of `phumy2` IFTTT Historic Dataset

### Changed
- Final recorded entry in the `phumy2` Google Sheets / `kreier/solardata` archive (`2026-10-02T14:00:00Z`), totaling **419,525 readings** across 2020–2026.

---

## [2020-06-15 to 2023-12] — Legacy IFTTT Operation (`phumy2`, `phumy2a`, `phumy2b`)

### Added
- **2020-06-15**: Continuous logging started for Phu My Hung #2 (`phumy2`) on WEMOS LOLIN32 Lite with 0.063 mA deep sleep current and 2000 mAh LiPo battery (up to 36 days battery life).
- **2020-06-17 (`SolarAISVN_v0.9.ino`)**: Added `reg_b` (`SENS_SAR_READ_CTRL2_REG`) preservation in RTC slow memory across deep sleep, 9-channel array, and `credentials.h` separation.
- **2020-06-19 (`SolarAISVN2_v0.2.ino`)**: Added RTC GPIO load control (`GPIO_NUM_25`) for sleep-persistent pin state.
- **2020-07-04 to 2020-07-12 (`Voltage_phumy`)**: Bench ADC-to-voltage calibration and discharge testing (5,553 readings).
- **2020–2026 Google Sheets Rollover**: IFTTT applet automatically created a new Google Sheet every **2,000 rows**, producing folders `phumy2`, `phumy2a`, and `phumy2b` archived in [`kreier/solardata`](https://github.com/kreier/solardata).
