#!/usr/bin/env python3
"""
Generates dark cinematic placeholder stills for the Portiva landing page.

These are NOT the final assets. They exist so the site renders, lays out and
animates correctly before real photography and footage are supplied. Every
file produced here is listed in ASSET_GUIDE.md with the real shot it stands
in for. Replace the files, keep the names, and nothing else has to change.

Pure standard library so it runs anywhere: zlib + struct PNG writer.

    python3 scripts/generate_placeholder_media.py
"""

from __future__ import annotations

import math
import os
import struct
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
POSTER_DIR = os.path.join(ROOT, "public", "media", "poster")
IMAGE_DIR = os.path.join(ROOT, "public", "media", "image")


# --------------------------------------------------------------------------
# PNG writer
# --------------------------------------------------------------------------
def write_png(path: str, width: int, height: int, rows: list[bytearray]) -> None:
    raw = bytearray()
    for row in rows:
        raw.append(0)  # filter type 0 (None)
        raw.extend(row)

    def chunk(tag: bytes, data: bytes) -> bytes:
        return (
            struct.pack(">I", len(data))
            + tag
            + data
            + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0))
    png += chunk(b"IDAT", zlib.compress(bytes(raw), 9))
    png += chunk(b"IEND", b"")

    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as handle:
        handle.write(png)


# --------------------------------------------------------------------------
# helpers
# --------------------------------------------------------------------------
def clamp(value: float, low: float = 0.0, high: float = 1.0) -> float:
    return low if value < low else high if value > high else value


def smoothstep(edge0: float, edge1: float, x: float) -> float:
    if edge0 == edge1:
        return 0.0
    t = clamp((x - edge0) / (edge1 - edge0))
    return t * t * (3 - 2 * t)


def mix(a: tuple[float, float, float], b: tuple[float, float, float], t: float):
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)


OBSIDIAN = (9, 10, 11)
CHARCOAL = (24, 25, 27)
COPPER = (184, 106, 58)
STEEL = (58, 66, 74)
IVORY = (240, 234, 224)
FOREST = (32, 74, 56)


# --------------------------------------------------------------------------
# scene silhouettes, expressed as a coverage function over normalised space
# --------------------------------------------------------------------------
def silhouette_bands(kind: str, width: int) -> list[tuple[float, float, float, float]]:
    """Returns (x0, x1, top_y, darkness) blocks in normalised coordinates."""
    bands: list[tuple[float, float, float, float]] = []

    if kind == "port":
        # stacked container blocks with two gantry towers
        stacks = [
            (0.02, 0.13, 0.62), (0.14, 0.22, 0.66), (0.23, 0.34, 0.58),
            (0.35, 0.41, 0.68), (0.44, 0.57, 0.60), (0.58, 0.66, 0.65),
            (0.68, 0.79, 0.57), (0.80, 0.88, 0.66), (0.89, 0.99, 0.61),
        ]
        for x0, x1, top in stacks:
            bands.append((x0, x1, top, 0.86))
        bands.append((0.20, 0.225, 0.20, 0.92))
        bands.append((0.30, 0.325, 0.24, 0.92))
        bands.append((0.19, 0.34, 0.20, 0.92))
        bands.append((0.70, 0.725, 0.26, 0.9))
        bands.append((0.78, 0.805, 0.30, 0.9))
    elif kind == "vessel":
        bands.append((0.06, 0.94, 0.60, 0.9))
        bands.append((0.10, 0.90, 0.44, 0.86))
        bands.append((0.62, 0.86, 0.30, 0.9))
        bands.append((0.66, 0.70, 0.22, 0.92))
    elif kind == "yard":
        cars = [
            (0.03, 0.19), (0.21, 0.37), (0.39, 0.55), (0.57, 0.73), (0.75, 0.91),
        ]
        for x0, x1 in cars:
            bands.append((x0, x1, 0.70, 0.82))
            bands.append((x0 + 0.03, x1 - 0.03, 0.62, 0.82))
        bands.append((0.0, 1.0, 0.86, 0.9))
    elif kind == "vehicle":
        bands.append((0.16, 0.84, 0.58, 0.88))
        bands.append((0.30, 0.70, 0.44, 0.86))
        bands.append((0.0, 1.0, 0.84, 0.9))
    elif kind == "interior":
        bands.append((0.0, 0.30, 0.0, 0.7))
        bands.append((0.72, 1.0, 0.0, 0.7))
        bands.append((0.0, 1.0, 0.78, 0.85))
    elif kind == "road":
        bands.append((0.0, 1.0, 0.72, 0.88))
        bands.append((0.38, 0.62, 0.52, 0.8))
    elif kind == "skyline":
        for i in range(14):
            x0 = i / 14
            top = 0.52 + 0.14 * math.sin(i * 1.7) * 0.5 + 0.06 * ((i * 37) % 5) / 5
            bands.append((x0, x0 + 1 / 14 - 0.004, top, 0.88))
    del width
    return bands


