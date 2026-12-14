# Hardware Architecture — Phu My Hung Solar Station (`phumy2` / `PHUMY`)

## 1. Overview

The Phu My Hung solar station has operated continuously since **June 2020** in District 7, Ho Chi Minh City, Vietnam (`Asia/Ho_Chi_Minh`). It is built around an ultra-low-power **WEMOS LOLIN32 Lite** (ESP32) paired with a **2000 mAh LiPo battery**, a small solar panel with a static resistive load, and an analog temperature sensor.

![Phu My Hung 2020 Hardware Setup](images/2020-05-16_setup.jpg)

---

## 2. Core Components

| Component | Specification | Notes |
| :--- | :--- | :--- |
| **Microcontroller** | WEMOS LOLIN32 Lite (ESP32) | Selected for low quiescent current; measured **0.063 mA (63 µA)** in deep sleep |
| **Battery** | 3.7 V **2000 mAh** LiPo | JST-PH 2.0 connector; 36 days runtime (2020 firmware) → **>150 days** projected (2026 firmware at 4.9 mV/day) |
| **Solar Panel** | Small 6V / 2W test panel | Measured open/loaded voltage across static load |
| **Static Solar Load** | **48 Ω** (2 × 24 Ω resistors in series) | Allows power estimation via $P = V^2 / R$ |
| **Temperature Sensor** | Analog 10 mV/°C sensor (e.g. LM35 / TMP36 style) | Direct 1:1 connection to ADC1_CH4 |

---

## 3. Pinout & Voltage Dividers

| ESP32 Pin | ADC Channel | Signal | Divider Network | Scaling Formula |
| :--- | :--- | :--- | :--- | :--- |
| **GPIO 32** | `ADC1_CH4` | Ambient / Enclosure Temperature | 1:1 (Direct) | `temp_c = pin_mv * 0.1` (°C) |
| **GPIO 34** | `ADC1_CH6` | Solar Panel Voltage | 1 kΩ : 1 kΩ (2:1) | `solar_v = (pin_mv * 2.0) / 1000` *(0 if raw=0 or pin_mv ≤ 145)* |
| **GPIO 35** | `ADC1_CH7` | LiPo Battery Voltage | 10 kΩ : 10 kΩ (2:1) | `lipo_v = (pin_mv * 2.0) / 1000` |

> [!NOTE]
> The 2020 circuit diagram (`docs/images/20200605_circuit.png`) shows the original AISVN / Phu My Hung resistor divider layout before standardizing on the 3-channel pinout above.

![2020 Circuit Diagram](images/20200605_circuit.png)

---

## 4. Power Budget & Battery Autonomy

### 2020–2026 Legacy Firmware (`aisvn-data/solarpower`)
- **Sleep Current**: **0.063 mA** (63 µA) on the LOLIN32 Lite.
- **Wake Interval**: Every 2 minutes (120 s) in early sketches, later tuned.
- **Wi-Fi + HTTP**: Uncached Wi-Fi association + plain HTTP POST to `maker.ifttt.com`.
- **Measured Autonomy**: Up to **36 days** on the 2000 mAh LiPo battery.

### 2026 Modern Firmware (`kreier/solar`)
- **Wake Cadence**: Every **10 minutes** (600 s) with cached Wi-Fi BSSID/channel fast-connect (~1.1 s active cycle).
- **Pure Battery Test**: Starting **2026-11-21 14:00**, the station has been running purely on its 2000 mAh LiPo battery.
- **Measured Discharge Rate**: **4.9 mV/day**.
- **Projected Runtime**: **>150 days** on a single charge.

---

## 5. Planned Hardware Upgrades

1. **Programmable Solar Load (Real Power Measurement)**:
   - Replace the fixed 48 Ω (2 × 24 Ω) resistor load with a **programmable load controlled by the ESP32** (e.g., MOSFET-switched resistor bank or PWM/DAC electronic load) paired with an **INA3221** I2C current/voltage sensor (`0x40`) to measure true I–V curves and maximum power point ($P = V \cdot I$) rather than relying on $P = V^2 / R$.
2. **Switchable LiPo Solar Charging Module**:
   - Add an ESP32-controlled **switchable LiPo charging module** between the solar panel and the 2000 mAh LiPo battery so the station can harvest solar energy when battery voltage drops below a threshold while isolating the panel during open-circuit / load-sweep measurements.
