---
name: yubikey-5c-nfc-designer
description: KeyChromatic Studio creates personalized UV-print and laser artwork primarily for YubiKey 5C NFC and xTool O1 Omni Printer, with a separate Bio front profile. Guide names, optional key numbers, 50 original moods, local ComfyUI backgrounds and front/back selection; export fixed-size PNG/SVG batches and white/varnish masks. Use for Halloween, heavy metal, techno/rave, digital rain, epic fantasy, urban manhunt and YubiKey fit troubleshooting. Keep geometry fixed, establish actual device fit and use the user's local AI instead of owner-funded cloud generation.
---

# KeyChromatic Studio

Build an independent, guided designer for a specific physical product. The compatible technical skill name remains `yubikey-5c-nfc-designer`. Keep **artwork and names variable** while keeping the **selected print profile fixed**. Default to German; follow the user's language. The primary workflow is direct UV printing with an xTool O1 Omni Printer; laser output is an optional, separate binary-artwork conversion. If the user calls it “X1 Omni” in this context, recognize the intended printer without repeatedly correcting the name. The installed skill runs from Codex or a local shell without requiring the public web app.

## Non-negotiable geometry

Use `assets/geometry.json` and `scripts/render.cjs` for every production file. Never ask an image model to invent the silhouette, holes, contact position, or physical dimensions.

| Item | Fixed project profile |
| --- | --- |
| Print panel | 32 × 17 mm; corner radius 1 mm |
| Keyring exclusion | Ø6 mm; original-v1 centre (4.6, 8.5); scan-v2 candidate centre (4.0, 8.5) |
| Front contact exclusion | Centre (17.8, 8.5) mm; standard Ø12 mm; Bio candidate Ø16 mm |
| Bio indicator exclusion | Rounded region x27–31.5 / y7–10 mm for both LED windows |
| Orientation | Keyring left, USB connector right |
| PNG | 1512 × 803 px; 1200 dpi metadata; UV exclusions transparent, laser exclusions white |
| SVG | Native 32 × 17 mm; UV lettering outlined; laser SVG embeds the binary raster |

These are **project print contours and clearances**, not a manufacturer-certified dieline. The manufacturer's 45 × 18 mm dimensions describe the complete 5C NFC, including the connector. Do not set the artwork to 45 × 18 mm. Do not describe a protected diameter or LED region as the physical size of the hardware feature. The new scan-v2 and Bio values are explicit review candidates; read [scan-v2](references/scan-v2.md) before using them.

The back profile was accepted in the originating design work; each newly placed key still needs ordinary scan alignment. The front profile is photo-derived and must first be checked against the actual key. Read [geometry and front fit](references/geometry-and-front.md) for the distinction and procedure. Do not apply it to a YubiKey 5 NFC, 5C without NFC, Bio, Nano, or another model without an explicitly established and implemented model mapping.

When using supplied 5-series/Bio scans, read [model profiles](references/model-profiles.md). USB-A/C may share a frame and rear contour once body and keyring agreement is established; the connector alone does not require another design. Keep the standard contact and Bio sensor/bezel/LED exclusions separate. The renderer implements versioned body profiles and standard/Bio front profiles; a selector is not evidence that an unexamined device fits.

## 1. Collect only missing design choices

Reuse preferences, names, confirmations and setup details already given in the conversation. Ask short, grouped questions only for information needed next:

- **Text:** exact name, initials, other short wording, or a list of names. Preserve spelling, case, punctuation and Unicode. Use neutral examples such as Mira, Jonas, Luca and Robin.
- **Numbering:** omit by default. Accept a specific suffix such as `#2`, or a requested series such as `#1–#3`. Preserve a literal full label such as `Mira #1`; never add a second automatic suffix. For a batch, restart the selected sequence for each name unless the user asks for an explicitly different label list.
- **Look:** preferred style, palette and typography. Start with three appropriate choices; show all 50 when the user wants a catalog.
- **Side:** back, front, or a matching pair. Default to back when the context does not request front printing.
- **Output:** default to UV; use the laser conversion only when requested. A laser file describes black/white coverage and does not choose a machine or material preset.

A brief such as “Mira, Neon Bloom, Rückseite” is sufficient to create files. Do not add a generic approval step. Arbitrary ordinary names need no rights questionnaire. If a name cannot fit legibly, try a suitable narrower licensed font; ask about a shortened label only when necessary. Never enlarge the key or move its holes to fit text.

## 2. Choose artwork without changing the profile

Read [styles](references/styles.md) and `assets/styles.json`. The 50 built-in styles are original procedural SVG artwork; they work without an image service. Use their categories, moods and tags to offer three relevant choices. Cover Halloween and gothic, heavy metal and industrial, techno/rave, digital worlds, epic fantasy, urban pursuit/survival, nature and the established abstract/floral styles.

Interpret familiar cultural references as a request for a mood. Map “Matrix” to original digital rain, “Herr der Ringe” to original epic fantasy, and “Manhunt” to original urban pursuit or survival. Explain the chosen visual direction briefly and proceed; do not insert franchise logos, characters, show graphics, distinctive fictional scripts or copied maps. Public catalog names and artwork stay original. Read the mapping table in [styles](references/styles.md).

