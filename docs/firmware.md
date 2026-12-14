# Firmware Evolution & Archive (`2020` – `2026`)

## 1. Timeline of Firmware Generations

| Era | Repository | Transport & Storage | Update Mechanism | Battery Life (2000 mAh) |
| :--- | :--- | :--- | :--- | :--- |
| **2020–2026 (Legacy)** | [`aisvn-data/solarpower`](https://github.com/aisvn-data/solarpower) | IFTTT Webhook (`maker.ifttt.com`) → Google Sheets (2,000-row rollover) | USB Serial only | Up to **36 days** |
| **2026–Present (Current)** | [`kreier/solar`](https://github.com/kreier/solar) | HTTPS POST + Bearer Token → Cloudflare Worker + D1 (`PHUMY`) | **OTA** (daily auto-check) + Web Serial Flasher | **>150 days** (4.9 mV/day) |

---

## 2. Archived `.ino` Sketches in This Repository

All historical `.ino` sketches recovered from `aisvn-data/solarpower` and `kreier/solar` are preserved in `firmware/`:

### `firmware/legacy/`
1. [`SolarAISVN_v0.1.ino`](../firmware/legacy/SolarAISVN_v0.1.ino)
   - Initial 2020 prototype inspired by Random Nerd Tutorials.
   - Reads raw ADC on `GPIO 34`, scales by `2.4`, posts JSON to `maker.ifttt.com`, and enters deep sleep for `120` seconds.
2. [`solarmeter_aisvn.ino`](../firmware/legacy/solarmeter_aisvn.ino)
   - 7-channel array (`{34, 35, 32, 33, 26, 22, 19}`) packing readings with `|||` delimiters into IFTTT `value1`, `value2`, `value3` along with `RTC_DATA_ATTR int bootCount`.
3. [`SolarAISVN_v0.9.ino`](../firmware/legacy/SolarAISVN_v0.9.ino) *(2020-06-17)*
   - 9-channel logger (`solar, battery, currentA, currentB, load, wind, temp, solar2, LiPo`).
   - Introduced `reg_b = READ_PERI_REG(SENS_SAR_READ_CTRL2_REG)` in `RTC_NOINIT_ATTR` to fix ESP32 ADC2 register corruption after deep sleep.
   - Moved Wi-Fi credentials to `credentials.h`.
4. [`SolarAISVN2_v0.2.ino`](../firmware/legacy/SolarAISVN2_v0.2.ino) *(2020-06-19)*
   - 6-channel logger adding `rtc_gpio_init(GPIO_NUM_25)` to hold load output state across deep sleep.

### `firmware/calibration/`
5. [`measure_phumy.ino`](../firmware/calibration/measure_phumy.ino)
   - Bench calibration sketch for Phu My Hung (`GPIO 32, 33, 34, 35`) using 100× multisampling and linear calibration equations for temperature, solar, and LiPo channels.

### `firmware/current/`
6. [`solar.ino`](../firmware/current/solar.ino) *(v1.2.1-canary)*
   - Arduino IDE entry point for the modern [`kreier/solar`](https://github.com/kreier/solar) firmware.
   - Features 100× multisampling + `analogReadMilliVolts()` deadband filtering, 10-minute sleep cadence, 48-slot RTC ring buffer for offline resilience, dual-partition **OTA** updates, and Web Serial flashing at [`kreier.github.io/solar/`](https://kreier.github.io/solar/).

---

## 3. Why Migration Happened in November 2026

In **November 2026**, the legacy IFTTT account hit a **1,000 submissions/month** rate limit. Previously, the IFTTT webhook appended each reading to a Google Sheet and rolled over to a new sheet every **2,000 rows** (archived as `phumy2`, `phumy2a`, and `phumy2b` in [`kreier/solardata`](https://github.com/kreier/solardata)).

The migration to [`kreier/solar`](https://github.com/kreier/solar) replaced IFTTT and Google Sheets with:
- **Cloudflare Worker + D1 SQLite** (`solar.kreier.workers.dev`) for unlimited, sub-second ingestion.
- **OTA Firmware Updates** so `PHUMY` can be updated remotely without physical USB access.
- **Fast-Connect Wi-Fi & 10-Minute Cadence**, cutting energy per cycle and extending 2000 mAh LiPo battery autonomy from **36 days** to **>150 days**.
