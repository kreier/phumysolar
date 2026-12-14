# ADR 0003: ESP32 ADC Calibration, Deadband Filter & 48 Ω Static Load

- **Status**: Accepted
- **Date**: 2026-11-23

## Context

The Phu My Hung station (`PHUMY`) measures solar panel voltage (`GPIO 34`, 1 kΩ : 1 kΩ divider), LiPo battery voltage (`GPIO 35`, 10 kΩ : 10 kΩ divider), and temperature (`GPIO 32`, 10 mV/°C) without an INA3221 I2C current sensor. The ESP32 SAR ADC exhibits a ~142 mV factory polynomial offset at zero input (producing a false `0.284 V` nighttime solar reading after 2× scaling) and sleep-induced register inversion (`SENS_SAR_READ_CTRL2_REG`).

## Decision

1. Apply **100× multisampling** with `analogReadMilliVolts()` across all three ADC channels.
2. Restore `SENS_SAR_READ_CTRL2_REG` initialization after sleep cycles (building on the `reg_b` pattern first introduced in `SolarAISVN_v0.9.ino`).
3. Apply a **deadband threshold** (`raw == 0 || pin_mv <= 145`) on the solar channel so nighttime readings resolve cleanly to `0.00 V`.
4. Model solar power via Ohm's Law ($P = V^2 / R$) using the station's **48.0 Ω** static load (two 24 Ω resistors in series).

## Consequences

- Clean `0.00 V` nighttime baseline on `PHUMY`.
- Meaningful solar power estimates without an I2C current sensor, while motivating a future programmable load (ADR 0005).