For a catalog, run `node scripts/styles.cjs --gallery /absolute/job/styles.svg`. The gallery contains style studies, not print templates. Keep previews distinct from production files.

For richer original illustration, use the user's **local ComfyUI** through `scripts/local_ai.cjs`. This project's AI feature must not use an owner-funded hosted API or silently fall back to a cloud image service. Generate a **background-only 32:17 composition**, then add the exact name deterministically with the renderer. Read [local AI and laser](references/local-ai-and-laser.md) and [artwork and personalization](references/artwork-and-personalization.md) before this route. If local AI is unavailable, state that limitation and use a procedural style or a supplied PNG when that fulfills the request. Colors can change through a new background; never edit the protected geometry.

Keep the selected background and seed consistent across a name batch. Name substitutions must not regenerate an unrelated design. For baked-in custom lettering, generate each exact name separately and check it visually; the renderer deliberately rejects batch renaming of text baked into an image.

## 3. Render into a separate job directory

Keep customer jobs, scans, calibration records and generated outputs outside this distributable skill directory. Resolve the skill path from its installed location. Read dependency and provenance notes in [rights and provenance](references/rights-and-provenance.md) if the runtime lacks a dependency.

```bash
node scripts/render.cjs --name Mira --style neon-bloom --side back --out-dir /absolute/job/mira

node scripts/render.cjs --name Jonas --name Luca --name Robin --style aurora-flow --side back --out-dir /absolute/job/series

node scripts/render.cjs --name Mira --number 2 --style urban-hunt --side back --out-dir /absolute/job/mira-key-2

node scripts/render.cjs --name Luca --count 3 --style rave-pulse --side back --out-dir /absolute/job/luca-keys-1-to-3

node scripts/render.cjs --name Mira --style cosmic-orbit --side front --geometry-profile scan-v2 --front-profile standard --out-dir /absolute/job/front-review

node scripts/render.cjs --name Robin --style neon-bloom --side front --geometry-profile scan-v2 --front-profile bio --out-dir /absolute/job/bio-review
```

The CLI also supports `--names-json`, `--number N`, `--count N` with optional `--number-start N`, `--art background.png`, a licensed local static font via `--font`, and `--varnish none|name|full`. Use either one number or a sequence; without these flags, leave the exact label unchanged. Limit each run to 100 generated labels. Quote labels containing `#` in shell commands. Read `--help` and [personalization](references/artwork-and-personalization.md) for precise behavior. `original-v1` remains the compatibility default for reproducing earlier jobs. For new front calibration use explicit `scan-v2`; Bio requires it. There are no width, height or freely adjustable hole flags. Use a fresh output directory for each revision.

Use `--text-in-art` only when one supplied image already contains that exact single label. It cannot automatically change key numbers or provide a reliable name-only varnish mask; do not request automatic numbering or `--varnish name` in that mode. With normal outlined text, all supported names retain their exact Unicode spelling; a missing glyph must fail visibly rather than be replaced silently.

## 4. Local AI and laser output

Run the local AI client only from a Codex desktop/local execution environment on the computer running the bridge. A hosted chat or remote workspace cannot reach the user's desktop through its own `127.0.0.1`. The included bridge starts with `npm run local`, connects to the user's local ComfyUI, and requires a local connection code through `YUBIKEY_LOCAL_AI_TOKEN`. Keep that code out of source, project files and prompts. Read [local AI and laser](references/local-ai-and-laser.md) for the protocol, checkpoint selection and commands.

`scripts/local_ai.cjs` saves a 1024 × 544 background PNG and private provenance JSON. Feed that PNG to `scripts/render.cjs --art`; it is not itself a print file. Reuse the same background for all requested names and key numbers. An HTTP/protocol test against a mock backend does not demonstrate a real GPU generation or model compatibility.

For requested laser artwork, first render the correctly fitted name/style job, then run:

```bash
node scripts/laser.cjs --input-dir /absolute/job/mira-uv --out-dir /absolute/job/mira-laser --method dither
```

The converter accepts only production-enabled entries with matching fixed geometry. It writes separate binary PNGs and raster-backed SVGs: **black engraves; white does not engrave**. Every protected region stays white, including under `--invert`. Choose `--method threshold|dither` and optional `--threshold 0..255` from the visible result. Never present an ordinary color PNG as a laser file or infer laser power, speed, material suitability or an actual engraving result.

## 5. Establish the front fit once, then reuse it

An unconfirmed front render produces a marked review image and manifest, **no production layers**. A scan-v2 back also stays in review until its revised body geometry has been checked. Explain that this is a geometric fit check of the user's actual key, not another design approval. The gold area is a touch contact; do not call it the NFC antenna. For Bio, protect the complete fingerprint sensor, conducting bezel and both LED windows on every ink layer.

For the first front job:

