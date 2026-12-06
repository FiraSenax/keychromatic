# Artwork and personalization

## Choose the artwork lane

Use the original procedural styles for a fast, reproducible design. Read [the style catalog](styles.md) for the 138 choices and [the style recipes](../assets/styles.json) for their palettes, mood descriptions and tags. Keep the chosen style constant across a name or number batch.

For richer illustration, use the image tool in the active chat when available to generate an original background as a **32:17 landscape rectangle**. Read [local AI and laser](local-ai-and-laser.md); the project does not use a hosted owner-funded image API. Request no hardware, holes, contact discs, dimensions, brand marks or lettering. Keep the profile's name area visually quiet. Supply the resulting PNG with `--art`; the renderer adds exact outlined text and applies the fixed native geometry afterward. The image model must never determine physical dimensions or exclusions.

The renderer maps the entire supplied PNG to 32 × 17 mm. Prepare it in that aspect ratio rather than relying on a crop or stretching a square image. It accepts PNG input only. Treat generated artwork and source uploads as private job inputs outside the skill directory.

## Preserve the exact name

Pass the requested Unicode string unchanged. Preserve accents, combining marks, capitalization and script. Do not transliterate a name to fit a font. The renderer accepts one to one hundred distinct names through repeated `--name` arguments or a JSON array; do not combine both input forms. Empty names, surrounding whitespace, control characters and names longer than 120 code points are rejected rather than silently altered.

Try `--brush` for supported Latin labels. A custom transparent PNG works with `--lettering file.png --lettering-text "Exact label"` for one job. The alpha defines both text and name varnish. Visually verify spelling. For other scripts use a local static TTF/OTF with the necessary glyphs. The default lookup tries installed DejaVu Sans or Liberation Sans; no font files are included in this package. Pass `--font` when another local font is appropriate. Variable font files are not accepted. The Python helper uses the local HarfBuzz shared library when available. Without HarfBuzz, its limited fallback refuses unsupported complex shaping instead of producing substitute letters.

The renderer fits an outlined name into the fixed text region. If the full name cannot meet its minimum text-height check, choose a suitable narrower local font or ask for an acceptable shorter label. Do not edit the profile or scale the entire print to make the name fit. The standard front uses the connector-side vertical strip. The Bio front uses the narrower strip between ring and sensor so its two LED windows remain clear. The back uses a horizontal name field. Read [scan-v2](scan-v2.md) before rendering a new front.

The output filename is sanitized for portability and disambiguated against case-insensitive collisions. `manifest.json` retains `originalName`, `keyNumber`, `displayText` and `text.exactString` in each entry. `name` remains the displayed label for compatibility. A literal label such as `Mira #1` has a null `keyNumber`: literal text is preserved, not reverse-parsed. Inspect the visible text as well as `text.exactString`; a convenient filename is not the authoritative spelling.

## Optional key numbering

Leave numbering off unless requested. Treat the key number as part of the exact printed label and fit it inside the same fixed text region.

| Request | CLI | Printed labels |
| --- | --- | --- |
| One key without number | `--name 'Mira'` | Mira |
| One chosen key number | `--name 'Mira' --number 2` | Mira #2 |
| Three numbered keys | `--name 'Mira' --count 3` | Mira #1, Mira #2, Mira #3 |
| Continue at four | `--name 'Mira' --count 2 --number-start 4` | Mira #4, Mira #5 |
| Preserve a full supplied label | `--name 'Mira #1'` | Mira #1 |

For multiple base names, repeat the sequence for each name in input order. For example `--name 'Mira' --name 'Jonas' --count 2` yields Mira #1, Mira #2, Jonas #1 and Jonas #2. The maximum is 100 generated labels per run, independent of selecting one or both sides. A one-item numbered series (`--count 1`) deliberately prints `#1`; omit numbering flags to leave it off.

Do not combine `--number` with `--count` or `--number-start`; the start option requires a count. Numbers must be positive integers within the renderer's accepted range. Already numbered labels combined with automatic numbering are rejected to prevent doubled suffixes. Explicitly supplied irregular labels can be passed as a literal list, without automatic numbering.

Quote complete labels and JSON arguments in shell commands so a `#` is preserved. Keep the same artwork, seed and masks for the complete series. A number change never changes a hole, sensor exclusion or panel size.

