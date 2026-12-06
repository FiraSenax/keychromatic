# Image tools and handoff

Identify the requested output and inspect the tools exposed in this session. In ChatGPT or Codex, use the available image tool for a new painting. Claude can review references, compose a project and use the catalog. Use a connected generator in Claude only if the tool actually creates images and the user has authorized that service for this job. The skill installs no model, network client or credentials for hosted generation.

| Task | Required capability | Review |
|---|---|---|
| Original UV illustration | Generate a downloadable wide raster, preferably at least 1512 × 803 px | Check texture at native size and the subject after masking. |
| Reference-based edit | Accept an image and return an edited image | Preserve the requested details, verify the new framing. |
| Individual lettering | Deliver a PNG with real transparency | Read every character on a contrasting background, check the alpha channel and bind to one exact label. Keep editable brush lettering if transparency or spelling fails. |
| Engraving | Create a graphic with solid black forms on white | Check the final binary preview, the cutouts and whether thin details survive. A clean original vector drawing can also serve as a source. |

[GPT Image](https://developers.openai.com/api/docs/guides/image-generation) supports generation and edits. Check transparent output support for the specific model. [Gemini image models](https://ai.google.dev/gemini-api/docs/image-generation) include Gemini 3 Pro Image for detailed illustrations and edits. [Claude's image capabilities](https://support.claude.com/en/articles/9002504-can-claude-produce-images) depend on the tools available. Model names are examples. Never infer a particular generator from the chat's brand. Respect user preferences. If a requested tool is absent, explain this and prepare a manual handoff. Avoid subscriptions, paid calls, installations and new external connections without authorization.

## Prepare the background

With a Studio settings block, run `node scripts/image-brief.mjs --config "$JOB/settings.json"` from the skill directory. It reads the selected profile and prints a localized prompt. Use `--idea-file "$JOB/idea.txt"` to add art direction from a local UTF-8 file. Remove names, serials, paths and personal context from the idea unless explicitly intended. The script copies free text verbatim after trimming whitespace. The browser provides the same prompt via **Design with AI → Image model**. Without execution, describe one wide 32 × 17 illustration, its focal point, medium, lighting, quiet text field and clearances from [Studio tools](skill-tools.md). For scan-v2, put fang tips fully above y = 5.5 mm near the ring at x = 4 mm. Never draw the ring, hardware, a label or a template on the background. For laser use a flat silhouette.

If the generator offers fixed ratios, choose the nearest landscape format. Leave room to crop to 32 × 17 before import. Keep the mask fixed. A background prompt excludes project labels and settings, except for geometry instructions and anything explicitly in the idea. Share references separately only with a service the user has chosen for those files. For bespoke lettering, use the separate wordmark prompt only when the user intends to share the exact label with the generator.

## Return to Studio

If generation is unavailable or fails, provide the prompt and identify any catalog fallback by title. Avoid sending the full settings block to an image service. Import a returned image with **Your artwork** or the CLI `--art` option. Add the name in Studio. For a separately generated wordmark, verify the transparent PNG before binding it. Report the method and generator if known, and distinguish a preview you inspected from one still awaiting inspection. Keep the physical fit unconfirmed. Follow the localized guide for the final project.
