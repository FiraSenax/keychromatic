"""Check is run against a ZIP just downloaded in an isolated browser test."""
import base64
import json
import struct
import sys
from xml.etree import ElementTree
from zipfile import ZipFile


def check_png(png):
    assert png[:8] == b"\x89PNG\r\n\x1a\n"
    assert struct.unpack(">II", png[16:24]) == (1512, 803)
    pos = 8
    density = []
    while pos < len(png):
        size, tag = struct.unpack(">I4s", png[pos:pos+8])
        if tag == b"pHYs":
            density.append(struct.unpack(">IIB", png[pos+8:pos+8+size]))
        pos += 12 + size
    assert pos == len(png)
    assert density == [(47244, 47244, 1)]


with ZipFile(sys.argv[1]) as z:
    assert len(set(z.namelist())) == len(z.namelist()) == 19
    assert z.testzip() is None
    m = json.loads(z.read("manifest.json"))
    assert (m["side"], m["model"], m["styleId"]) == ("front", "bio", "urban-hunt")
    assert [e["displayText"] for e in m["entries"]] == [f"Jonas #{i}" for i in (2, 3, 4)]
    seen = {"manifest.json"}
    for entry in m["entries"]:
        assert sorted(f["layer"] for f in entry["files"]) == ["color", "varnish", "white"]
        for f in entry["files"]:
            png = z.read(f["png"])
            check_png(png)
            svg = ElementTree.fromstring(z.read(f["svg"]))
            assert (svg.get("width"), svg.get("height")) == ("32mm", "17mm")
            image = svg.find(".//{http://www.w3.org/2000/svg}image")
            url = image.get("href") or image.get("{http://www.w3.org/1999/xlink}href")
            assert url.startswith("data:image/png;base64,")
            assert base64.b64decode(url.split(",", 1)[1], validate=True) == png
            seen.update((f["png"], f["svg"]))
    assert seen == set(z.namelist())
print("PASS: Three UV labels, nine PNGs with 1200 dpi, and matching 32 × 17 mm SVGs.")
