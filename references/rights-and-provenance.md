# Rights and provenance

## Package scope

The `LICENSE` file applies the MIT License to KeyChromatic Studio's original code, documentation, 50 classic recipes, 28 silhouette designs, the custom brush alphabet and independently written schematic production masks. The compatible technical package/skill name remains `yubikey-5c-nfc-designer`. The procedural style library contains original SVG constructions. No vendor photos, logos, font binaries, copied artwork, game sprites, model weights or private job examples are bundled.

`assets/designer-icon.svg` is an original geometric interface symbol authored for this project and covered by the same license. If the hosting platform also materializes its own reserved `assets/icon.svg`, omit that host-managed copy from a public source release and point interface metadata to `assets/designer-icon.svg`; do not infer a third-party icon license from this project’s MIT License.

Use factual product names only to describe compatibility. This is an independent project for YubiKey 5C NFC artwork and workflows primarily used with the xTool O1 Omni. It is not affiliated with, sponsored by or endorsed by Yubico or xTool. The MIT License grants no rights to those trademarks and makes no manufacturer certification claim. References to published dimensions or product photographs do not turn an independently derived print mask into an official manufacturing drawing.

Creating or installing the skill does not publish a public repository or release. Public distribution is a separate user-directed action.

## Genre and mood references

Describe public styles by their own generic names and visual elements: Halloween pumpkins and ghosts, heavy-metal lightning and steel, rave lasers, green digital rain, epic mountains and forests, or urban pursuit routes. Recognize cultural references in a user's request as a way to select that mood. Do not bundle franchise logos, recognizable fictional characters, distinctive show interfaces, copied maps, named-band marks or fictional writing taken from a work. Use independently drawn abstract glyphs where a recipe calls for invented symbols.

Names such as Matrix, The Lord of the Rings or Manhunt may appear in the skill's conversational routing instructions to explain a user's input; they are not public style names, licensed themes or claims of affiliation. No copying from those works is required for the built-in recipes. An original design policy and a software license are not a guarantee against every possible legal claim.

## Dependencies keep their own licenses

| Component | Role | License scope |
| --- | --- | --- |
| This project's original files | Renderer, recipes, documentation and schematic masks | MIT, as stated in `LICENSE` |
| `sharp` 0.35.6 | SVG/PNG rendering and raster validation | Apache-2.0; retain its applicable upstream notices when distributing it |
| `fonttools` 4.69.1 | Reading local fonts and exporting glyph outlines | MIT; its upstream license remains separate |
| HarfBuzz, native image libraries and other installed dependencies | Runtime shaping and image processing | Their respective upstream licenses; this project's MIT License does not replace them |
| Locally selected fonts | Glyphs used in private job output | The selected font's own terms |
| User-installed ComfyUI and checkpoints | Optional local background generation | Their own software/model licenses and output terms; no weights or third-party workflows are bundled |

The direct dependency versions and licenses are those declared by their package metadata. Consult the license and notice files shipped with the actual installed versions before redistributing dependencies. Do not describe the complete toolchain as exclusively MIT-licensed.

## Fonts and outlines

Load fonts from the user's or runtime's installation; do not copy font files into this skill. By default, keep generated glyph outlines only in private job outputs outside the skill tree. Converting text to SVG paths does not itself remove a font's license conditions. Before incorporating outlined lettering into a public example or redistributable template, check whether the selected font permits that intended use and retain any notices it requires.

Use neutral names such as Mira, Jonas, Luca or Robin for source examples. Keep real job names, input lists, rendered labels and their manifests outside the reusable package. Do not turn normal name entry into a rights questionnaire.

## Included illustrations

The 44 plates in `assets/plates` were generated with the built-in image tool for this collection. [The inventory](../assets/illustrations.json) records each art brief, the composition guidance and SHA-256 digests of the source and published JPEG. The catalog uses smaller thumbnails. The panel mask and all lettering are applied later. No personalized sample is shipped. The project offers its rights in this collection under MIT to the extent applicable. Generation does not establish exclusive rights.

## Supplied and generated artwork

For ordinary original patterns and names, proceed with the design. When a user supplies a logo or image, preserve its origin and keep the input in the private job folder. Ask a concise provenance or redistribution question only when the intended use makes it necessary, especially before embedding that asset into a public reusable package. Do not reproduce an exact supplied logo by approximate image generation.

For generated illustrations, request original content without copied brand marks, recognizable characters or named-artist imitation. Use the image tool in the active chat, or the local bridge when requested. Treat the result as job artwork, not as an automatically MIT-licensed contribution. Its use depends on the installed checkpoint's terms, applicable generation-tool terms and input rights. Local execution does not change those rights. Neither an originality prompt nor this package's license certifies every generated result or promises exclusive rights in it.

Keep a short private provenance note when it is useful: procedural style ID or supplied/generated source, relevant source reference, the chosen font, and any known conditions for redistribution. The renderer's manifest already records the exact name, geometry hash, font identity and artwork-input filename; it does not perform a rights audit. Do not place that job metadata in the skill's source tree.

## Before a public package release

Review only what will actually be distributed. Keep original source, recipes, masks and neutral examples. Exclude private outputs, vendor photos and logos, downloaded fonts, dependency directories, credentials and unrelated material. If adding third-party material deliberately, establish its allowed redistribution and retain its required attribution or license separately rather than silently applying this project's MIT License to it.

## Upstream references

- [MIT License text at the Open Source Initiative](https://opensource.org/license/mit).
- [Sharp license](https://github.com/lovell/sharp/blob/main/LICENSE).
- [FontTools license](https://github.com/fonttools/fonttools/blob/main/LICENSE).
- [HarfBuzz source and license notices](https://github.com/harfbuzz/harfbuzz).
- [Yubico website terms, including brand and content rights](https://www.yubico.com/support/terms-conditions/yubico-website-terms-conditions/).

Use the license files belonging to the actual dependency versions when assembling a redistributed binary package; links to a moving default branch are reference pointers.
