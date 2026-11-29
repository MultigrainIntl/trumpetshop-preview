#!/usr/bin/env python3
"""Regression tests for tools/drawings.py measuring (needs Pillow).

A drawing saved as a PNG with a transparent background must be measured by its visible pencil work only.
Before the fix, invisible background pixels (stored as black with zero opacity) counted as drawing, so the
whole canvas was measured and the visible figure came out too small and off-centre.

Run: python3 tests/test_drawings.py
"""
import hashlib, os, sys, tempfile, unittest

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
import drawings  # noqa: E402
from PIL import Image, ImageDraw  # noqa: E402

W, H = 800, 600
FIG = (500, 100, 700, 300)  # off-centre visible drawing: right-hand side, upper half
EXPECTED = [FIG[0] / W, FIG[1] / H, (FIG[2] - FIG[0]) / W, (FIG[3] - FIG[1]) / H]  # 0.625, 0.167, 0.25, 0.333
TOL = 0.02  # 2% of the image


def sha(path):
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


class TransparentPng(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.mkdtemp()

    def make(self, name, mode, background):
        im = Image.new(mode, (W, H), background)
        ImageDraw.Draw(im).rectangle(FIG, fill=(40, 40, 40, 255) if mode == "RGBA" else (40, 255))
        path = os.path.join(self.dir, name)
        im.save(path)
        return path

    def assertBox(self, box):
        for got, want, label in zip(box, EXPECTED, ("x", "y", "width", "height")):
            self.assertAlmostEqual(got, want, delta=TOL, msg=f"{label}: measured {box}, expected about {EXPECTED}")

    def test_rgba_transparent_black_background_finds_visible_drawing(self):
        path = self.make("rgba.png", "RGBA", (0, 0, 0, 0))  # invisible pixels stored as black
        before = sha(path)
        box = drawings.measure_box(path)
        self.assertBox(box)
        self.assertLess(box[2], 0.5, f"measured the whole canvas, not the drawing: {box}")
        self.assertEqual(sha(path), before, "the original image file must not change")

    def test_grey_alpha_transparent_background(self):
        path = self.make("la.png", "LA", (0, 0))
        self.assertBox(drawings.measure_box(path))

    def test_palette_png_with_transparent_colour(self):
        im = Image.new("P", (W, H), 0)
        im.putpalette([0, 0, 0, 40, 40, 40])  # index 0 = black, marked transparent below; index 1 = pencil
        ImageDraw.Draw(im).rectangle(FIG, fill=1)
        path = os.path.join(self.dir, "pal.png")
        im.save(path, transparency=0)
        self.assertBox(drawings.measure_box(path))

    def test_opaque_white_png_unchanged(self):
        path = self.make("white.png", "RGBA", (255, 255, 255, 255))
        self.assertBox(drawings.measure_box(path))


if __name__ == "__main__":
    unittest.main(verbosity=2)
