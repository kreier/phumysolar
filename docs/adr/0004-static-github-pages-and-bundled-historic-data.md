# ADR 0004: Static GitHub Pages Explorer with Bundled Historic CSVs

- **Status**: Accepted
- **Date**: 2026-12-14

## Context

The historic `phumy2` dataset (2020–2026, 419,525 readings) is currently hosted in `kreier/solardata`. Users of `kreier/phumysolar` need an interactive interface to explore this historic data directly alongside the hardware/software documentation, selectable in **English, German, and Vietnamese**, with **Light/Dark mode**, deployed automatically via **GitHub Actions**.

## Decision

1. Bundle the pre-aggregated `phumy2` **daily** (84 KB) and **hourly** (1.6 MB) CSVs directly in `site/data/phumy2/`.
2. Build a zero-build, dependency-free static web app (`site/index.html`, `site/styles.css`, `site/i18n.js`, `site/app.js`) using HTML5 Canvas for interactive time-series visualization.
3. Deploy `site/` to GitHub Pages via `.github/workflows/deploy-pages.yml`.

## Consequences

- Zero backend cost, zero external CDN/runtime fragility, and instant client-side filtering across 2020–2026.
- Live post-November 2026 telemetry remains linked to [`kreier.github.io/solar/`](https://kreier.github.io/solar/) (`PHUMY`).
