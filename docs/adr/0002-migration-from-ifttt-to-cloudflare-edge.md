# ADR 0002: Migration from IFTTT + Google Sheets to Cloudflare Edge & D1

- **Status**: Accepted
- **Date**: 2026-11-18

## Context

From **June 2020 to October 2026**, the station (`phumy2`) submitted readings via **IFTTT Maker Webhooks** (`maker.ifttt.com`), which appended rows to Google Sheets and rolled over to a new sheet every **2,000 rows** (`phumy2`, `phumy2a`, `phumy2b` — 419,525 total readings archived in `kreier/solardata`). In **November 2026**, the legacy IFTTT account hit a **1,000 submissions/month** rate limit, halting data collection at 10-minute or 2-minute intervals.

## Decision

Migrate telemetry ingestion and firmware management to [`kreier/solar`](https://github.com/kreier/solar):
1. **Ingestion & Storage**: Cloudflare Worker (`solar.kreier.workers.dev`) backed by Cloudflare D1 SQLite, with station ID `PHUMY`.
2. **Firmware Updates**: Dual-partition **OTA** (Over-The-Air) updates checked daily, plus browser-based Web Serial flashing at [`kreier.github.io/solar/`](https://kreier.github.io/solar/).

## Consequences

- Eliminates third-party webhook quotas and 2,000-row spreadsheet fragmentation.
- Enables remote OTA firmware updates on `PHUMY` without dismounting the outdoor enclosure.
- Legacy IFTTT `.ino` sketches are preserved in `firmware/legacy/` for historical reproducibility.