## Render a name or batch

Run commands from the skill folder. Set the job root to an absolute directory **outside** this skill. Use a fresh output directory for each run; the renderer refuses to mix a new result with an existing manifest or output file.

```sh
YUBIKEY_JOB_ROOT="/absolute/path/to/private-jobs"

node scripts/render.cjs \
  --name "Mira" \
  --style neon-bloom \
  --side back \
  --out-dir "$YUBIKEY_JOB_ROOT/mira-neon-01"
```

Use the same style and background for a set of names:

```sh
node scripts/render.cjs \
  --names-json '["Mira","Jonas","Luca","Robin"]' \
  --style aurora-flow \
  --side back \
  --varnish name \
  --out-dir "$YUBIKEY_JOB_ROOT/aurora-set-01"
```

For a background-only PNG, keep exact text as a separate layer:

```sh
node scripts/render.cjs \
  --name "Luca" \
  --style neon-bloom \
  --art "$YUBIKEY_JOB_ROOT/tropical-background.png" \
  --font "/absolute/path/to/local-static-font.ttf" \
  --varnish name \
  --out-dir "$YUBIKEY_JOB_ROOT/luca-illustrated-01"
```

With `--art`, the style still supplies the label and text color. A background-only PNG may be reused across multiple names. Choose a palette with suitable contrast and verify the shortest and longest labels in a batch.

## Handle lettering already embedded in artwork

Prefer the separate outlined text layer. Use `--art ... --text-in-art` only when the artwork already contains **one exact requested label**, such as original hand lettering that the user wants to retain. This combination accepts exactly one literal label and rejects automatic key numbering. Visually verify every character, the text's safe placement and the final clipped output; the renderer cannot rename, renumber or spell-check embedded pixels.

Do not use `--varnish name` with embedded lettering. A separate name mask is unavailable, so the renderer rejects that combination. Use `--varnish none` or `--varnish full` when appropriate. For additional names, create separate artwork or return to background-only art plus outlined names; never label one baked-name image as several different people.

## Inspect and deliver

Read `manifest.json` after rendering. Use its explicit file lists and `productionAllowed` status. Follow the front-side confirmation flow in [SKILL.md](../SKILL.md); do not add `--front-confirmed` merely to make production files appear.

For UV, show the actual final masked **Color PNG** and link that same file. A generated background, style study or file labeled `PREVIEW` or `REVIEW_ONLY` is not a production image. If a placement visualization is helpful, label it separately and do not substitute it for the downloadable print graphic. For a requested laser job, convert an accepted production job with `scripts/laser.cjs`, then show and deliver that exact binary output; see [local AI and laser](local-ai-and-laser.md).

Deliver Color PNG/SVG and, when needed, the separate White and Varnish coverage masks. The white and varnish files specify ink coverage; they are not extra RGB pictures to stack as color artwork. Every production layer uses the same fixed exclusions. State **Width 32 mm · Height 17 mm** for the current profile, and keep the filename's side and name visible. Store and share finished job artifacts through the normal file workflow, outside the installed skill tree.

## Local runtime setup

Reuse the provided runtime when its dependencies are already available. For a standalone environment, use **Node.js 22 or newer** and **Python 3.11 or newer**. The pinned direct dependencies are recorded in `package.json` and `requirements.txt`.

Example setup in a POSIX shell:

```sh
npm ci --ignore-scripts
python3 -m venv .venv
. .venv/bin/activate
python -m pip install --require-hashes --only-binary=:all: -r requirements.txt
node scripts/render.cjs --help
```

Install the HarfBuzz shared library with the operating system's package manager when complex-script shaping is required, and ensure the dynamic loader can find it. HarfBuzz is a system library, not an additional Python package in this implementation. Install or provide a suitable static local font; Fontconfig is optional for automatic discovery. In a managed runtime, the renderer also recognizes `CODEX_PRIMARY_RUNTIME_NODE_MODULES` and `CODEX_PRIMARY_RUNTIME_PYTHON` when supplied by that environment.

Keep dependency installations, local environments and private job files out of a public source release. See [rights and provenance](rights-and-provenance.md) for the separate license scopes of this package, its dependencies, fonts and supplied artwork.
