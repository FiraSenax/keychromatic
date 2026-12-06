# Original style catalog

List all 122 choices with `node scripts/styles.cjs --list`. The 44 generated illustrations live under `atelier-*`. Start with `atelier-biss`, `atelier-graefin` or `atelier-nachtflug` for a vampire theme, `atelier-chrom` or `atelier-kette` for metal, and `atelier-hibiskus` for floral lettering. The 28 `druck-*` drawings support laser with `--ink`. See [the masked gallery](../docs/style-gallery.svg). The table below indexes the retained classic IDs.

## Interpret a requested mood

| User wording | Original public styles | Visual direction |
| --- | --- | --- |
| Halloween | `halloween-haunt`, `pumpkin-patch`, `ghost-parade`, `gothic-night` | Pumpkins, original ghosts, moonlight and spider silk |
| Heavy metal | `heavy-metal`, `molten-forge`, `industrial-steel`, `electric-storm` | Steel, chrome-like facets, lightning and hot fissures |
| Techno / rave | `rave-pulse`, `acid-wave`, `laser-tunnel`, `midnight-equalizer` | Neon pulses, waves, light tunnels and sound bars |
| Matrix | `digital-rain`, `glitch-signal`, `terminal-green`, `cyber-circuit` | Original green abstract glyph rain and digital signals |
| Herr der Ringe / epic fantasy | `epic-realm`, `enchanted-forest`, `dragon-scale`, `ancient-runes`, `celestial-quest` | Invented realms, forests, mountains, scales and original symbols |
| Manhunt / urban pursuit / survival | `urban-hunt`, `night-escape`, `pursuit-alert`, `jungle-survival`, `stealth-topography` | Fictional street routes, night skylines, alert shapes, foliage and contours |

These phrases select a visual mood, not a licensed franchise theme. Public names, shapes, symbols and fictional maps are independent. If the user asks for an unexpected combination, use the richer illustration lane with a detailed original background prompt and apply the same fixed mask afterward.

## The 50 classic styles

| ID | Display name | Category | Mood |
| --- | --- | --- | --- |
| `neon-bloom` | Neon Bloom | botanical | tropical, expressive, joyful |
| `aurora-flow` | Aurora | abstract | dreamy, fluid, luminous |
| `cosmic-orbit` | Kosmos | abstract | spacious, mysterious, celestial |
| `prism-fragments` | Prisma | geometric | precise, vivid, faceted |
| `liquid-color` | Farbfluss | abstract | playful, flowing, energetic |
| `contour-lines` | Konturlinien | technical | calm, exploratory, technical |
| `signal-paths` | Signalwege | technical | technical, orderly, connected |
| `geometric-pop` | Geometrischer Pop | geometric | cheerful, bold, graphic |
| `paper-layers` | Papierlagen | abstract | soft, tactile, layered |
| `deco-arcs` | Bögen und Fächer | minimal | elegant, balanced, geometric |
| `noir-signature` | Schwarze Signatur | minimal | quiet, restrained, personal |
| `sunset-bands` | Sonnenuntergang | landscape | warm, relaxed, atmospheric |
| `botanical-ink` | Botanische Tinte | botanical | natural, quiet, organic |
| `stone-veins` | Steinadern | material | refined, mineral, understated |
| `pixel-garden` | Pixelgarten | playful | cheerful, nostalgic, playful |
| `color-ribbons` | Farbbänder | geometric | bold, graphic, lively |
| `halloween-haunt` | Halloween Haunt | seasonal | spooky, playful, moonlit |
| `pumpkin-patch` | Pumpkin Patch | seasonal | warm, autumnal, mischievous |
| `ghost-parade` | Ghost Parade | seasonal | friendly, spooky, playful |
| `gothic-night` | Seidenfäden | seasonal | moonlit spider silk |
| `heavy-metal` | Heavy Metal | metal | loud, sharp, defiant |
| `molten-forge` | Molten Forge | metal | hot, powerful, forged |
| `industrial-steel` | Industrial Steel | metal | rugged, mechanical, precise |
| `electric-storm` | Electric Storm | metal | charged, dramatic, stormy |
| `rave-pulse` | Rave Pulse | electronic | euphoric, energetic, nocturnal |
| `acid-wave` | Acid Wave | electronic | psychedelic, fluid, intense |
| `laser-tunnel` | Laser Tunnel | electronic | immersive, futuristic, kinetic |
| `midnight-equalizer` | Midnight Equalizer | electronic | rhythmic, focused, after-dark |
| `digital-rain` | Digital Rain | digital | cryptic, digital, cinematic |
| `glitch-signal` | Glitch Signal | digital | disrupted, energetic, electronic |
| `terminal-green` | Terminal Green | digital | restrained, technical, focused |
| `cyber-circuit` | Cyber Circuit | digital | engineered, connected, futuristic |
| `epic-realm` | Epic Realm | fantasy | epic, ancient, adventurous |
| `enchanted-forest` | Enchanted Forest | fantasy | magical, quiet, mysterious |
| `dragon-scale` | Dragon Scale | fantasy | mythic, armored, powerful |
| `ancient-runes` | Papierfalten | fantasy | geometric paper folds |
| `celestial-quest` | Celestial Quest | fantasy | wonder-filled, celestial, adventurous |
| `urban-hunt` | Urban Hunt | chase | tense, urban, strategic |
| `night-escape` | Night Escape | chase | urgent, nocturnal, cinematic |
| `pursuit-alert` | Pursuit Alert | chase | urgent, tactical, high-energy |
| `jungle-survival` | Jungle Survival | chase | adventurous, humid, resourceful |
| `stealth-topography` | Stealth Topography | chase | quiet, tactical, concealed |
| `ocean-depths` | Ocean Depths | nature | calm, immersive, flowing |
| `koi-current` | Koi Current | nature | balanced, graceful, flowing |
| `sakura-mist` | Sakura Mist | nature | gentle, airy, springlike |
| `alpine-dawn` | Alpine Dawn | nature | fresh, expansive, serene |
| `desert-dunes` | Desert Dunes | nature | warm, spacious, contemplative |
| `frost-crystal` | Frost Crystal | nature | crisp, quiet, wintry |
| `solar-flare` | Solar Flare | abstract | radiant, intense, cosmic |
| `retro-arcade` | Retro Arcade | playful | nostalgic, playful, energetic |

