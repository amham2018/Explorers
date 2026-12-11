# Seismic Explorers

[Download the standalone collection](https://github.com/amham2018/Explorers/releases/latest/download/Seismic-Explorers.html)

Standalone, interactive synthetic models for OBN acquisition, seismic processing, seismic imaging, rock physics and reservoir characterization. The collection follows the visual and interaction patterns of [OBN Ghost Explorer](https://amham2018.github.io/OBN-Ghost-Explorer/) and [OBN PZ Explorer](https://amham2018.github.io/OBN-PZ-Explorer/). Those two original explorers are linked from the collection.

Use sliders or type exact parameter values. Each explorer includes plotted results, numeric readouts, model assumptions, a technical reference and CSV export. Copy a scenario link to share the current input values. The offline edition is a single HTML file and runs locally without dependencies.

These tools use simplified physical models or synthetic data. Each explorer documents its assumptions. They have no field-data validation.

## Build

Run `node scripts/build.mjs` to regenerate `index.html` from the editable sources in `src/`. The built HTML is the release asset. To serve it with GitHub Pages, select the root of `main` as the Pages source.

## Checks

Run `node tests/models.mjs` for the numerical checks. Run `node tests/browser.mjs` with Playwright and its Chromium browser installed for the UI checks.
