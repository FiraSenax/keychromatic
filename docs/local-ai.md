# Local AI artwork

Image generation runs on the computer of the person using the designer. GitHub Pages hosts the static interface. It does not host inference, hold a shared provider key or pay for visitors' generation requests.

The optional bridge connects the designer to **your local ComfyUI**. It uses standard local checkpoint nodes and contains no cloud API integration. The 50 procedural styles, image import, personalization and print exports work without ComfyUI.

## Start locally

1. Install and start [ComfyUI using its official instructions](https://docs.comfy.org/installation/system_requirements). Keep its server on the loopback address, normally `http://127.0.0.1:8188`.
2. Install a **standard SDXL or SD 1.5 checkpoint** compatible with `CheckpointLoaderSimple`. Model files are separate downloads with their own licenses. This project does not bundle or automatically download model weights.
3. Install Node.js 20.9 or newer. In the downloaded repository, run:

   ```sh
   npm run local
   ```

   The bridge itself has no npm dependencies. `node local-ai/server.cjs` is equivalent.

4. Open the local designer URL printed by the command, normally `http://127.0.0.1:8787`. Or keep using the published GitHub Pages designer.
5. In **Lokale KI**, enter the bridge address and the **local connection code** printed in the terminal. Connect, select an installed checkpoint and describe the background you want.

The connection code protects your local generator. It is not a paid provider API key. The interface keeps it in memory for the current page; saved projects do not contain it. A new random code is created on each server start unless you explicitly provide `YUBIKEY_LOCAL_AI_TOKEN`.

## What the bridge generates

The built-in workflow generates one **1024 × 544 px** image in the fixed **32:17** ratio. It asks for original background art without names, holes or hardware. The designer adds the exact name and key number afterward and applies the same deterministic geometry to color, white, varnish and laser exports.

The baseline workflow uses `CheckpointLoaderSimple`, `CLIPTextEncode`, `EmptyLatentImage`, `KSampler`, `VAEDecode` and `SaveImage`. It is intended for compatible standard SDXL and SD 1.5 checkpoints. FLUX, GGUF, multi-stage, API-node and arbitrary custom workflows are **not implemented** by this bridge. A model appearing in ComfyUI's checkpoint list does not certify that it supports this workflow. Incompatible selections return an error instead of silently switching to a cloud service.

Generation speed and image quality depend on your machine, checkpoint and prompt. The source includes protocol tests with a simulated local ComfyUI server; an actual GPU generation must be checked on the user's own setup.

## Browser connection

A public web page connecting to a local service can trigger a browser request for **local network access**. Permit that access for the designer if you want to connect from GitHub Pages. Browser and organization policies differ.

If the hosted page cannot connect, open **the same designer from `http://127.0.0.1:8787`**. This uses the bridge's static file server and avoids the public-page-to-local-service connection. Do not disable browser security or expose ComfyUI to the internet to make the connection work.

For a fork or a custom Pages domain, add its exact origin when starting the bridge:

```sh
YUBIKEY_ALLOWED_ORIGINS="https://your-account.github.io" npm run local
```

On PowerShell:

```powershell
$env:YUBIKEY_ALLOWED_ORIGINS = "https://your-account.github.io"
npm run local
```

An origin includes the protocol and hostname, and an explicit port if present. It does not include the repository path. The default published origin is `https://firasenax.github.io`. Local origins on the bridge's own port are also accepted.

## Use from Codex or another agent

The same local generator is available to the skill through `scripts/local_ai.cjs`. Set `YUBIKEY_LOCAL_AI_TOKEN` in the agent's environment to the local connection code; do not put it into prompts, project files or source control. The agent's runtime must be on the **same computer** as the bridge. A cloud agent's `127.0.0.1` refers to its cloud runtime, not to your desktop.

```sh
node scripts/local_ai.cjs --health

node scripts/local_ai.cjs \
  --prompt-file /absolute/private-job/background-brief.txt \
  --style urban-hunt \
  --seed 42 \
  --out /absolute/private-job/hunt-background.png

node scripts/render.cjs \
  --name "Mira" --count 3 \
  --style urban-hunt --side back \
  --art /absolute/private-job/hunt-background.png \
  --out-dir /absolute/private-job/numbered-keys
```

The client saves the background and a private provenance sidecar containing the prompt, selected local model and seed. Both stay outside the installed skill directory. The background alone is **not a print file**. The normal renderer still performs exact text layout, masks and front/revised-profile fit checks.

## Configuration

| Environment variable | Default | Purpose |
| --- | --- | --- |
| `COMFYUI_URL` | `http://127.0.0.1:8188` | Local ComfyUI origin; only HTTP loopback addresses accepted |
| `COMFYUI_MODEL` | First local checkpoint | Optional preferred installed checkpoint |
| `YUBIKEY_LOCAL_PORT` | `8787` | Bridge port; it always binds to `127.0.0.1` |
| `YUBIKEY_ALLOWED_ORIGINS` | Built-in Pages origin | Comma-separated additional exact page origins |
| `YUBIKEY_LOCAL_AI_TOKEN` | Random per start | Optional stable local connection code, 24–256 URL-safe characters |
| `YUBIKEY_AI_TIMEOUT_MS` | `300000` | Generation timeout; up to `3600000` ms for slower machines |

The interface sends prompts and generation settings only to the configured loopback bridge. The bridge sends a fixed workflow to the configured loopback ComfyUI server. It validates models against that instance's checkpoint list and returns only the generated PNG. API requests require the local connection code and an allowed browser origin. The local static server serves only the public app's allowed files, not `.env`, Git metadata or arbitrary filesystem paths.

Canceling stops the browser's wait and removes that request's own pending queue entry when possible. A workflow already executing in ComfyUI may continue. The bridge never issues a global interrupt that could stop someone else's job; use ComfyUI's own queue controls if you need to stop a running local generation.

## API contract

All API calls use `Authorization: Bearer <local-connection-code>`.

| Route | Request | Result |
| --- | --- | --- |
| `GET /v1/health` | No body | Bridge state, ComfyUI availability, installed model IDs and default model |
| `POST /v1/generate` | JSON: `prompt`, optional `styleId`, `mode`, `model`, `seed`; `aspectRatio` is `32:17` | `imageDataUrl`, original prompt, model, seed and image dimensions |

There is no arbitrary workflow endpoint, remote URL fetch, paid API fallback or cloud credential field.

## Primary implementation references

- [ComfyUI server routes](https://docs.comfy.org/development/comfyui-server/comms_routes): local workflow submission, checkpoint information, history and image retrieval.
- [ComfyUI basic API example](https://github.com/Comfy-Org/ComfyUI/blob/master/script_examples/basic_api_example.py): standard checkpoint workflow structure.
- [ComfyUI image/history example](https://github.com/Comfy-Org/ComfyUI/blob/master/script_examples/websockets_api_example.py): retrieving images associated with one completed prompt.
- [Chrome Local Network Access](https://developer.chrome.com/blog/local-network-access): browser permission behavior for public-to-local connections.

These references describe the underlying APIs. They do not certify every model, GPU or browser configuration.
