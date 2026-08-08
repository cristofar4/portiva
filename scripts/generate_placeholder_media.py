#!/usr/bin/env python3
"""
Generates the cinematic stand in stills for the Portiva landing page.

These are NOT the final assets. They exist so the site renders, lays out and
animates correctly before real photography and footage are supplied. Every
file produced here is listed in ASSET_GUIDE.md with the real shot it stands in
for. Replace the files, keep the names, and nothing else has to change.

The renderer is deliberately restrained. It draws atmosphere, architecture and
light: horizon glow, container stacks, gantry booms, a hull, a ramp, lamps,
water and haze. It never draws people or vehicles, because a drawn car reads
as a cartoon and this site should never look like one. The result is a dark,
soft, out of focus photographic backdrop that real footage will replace.

Pure standard library, so it runs anywhere:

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

Color = tuple[float, float, float]


# --------------------------------------------------------------------------
# PNG writer
# --------------------------------------------------------------------------
def write_png(path: str, width: int, height: int, rows: list[bytearray]) -> None:
    raw = bytearray()
    for row in rows:
        raw.append(0)  # filter type 0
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
# maths helpers
# --------------------------------------------------------------------------
def clamp(value: float, low: float = 0.0, high: float = 1.0) -> float:
    return low if value < low else high if value > high else value


def smoothstep(edge0: float, edge1: float, x: float) -> float:
    if edge0 == edge1:
        return 0.0
    t = clamp((x - edge0) / (edge1 - edge0))
    return t * t * (3 - 2 * t)


def mix(a: Color, b: Color, t: float) -> Color:
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)


# --------------------------------------------------------------------------
# palette, matched to the site tokens
# --------------------------------------------------------------------------
NIGHT_TOP = (7, 9, 15)
NIGHT_LOW = (18, 19, 23)
DAWN_TOP = (9, 12, 21)
DAWN_LOW = (32, 28, 28)
INTERIOR_TOP = (12, 12, 14)
INTERIOR_LOW = (22, 21, 21)
COPPER = (184, 122, 82)
AMBER = (206, 148, 96)
IVORY = (241, 236, 227)
COOL = (78, 94, 118)


# --------------------------------------------------------------------------
# geometry, scanline sampled with soft edges so nothing looks like clip art
# --------------------------------------------------------------------------
class Shape:
    """Returns (x0, x1, vertical_fade, feather) for a row, or None."""

    def span(self, y: float):
        raise NotImplementedError


class Rect(Shape):
    def __init__(self, x0, x1, y0, y1, feather=0.005):
        self.x0, self.x1, self.y0, self.y1, self.feather = x0, x1, y0, y1, feather

    def span(self, y):
        f = self.feather
        if y < self.y0 - f or y > self.y1 + f:
            return None
        fade = smoothstep(self.y0 - f, self.y0 + f, y) * (
            1 - smoothstep(self.y1 - f, self.y1 + f, y)
        )
        return (self.x0, self.x1, fade, f)


class Poly(Shape):
    def __init__(self, points, feather=0.006):
        self.points = points
        self.feather = feather

    def span(self, y):
        xs = []
        pts = self.points
        for i in range(len(pts)):
            x0, y0 = pts[i]
            x1, y1 = pts[(i + 1) % len(pts)]
            if y0 == y1:
                continue
            if min(y0, y1) <= y < max(y0, y1):
                xs.append(x0 + (y - y0) * (x1 - x0) / (y1 - y0))
        if len(xs) < 2:
            return None
        top = min(p[1] for p in pts)
        bottom = max(p[1] for p in pts)
        f = self.feather
        fade = smoothstep(top - f, top + f, y) * (1 - smoothstep(bottom - f, bottom + f, y))
        return (min(xs), max(xs), fade, f)


class Layer:
    """Shapes sharing a depth. Distant layers sit in more haze."""

    def __init__(self, shapes, depth, density=1.0):
        self.shapes = shapes
        self.depth = depth
        self.density = density


# --------------------------------------------------------------------------
# architectural pieces
# --------------------------------------------------------------------------
def container_row(y_ground: float, unit: float, seed: int, gap: float = 0.012):
    """A run of stacked boxes with believable variation in height."""
    shapes: list[Shape] = []
    x = -0.05
    i = 0
    while x < 1.05:
        width = unit * (1.6 + ((seed * 7 + i * 13) % 5) * 0.35)
        rows = 1 + ((seed * 3 + i * 11) % 3)
        for r in range(rows):
            top = y_ground - unit * 0.62 * (r + 1)
            shapes.append(Rect(x, x + width, top, y_ground - unit * 0.62 * r - unit * 0.05))
        x += width + gap
        i += 1
    return shapes


def gantry(x: float, ground: float, height: float, span: float, reach: float = 1.25):
    """Ship to shore crane: two legs, a sill beam and a cantilevered boom."""
    leg = span * 0.04
    top = ground - height
    return [
        Rect(x, x + leg, top, ground),
        Rect(x + span - leg, x + span, top + height * 0.06, ground),
        Rect(x, x + span, top, top + height * 0.06),
        Rect(x + span * 0.22, x + span * 0.27, top - height * 0.3, top),
        Poly([
            (x + span * 0.22, top - height * 0.26),
            (x + span * reach, top + height * 0.02),
            (x + span * reach, top + height * 0.09),
            (x + span * 0.22, top - height * 0.16),
        ]),
    ]


def hull(x0: float, x1: float, waterline: float, height: float):
    """Slab sided car carrier with the bridge block aft."""
    deck = waterline - height
    length = x1 - x0
    return [
        Poly([
            (x0, deck), (x1, deck),
            (x1 - height * 0.10, waterline), (x0 + height * 0.30, waterline),
        ]),
        Rect(x1 - length * 0.24, x1 - length * 0.06, deck - height * 0.5, deck + 0.004),
        Rect(x1 - length * 0.20, x1 - length * 0.10, deck - height * 0.74, deck - height * 0.46),
    ]


def skyline(ground: float, seed: int, count: int = 12, low=0.06, high=0.17):
    shapes = []
    for i in range(count + 1):
        x = i / count - 0.02
        h = low + (high - low) * (((seed * 5 + i * 17) % 7) / 6)
        shapes.append(Rect(x, x + 1 / count - 0.008, ground - h, ground + 0.01))
    return shapes


# --------------------------------------------------------------------------
# renderer
# --------------------------------------------------------------------------
def render(
    path: str,
    width: int,
    height: int,
    *,
    layers,
    sky=(NIGHT_TOP, NIGHT_LOW),
    horizon: float = 0.62,
    glow=(0.6, 0.62, 0.9, COPPER),
    lamps=None,
    water: float | None = None,
    key_light=None,
    fog: float = 0.5,
) -> None:
    lamps = lamps or []
    gx, gy, gstrength, gcolor = glow
    aspect = width / height

    # Resolve geometry to per row spans once, keeping the pixel loop cheap.
    span_rows = []
    for py in range(height):
        v = py / (height - 1)
        spans = []
        for layer in layers:
            # atmospheric perspective: distance both lightens and softens
            strength = layer.density * (0.30 + 0.68 * layer.depth)
            soften = 1.0 + (1.0 - layer.depth) * 2.2
            for shape in layer.shapes:
                s = shape.span(v)
                if s:
                    spans.append((s[0], s[1], strength * s[2], s[3] * soften))
        span_rows.append(spans)

    rows: list[bytearray] = []
    for py in range(height):
        v = py / (height - 1)
        row = bytearray()
        base = mix(sky[0], sky[1], smoothstep(0.0, 1.0, v) ** 0.75)
        spans = span_rows[py]

        reflect = None
        if water is not None and v > water:
            mirrored = water - (v - water) * 0.55
            if 0 <= mirrored < 1:
                reflect = span_rows[int(mirrored * (height - 1))]

        for px in range(width):
            u = px / (width - 1)
            r, g, b = base

            dx = (u - gx) * aspect
            dy = (v - gy) * 1.75
            halo = math.exp(-math.sqrt(dx * dx + dy * dy) * 2.6) * gstrength
            r += gcolor[0] * halo * 0.62
            g += gcolor[1] * halo * 0.50
            b += gcolor[2] * halo * 0.40

            band = math.exp(-((v - horizon) ** 2) / 0.012) * fog
            r += gcolor[0] * band * 0.15
            g += gcolor[1] * band * 0.12
            b += gcolor[2] * band * 0.10

            if key_light:
                kx0, kx1, ky0, ky1 = key_light
                if kx0 - 0.03 <= u <= kx1 + 0.03 and ky0 - 0.03 <= v <= ky1 + 0.03:
                    edge = smoothstep(kx0 - 0.02, kx0 + 0.02, u) * (
                        1 - smoothstep(kx1 - 0.02, kx1 + 0.02, u)
                    ) * smoothstep(ky0 - 0.02, ky0 + 0.02, v) * (
                        1 - smoothstep(ky1 - 0.02, ky1 + 0.02, v)
                    )
                    r += AMBER[0] * 0.62 * edge
                    g += AMBER[1] * 0.5 * edge
                    b += AMBER[2] * 0.34 * edge

            if reflect:
                acc = 0.0
                for x0, x1, strength, f in reflect:
                    if x0 - f <= u <= x1 + f:
                        cov = smoothstep(x0 - f, x0 + f, u) * (1 - smoothstep(x1 - f, x1 + f, u))
                        acc = max(acc, cov * strength)
                if acc:
                    ripple = 0.2 + 0.06 * math.sin(v * 190 + u * 33)
                    fade = acc * ripple
                    r *= 1 - fade
                    g *= 1 - fade
                    b *= 1 - fade

            cover = 0.0
            for x0, x1, strength, f in spans:
                if x0 - f <= u <= x1 + f:
                    cov = smoothstep(x0 - f, x0 + f, u) * (1 - smoothstep(x1 - f, x1 + f, u))
                    cov *= strength
                    if cov > cover:
                        cover = cov
            if cover > 0:
                r *= 1 - cover
                g *= 1 - cover
                b *= 1 - cover
                r += COOL[0] * 0.05 * cover
                g += COOL[1] * 0.05 * cover
                b += COOL[2] * 0.06 * cover

            for lx, ly, strength in lamps:
                ldx = (u - lx) * aspect
                ldy = v - ly
                d = math.sqrt(ldx * ldx + ldy * ldy)
                core = math.exp(-d * 170) * strength
                bloom = math.exp(-d * 30) * strength * 0.45
                wide = math.exp(-d * 6.5) * strength * 0.13
                streak = math.exp(-abs(ldy) * 300 - abs(ldx) * 10) * strength * 0.16
                warm = bloom + wide + streak
                r += IVORY[0] * core + AMBER[0] * warm
                g += IVORY[1] * core + AMBER[1] * warm * 0.84
                b += IVORY[2] * core + AMBER[2] * warm * 0.62

            vx = (u - 0.5) * 2
            vy = (v - 0.5) * 2
            vignette = 1 - 0.5 * clamp((vx * vx + vy * vy) * 0.5)
            row.append(int(clamp(r * vignette, 0, 255)))
            row.append(int(clamp(g * vignette, 0, 255)))
            row.append(int(clamp(b * vignette, 0, 255)))
        rows.append(row)

    write_png(path, width, height, rows)
    print(f"  {os.path.relpath(path, ROOT)}  {width}x{height}  {os.path.getsize(path) / 1024:.0f} KB")


# --------------------------------------------------------------------------
# scenes
# --------------------------------------------------------------------------
def terminal_dawn(portrait: bool) -> dict:
    """Container terminal at first light, the opening frame."""
    ground = 0.78 if not portrait else 0.72
    return dict(
        layers=[
            Layer(gantry(0.02, ground - 0.06, 0.34, 0.19) + gantry(0.62, ground - 0.06, 0.28, 0.16), 0.12),
            Layer(container_row(ground - 0.04, 0.055, 3), 0.34),
            Layer(container_row(ground + 0.06, 0.075, 7), 0.62),
            Layer([Rect(-0.02, 1.02, ground + 0.16, 1.02, feather=0.02)], 0.86, density=0.5),
        ],
        sky=(DAWN_TOP, DAWN_LOW),
        horizon=ground - 0.02,
        glow=(0.72, ground - 0.10, 0.85, COPPER),
        lamps=[(0.055, ground - 0.42, 0.8), (0.655, ground - 0.36, 0.6), (0.31, ground - 0.12, 0.3)],
        fog=0.5,
    )


def documentation_room(portrait: bool) -> dict:
    """A quiet documentation office. Light falls across the desk."""
    del portrait
    return dict(
        layers=[
            Layer([Rect(-0.02, 0.30, -0.02, 1.02, feather=0.03)], 0.75, density=0.7),
            Layer([Rect(0.76, 1.02, -0.02, 1.02, feather=0.03)], 0.8, density=0.7),
            Layer([Rect(-0.02, 1.02, 0.80, 1.02, feather=0.02)], 0.95, density=0.75),
        ],
        sky=(INTERIOR_TOP, INTERIOR_LOW),
        horizon=0.55,
        glow=(0.52, 0.58, 0.75, AMBER),
        lamps=[(0.50, 0.66, 0.45)],
        key_light=(0.40, 0.63, 0.735, 0.795),
        fog=0.6,
    )


def yard_dusk(portrait: bool) -> dict:
    """Yard transfer. Headlamps carry the frame, nothing is drawn literally."""
    ground = 0.74 if not portrait else 0.70
    return dict(
        layers=[
            Layer(skyline(ground - 0.10, 5, 9, 0.05, 0.12), 0.16),
            Layer([Rect(-0.02, 1.02, ground - 0.03, ground + 0.01, feather=0.004)], 0.4),
            Layer([Rect(-0.02, 1.02, ground + 0.28, 1.02, feather=0.05)], 0.7, density=0.4),
        ],
        sky=(DAWN_TOP, (44, 34, 30)),
        horizon=ground,
        glow=(0.28, ground - 0.06, 0.8, COPPER),
        lamps=[(0.63, ground + 0.10, 0.95), (0.71, ground + 0.10, 0.95), (0.06, ground - 0.05, 0.35)],
        fog=0.55,
    )


def berth_night(portrait: bool) -> dict:
    """A car carrier at the berth with the ramp down."""
    del portrait
    waterline = 0.78
    return dict(
        layers=[
            Layer(gantry(0.02, waterline - 0.16, 0.26, 0.15), 0.14),
            Layer(hull(0.12, 1.04, waterline, 0.30), 0.7),
            Layer([Poly([(-0.02, 0.92), (0.30, 0.66), (0.35, 0.71), (0.03, 0.97)])], 0.92),
        ],
        sky=(NIGHT_TOP, (26, 26, 29)),
        horizon=0.7,
        glow=(0.58, 0.56, 0.78, COPPER),
        lamps=[(0.86, 0.40, 0.75), (0.22, 0.505, 0.5), (0.97, 0.60, 0.4)],
        water=waterline,
        fog=0.45,
    )


def cargo_door(portrait: bool) -> dict:
    """The cargo door closing on a loaded deck, warm light spilling out."""
    del portrait
    return dict(
        layers=[
            Layer([Rect(-0.02, 1.02, -0.02, 0.94, feather=0.01)], 0.5, density=0.8),
            Layer([Rect(-0.02, 1.02, 0.94, 1.02, feather=0.01)], 0.9, density=0.8),
        ],
        sky=(NIGHT_TOP, (18, 19, 22)),
        horizon=0.72,
        glow=(0.5, 0.6, 0.55, AMBER),
        lamps=[(0.14, 0.28, 0.3), (0.88, 0.33, 0.25)],
        key_light=(0.30, 0.70, 0.34, 0.94),
        fog=0.65,
    )


def street_golden(portrait: bool) -> dict:
    """Destination street, late afternoon, the final handover scene."""
    ground = 0.72 if not portrait else 0.68
    return dict(
        layers=[
            Layer(skyline(ground - 0.02, 11, 8, 0.09, 0.2), 0.2),
            Layer([Rect(-0.02, 1.02, ground + 0.22, 1.02, feather=0.06)], 0.6, density=0.42),
        ],
        sky=(DAWN_TOP, (56, 42, 33)),
        horizon=ground,
        glow=(0.5, ground - 0.06, 0.95, AMBER),
        lamps=[],
        fog=0.6,
    )


def studio(tone: float = 1.0):
    """An empty dark studio with a pool of light, used behind vehicle cards."""

    def build(portrait: bool) -> dict:
        del portrait
        return dict(
            layers=[Layer([Rect(-0.02, 1.02, 0.78, 1.02, feather=0.05)], 0.5, density=0.42)],
            sky=((14, 14, 17), (24, 23, 23)),
            horizon=0.7,
            glow=(0.5, 0.5, 0.7 * tone, AMBER),
            lamps=[],
            fog=0.7,
        )

    return build


POSTERS = {
    "meeting_at_port": terminal_dawn,
    "document_exchange": documentation_room,
    "vehicle_departure": yard_dusk,
    "vehicle_loading": berth_night,
    "export_handshake": cargo_door,
    "customer_delivery": street_golden,
}

PROCESS = {
    "process_01_brief": documentation_room,
    "process_02_sourcing": terminal_dawn,
    "process_03_inspection": studio(0.9),
    "process_04_documents": documentation_room,
    "process_05_loading": berth_night,
    "process_06_delivery": street_golden,
}

SERVICES = {
    "service_sourcing": terminal_dawn,
    "service_inspection": studio(0.85),
    "service_purchase": documentation_room,
    "service_documentation": cargo_door,
    "service_container": terminal_dawn,
    "service_roro": berth_night,
    "service_customs": yard_dusk,
    "service_delivery": street_golden,
}

VEHICLES = {
    "vehicle_sedan": studio(0.8),
    "vehicle_luxury": studio(1.05),
    "vehicle_suv": studio(0.7),
    "vehicle_pickup": yard_dusk,
    "vehicle_van": studio(0.9),
    "vehicle_truck": berth_night,
}


def emit(path: str, builder, width: int, height: int, portrait: bool = False) -> None:
    render(path, width, height, **builder(portrait))


def main() -> None:
    print("Posters")
    for name, builder in POSTERS.items():
        emit(os.path.join(POSTER_DIR, f"{name}.png"), builder, 1600, 900)
        emit(os.path.join(POSTER_DIR, f"{name}_mobile.png"), builder, 720, 1000, portrait=True)

    print("Process stills")
    for name, builder in PROCESS.items():
        emit(os.path.join(IMAGE_DIR, f"{name}.png"), builder, 1200, 900)

    print("Service stills")
    for name, builder in SERVICES.items():
        emit(os.path.join(IMAGE_DIR, f"{name}.png"), builder, 1000, 667)

    print("Vehicle stills")
    for name, builder in VEHICLES.items():
        emit(os.path.join(IMAGE_DIR, f"{name}.png"), builder, 1200, 800)

    print("Share card")
    emit(os.path.join(IMAGE_DIR, "share_card.png"), terminal_dawn, 1200, 630)


if __name__ == "__main__":
    main()
