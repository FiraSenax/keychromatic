# Model profiles and shared artwork

## Separate the frame from front exclusions

A **frame profile** defines the printable body outline, inset, keyring exclusion, physical size and coordinate system. A **front exclusion profile** defines the functional surfaces that must remain clear. Combine the two for a particular model and side; changing a name, color or style never changes either geometry.

USB-A and USB-C variants may share a body/rear profile once their actual body outlines and keyring positions agree at the same physical scale. The connector lies outside the print panel, so a connector change alone does not require duplicate artwork styles. Treat shared geometry as a confirmed model mapping, not as an assumption that all YubiKeys have the same body.

| Front family | Protected surface | Profile evidence needed |
| --- | --- | --- |
| 5-series touch contact | Complete touch contact, surrounding recess and chosen clearance | Actual contact outline and position for the identified model |
| Bio fingerprint sensor | Complete sensor, conducting bezel, surrounding recess, both LED windows and chosen clearance | Actual protected outlines and positions for the identified Bio model |

The Bio bezel is functional: Yubico describes it as the grounding surface needed for fingerprint reading. Leave it clear together with the sensor and the two status-LED windows above it. Do not copy the standard Ø12 mm front circle onto a Bio or treat it as a Bio measurement. Published overall dimensions such as **45 × 18 mm** do not establish internal hole, contact, bezel or LED coordinates.

## Intake when scans arrive

1. Establish the exact model and connector from the supplied image, markings and existing conversation. A clear front image often identifies them; ask only for identity details that remain unresolved.
2. Obtain calibrated, orthographic scans of the actual 5-series and Bio fronts being compared, lying flat in their intended print setup. Keep the whole body, keyring, functional front surface and connector visible. Preserve a known physical scale or visible import dimensions; a perspective photo alone does not establish precise clearances.
3. Start with the accepted rear/frame profile already available. Compare the body outline and keyring together at a common scale and orientation. Reuse that frame only where both agree; investigate a mismatch without stretching artwork or silently moving a hole.
4. Determine the front exclusions independently for each family/model. Include the complete Bio bezel. Align and check those exclusions on the actual scan before accepting the corresponding front profile.

Do not request another geometry calibration because a name, palette or artwork changes. A shared frame also does not automatically establish a shared front exclusion. New placement or flipping still requires ordinary alignment in the current scan.

## Record confirmed reuse

Keep the evidence and calibration record privately with the job, outside the installed skill. Record:

- The explicit exact-model/connector → frame-profile and side-exclusion-profile mapping.
- Each accepted profile's ID, version and geometry hash, with millimetre coordinates and orientation.
- The actual scan or measurement reference, its scale, accepted clearances, date and applicable setup or fixture.
- Which body/keyring agreement supports sharing, and which front exclusions were checked separately.

If the evidence contradicts an existing profile, create a deliberate versioned profile change with focused geometry validation. Preserve already accepted profiles. Share the same style catalog across compatible profiles; clip the artwork with the selected geometry after design generation. Never bundle user scans or manufacturer photographs in the reusable skill.

## Current implementation boundary

The renderer exposes `--geometry-profile original-v1|scan-v2` and `--front-profile standard|bio`. Original-v1 preserves the existing 5C NFC layout. Scan-v2 is the revised shared-body candidate; Bio requires it and adds its own bezel/LED exclusions. See [scan-v2](scan-v2.md) for all coordinates, name placement and production gates.

These selectors choose fixed project geometry. They do not automatically certify a device model or a connector variant. Establish the explicit actual-model mapping and fit before production. A selected front requires `--front-confirmed`; a revised-body back separately requires `--geometry-confirmed`. Keep a proposed Bio job in review until its sensor, bezel, LEDs, ring and frame have all been checked.

## Primary reference

[Yubico Technical Manual — Bio sensors and bezel](https://docs.yubico.com/hardware/yubikey/yk-tech-manual/yk5-bio-specifics.html#sensors), also in the [technical manual PDF, page 154](https://docs.yubico.com/hardware/yubikey/yk-tech-manual/webdocs.pdf#page=154). This source establishes the bezel's function, not its print-clearance dimensions. Checked 2026-12-05.