1. Make the native-size calibration overlay with `scripts/calibrate_front.cjs --geometry-profile scan-v2 --front-profile standard|bio`; choose one actual profile, not the literal pipe expression. See [scan-v2](references/scan-v2.md). The tool also creates a transparent PNG and a downloadable ZIP.
2. Ask for the xTool scan of the front lying flat in its intended print position, or a screenshot of that scan with the overlay selected and Width/Height visible.
3. Keep the original overlay at 32 × 17 mm (17 × 32 mm when exactly 90° upright). Set size before any fine rotation; do not stretch it afterward to force bounding-box numbers. Align by translation and rotation; check the body, ring, complete contact/recess and any LEDs together. Every protected feature must lie inside its exclusion with visible reserve.
4. If the scan cannot establish that reserve, request the specific missing measurement. Do not infer submillimetre certainty from a perspective phone photo. Do not stretch the design until one circle appears to match.
5. Once actual fit is established, record the accepted geometry and front-profile hashes, device model, evidence and setup privately with the job. `--front-confirmed` enables that selected front and confirms its frame only for that front. A scan-v2 back separately uses `--geometry-confirmed` after its own actual fit is established. These flags record evidence; they perform no measurement and are never set just to bypass review output.

Reuse an existing confirmation for the same profile and setup. Do not repeat calibration because a name, color or style changes. Each newly placed or flipped key still requires position alignment in the current scan. A materially different device/profile or changed registration needs a fresh check. If the proposed geometry does not fit, report what differs and create a deliberately versioned calibration change; never silently alter the locked coordinates inside a design job.

## 6. Inspect and deliver the exact final files

Read the output manifest. It separates color, white-underbase, varnish and preview files. Inspect the final color PNG itself, including exact name spelling and transparent exclusions. For a batch, inspect at least the shortest and longest labels and every unusual script/glyph case. Use the script's geometry checks; do not assume an attractive preview proves the mask is correct.

For UV, display the **same final masked color PNG** that is linked for download. For laser, display the exact final binary laser PNG. Do not substitute an AI background, a hardware mockup, a calibration overlay, or an underbase mask. Identify intermediate artwork as a draft and make the actual production download unambiguous. The displayed holes must match the delivered file.

Deliver the final PNG and SVG; include white/varnish masks when useful for the requested workflow. Filenames include the exact-name stem, style, side, and `32x17mm`. State **Width 32 mm; Height 17 mm** and keyring-left orientation. A front that remains uncalibrated must be described as a review, not as print-ready. Save user deliverables with the available file workflow; never save private jobs into the public skill package.

If the user cannot download an SVG, provide a ZIP containing that exact SVG and concise import notes. For a calibration overlay, also offer a transparent 1512 × 803 px PNG with 1200 dpi metadata and an explicit `NICHT_DRUCKEN` filename. Rasterize the native overlay using `rasterize` from the renderer; do not use the explanatory hardware preview as the import alternative. State Width 32 mm / Height 17 mm for either format.

Read [xTool Omni workflow](references/xtool-omni.md) for import, layer semantics and fit troubleshooting. Do not invent printer presets, head height, primers, ink compatibility, or a coating approval. A fluorescent-looking RGB design does not establish fluorescent ink capability.

## Open-source boundary

The original skill code, instructions, 50 procedural artwork recipes and schematic profiles are provided under the included MIT license. Keep third-party licenses separate. Do not bundle manufacturer photos/logos, proprietary font files, stock assets, private named examples, scans or customer outputs. Describe compatibility with YubiKey and xTool factually and identify the project as independent, without suggesting endorsement. Read [rights and provenance](references/rights-and-provenance.md) before adding redistributable assets. Public publication requires a user request; a request to create a private design alone does not authorize publishing it.

## Resources

- `assets/geometry.json`: fixed coordinates, provenance and raster contract.
- `assets/styles.json`, `scripts/styles.cjs`: 50 original recipes, backgrounds and gallery.
- `scripts/render.cjs`, `scripts/text_paths.py`: clipped color/white/varnish exports and font outlines.
- `scripts/local_ai.cjs`, `local-ai/server.cjs`: local ComfyUI background generation with no hosted AI service.
- `scripts/laser.cjs`: binary laser conversion from a fitted production job, with white protected regions.
- `scripts/calibrate_front.cjs`: native-size front overlay and clearly marked explanatory preview.
- `scripts/test_geometry.cjs`: focused geometry, alpha, name and front-gate checks.
- [Geometry and front fit](references/geometry-and-front.md): measurement and calibration procedure.
- [Scan-v2](references/scan-v2.md): revised ring position, Bio bezel/LED clearances and production gates.
- [Model profiles](references/model-profiles.md): shared frames across connectors and separate Bio/5-series front exclusions.
- [Artwork and personalization](references/artwork-and-personalization.md): names, imagegen, batches and typography.
- [Local AI and laser](references/local-ai-and-laser.md): desktop loopback requirements, local model workflow and separate laser exports.
- [xTool Omni workflow](references/xtool-omni.md): import and printer-layer handling.
- [Rights and provenance](references/rights-and-provenance.md): licensing and reproducible dependency setup.
