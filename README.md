# Seismic Explorers

[Open the live collection](https://amham2018.github.io/Explorers/)

Standalone, interactive synthetic models for OBN acquisition, seismic processing, seismic imaging, rock physics and reservoir characterization. The collection follows the visual and interaction patterns of [OBN Ghost Explorer](https://amham2018.github.io/OBN-Ghost-Explorer/) and [OBN PZ Explorer](https://amham2018.github.io/OBN-PZ-Explorer/). Those two original explorers are linked from the collection.

Use sliders or type exact parameter values. Each explorer includes plotted results, numeric readouts, model assumptions, a technical reference and CSV export. Copy a scenario link to share the current input values. The offline edition is a single HTML file and runs locally without dependencies.

These tools use simplified physical models or synthetic data. Each explorer documents its assumptions. They have no field-data validation.

## Build

Run `node scripts/build.mjs` to regenerate `index.html` from the editable sources in `src/`. GitHub Pages serves the repository root from `main`.
