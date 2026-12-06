# Security policy

## Report privately

Use [Report a vulnerability](https://github.com/FiraSenax/keytatou/security/advisories/new) to contact the maintainer confidentially. Include the affected commit, your browser or runtime version, the impact and a minimal example with synthetic data. Please leave connection codes, private images, device identifiers and customer projects out of the report. Coordinate publication through the advisory.

Security fixes target the current `main` branch. Local installations and offline copies need to be updated by their operators. The [deployment guide](docs/deployment.md) explains how to identify a published build and verify its provenance.

## Where data goes

| Component | Data and trust boundary |
| --- | --- |
| Hosted studio | GitHub Pages serves static files. GitHub handles the HTTP requests. Image editing, rendering and downloads run in the browser. Project files may contain names and embedded images. Treat them as private. |
| Chat and image briefs | Copying a chat brief puts labels and project settings on the clipboard. The image background prompt omits labels from settings. Selecting a wordmark adds one full label. All prompts include your free text. Review it before pasting into your chosen service. Share reference images separately. |
| Local AI | A user explicitly connects to a loopback bridge with a connection code. The bridge calls the user's local ComfyUI. Prompts and images can persist in ComfyUI history and output directories. The project distributes no model or paid service credentials. |
| CLI and offline HTML | Run a trusted revision on your own machine. Keep jobs, scans, generated files and fonts outside the checkout. Review dependencies and model sources separately. |
| Publication | A GitHub-hosted workflow builds the site from an explicit file list. A separate job attests its checksum manifest and both release downloads. Only the deploy job has Pages write access. |

## Local precautions

Keep the bridge and ComfyUI on loopback. Use the randomly generated connection code and share it only with a trusted studio tab. Restart the bridge to replace its generated code. A manually configured code must be replaced at its source. Keep terminal output private. The browser may remember the endpoint address. Project exports exclude the code.

Browsers authorize origins at the host level. GitHub project pages under the same account share an origin. For sensitive jobs, use the studio served by the bridge itself and review the local checkout before starting it. Review any extra origins you configure. The bridge sets framing and content restrictions through response headers. The Pages HTML carries a content security policy and a referrer policy through meta tags. GitHub controls its HTTP headers.

The project handles decorative artwork. All fit confirmations refer to the user's own measurements. See the [calibration guidance](references/scan-v2.md) before producing a physical label.
