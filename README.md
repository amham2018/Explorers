# Seismic Explorers

[Launch Seismic Explorers](https://amham2018.github.io/Explorers/) · [User guide](docs/guide.md) · [Explorer reference](docs/catalog.md)

Interactive synthetic models for OBN acquisition, seismic processing, seismic imaging, rock physics and reservoir characterization. The collection follows the visual and interaction patterns of [OBN Ghost Explorer](https://amham2018.github.io/OBN-Ghost-Explorer/) and [OBN PZ Explorer](https://amham2018.github.io/OBN-PZ-Explorer/). Those two original explorers are linked from the collection.

Use sliders or type exact parameter values. Pin a baseline for curve overlays and metric differences, or sweep an input to measure sensitivity. Each explorer includes plotted results, numeric readouts, model assumptions, a technical reference and CSV export. Copy a scenario link to share the current input values.

These tools use simplified physical models or synthetic data. Each explorer documents its assumptions. They have no field-data validation.

## Build

Run `node scripts/build.mjs` to regenerate `index.html` from the editable sources in `src/`. See the [deployment guide](docs/deployment.md) for GitHub Pages publishing.

## Checks

Run `node tests/models.mjs` for the numerical checks. Run `node tests/browser.mjs` with Playwright and its Chromium browser installed for the UI checks.

## License

Copyright © 2026 Ameur Hamdane. All rights reserved. See [LICENSE](LICENSE) for hosted-use terms.
