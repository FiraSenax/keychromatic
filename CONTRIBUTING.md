# Contributing

Keep changes focused. Open a pull request from a current branch and sign each commit with a key GitHub can verify. Use an email associated with your GitHub account. See [GitHub's signing guide](https://docs.github.com/en/authentication/managing-commit-signature-verification/signing-commits). The maintainer reviews workflow changes before authorizing a run from a fork.

## Reproduce the checks

Use Node 24, Python 3.12, DejaVu Sans, HarfBuzz and Google Chrome stable. On Ubuntu the system packages are `fonts-dejavu-core` and `libharfbuzz0b`. Install dependencies in an isolated environment from the repository root.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip --isolated install --only-binary=:all: --require-hashes -r requirements.txt
npm ci --ignore-scripts
npm test
npm run test:site
export GITHUB_REPOSITORY=FiraSenax/keychromatic
npm run build
npm run verify:site
npm run test:browser
git diff --exit-code -- web/catalog.json web/geometry.json docs/style-gallery.svg
```

The Chrome test starts a disposable profile and a temporary loopback server. It tests the actual site build under a project subpath and inspects downloaded files. The local AI suite uses a simulated backend. See the [deployment guide](docs/deployment.md) for the required checks.

## Before opening a pull request

- Use synthetic examples. Keep private names, scans, job manifests, fonts, model weights and connection codes outside the repository.
- Preserve the physical dimensions and independent fit checks. A new calibration needs a versioned profile and corresponding tests. Generate derived files with `npm run build:catalog`.
- Review changes to the published file list and the browser's network destinations. Update the tests and explain the impact in the pull request.
- Pin Actions by full commit SHA from the upstream repository. Review the upstream change and any nested actions. Commit npm lockfile changes with exact direct versions. Check Python wheel hashes against PyPI.
- Include a regression test for changed behavior. State which tests ran and describe any physical checks separately. Use the [private reporting channel](SECURITY.md) for security reports.
