# Build and publish Seismic Explorers

The deployment artifact is the single, self-contained `index.html` in the repository root. It contains the markup, CSS, model code, and chart renderer. The source files live in `src/`, with no browser runtime dependencies.

## Build and verify the artifact

```sh
node scripts/build.mjs
node scripts/build.mjs --check
```

Commit the edited sources and generated HTML together. A tagged GitHub release includes the standalone HTML and this documentation in its automatic source archive. Check that the release ZIP contains the intended `index.html` before sharing it.

## GitHub Pages

In **Settings → Pages**, set the build source to **Deploy from a branch**, then select **main** and **/(root)**. The root contains `.nojekyll` so GitHub Pages can serve the static HTML directly. Once GitHub reports a successful deployment, open the URL shown in Pages settings and check that the library and an explorer load.

The [repository's Pages settings](https://github.com/amham2018/Explorers/settings/pages) require an account or integration with permission to configure Pages. The [GitHub release](https://github.com/amham2018/Explorers/releases/latest) is the offline distribution path.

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