def render(
    path: str,
    width: int,
    height: int,
    *,
    kind: str,
    glow_x: float = 0.5,
    glow_y: float = 0.58,
    glow_strength: float = 0.9,
    glow_color: tuple[float, float, float] = COPPER,
    sky_top: tuple[float, float, float] = OBSIDIAN,
    sky_bottom: tuple[float, float, float] = CHARCOAL,
    lights: list[tuple[float, float, float]] | None = None,
    haze: float = 0.35,
) -> None:
    bands = silhouette_bands(kind, width)
    lights = lights or []
    rows: list[bytearray] = []
    aspect = width / height

    for py in range(height):
        v = py / (height - 1)
        row = bytearray()
        base = mix(sky_top, sky_bottom, smoothstep(0.0, 1.0, v) ** 0.8)
        for px in range(width):
            u = px / (width - 1)
            r, g, b = base

            # atmospheric horizon glow
            dx = (u - glow_x) * aspect
            dy = (v - glow_y) * 1.9
            dist = math.sqrt(dx * dx + dy * dy)
            halo = math.exp(-dist * 2.1) * glow_strength
            r += glow_color[0] * halo * 0.55
            g += glow_color[1] * halo * 0.5
            b += glow_color[2] * halo * 0.45

            # low horizontal haze layer
            band = math.exp(-((v - glow_y) ** 2) / 0.012) * haze
            r += glow_color[0] * band * 0.18
            g += glow_color[1] * band * 0.16
            b += glow_color[2] * band * 0.14

            # silhouettes
            cover = 0.0
            for x0, x1, top, darkness in bands:
                if x0 <= u <= x1 and v >= top:
                    edge = smoothstep(top, top + 0.012, v)
                    cover = max(cover, darkness * edge)
            if cover > 0:
                r *= 1 - cover
                g *= 1 - cover
                b *= 1 - cover
                r += 6 * cover * 0.4
                g += 7 * cover * 0.4
                b += 9 * cover * 0.4

            # point lights, applied after silhouettes so they read as lamps
            for lx, ly, strength in lights:
                ldx = (u - lx) * aspect
                ldy = v - ly
                d = math.sqrt(ldx * ldx + ldy * ldy)
                lamp = math.exp(-d * 46) * strength
                bloom = math.exp(-d * 9) * strength * 0.22
                r += (IVORY[0] * lamp + glow_color[0] * bloom)
                g += (IVORY[1] * lamp + glow_color[1] * bloom)
                b += (IVORY[2] * lamp + glow_color[2] * bloom)

            # vignette keeps attention centred and hides the frame edges
            vx = (u - 0.5) * 2
            vy = (v - 0.5) * 2
            vignette = 1 - 0.55 * clamp((vx * vx + vy * vy) * 0.55)
            r *= vignette
            g *= vignette
            b *= vignette

            row.append(int(clamp(r, 0, 255)))
            row.append(int(clamp(g, 0, 255)))
            row.append(int(clamp(b, 0, 255)))
        rows.append(row)

    write_png(path, width, height, rows)
    size_kb = os.path.getsize(path) / 1024
    print(f"  {os.path.relpath(path, ROOT)}  {width}x{height}  {size_kb:.0f} KB")


# --------------------------------------------------------------------------
# the asset list
# --------------------------------------------------------------------------
POSTERS = {
    "meeting_at_port": dict(
        kind="port", glow_x=0.72, glow_y=0.55, glow_strength=1.05,
        lights=[(0.21, 0.21, 0.9), (0.31, 0.25, 0.7), (0.71, 0.27, 0.6), (0.05, 0.55, 0.5)],
    ),
    "document_exchange": dict(
        kind="interior", glow_x=0.5, glow_y=0.5, glow_strength=0.8, haze=0.5,
        sky_bottom=(30, 29, 28), lights=[(0.5, 0.42, 0.5)],
    ),
    "vehicle_departure": dict(
        kind="vehicle", glow_x=0.35, glow_y=0.6, glow_strength=0.95,
        lights=[(0.22, 0.60, 1.0), (0.78, 0.60, 0.8)],
    ),
    "vehicle_loading": dict(
        kind="vessel", glow_x=0.30, glow_y=0.52, glow_strength=0.9,
        lights=[(0.68, 0.24, 0.8), (0.12, 0.46, 0.6), (0.88, 0.47, 0.6)],
    ),
    "export_handshake": dict(
        kind="port", glow_x=0.42, glow_y=0.5, glow_strength=0.85,
        sky_top=(11, 12, 14), lights=[(0.20, 0.22, 0.7), (0.79, 0.31, 0.5)],
    ),
    "customer_delivery": dict(
        kind="road", glow_x=0.55, glow_y=0.55, glow_strength=1.0,
        glow_color=(196, 122, 66), lights=[(0.40, 0.66, 0.9), (0.60, 0.66, 0.9)],
    ),
}

