# Fixed geometry and front fit

## Coordinate system and evidence

All production coordinates are millimetres in a 32 × 17 mm artboard. Origin is its top left; x increases toward the USB-C connector and y downward. Keep the keyring at the left. The intended panel placement starts approximately 0.5 mm inside the left and upper edge of the main plastic body. This placement is a project reference, not a dimensioned manufacturer specification.

The following table describes the preserved **original-v1** geometry. For the revised shared-body and Bio review candidates, use [scan-v2](scan-v2.md).

| Quantity | Value | Evidence/status |
| --- | --- | --- |
| Overall device length × width | 45 × 18 mm | Yubico product dimensions; includes connector |
| Selected panel | 32 × 17 mm | Project print layout accepted for the rear |
| Panel corner radius | 1 mm | Project inset contour |
| Keyring exclusion centre | x 4.6; y 8.5 | Photo-derived rear project geometry |
| Keyring exclusion diameter | 6 mm | Clearance, not the physical hole diameter |
| Front contact exclusion centre | x 17.8; y 8.5 | Photo-derived; requires actual-key check |
| Front contact exclusion diameter | 12 mm | Conservative clearance, not contact diameter |
| Production raster | 1512 × 803 px; 1200 dpi metadata | Raster export contract; native SVG is exact in mm |

The pixel count is rounded to integer pixels. Set explicit physical dimensions on import rather than trusting every application's DPI interpretation. Do not derive print-head height from the device's published thickness; the actual machine setup determines height.

The main front gold area is a touch contact. It is not the NFC antenna. Exclude the complete gold surface and its surrounding recess. For Bio, additionally protect the entire fingerprint sensor/metal bezel and both functional LED windows using its distinct profile. The USB connector and narrow neck are outside this panel. Every ink layer uses the same exclusions: color, white underbase and optional varnish.

No public manufacturer-certified print dieline with dimensioned hole and contact coordinates was established in the research for this version. Manufacturer reference photos were used for research only and are not shipped. The front cannot honestly be declared physically measured before a scan or measurement of the actual key.

## One-time front check, made concrete

### Generate the pass template

For new front calibration use `node scripts/calibrate_front.cjs --geometry-profile scan-v2 --front-profile standard --out-dir /absolute/job/front-fit`; select `--front-profile bio` for Bio. The output includes an exact-size SVG, transparent PNG and ZIP, plus a separate explanation preview. These are **calibration overlays**, not artwork or ink layers. Do not print them on the key. Omitting selectors reproduces original-v1 for compatibility.

### Capture and align

1. Place the actual YubiKey 5C NFC front-up, flat and supported in the same position intended for printing. Keyring is left, USB-C right. Scan with the xTool software.
2. Import the calibration SVG at **Width 32 mm / Height 17 mm**. Keep the aspect ratio fixed. If the importer changes its scale, enter the physical dimensions explicitly before evaluating fit.
3. Move and rotate the overlay as a whole. Align the main print boundary to the flat plastic body, maintaining the intended inset. Check the keyring circle against the real ring/recess, then the contact circle against the complete gold-contact recess. All three features must agree at the same scale.
4. Zoom in enough to see the outer edge of the contact recess around its complete circumference. It must lie entirely inside the contact exclusion, with a visible surrounding reserve on the black plastic. The circumference of the exclusion must not cross the gold/recess edge. The keyring clearance must likewise contain the complete protected ring area. Check the print boundary near both ends and all four corners.
5. Obtain one screenshot with the complete key and both circles, the overlay selected, and the 32 × 17 mm fields visible. If a small detail cannot be judged, obtain a second close view without changing placement. A perspective phone photo alone cannot resolve submillimetre clearance.

The standard 12 mm and Bio 16 mm circles are clearances to verify, not physical hardware diameters. Keep the chosen reserve documented as a project design decision, including the Bio LED region. Printer positioning specifications are not a guarantee of total artwork-to-hardware fit or coating suitability.

### If geometry does not agree

First rule out a wrong model, mirrored or rotated orientation, wrong import scale, selection bounds cropped to visible pixels, or an older file. Do not resize the overall artwork to make only the contact circle fit.

If the actual contact position remains uncertain, ask for these measurements with a caliper or a properly scaled orthographic scan:

- **A:** horizontal distance from the left outside edge of the main plastic body to the leftmost edge of the contact recess.
- **B:** outside diameter of that recess, including the surrounding lip to be left clear.
- **C:** vertical distance from the upper outside edge of the body to the uppermost edge of that recess.

For the project's 0.5 mm panel inset, the measured centre would be `x = A + B/2 − 0.5`, `y = C + B/2 − 0.5`. Add the deliberately selected clearance to `B/2` for the protected radius. Record measurement precision and source; do not attach more decimal accuracy than the evidence supports. Measure both axes if the recess is not circular in the scan, and investigate perspective or scan scaling before changing the model.

If measurements contradict the candidate profile, leave front output in review status. Create an explicit new profile version with revised documented coordinates, matching renderer constants and focused geometry tests. Preserve the accepted rear profile. The normal design workflow must not change dimensions to accommodate a name or artistic preference.

### Record and reuse

Once fit has actually been established, save a private job record containing device model, body/front profile IDs and hashes, dated evidence, accepted clearance, and the applicable setup or jig. Do not put that record or the scan in the open-source package. `--front-confirmed` may then enable that front's production; the flag records fit evidence, not an automated measurement. A scan-v2 back requires its separate body check and `--geometry-confirmed`; see [scan-v2](scan-v2.md).

Reuse this confirmation for another name or color on the same profile and setup. Template calibration is a one-time geometry task. **Position alignment is still needed whenever the key is newly placed or flipped.** A repeatable fixture can make that placement easier, but does not change the required template dimensions. A different device, revised profile, or visibly changed registration requires a renewed check.

Scan overlay establishes geometric fit. It does not by itself establish ink adhesion, curing compatibility, or real print-to-scan registration. Use the machine's documented setup and a suitable test piece if actual registration is in doubt; do not use a security key as the first machine-calibration target.

## Primary references

- [Yubico YubiKey 5C NFC product specifications](https://www.yubico.com/product/yubikey-5c-nfc/).
- [YubiKey Hardware: touch contact, NFC and form factors](https://developers.yubico.com/Developer_Program/Guides/YubiKey_Hardware.html).
- [Yubico technical data sheet](https://docs.yubico.com/hardware/yubikey/datasheet/_static/YubiKey_technical_data_sheet.pdf).
- [xTool O1 Omni Printer FAQ: scan positioning and calibration](https://support.xtool.com/article/3701).

Sources checked 2026-12-05. The fixed project clearances are not manufacturer specifications.
