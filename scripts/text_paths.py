#!/usr/bin/env python3
"""Outline exact text from a locally installed font. No font files are bundled.

Input is a JSON object on stdin: {"text": "...", "font": "/path/font.ttf"}.
Output is JSON with an SVG path whose visible bounds start at (0, 0), in font
units. HarfBuzz is used when available; the basic fallback handles simple text
only and rejects scripts or combining marks that need shaping.
"""

import ctypes
import ctypes.util
import json
import sys
import unicodedata
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont


class GlyphInfo(ctypes.Structure):
    _fields_ = [(name, ctypes.c_uint32) for name in
                ("codepoint", "mask", "cluster", "var1", "var2")]


class GlyphPosition(ctypes.Structure):
    _fields_ = [(name, ctypes.c_int32) for name in
                ("x_advance", "y_advance", "x_offset", "y_offset", "var")]


def harfbuzz_shape(font_path, text, units_per_em):
    library = ctypes.util.find_library("harfbuzz")
    if not library:
        return None
    hb = ctypes.CDLL(library)
    ptr = ctypes.c_void_p
    uint = ctypes.c_uint
    signatures = {
        "hb_blob_create": ([ptr, uint, ctypes.c_int, ptr, ptr], ptr),
        "hb_face_create": ([ptr, uint], ptr),
        "hb_font_create": ([ptr], ptr),
        "hb_ot_font_set_funcs": ([ptr], None),
        "hb_font_set_scale": ([ptr, ctypes.c_int, ctypes.c_int], None),
        "hb_buffer_create": ([], ptr),
        "hb_buffer_add_utf8": ([ptr, ctypes.c_char_p, ctypes.c_int,
                                uint, ctypes.c_int], None),
        "hb_buffer_guess_segment_properties": ([ptr], None),
        "hb_shape": ([ptr, ptr, ptr, uint], None),
        "hb_buffer_get_length": ([ptr], uint),
        "hb_buffer_get_glyph_infos": ([ptr, ctypes.POINTER(uint)],
                                      ctypes.POINTER(GlyphInfo)),
        "hb_buffer_get_glyph_positions": ([ptr, ctypes.POINTER(uint)],
                                          ctypes.POINTER(GlyphPosition)),
        "hb_buffer_destroy": ([ptr], None),
        "hb_font_destroy": ([ptr], None),
        "hb_face_destroy": ([ptr], None),
        "hb_blob_destroy": ([ptr], None),
    }
    for name, (args, result) in signatures.items():
        function = getattr(hb, name)
        function.argtypes, function.restype = args, result
    font_bytes = Path(font_path).read_bytes()
    data = ctypes.create_string_buffer(font_bytes)
    blob = hb.hb_blob_create(data, len(font_bytes), 1, None, None)
    face = hb.hb_face_create(blob, 0)
    font = hb.hb_font_create(face)
    buffer = hb.hb_buffer_create()
    try:
        hb.hb_ot_font_set_funcs(font)
        hb.hb_font_set_scale(font, units_per_em, units_per_em)
        encoded = text.encode("utf-8")
        hb.hb_buffer_add_utf8(buffer, encoded, len(encoded), 0, len(encoded))
        hb.hb_buffer_guess_segment_properties(buffer)
        hb.hb_shape(font, buffer, None, 0)
        length = uint(hb.hb_buffer_get_length(buffer))
        infos = hb.hb_buffer_get_glyph_infos(buffer, ctypes.byref(length))
        positions = hb.hb_buffer_get_glyph_positions(buffer, ctypes.byref(length))
        return [(infos[i].codepoint, positions[i].x_advance,
                 positions[i].y_advance, positions[i].x_offset,
                 positions[i].y_offset) for i in range(length.value)]
    finally:
        hb.hb_buffer_destroy(buffer)
        hb.hb_font_destroy(font)
        hb.hb_face_destroy(face)
        hb.hb_blob_destroy(blob)


def basic_shape(font, text):
    text = unicodedata.normalize("NFC", text)
    if any(unicodedata.category(c).startswith("M") or
           unicodedata.bidirectional(c) in ("R", "AL", "AN") for c in text):
        raise ValueError("This name needs HarfBuzz text shaping. Install the "
                         "HarfBuzz system library; do not replace its letters.")
    # Complex shaping scripts are not approximated by the basic fallback.
    if any(ord(c) > 0x052F and not c.isspace() and
           unicodedata.category(c)[0] in "LM" for c in text):
        raise ValueError("This script needs HarfBuzz text shaping. Install "
                         "the HarfBuzz system library and a covering font.")
    cmap = font.getBestCmap()
    glyph_order = font.getGlyphOrder()
    glyph_ids = {name: index for index, name in enumerate(glyph_order)}
    kerning = {}
    if "kern" in font:
        for table in font["kern"].kernTables:
            if hasattr(table, "kernTable"):
                kerning.update(table.kernTable)
    result = []
    for char in text:
        glyph = cmap.get(ord(char))
        if glyph is None:
            raise ValueError(f"Font has no glyph for U+{ord(char):04X} {char!r}; "
                             "select a covering local font with --font.")
        if result:
            previous = glyph_order[result[-1][0]]
            result[-1][1] += kerning.get((previous, glyph), 0)
        result.append([glyph_ids[glyph], font["hmtx"][glyph][0], 0, 0, 0])
    return result


def outline(text, font_path):
    font = TTFont(font_path, fontNumber=0, lazy=False)
    if "fvar" in font:
        raise ValueError("Use a static TTF/OTF font, not a variable font.")
    units = font["head"].unitsPerEm
    shaped = harfbuzz_shape(font_path, text, units)
    engine = "harfbuzz" if shaped is not None else "basic-fonttools"
    if shaped is None:
        shaped = basic_shape(font, text)
    if not shaped or any(glyph[0] == 0 for glyph in shaped):
        raise ValueError("The selected font cannot render every character in "
                         "this name. Select a covering local font with --font.")
    glyph_order, glyph_set = font.getGlyphOrder(), font.getGlyphSet()
    positioned = []
    x = y = 0
    bounds = BoundsPen(glyph_set)
    for glyph_id, advance_x, advance_y, offset_x, offset_y in shaped:
        name = glyph_order[glyph_id]
        gx, gy = x + offset_x, y + offset_y
        positioned.append((name, gx, gy))
        glyph_set[name].draw(TransformPen(bounds, (1, 0, 0, 1, gx, gy)))
        x, y = x + advance_x, y + advance_y
    if bounds.bounds is None:
        raise ValueError("The name has no visible glyph outlines.")
    x_min, y_min, x_max, y_max = bounds.bounds
    path = SVGPathPen(glyph_set)
    for name, gx, gy in positioned:
        glyph_set[name].draw(TransformPen(
            path, (1, 0, 0, -1, gx - x_min, y_max - gy)))
    family = font["name"].getDebugName(1) or Path(font_path).stem
    return {"text": text, "path": path.getCommands(),
            "width": x_max - x_min, "height": y_max - y_min,
            "fontFamily": family, "fontFile": Path(font_path).name,
            "unitsPerEm": units, "shaping": engine}


if __name__ == "__main__":
    try:
        request = json.load(sys.stdin)
        result = outline(request["text"], request["font"])
        print(json.dumps(result, ensure_ascii=False))
    except Exception as error:
        print(f"text_paths: {error}", file=sys.stderr)
        sys.exit(1)
