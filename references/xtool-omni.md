# xTool O1 Omni workflow

The primary target is the **xTool O1 Omni Printer**, using its UV-printing workflow. The skill creates ordinary PNG/SVG assets and coverage masks. It does not forge a proprietary machine project, choose an unverified material preset, or send a print job.

## Import the final color file

1. Use the file marked `Color` in the job manifest. The `PREVIEW`, `REVIEW_ONLY` and calibration files are for checking placement, not production color.
2. Set **Width = 32 mm** and **Height = 17 mm**. Keep the aspect ratio fixed. The native SVG carries these dimensions; the PNG carries 1200 dpi metadata, but the explicit size fields are authoritative in the print setup.
3. Scan the actual key in its intended print position. Orient the file keyring-left and USB-C-right, and align the whole panel to the key. For direct printing, do not mirror the artwork. Do not auto-fit it to the complete 45 mm device length.
4. Confirm the keyring exclusion and main-body inset in the scan. For the front, apply the one-time calibration in [geometry and front fit](geometry-and-front.md), and align the current placement every time the key is moved or flipped.

If software names or controls have changed, consult the current official xTool documentation or inspect the user's actual UI. Do not invent exact menu paths from memory.

## Layers

| Export | Meaning | Use |
| --- | --- | --- |
| Color PNG/SVG | Visible design and lettering | Color artwork |
| White PNG/SVG | White coverage on the entire permitted panel | White-underbase channel/mask |
| Varnish PNG/SVG | Optional full-panel or name-only coverage | Varnish channel/mask if supported by the installed equipment |
| Preview / review image | Schematic placement visualization | Screen review only |
| Front pass template | 1:1 contour and reference markers | On-scan alignment only |

White is useful for retaining bright colors on a dark substrate. The white image is a channel-coverage mask, not a second RGB picture to print on top of the design. The same applies to varnish. Confirm what the installed xTool software and hardware accept before assigning the channels. All masks exclude the keyring. Standard fronts exclude the touch contact; Bio fronts exclude the sensor with its metal bezel and both LED windows. Never flood white or varnish across those transparent zones.

If the software requires a white underbase choke to avoid a visible halo, follow its documented setting for the actual job. Do not guess a universal choke, head gap, layer count, material preset, primer, or curing recipe. The skill's exported masks have equal geometry; they are not a claim that identical edge expansion is appropriate for every machine setup.

## Color and materials

“Neon”, “gold” and “chrome” describe visual styles in RGB artwork. They do not prove the printer has fluorescent, metallic or reflective inks. A glossy accent or raised effect depends on equipment, edition, consumables and settings; do not promise it from a PNG alone.

The researched sources do not establish a Yubico-approved UV ink, primer, coating thickness or direct-print recipe for this exact device. Describe the generated files as geometric artwork, and use the printer's documented material/setup procedure. Avoid covering contact surfaces or connector metal, and do not infer ink adhesion from a successful digital mask check.

## Diagnose a fit complaint

Ask for the actual imported file and a screenshot with the selected object and physical dimensions visible. Check, in order:

1. Exact device model and side.
2. Final color file versus older design, proof or intermediate.
3. Width 32 mm and height 17 mm; no auto-fit, stretch or clipped import bounds.
4. Orientation, translation, rotation and unwanted mirror.
5. Agreement of the keyring, outer panel and, on the front, contact exclusion.

Fix placement or version mistakes first. If hardware measurements show a real discrepancy, use an explicit calibrated profile revision. Do not stretch the design or move one hole opportunistically.

## Official sources

- [O1 Omni Printer FAQ](https://support.xtool.com/article/3701): positioning, white ink, edition differences, materials and calibration.
- [xTool guidance on white outlines and faint pixels](https://support.xtool.com/article/3925): edge and underbase troubleshooting.

Sources checked 2026-12-05. Hardware and software capabilities may change; verify current instructions when giving machine-specific settings.
