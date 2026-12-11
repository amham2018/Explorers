# Seismic Explorers

[Download the latest release](https://github.com/amham2018/Explorers/releases/latest) · [User guide](docs/guide.md) · [Explorer reference](docs/catalog.md)

Standalone, interactive synthetic models for OBN acquisition, seismic processing, seismic imaging, rock physics and reservoir characterization. The collection follows the visual and interaction patterns of [OBN Ghost Explorer](https://amham2018.github.io/OBN-Ghost-Explorer/) and [OBN PZ Explorer](https://amham2018.github.io/OBN-PZ-Explorer/). Those two original explorers are linked from the collection.

Use sliders or type exact parameter values. Each explorer includes plotted results, numeric readouts, model assumptions, a technical reference and CSV export. Copy a scenario link to share the current input values. Extract **Source code (zip)** from the release and open `index.html`. The collection runs offline as a single HTML file.

These tools use simplified physical models or synthetic data. Each explorer documents its assumptions. They have no field-data validation.

## Build

Run `node scripts/build.mjs` to regenerate `index.html` from the editable sources in `src/`. See the [deployment guide](docs/deployment.md) for release packaging and GitHub Pages setup.

## Checks

Run `node tests/models.mjs` for the numerical checks. Run `node tests/browser.mjs` with Playwright and its Chromium browser installed for the UI checks.