PROCESS = {
    "process_01_brief": dict(kind="interior", glow_x=0.6, glow_y=0.48, glow_strength=0.75),
    "process_02_sourcing": dict(kind="yard", glow_x=0.5, glow_y=0.55, glow_strength=0.85),
    "process_03_inspection": dict(
        kind="vehicle", glow_x=0.5, glow_y=0.5, glow_strength=0.8,
        lights=[(0.5, 0.36, 0.6)],
    ),
    "process_04_documents": dict(kind="interior", glow_x=0.42, glow_y=0.52, glow_strength=0.7),
    "process_05_loading": dict(
        kind="vessel", glow_x=0.6, glow_y=0.5, glow_strength=0.9,
        lights=[(0.66, 0.23, 0.7)],
    ),
    "process_06_delivery": dict(
        kind="road", glow_x=0.5, glow_y=0.58, glow_strength=0.95,
        lights=[(0.44, 0.64, 0.8), (0.56, 0.64, 0.8)],
    ),
}

SERVICES = {
    "service_sourcing": dict(kind="yard", glow_x=0.4, glow_y=0.55, glow_strength=0.8),
    "service_inspection": dict(kind="vehicle", glow_x=0.55, glow_y=0.52, glow_strength=0.75),
    "service_purchase": dict(kind="interior", glow_x=0.5, glow_y=0.5, glow_strength=0.7),
    "service_documentation": dict(kind="interior", glow_x=0.62, glow_y=0.46, glow_strength=0.65),
    "service_container": dict(kind="port", glow_x=0.3, glow_y=0.55, glow_strength=0.85),
    "service_roro": dict(kind="vessel", glow_x=0.5, glow_y=0.5, glow_strength=0.85),
    "service_customs": dict(kind="skyline", glow_x=0.5, glow_y=0.5, glow_strength=0.7),
    "service_delivery": dict(kind="road", glow_x=0.5, glow_y=0.58, glow_strength=0.9),
}

VEHICLES = {
    "vehicle_sedan": dict(kind="vehicle", glow_x=0.42, glow_y=0.54, glow_strength=0.8),
    "vehicle_luxury": dict(
        kind="vehicle", glow_x=0.6, glow_y=0.5, glow_strength=0.95,
        glow_color=(198, 128, 72),
    ),
    "vehicle_suv": dict(kind="vehicle", glow_x=0.35, glow_y=0.56, glow_strength=0.85),
    "vehicle_pickup": dict(kind="yard", glow_x=0.55, glow_y=0.55, glow_strength=0.8),
    "vehicle_van": dict(kind="vehicle", glow_x=0.5, glow_y=0.52, glow_strength=0.75),
    "vehicle_truck": dict(kind="vessel", glow_x=0.45, glow_y=0.55, glow_strength=0.8),
}


def main() -> None:
    print("Posters, 1600x900")
    for name, spec in POSTERS.items():
        render(os.path.join(POSTER_DIR, f"{name}.png"), 1600, 900, **spec)
        render(os.path.join(POSTER_DIR, f"{name}_mobile.png"), 720, 1000, **spec)

    print("Process stills, 1200x900")
    for name, spec in PROCESS.items():
        render(os.path.join(IMAGE_DIR, f"{name}.png"), 1200, 900, **spec)

    print("Service stills, 1000x667")
    for name, spec in SERVICES.items():
        render(os.path.join(IMAGE_DIR, f"{name}.png"), 1000, 667, **spec)

    print("Vehicle stills, 1200x800")
    for name, spec in VEHICLES.items():
        render(os.path.join(IMAGE_DIR, f"{name}.png"), 1200, 800, **spec)

    print("Share card, 1200x630")
    render(
        os.path.join(IMAGE_DIR, "share_card.png"), 1200, 630,
        kind="port", glow_x=0.62, glow_y=0.55, glow_strength=1.0,
        lights=[(0.21, 0.22, 0.8), (0.71, 0.28, 0.6)],
    )


if __name__ == "__main__":
    main()
