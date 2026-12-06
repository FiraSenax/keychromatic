# Local AI and laser artwork

## Contents

- [Local execution boundary](#local-execution-boundary)
- [Start and connect](#start-and-connect)
- [Generate a background](#generate-a-background)
- [Local bridge protocol](#local-bridge-protocol)
- [Convert a fitted job to laser artwork](#convert-a-fitted-job-to-laser-artwork)
- [Verification and delivery](#verification-and-delivery)

## Local execution boundary

The primary skill uses the active chat’s image tool for new images when available. This optional bridge uses a local ComfyUI installation for explicitly local generation. The included bridge and client do not call a hosted image API, contain an owner API key, bundle model weights or provision a paid backend. The 122 catalog styles and supplied-image workflow remain available without ComfyUI.

The agent running `scripts/local_ai.cjs` must execute on the computer running the local bridge. This works from a local Codex desktop/CLI execution environment with access to that host's loopback interface. A hosted chat or remote workspace has a different `127.0.0.1`; do not claim it can reach the user's desktop or try to turn the service into a public tunnel. If the current execution environment is remote, prepare the local command or use an uploaded background/procedural style as appropriate. Do not silently substitute hosted AI.

The reusable skill is self-contained for local generation: `scripts/local_ai.cjs` calls `local-ai/server.cjs`. It does not need the public web app, a browser or an account with the project owner. The user's ComfyUI installation and compatible checkpoint remain external prerequisites. Their licenses apply independently of this project's MIT License.

## Start and connect

1. Start the user's local ComfyUI installation with a compatible checkpoint already installed. The bridge's default backend is `http://127.0.0.1:8188`.
2. From the skill directory, run `npm run local`, or directly `node local-ai/server.cjs`. The bridge binds only to `127.0.0.1`, normally port 8787. Keep this process running while generating.
3. Use the local connection code shown by the bridge as `YUBIKEY_LOCAL_AI_TOKEN` in the local client process environment. This code protects the local bridge; it is not a cloud API key. Keep actual codes out of reusable files, project JSON, prompts and shared logs.
4. Run `node scripts/local_ai.cjs --health`. Read `available`, `models` and `defaultModel` from the response. A reachable bridge with `available: false` is not a working image model.

Useful configuration variables:

| Variable | Meaning |
| --- | --- |
| `COMFYUI_URL` | HTTP loopback URL of ComfyUI; default `http://127.0.0.1:8188` |
| `COMFYUI_MODEL` | Optional installed checkpoint name to prefer |
| `YUBIKEY_LOCAL_PORT` | Bridge port; default 8787 |
| `YUBIKEY_LOCAL_AI_TOKEN` | Optional preconfigured local connection code; otherwise the bridge generates one |
| `YUBIKEY_AI_TIMEOUT_MS` | Generation deadline; default 300000 ms |
| `YUBIKEY_ALLOWED_ORIGINS` | Optional comma-separated exact browser origins for a separate web client; unnecessary for the local CLI |

Do not pass remote hosts, credentials, paths, query strings or fragments as backend URLs. The client and bridge reject those. `localhost` is normalized to IPv4 loopback; the server listens on `127.0.0.1`.

The fixed workflow uses standard `CheckpointLoaderSimple`, `CLIPTextEncode`, `EmptyLatentImage`, `KSampler`, `VAEDecode` and `SaveImage` nodes. It is intended for compatible standard SDXL/SD 1.5 checkpoints. A model appearing in the checkpoint list does not prove that its architecture works with this workflow. The package does not submit arbitrary user workflows, hosted API nodes or remote image URLs.

## Generate a background

Put an original brief in a private UTF-8 text file outside the skill directory. Start with the selected recipe's `imagegenPrompt` when useful. Preserve the requested mood while keeping names, key numbers and hardware geometry out of the generated image.

```bash
node scripts/local_ai.cjs \
  --prompt-file /absolute/job/background-brief.txt \
  --style urban-hunt \
  --mode uv \
  --seed 42 \
  --out /absolute/job/urban-background.png
```

Use `--model` only with an exact checkpoint ID returned by `--health`. Omit it to use the bridge's selected default. A direct `--prompt` is also supported; use a structured file when the brief contains shell-sensitive punctuation. The limit is 4000 characters. Output must be a new PNG path outside the installed skill, and existing image or provenance files are never overwritten.

The bridge requests one **1024 × 544 px** background in the fixed 32:17 ratio. It adds instructions for an edge-to-edge original illustration, a calmer name area, no lettering and no hardware silhouette, hole, contact disc or dimensions. `--mode laser` requests bolder high-contrast shapes; it still returns a background PNG, not a finished binary laser file.

The client saves the PNG and a neighboring `.png.json` provenance file containing the brief, model, seed, style and dimensions. It does not save the connection code. The PNG has no production geometry or calibrated print scale. Apply the exact name and masks afterward:

```bash
node scripts/render.cjs \
  --name 'Mira' \
  --count 3 \
  --style urban-hunt \
  --art /absolute/job/urban-background.png \
  --side back \
  --out-dir /absolute/job/mira-urban-uv
```

Reuse the saved background across the complete name/number series. Recording the seed and model helps reproduce a request; it does not guarantee byte-identical generation across model/runtime changes. For fronts or scan-v2 backs, establish actual fit and use the matching confirmation flag as described in `SKILL.md`.

## Local bridge protocol

Both API routes require `Authorization: Bearer <local connection code>`. The bridge verifies its local host, checks explicit browser origins when present, and limits response sizes.

| Route | Request / response |
| --- | --- |
| `GET /v1/health` | Reports bridge status, ComfyUI availability and installed checkpoints; returns no connection code |
| `POST /v1/generate` | JSON with `prompt`, optional `styleId`, `mode`, `model`, `seed`, and `aspectRatio: "32:17"`; returns an embedded PNG data URL plus model/seed/dimensions |

The bridge submits the fixed node graph to local ComfyUI `/prompt`, polls only its job under `/history/{prompt_id}`, and retrieves the resulting image through `/view`. It validates the returned image reference and the expected PNG dimensions. One generation runs through the bridge at a time.

On cancellation or deadline expiry, it attempts to remove only its own pending job from the queue. It never issues a global interrupt. An already running GPU job may continue; check ComfyUI's queue before retrying instead of assuming the work was canceled. The default generation deadline is five minutes; runtime and memory needs depend on the user's actual model and hardware.

## Convert a fitted job to laser artwork

First create the exact style/name/number job using `scripts/render.cjs`. Every source entry must already have `productionAllowed: true`, its fixed geometry hashes and one production Color PNG. A mixed job containing any review-only side is refused; render a separate accepted side or finish its actual fit check.

```bash
node scripts/laser.cjs \
  --input-dir /absolute/job/mira-urban-uv \
  --out-dir /absolute/job/mira-urban-laser \
  --method dither
```

| Option | Behavior |
| --- | --- |
| `--method threshold` | Convert luminance directly to black or white; default method |
| `--method dither` | Floyd–Steinberg error diffusion for tonal detail |
| `--threshold 0..255` | Binary threshold, default 128; choose from the actual visible result |
| `--invert` | Reverse luminance inside the printable area only |

**Black means engrave; white means no engraving.** Source transparency, excluded functional regions and the exterior become white. They remain white under inversion and dithering. The name is part of the actual source artwork; inspect whether its light/dark treatment gives the intended engraved result. No color image is relabeled as laser output.

Laser exports are **1512 × 803 px at 1200 dpi**. Their SVG counterparts are exact **32 × 17 mm raster-backed SVGs containing the same PNG**, not vector engraving paths. The separate output directory contains each binary PNG/SVG and `manifest.json`. The source UV files remain untouched. Geometry/hash mismatches, missing color files, escaped input paths and existing output contents are rejected.

The converter generates no device commands, laser power, speed, passes or material preset. Its successful output is evidence of image conversion and preserved functional exclusions; it is not a physical engraving trial or a guarantee of material suitability.

## Verification and delivery

Run the relevant implemented checks after changing this workflow:

```bash
node scripts/test_laser.cjs
node local-ai/test_server.cjs
```

The bridge test uses a mock local ComfyUI service to exercise the protocol, authorization, workflow structure, image transfer, errors and cancellation. It does **not** validate real model loading, GPU execution, generation quality or actual print/engraving results. A real generation can be reported only after it completed against the user's actual local setup.

Inspect the final masked Color PNG for UV or the final binary PNG for laser, verify exact names/numbers and deliver the same inspected files. Keep the 32 × 17 mm import dimensions explicit. Save all backgrounds, outputs and provenance with the private job, outside the reusable skill source.
