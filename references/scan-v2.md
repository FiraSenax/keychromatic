# Scan-v2 body and Bio front review profiles

## What changed and why

The original front overlay had a 13.2 mm distance between ring and contact centres. Analysis of a supplied two-device scan showed a larger relative separation, approximately 13.8 mm if the imported overlay remained 32 × 17 mm. Whole-template translation cannot correct that relative spacing. The scan also showed that the Bio bezel extends beyond the standard Ø12 mm clearance and that the Bio has two functional LED windows above it.

These observations produced a deliberately versioned **review profile**, not a manufacturer-certified drawing or a silent edit to previously accepted jobs. The initial scan lacked size fields; a subsequent native-size placement was visually checked on the actual standard and Bio fronts. That job-specific evidence remains private and does not pre-confirm another user's device. Establish physical scale and visible clearance before accepting the profile for a new job. Reuse an existing matching confirmation rather than asking to repeat it. Keep actual scans, device identities, pixel measurements and user-specific confirmation records outside the distributable skill.

| Fixed property | original-v1 + standard | scan-v2 + standard | scan-v2 + bio |
| --- | --- | --- | --- |
| Panel | 32 × 17 mm, r1 | Same | Same |
| Ring centre / radius | (4.6, 8.5), r3 | (4.0, 8.5), r3 | (4.0, 8.5), r3 |
| Contact centre / radius | (17.8, 8.5), r6 | (17.8, 8.5), r6 | (17.8, 8.5), r8 |
| LED keep-clear region | None additional | None additional | x27, y7, width4.5, height3, corner radius0.6 |
| Front lettering | Connector-side strip | Connector-side strip | Between ring and sensor, centre x8.4, thickness up to1.9 mm |

The ring remains Ø6 mm. Its scan-v2 centre is 0.6 mm closer to the ring end of the panel. Bio's Ø16 mm protects both the sensor and its metal bezel. The LED rectangle is a conservative common exclusion for two small windows, not a claim that the hardware is a 4.5 × 3 mm rectangular component. All coordinates are millimetres, in the horizontal keyring-left coordinate system.

## Generate the two actual fit templates

```bash
node scripts/calibrate_front.cjs --geometry-profile scan-v2 --front-profile standard --out-dir /absolute/job/standard-fit-v2
node scripts/calibrate_front.cjs --geometry-profile scan-v2 --front-profile bio --out-dir /absolute/job/bio-fit-v2
```

Each directory contains the exact-size SVG, a transparent 1512 × 803 px / 1200 dpi PNG, a marked explanatory preview, notes, a manifest and a ZIP. Use the SVG or transparent PNG for alignment. The schematic explanation image is not the import file. Calibration output remains review-only even when a design job has already been checked.

Set the unrotated file to 32 × 17 mm before placing it. At a 90° orientation the visible panel is 17 × 32 mm. A slight additional rotation can change an application's axis-aligned selection bounds; do not stretch the actual geometry to compensate. Align ring and contact centres together, then verify every edge and functional exclusion. A small rotation seen in a screenshot is a placement correction, not a reason to encode a transverse hardware offset.

For Bio, examine both LED windows as well as the entire outer bezel. Do not return lettering to the connector-side strip where it would cover those windows. The gap between ring and sensor accommodates a smaller outlined name; preserve the spelling and use the minimum-size check instead of changing the key dimensions.

## Production gates

| Selected output | Default | Evidence flag after actual fit |
| --- | --- | --- |
| original-v1 back | Existing layout, ready for ordinary position alignment | No new geometry flag |
| scan-v2 back | Review only | `--geometry-confirmed` |
| Any front | Review only | `--front-confirmed` |

`--front-confirmed` confirms the selected front's body and functional exclusions. It never confirms a back in a `--side both` batch. `--geometry-confirmed` never confirms contact or LED fit on a front. Confirmations are reusable for the same profile/hash and established setup; changes to names, colors or styles do not require new geometry evidence.

Do not treat these flags as user-facing permission prompts. Use them only when the necessary fit evidence already exists. If scale or placement evidence is missing, complete the review files and ask for the specific missing observation. No arbitrary radius/position command-line options are exposed.

## Evidence boundaries

USB-A and USB-C connectors sit outside the panel. Reuse a common body across actual models where body/ring fit has been established; the current comparison supports a shared candidate for the two shown devices, not a universal assertion about every YubiKey. Use the same art catalog for both front profiles. Record exact device mapping privately.

[Yubico's Bio technical manual](https://docs.yubico.com/hardware/yubikey/yk-tech-manual/yk5-bio-specifics.html) establishes the conducting bezel and the green/amber LEDs. It does not publish the print coordinates used above. Project values and status documented 2026-12-05.