## Render original procedural artwork

Load the CommonJS module without external dependencies:

```js
const {renderStyle,listStyles}=require('./scripts/styles.cjs');
const artwork=renderStyle('neon-bloom',{width:32,height:17,seed:1});
// Embed <defs>${artwork.defs}</defs> and artwork.body inside the renderer's
// fixed production clip. Add the separate name layer in the text zone.
```

`renderStyle` returns `{defs,body,textColor,palette,id,label}`. `defs` contains inner SVG definitions, without a surrounding `<defs>` element. `body` contains artwork only: no name, hardware outline, hole or contact exclusion. Its reference coordinate system is 32 × 17 artwork units. The optional width and height scale artwork, never the manufacturer's or production profile's geometry. Use only dimensions supplied by the fixed profile in the main renderer.

The same style and seed always produce the same background, independently of names. Reuse both for a name batch. Prefer a dark, low-detail field behind names; the light-background styles return a dark `textColor` instead. Fit lettering within the profile's allowed text area, not by scaling the finished print with its holes.

Generate a catalog for visual selection with:

```sh
node scripts/styles.cjs --gallery /absolute/output/style-studies.svg
```

The gallery is labeled **STYLE STUDIES, NOT PRINT TEMPLATES**. It deliberately omits hardware holes and uses neutral example names with a generic local font. Never pass it off as a print file. Apply the profile and final name before showing a downloadable print PNG.

## Use the richer illustration lane

Read a recipe's `imagegenPrompt` when the user requests painterly detail or a richer version of the chosen look. This field contains an original text brief, not a hosted API dependency. Use the built-in image tool when available, then apply the same fixed production mask and separate exact-name layer. Do not ask the image model to determine hole positions or physical dimensions. Avoid exposing an unmasked intermediate as the deliverable.

Describe neon, gold, depth and shimmer as printed color effects unless the actual printer configuration and finishing workflow support a separate physical effect. The generic palette does not imply fluorescent ink, metallic ink or raised varnish.

## Keep the package original and reusable

The procedural shapes, recipes and code are original contributions to this skill. Do not bundle third-party images, logos, font files, artist references, franchise sprites or copied product artwork. Runtime use of a local font does not require copying that font into the package. Keep example names neutral: Mira, Jonas, Luca or Robin.

For user-supplied logos, preserve the supplied asset and proportions. Clarify permitted redistribution only when that asset will be added to a public reusable package. Do not add a license questionnaire to ordinary name or generic-pattern design requests.
