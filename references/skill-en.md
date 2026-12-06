# English · KeyTatou Studio

> Use $keytatou to design the back of a key for “Ivy”, with no number. Place two fangs above the ring hole and white lettering on red velvet. Send me the Studio project.

**[Open Studio in English](https://firasenax.github.io/keytatou/?lang=en)**

## Choose the image tool

Ask Claude to use KeyTatou. Start with `/keytatou` in Claude Code or `$keytatou` in Codex. Check whether the chat can generate image files. Choose an image editing tool for reference-based work. Without a generator, offer a catalog draft and a separate prompt for GPT Image, an image-generating Gemini model or a comparable tool. In Studio, choose **Design with AI → Image model**. Let the user choose the service. Keep names from settings out of background prompts. Review free text before sharing. Explain how the image was made. [Image tools and handoff](image-tools.md).

## From brief to artwork

Use the names, side, model and process from the conversation. The defaults are YubiKey 5C NFC, back, scan-v2 and UV printing. Add numbering only on request. Keep “Ivy #2” literal. For a batch, repeat the requested sequence for each name. An empty name in Studio gives artwork with no text.

Search the catalog with `node scripts/studio-project.mjs --list --lang en --search fang`. Add `--mode laser` for engraving designs. Use the returned `id` as `styleId`. If the style is open, show up to three masked options. For a custom illustration, use the chat's image tool if available. Otherwise offer a catalog design or a detailed image brief. Describe the method actually used. ComfyUI is optional for explicitly local jobs. Share references only with an authorised service.

Create edge-to-edge artwork in a 32 by 17 ratio. Keep names, hardware, holes and guides out of the background image. On scan-v2 the centre of the 6 mm ring clearance is at (4.0, 8.5) mm on the left. Place fangs, eyes and flower centres above or below this area. Leave space for lettering on the right. On the front keep the contact or sensor clear, including both LEDs on Bio. Check the selected profile. Recompose the artwork if details collide with the fixed mask. Avoid religious symbols. For engraving use strong black shapes on white. Omit colour, white underbase and varnish.

## Lettering and delivery

Use the brush alphabet or a local font covering every character for batches. For bespoke lettering, create a separate transparent PNG. Check every letter, accent and digit against a dark background. Bind it to one exact label. Changing the name breaks this binding. If lettering is already in the artwork, verify the composite and use `--text-in-art` with the renderer.

Save the final JSON settings block from a Studio brief as `settings.json` in a private folder `JOB`. A new job can start with `{"names":["Ivy"],"styleId":"atelier-biss"}`. Run from the skill directory.

```sh
node scripts/studio-project.mjs --lang en --config "$JOB/settings.json" --out "$JOB/Draft.json"
```

For a custom image add `--art "$JOB/art.png"`. For a wordmark add `--lettering "$JOB/word.png" --lettering-text "Ivy"`. Load the JSON with **Open** in Studio. Check the masked preview and deliver it with the project. Without file execution, provide available source images as unverified drafts for **Your artwork** and **Import lettering**.

Use **Fit template** at actual size (32 × 17 mm). Check the outline and ring hole against the physical key, including all functional areas on the front. Keep the work marked as a draft until checked. See [tools](skill-tools.md) for commands, layers and fit confirmations. Omit machine settings.

## Layers and stickers

Choose **Arrange** to position the artwork, lettering and symbol independently. Drag a layer or rotate and scale it with the corner handle. Enter precise values in mm, percent and degrees. The **Symbol gallery** contains 43 drawings. When changing process, an untouched engraving follows the UV design. Manually chosen designs stay with each process for the session.

In UV mode **Sticker** provides artwork and cut paths for the current profile. The SVG has Print and Cut layers. Hide Cut when printing. In the ZIP, print the PNG and use cut.svg for cutting. The size is 32 × 17 mm with no bleed. Test a sample first. **Compare photo** places your photo beside the draft and clears it when closed. A photo cannot confirm the fit.

Preserve `placement` and `mark` from the brief. Use `--mark` to import custom artwork as a symbol. With Chrome or Playwright Chromium and playwright-core, run the following command to preview the first label of the saved JSON. Without a browser, open the JSON in Studio or return the project for visual review.

```sh
node scripts/studio-preview.mjs --lang en --project "$JOB/Draft.json" --out "$JOB/preview.png"
```
