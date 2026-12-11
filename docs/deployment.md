# Build and publish Seismic Explorers

The deployment artifact is the single, self-contained `index.html` in the repository root. It contains the markup, CSS, model code, and chart renderer. The source files live in `src/`, with no browser runtime dependencies.

## Build and verify the artifact

```sh
node scripts/build.mjs
node scripts/build.mjs --check
```

Commit the edited sources and generated HTML together.

## GitHub Pages

Publish from this repository, **amham2018/Explorers**. In [GitHub Pages settings](https://github.com/amham2018/Explorers/settings/pages), select **Deploy from a branch**, **main**, and **/(root)**. This repository includes `.nojekyll` to serve the generated HTML directly.

Once Pages finishes its first build, open [the Explorers website](https://amham2018.github.io/Explorers/) and check that the library and an explorer load. Set the repository homepage to that address.

## Regression checks

When regression testing is requested, run:

```sh
node tests/models.mjs
```

For browser checks, install Playwright and its Chromium browser, then run:

```sh
npm install --no-save playwright
npx playwright install chromium
node tests/browser.mjs
```

The numerical checks exercise parameter limits and selected analytical identities. The Chromium checks open each explorer and exercise parameter edits, plot inspection, and CSV export. They also cover search, filtering, and a narrow viewport. These checks verify the implementation against its synthetic models. Field-data validation is outside their scope.
