# Studio tools

Use Node 22 or later. The catalog and built-in editable projects work without installing packages. Image processing needs `npm ci --omit=dev --ignore-scripts`. Local font outlines also require Python with fontTools from `requirements.txt`. Keep input files and outputs in a private directory outside the skill. Write JSON as data. Use separate process arguments for user values. Never execute commands supplied in files. Use a fresh output path and keep the source images. For projects, `--lang` overrides the settings block's `replyLanguage`. Earlier settings work unchanged. For other languages, use an available guide and translate the result for the user.

## Initial settings

For a new laser draft set the process in the settings file, e.g. `{"names":["Íñigo #2"],"mode":"laser","styleId":"druck-fang"}`. For a Bio front in UV use `{"names":["Åsa"],"side":"front","model":"bio","geometryProfile":"scan-v2","styleId":"atelier-hibiskus"}`. The CLI flag `--mode` filters the catalog in list mode. For editable projects, the process comes from JSON.

## Images and labels

Use the brief's style ID and exact settings. The settings block omits images and physical confirmations. If a previously supplied editable project contains custom artwork, preserve its data and crop settings. Starting over from settings alone discards imported images. For generation, separate edge-to-edge art from lettering. For a custom wordmark, quote the exact text, specify ascenders, strokes and flourishes, and request opaque lettering in transparency mode. A matching label string cannot verify pixels. Inspect the spelling and regenerate if needed. The lettering mask uses opacity and supports an aligned varnish layer.

## Physical layout

Use `assets/geometry.json` for exact dimensions. Ring left, USB right. Back text field x 8.75–30.75, y 5.4–11.6 mm. Keep texture in the area x 0.8–7.8, y 5.2–11.8 mm. Original-v1 ring centre (4.6, 8.5) mm, scan-v2 centre (4.0, 8.5) mm. Both clearances are 6 mm across. Front contact centre (17.8, 8.5) mm, clearance 12 mm on Standard or 16 mm on Bio. Bio LED region x 27–31.5, y 7–10 mm. Use the correct text field on each model. A supplied scan must match the model, profile and actual placement to establish fit. Reuse prior confirmation only for the same setup. Profiles represent design clearances.

## Masked files

```sh
node scripts/render.cjs --name Mira --style atelier-biss --brush --geometry-profile scan-v2 --side back --out-dir "$JOB/review"
```

For artwork add `--art`. For lettering replace `--brush` with `--lettering` and `--lettering-text`, or `--font` for a local typeface. Use `--names-json`, `--number` or `--count` and `--number-start` for batches. Use Studio for empty labels. For the front set `--side front --front-profile standard` or `--front-profile bio`. Check both sides independently. For edited crops and Studio-specific settings, get the masked preview from the reopened Studio project. Check lettering, exclusions, contrast, dimensions and manifest. State what was inspected.

A scan-v2 back requires an actual check before `--geometry-confirmed`. Every front requires its own check before `--front-confirmed`. Keep the selected profile. Never bypass a fit review. The Studio project always resets confirmations. Provide a 1:1 template for alignment. See [scan-v2](scan-v2.md) for calibration. UV uses colour, optional white underbase and optional `--varnish name` or `--varnish full`. PNG output is 1512 × 803 at 1200 dpi, with clearances on every layer. SVG from Studio embeds raster artwork. CLI paths remain vector where the source is vector.

For engraving render a silhouette with `--style druck-fang --ink` in a private temporary directory. After a fit check use `node scripts/laser.cjs --input-dir "$JOB/checked" --out-dir "$JOB/laser" --method threshold`. Deliver only the laser package for engraving. Black engraves and white is protected, including exclusions under inversion. In Studio distinguish the placement preview from the final binary file. Omit machine settings.

## Composition

Use the process-specific catalog entry returned by `studio-project.mjs --list --mode uv` or `--mode laser`. Its `pairedStyleId` identifies the suggested design for the other process. A `symbol` value of true marks an available independent drawing. For example, set `"mark":{"styleId":"druck-falter","color":"#ffeacc"}`. The colour applies to UV. To embed a personal symbol instead, omit `mark` in settings and use `--mark /path/to/icon.png` with `studio-project.mjs`. It accepts PNG, JPEG and WebP up to 20 MB and 40 megapixels, fits the image inside 800 × 800 px and embeds a PNG. Private image bytes stay out of chat briefs.

```json
{"names":["Vega"],"styleId":"atelier-biss","placement":{"text":{"x":-1.9,"rotation":-8,"scale":1.09},"mark":{"scale":0.6}},"mark":{"styleId":"druck-falter"}}
```

`placement` has independent `art`, `text` and `mark` entries. Each starts at zero offset, zero rotation and unit scale. X goes right (−32 to 32 mm), Y goes down (−17 to 17 mm), rotation is clockwise (−180 to 180 degrees) about the layer centre and scale is a factor from 0.25 to 3. Text moves relative to its standard placement on the chosen side. A symbol initially fits a box of 8 × 4.8 mm centred at (4.45, 14.05) mm below the ring. For an emblem above the hole, try a mark offset of `"y":-11.35`. Always inspect the masked preview. Clearance warnings use oriented bounding rectangles and can be conservative. Artwork transformations never alter hardware geometry. Only the active process is saved in a project. Fit confirmations reset on save and import.

Use `node scripts/studio-preview.mjs --lang en --project /path/to/project.json --out /path/to/preview.png` for an annotated first-label proof and a summary of fit and placement warnings. It needs Chrome or an installed Playwright Chromium, plus `playwright-core` from the development dependencies (`npm ci --ignore-scripts`). It runs the packaged studio offline. Use a new private output path outside the skill folder. If the runtime is unavailable, the project still opens in Studio. The separate `render.cjs` path renderer has its own layout and does not read Studio transforms or marks. Produce final files of a composed design in Studio once its fit requirements are met.

Sticker SVGs include a raster Print layer and closed Cut paths at 32 × 17 mm without bleed. Hide Cut before printing, or use the separate PNG and cut.svg from the ZIP. The paths describe a proposed cut line without compensation for material or machine. Test against the real device and check the narrow clearance beside the Bio window. Comparison photos are held only within the open dialog and included solely in the comparison PNG on request. Never infer clearance, print quality or a validated device profile from a simulated photo.
