# ADR 0005: Future Programmable Solar Load & Switchable LiPo Charger

- **Status**: Proposed
- **Date**: 2026-12-14

## Context

Currently, the solar panel is permanently connected to a fixed **48 Ω** resistive load (2 × 24 Ω), which only samples one point on the panel's I–V curve, and the 2000 mAh LiPo battery is not charged by the solar panel (requiring periodic manual recharging, even at >150 days autonomy).

## Decision

Plan a next-generation hardware revision for `PHUMY` with two ESP32-controlled subsystems:
1. **Programmable Solar Load**: Replace the static 48 Ω resistor with a MOSFET/DAC-controlled programmable load and an **INA3221** I2C current/power sensor (`0x40`) so the ESP32 can sweep load steps and measure true solar power ($P = V \cdot I$) and maximum power point (MPP).
2. **Switchable LiPo Charging Module**: Insert an ESP32-switched LiPo charger between the solar panel and the 2000 mAh LiPo battery. The firmware can enable charging when battery voltage falls below a configurable threshold (e.g., `< 3.70 V`) and disconnect the charger during measurement sweeps.

## Consequences

- Enables true MPP and solar irradiance power measurement instead of $V^2 / R$ approximation.
- Transitions `PHUMY` from 150+ day battery-only operation to indefinite solar-sustained autonomy.
- Requires 2 spare GPIOs (load gate/PWM, charger enable) and I2C bus (`GPIO 21/22` on LOLIN32 Lite).
