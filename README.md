# KeyChromatic Studio

[**Open the studio**](https://firasenax.github.io/keychromatic/) · [Verify this deployment](docs/deployment.md) · [Security policy](SECURITY.md) · [Contributing](CONTRIBUTING.md)

**Turn a name and a mood into fixed-size UV-print artwork.**

A browser studio, guided agent skill and local renderer for personalizing security keys, primarily **YubiKey 5C NFC** with the **xTool O1 Omni Printer**. Choose from **50 original styles**, add a name, optionally number a set, and export artwork with the keyring, contact and other protected areas already excluded. Optional image generation runs on **your own machine** through a local ComfyUI installation.

The artwork can change. The selected print geometry stays fixed.

[Quick guide (DE)](docs/guide.html) · [Browse the 50 styles](docs/style-gallery.svg) · [Local AI setup](docs/local-ai.html) · [Skill instructions](SKILL.md) · [Fit and calibration](references/scan-v2.md)

## What it does

- **50 original procedural styles:** tropical flowers, Halloween, heavy metal, rave, digital rain, epic fantasy, urban pursuit, nature, geometric art and more.
- **Names and key numbers:** `Mira`, `Mira #2`, or a reproducible series such as `Mira #1` through `Mira #3`.
- **Front, back or both:** standard touch-contact and separate Bio sensor/bezel/LED exclusions.
- **Fixed physical output:** 32 × 17 mm SVG and 1512 × 803 px transparent PNG with 1200 dpi metadata.
- **Separate ink layers:** color, white-underbase and optional name-only or full-coverage varnish masks.
- **Exact outlined lettering:** Unicode text from a suitable local font; no font binaries are bundled.
- **Reusable design batches:** the same style and background across all names in a set.
- **Optional illustrated backgrounds:** import a PNG while keeping the dimensions, lettering and exclusions under deterministic control.
- **An interactive browser studio:** searchable style cards, live preview, model/side controls, artwork positioning, project save/load and PNG/SVG/ZIP downloads.
- **Local AI:** connect to your own ComfyUI installation. No paid cloud image API and no shared generation service operated by this project.
- **Optional laser output:** threshold or dithering, with protected areas kept white even when the artwork is inverted.

The built-in designs run without an image-generation service. The web app can be served through GitHub Pages or entirely from the local service. Browser SVG exports embed the same raster pixels used for the preview; the CLI also supplies SVG with outlined lettering and procedural vector artwork. A browser SVG is not presented as an outlined-vector export.

## Use the web studio

1. Pick a mood from the searchable library. Search terms such as digital rain, rave or urban pursuit lead to original styles.
2. Enter a name, choose an optional key number or series, and select the actual model and side.
3. Check any required geometry on your own key with the native-size calibration overlay.
4. Choose white-underbase/varnish masks for UV printing, or the optional monochrome laser mode.
5. Download the PNG, raster-backed SVG or full ZIP package. A multi-name batch uses the ZIP export.

New designs in the Studio start with the current `scan-v2` profile. The preview is available immediately; production export requires checking that profile on the actual key. Explicitly selected profiles and profiles in loaded projects are preserved. The CLI keeps `original-v1` as its compatibility default.

The print-file preview and exported pixels use the same renderer. The separate “Am Key” view is a schematic placement illustration. Project JSON files preserve the design and embedded artwork, but intentionally reset fit confirmations when opened. Local connection codes are never included in saved projects.

### Generate a background with local AI

Each user runs their own compatible ComfyUI installation and image model. Start the project's local bridge with:

```sh
npm run local
```

Open **Lokale KI** in the studio, use the displayed local address and enter the connection code printed in your terminal. Select an available model and describe the mood. The local model creates a background; the deterministic renderer adds the exact name and physical exclusions afterward.

No image model is bundled. Generation speed and quality depend on your model and hardware. The bridge supports its documented standard checkpoint workflow; arbitrary ComfyUI workflows are not implied. If a browser blocks a GitHub Pages page from reaching a loopback service, use the complete studio at the local bridge URL instead. See [the full local AI setup](docs/local-ai.md).

## Ask the skill

Give an agent that supports `SKILL.md` this repository's [skill instructions](SKILL.md). Keep the complete folder structure so its scripts, references and assets remain available. Installation and skill selection depend on the agent you use.

For **local Codex**, clone this repository into a fresh
`~/.agents/skills/yubikey-5c-nfc-designer` directory, then install the rendering
dependencies there as described below. An existing clone can instead be copied
as a complete folder into that location; do not copy private jobs or model files.
Codex discovers skills in `~/.agents/skills` and project `.agents/skills` folders.
Invoke it with `$yubikey-5c-nfc-designer` or select it with `/skills`.
If the new skill does not appear, restart Codex. See the
[official skill installation documentation](https://learn.chatgpt.com/docs/build-skills).

The agent follows the same catalog and fixed geometry as the studio. Its local
ComfyUI route requires execution on the computer running ComfyUI and the bridge;
a hosted Codex workspace cannot reach your desktop through its own loopback address.

Example requests:

> „Mira, Rückseite, Halloween, mit der Nummer #2.“

> „Drei Keys für Jonas, nummeriert ab #1, Techno/Rave in Neonpink und Türkis.“

> „Robin im Stil einer nächtlichen Verfolgungsjagd. Zeig mir drei passende Stimmungen.“

> „Luca, Vorderseite eines Bio. Nutze meine bereits geprüfte Passreferenz.“

The skill collects the missing choices, selects an appropriate style, establishes any missing fit evidence, then creates the files. A new name or color does not require recalibrating an unchanged, already checked profile and setup.

## Run it locally

### Requirements

- Node.js **22 or newer**.
- Python **3.11 or newer**, available as `python3`.
- The dependencies in [`package.json`](package.json) and [`requirements.txt`](requirements.txt).
- An installed static TTF/OTF font containing the requested characters. The default discovery tries DejaVu Sans or Liberation Sans; use `--font` for another local font.
- A system HarfBuzz library for complex-script shaping. The fallback rejects unsupported shaping rather than substituting letters.

The following commands use a POSIX shell. They do not establish tested Windows support.

From your local clone of this repository:

```sh
npm ci --ignore-scripts
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install --require-hashes --only-binary=:all: -r requirements.txt

node scripts/render.cjs --help
```

Keep output jobs outside this repository/skill directory. Each render needs a fresh output directory.

### One name, no number

```sh
node scripts/render.cjs \
  --name 'Mira' \
  --style neon-bloom \
  --side back \
  --out-dir ../yubikey-jobs/mira-neon-01
```

### One chosen number

```sh
node scripts/render.cjs \
  --name 'Jonas' --number 2 \
  --style heavy-metal \
  --side back \
  --out-dir ../yubikey-jobs/jonas-metal-02
```

### A numbered series

```sh
node scripts/render.cjs \
  --name 'Robin' --count 3 \
  --style urban-hunt \
  --side back \
  --varnish name \
  --out-dir ../yubikey-jobs/robin-hunt-series
```

This creates `Robin #1`, `Robin #2` and `Robin #3`. Add `--number-start 4` to start at `#4` instead.

For multiple people, repeat `--name` or use a JSON array:

```sh
node scripts/render.cjs \
  --names-json '["Mira","Luca"]' --count 2 \
  --style rave-pulse \
  --side back \
  --out-dir ../yubikey-jobs/rave-series
```

Each person gets their own sequence beginning at `#1`. A job supports up to 100 generated labels. `--number` and `--count` cannot be combined. Without numbering flags, the exact supplied label remains unchanged; a literal `--name 'Mira #1'` is also supported. Quote labels containing spaces or `#` in the shell.

Automatic numbering requires the separate outlined text layer. It cannot change lettering already baked into a `--text-in-art` image.

## Choose a mood

The catalog contains 50 original recipes with a palette, mood description and illustration guidance. Start with a few relevant choices, then explore the complete gallery.

| Mood | Example style IDs |
| --- | --- |
| Tropical / colorful | `neon-bloom`, `liquid-color`, `pixel-garden` |
| Halloween / gothic | `halloween-haunt`, `pumpkin-patch`, `ghost-parade`, `gothic-night` |
| Heavy metal / industrial | `heavy-metal`, `molten-forge`, `industrial-steel`, `electric-storm` |
| Techno / rave | `rave-pulse`, `acid-wave`, `laser-tunnel`, `midnight-equalizer` |
| Digital / cyber | `digital-rain`, `glitch-signal`, `terminal-green`, `cyber-circuit` |
| Epic fantasy | `epic-realm`, `enchanted-forest`, `dragon-scale`, `ancient-runes` |
| Urban chase / survival | `urban-hunt`, `night-escape`, `pursuit-alert`, `jungle-survival` |
| Nature / landscapes | `ocean-depths`, `koi-current`, `sakura-mist`, `alpine-dawn` |
| Minimal / geometric | `noir-signature`, `deco-arcs`, `prism-fragments`, `contour-lines` |

```sh
node scripts/styles.cjs --list
node scripts/styles.cjs --gallery ../yubikey-jobs/style-studies.svg
```

The gallery shows artwork studies. It is not a sheet of print templates: final files receive the selected hardware masks and exact outlined text.

Colors resembling neon, metal or depth are printed visual effects. They do not imply fluorescent ink, metallic ink or a raised finish.

## Model profiles and fit

The project uses **32 × 17 mm print panels**, with the keyring on the left and connector on the right. When exactly upright, the panel is **17 × 32 mm**. Overall hardware dimensions, including the connector, are not the artwork size.

| Selection | Purpose | Production status |
| --- | --- | --- |
| `original-v1` + `standard` | Original 5C NFC project layout; CLI compatibility default | Back exported for ordinary scan alignment; front needs actual fit evidence |
| `scan-v2` + `standard` | Current Studio default; revised shared-body candidate with standard contact exclusion | Back and front require their own fit evidence |
| `scan-v2` + `bio` | Bio sensor, complete conducting bezel and both LED windows | Front requires actual Bio fit evidence; Bio cannot use `original-v1` |

These are fixed **project print contours and clearances**, not manufacturer-certified dielines. Selecting a profile does not certify every device with that model name. USB-A and USB-C variants can share a body profile only where the actual body and keyring fit have been established. A private fit record for one key does not approve every other key.

Generate a native-size front overlay before a first front job:

```sh
node scripts/calibrate_front.cjs \
  --geometry-profile scan-v2 \
  --front-profile standard \
  --out-dir ../yubikey-jobs/standard-fit-v2
```

Use `--front-profile bio` for a Bio. Import the exact overlay into the xTool scan at its native dimensions. Align by translation and rotation; check the body, hole, full contact or sensor/bezel, and LEDs together. Keep the original geometry unchanged.

Unconfirmed front renders produce review output. After actual fit is established, `--front-confirmed` enables that selected front's production layers. A `scan-v2` back separately uses `--geometry-confirmed`. These flags record a completed fit check; they do not measure or improve fit themselves. Keep evidence and confirmations in the private job folder.

The Bio name strip is only 1.9 mm thick. Long labels may become too small; the renderer checks its minimum text size rather than changing the holes or stretching the key.

See [model profiles](references/model-profiles.md), [scan-v2 details](references/scan-v2.md) and [xTool workflow](references/xtool-omni.md).

## Import the output

1. Check `manifest.json` for the chosen name, side, profile and physical size. CLI jobs additionally record `productionAllowed`; browser exports record the required fit confirmations and remain disabled until those checks are confirmed.
2. Inspect the final color PNG itself, including transparent exclusions and exact spelling.
3. Import the actual production file into xTool at **Width 32 mm / Height 17 mm** before rotation.
4. Align each newly placed or flipped key with the current scan.
5. Disable the colored calibration lines for the motif print. Keep functional exclusions clear on every ink layer.

White and varnish files specify ink coverage; they are not extra RGB pictures to stack as artwork. Fit evidence establishes the geometric alignment that was inspected. It does not establish ink adhesion or the outcome of an actual print.

## Development

```sh
npm test
```

The checks cover the fixed geometry, transparent exclusions, front/back confirmation rules, Unicode lettering and numbering behavior. See the scripts for the exact checks included in the current version.

Build the static site with `npm run build`. The files in `_site` include a SHA-256 manifest. See [Contributing](CONTRIBUTING.md) for browser and integrity tests and [deployment verification](docs/deployment.md) for independent checks.
The included GitHub Actions workflow verifies the project and deploys this directory
from `main`. In the repository's **Settings → Pages**, choose **GitHub Actions** as
the source. The build uses `GITHUB_REPOSITORY` to populate the source-code link and
never deploys the local AI server, model weights, connection codes or private jobs.
See [GitHub's Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

### Validation boundaries

The implementation has been checked with unit/integration tests and an actual
browser, including downloaded UV layers, binary laser exports and mobile layout.
The local AI tests use a mock ComfyUI backend: they verify requests, responses and
access boundaries, not a particular GPU or installed checkpoint. A physical ink
print or laser engraving is not established by these software checks.

Use neutral names in public examples. Keep scans, personal labels, customer jobs, private fit records and local font files outside the source tree. New artwork should remain independent of physical geometry.

## License and independence

The original code, documentation, procedural artwork and schematic masks are covered by the [MIT License](LICENSE). Dependencies and locally selected fonts retain their own licenses. The package does not bundle manufacturer photos, logos, commercial font files, franchise artwork, band logos or television-show graphics.

Theme requests are interpreted as broad moods and original visual motifs. Digital rain, epic fantasy and urban pursuit do not reproduce a film's characters, a fictional script or a show's branding. Generated or user-supplied artwork needs its own appropriate provenance; the repository's license does not automatically cover external inputs.

**Independent project.** YubiKey and xTool product names describe compatibility. This project is not affiliated with, sponsored by or endorsed by Yubico or xTool. See [rights and provenance](references/rights-and-provenance.md).

## Related projects

- [YubiKey Engraver](https://github.com/madeinoz67/yubikey-engraver): an MIT-licensed local browser editor with front/back artwork, engraving and full-color sticker/UV exports. Useful if you prefer manual visual editing.
- [YubiKeyStickers](https://github.com/peterwilli/YubiKeyStickers): templates and a workflow for custom YubiKey stickers; check its individual asset licenses before reuse.

This skill is an independent implementation focused on guided design, reproducible personalized batches and separate UV-print masks. No code or asset bundle from the projects above is included.
