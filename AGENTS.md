# AGENTS.md — AI Agent Guidance & Repository Reference

This document serves as the primary technical specification and operational playbook for autonomous AI coding agents working on `kreier/phumysolar`.

---

## 1. Project Identity & Scope

`kreier/phumysolar` documents the hardware, firmware evolution, and 6+ year measurement archive (2020–2026) of the **Phu My Hung (`phumy2` / `PHUMY`)** solar monitoring station in Ho Chi Minh City, Vietnam. It also hosts a static, multilingual (`en`, `de`, `vi`), theme-aware (light/dark) web interface deployed via GitHub Actions to GitHub Pages for exploring the historic dataset interactively.

### Key System Facts (Verified)
* **Location**: Phu My Hung, District 7, Ho Chi Minh City, Vietnam (`Asia/Ho_Chi_Minh`).
* **Microcontroller**: WEMOS LOLIN32 Lite (ESP32), measured at **0.063 mA (63 µA)** in deep sleep.
* **Battery**: **2000 mAh** LiPo battery.
  * *2020–2026 Legacy Firmware*: Lasted up to **36 days** on battery.
  * *2026 `kreier/solar` Firmware*: Running purely on battery since **2026-11-21 14:00**, discharging at **~4.9 mV/day**, projecting **>150 days** of runtime.
* **Sensors & Load**:
  * Solar panel voltage (Pin 34, 1kΩ:1kΩ 2:1 divider, 48 Ω static ohmic load via two 24 Ω series resistors).
  * LiPo battery voltage (Pin 35, 10kΩ:10kΩ 2:1 divider).
  * Analog temperature sensor (Pin 32, 10 mV/°C, 1:1).
* **Historic Dataset (`phumy2`)**: **419,525** readings from `2020-06-15T02:29:00Z` to `2026-10-02T14:00:00Z`, split across Google Sheets (`phumy2`, `phumy2a`, `phumy2b`) at 2,000-row boundaries.
* **Live Telemetry & Web Serial Flasher**: [`kreier.github.io/solar/`](https://kreier.github.io/solar/) (select station `PHUMY`).

---

## 2. Repository Layout

```text
phumysolar/
├── .github/workflows/
│   └── deploy-pages.yml          # GitHub Actions workflow deploying ./site to GitHub Pages
├── docs/
│   ├── adr/                      # Architecture Decision Records (0001–0005)
│   ├── images/                   # Station photos & 2020 circuit diagram
│   ├── hardware.md               # Hardware specs, pinout, power budget, future upgrades
│   └── firmware.md               # Firmware evolution (2020 IFTTT -> 2026 OTA/Edge)
├── firmware/
│   ├── legacy/                   # Archived 2020 .ino sketches (aisvn-data/solarpower)
│   ├── calibration/              # Bench ADC calibration sketch (measure_phumy.ino)
│   └── current/                  # Entrypoint reference to kreier/solar (solar.ino)
├── site/
│   ├── index.html                # Multilingual (en/de/vi) & Light/Dark web app
│   ├── styles.css                # CSS custom properties for light/dark themes
│   ├── i18n.js                   # Translation dictionary (en, de, vi)
│   ├── app.js                    # Interactive CSV parser, canvas charts & UI controller
│   ├── images/                   # Web-served station photos
│   └── data/phumy2/              # Bundled daily & hourly CSVs (2020–2026)
├── AGENTS.md                     # This file
├── CHANGELOG.md                  # Full project timeline & release history
└── README.md                     # Project overview
```

---

## 3. Conventions & Agent Rules

1. **Data Integrity**: Never modify historical CSVs in `site/data/phumy2/` unless re-exported from [`kreier/solardata`](https://github.com/kreier/solardata).
2. **Firmware Archives**: Files in `firmware/legacy/` and `firmware/calibration/` are historical artifacts; preserve them verbatim. Active firmware development lives in [`kreier/solar`](https://github.com/kreier/solar).
3. **Multilingual Parity**: Any UI string added to `site/index.html` or `site/app.js` MUST have `en`, `de`, and `vi` keys in `site/i18n.js`.
4. **Theme Parity**: All UI components in `site/styles.css` and canvas charts in `site/app.js` MUST use CSS variables / theme-aware palettes supporting both `data-theme="light"` and `data-theme="dark"`.
5. **Architecture Decisions**: Significant hardware, telemetry, or web architecture changes require a new ADR in `docs/adr/` and an entry in `CHANGELOG.md`.
6. **Zero-Build Static Site**: `site/` uses vanilla HTML, CSS, and ES modules so it deploys directly via `actions/upload-pages-artifact` without a brittle build step.
