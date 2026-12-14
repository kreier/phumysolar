# ADR 0001: WEMOS LOLIN32 Lite & 0.063 mA Deep Sleep Power Budget

- **Status**: Accepted
- **Date**: 2020-06-15 (Updated 2026-11-23)

## Context

The Phu My Hung outdoor solar station must run unattended for weeks or months on a single **2000 mAh** LiPo battery without relying on continuous mains power. Standard ESP32 development boards often draw 5–15 mA in deep sleep due to inefficient USB-UART bridges and linear voltage regulators.

## Decision

Use a **WEMOS LOLIN32 Lite** (measured **0.063 mA / 63 µA** in deep sleep) paired with a **2000 mAh LiPo** battery and an analog temperature sensor.

## Consequences

- **2020–2026 Legacy Firmware**: With 2-minute wake cycles and uncached Wi-Fi + IFTTT HTTP requests, the station achieved up to **36 days** of battery autonomy.
- **2026 `kreier/solar` Firmware**: With 10-minute wake cycles and cached Wi-Fi BSSID/channel fast-connect, the station entered a pure-battery run on **2026-11-21 14:00** discharging at **4.9 mV/day**, projecting **>150 days** of continuous operation.
