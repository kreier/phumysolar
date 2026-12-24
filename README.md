# phumysolar — Phu My Hung Solar Station (`phumy2` / `PHUMY`)

![GitHub License](https://img.shields.io/github/license/kreier/phumysolar)

Hardware, firmware archive, Architecture Decision Records (ADRs), and interactive historic data explorer for the **Phu My Hung solar monitoring station** in Ho Chi Minh City, Vietnam — operating since **June 2020** on a **WEMOS LOLIN32 Lite (ESP32)** (`0.063 mA` deep sleep) and a **2000 mAh LiPo battery**.

- **Historic Data Explorer (2020–2026)**: Deployed from [`site/`](site/) via GitHub Actions (English, German, Vietnamese; Light & Dark mode)
- **Live Telemetry & Web Serial Flasher**: [kreier.github.io/solar/](https://kreier.github.io/solar/) (select station **`PHUMY`**)
- **Original Historic Archive**: [kreier.github.io/solardata/#explore?station=phumy2](https://kreier.github.io/solardata/#explore?station=phumy2)

---

## Key Highlights

| Metric | 2020–2026 Legacy (`aisvn-data/solarpower`) | 2026–Present (`kreier/solar`) |
| :--- | :--- | :--- |
| **Microcontroller** | WEMOS LOLIN32 Lite (`0.063 mA` deep sleep) | WEMOS LOLIN32 Lite (`0.063 mA` deep sleep) |
| **Battery** | 2000 mAh LiPo (up to **36 days** runtime) | 2000 mAh LiPo (**>150 days** projected at `4.9 mV/day` since 2026-11-21 14:00) |
| **Sensors** | Solar voltage, LiPo voltage, Temperature | Solar voltage (48 Ω static load), LiPo voltage, Temperature |
| **Backend** | IFTTT Webhook → Google Sheets (2,000-row rollover) | Cloudflare Worker + D1 (`solar.kreier.workers.dev`) |
| **Updates** | USB Serial | Over-The-Air (**OTA**) + Web Serial Flasher |
| **Historic Records** | **419,525 readings** (`2020-06-15` to `2026-10-02`) | Live continuous telemetry |

---

## Documentation & Archive

- [`AGENTS.md`](AGENTS.md) — Agentic-ready operational guide and repository map
- [`CHANGELOG.md`](CHANGELOG.md) — Full project timeline and firmware changelog (2020–2026)
- [`docs/hardware.md`](docs/hardware.md) — Hardware specs, pinout, power budget, and future upgrades (programmable load + switchable LiPo charger)
- [`docs/firmware.md`](docs/firmware.md) — Firmware evolution and archived `.ino` sketches
- [`docs/adr/`](docs/adr/README.md) — Architecture Decision Records (`0001`–`0005`)
- [`firmware/`](firmware/) — Archived `.ino` sketches (`legacy/`, `calibration/`, `current/`)
- [`site/`](site/) — Multilingual (`en` / `de` / `vi`) & Light/Dark interactive web interface
