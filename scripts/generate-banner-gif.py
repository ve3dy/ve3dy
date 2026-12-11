#!/usr/bin/env python3
"""
Generates seamless, borderless dark and light animated GIF headers for github.com/ve3dy.
Composition: 3D dot-matrix wave field + kinetic armillary rings & rotating wireframe core.
Edges fade strictly to GitHub Dark (#0d1117) and GitHub Light (#ffffff) with zero seam.
"""

import math
import subprocess
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT / "assets"
ASSETS_DIR.mkdir(parents=True, exist_ok=True)

OUT_W, OUT_H = 840, 152
SCALE = 2
W, H = OUT_W * SCALE, OUT_H * SCALE
FRAMES = 48
FPS = 20

THEMES = {
    "dark": {
        "bg": (13, 17, 23),            # #0d1117 GitHub Dark
        "dot_dim": (40, 52, 66),
        "dot_mid": (106, 128, 150),
        "accent": (31, 232, 210),      # #1fe8d2 signature cyan-teal
        "accent_bright": (168, 250, 240),
        "ring_back": (38, 52, 66),
        "ring_front": (124, 148, 172),
        "wire_back": (44, 74, 82),
        "wire_front": (31, 232, 210),
        "glow": (18, 92, 94),
        "is_dark": True,
    },
    "light": {
        "bg": (255, 255, 255),         # #ffffff GitHub Light
        "dot_dim": (208, 215, 222),
        "dot_mid": (120, 135, 150),
        "accent": (0, 132, 120),       # #008478 high-contrast teal
        "accent_bright": (0, 96, 88),
        "ring_back": (206, 216, 225),
        "ring_front": (105, 122, 138),
        "wire_back": (175, 206, 202),
        "wire_front": (0, 132, 120),
        "glow": (214, 242, 238),
        "is_dark": False,
    },
}


def lerp_color(c1, c2, t):
    t = max(0.0, min(1.0, t))
    return (
        int(round(c1[0] + (c2[0] - c1[0]) * t)),
        int(round(c1[1] + (c2[1] - c1[1]) * t)),
        int(round(c1[2] + (c2[2] - c1[2]) * t)),
    )


def rot_x(pts, a):
    c, s = math.cos(a), math.sin(a)
    y = pts[:, 1] * c - pts[:, 2] * s
    z = pts[:, 1] * s + pts[:, 2] * c
    return np.stack([pts[:, 0], y, z], axis=1)


def rot_y(pts, a):
    c, s = math.cos(a), math.sin(a)
    x = pts[:, 0] * c + pts[:, 2] * s
    z = -pts[:, 0] * s + pts[:, 2] * c
    return np.stack([x, pts[:, 1], z], axis=1)


def rot_z(pts, a):
    c, s = math.cos(a), math.sin(a)
    x = pts[:, 0] * c - pts[:, 1] * s
    y = pts[:, 0] * s + pts[:, 1] * c
    return np.stack([x, y, pts[:, 2]], axis=1)


def make_icosahedron():
    phi = (1.0 + math.sqrt(5.0)) / 2.0
    verts = np.array([
        [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
        [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
        [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
    ], dtype=np.float64)
    verts /= np.linalg.norm(verts[0])
    edges = []
    for i in range(len(verts)):
        for j in range(i + 1, len(verts)):
            d = np.linalg.norm(verts[i] - verts[j])
            if abs(d - (2.0 / math.sqrt(1.0 + phi * phi))) < 0.05:
                edges.append((i, j))
    return verts, edges


ICO_VERTS, ICO_EDGES = make_icosahedron()


def project(pts, cx, cy, focal=820.0, z_cam=5.4):
    denom = np.maximum(0.4, z_cam - pts[:, 2])
    s = focal / denom
    x = cx + pts[:, 0] * s
    y = cy - pts[:, 1] * s
    return x, y, pts[:, 2], s


def make_contained_glow(w, h, cx, cy, rx, ry, bg, glow_color, strength=0.30):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dx = (xx - cx) / rx
    dy = (yy - cy) / ry
    r2 = dx * dx + dy * dy
    # Compactly supported smooth bump: strictly 0 outside r=1 so edges stay 100% pure bg
    mask = np.clip(1.0 - r2, 0.0, 1.0)
    falloff = (mask * mask * mask) * strength
    arr = np.empty((h, w, 3), dtype=np.float32)
    for c in range(3):
        arr[:, :, c] = bg[c] + (glow_color[c] - bg[c]) * falloff
    return np.clip(arr, 0, 255).astype(np.uint8)


def render_frame(frame_idx, theme):
    phase = 2.0 * math.pi * (frame_idx / FRAMES)
    bg = theme["bg"]

    focal_cx = W * 0.75
    focal_cy = H * 0.50
    base_arr = make_contained_glow(
        W, H, focal_cx, focal_cy,
        rx=W * 0.17, ry=H * 0.46,
        bg=bg, glow_color=theme["glow"],
        strength=0.28 if theme["is_dark"] else 0.45,
    )
    img = Image.fromarray(base_arr, mode="RGB")
    draw = ImageDraw.Draw(img, "RGBA")

    cols, rows = 58, 13
    xs = np.linspace(-4.5, 4.3, cols)
    zs = np.linspace(-1.7, 1.7, rows)
    gx, gz = np.meshgrid(xs, zs)
    gx_f = gx.ravel()
    gz_f = gz.ravel()

    wave = (
        0.33 * np.sin(gx_f * 0.92 - phase + gz_f * 0.55)
        + 0.13 * np.cos(gx_f * 1.65 + phase - gz_f * 1.15)
    )
    dist_arm = np.sqrt(((gx_f - 2.0) / 1.45) ** 2 + (gz_f / 1.45) ** 2)
    carve = np.clip((dist_arm - 0.54) / 0.72, 0.0, 1.0)
    gy_f = wave * (0.45 + 0.55 * carve) - 0.10

    field_pts = np.stack([gx_f, gy_f, gz_f], axis=1)
    field_pts = rot_x(field_pts, 0.44)
    px, py, pz, _ = project(field_pts, W * 0.47, H * 0.53, focal=620.0, z_cam=6.0)

    order = np.argsort(pz)
    for idx in order:
        x, y, z = float(px[idx]), float(py[idx]), float(pz[idx])
        if x < -10 or x > W + 10 or y < -10 or y > H + 10:
            continue

        nx = x / W
        ny = y / H
        ex = min(nx / 0.11, (1.0 - nx) / 0.09, 1.0)
        ey = min(ny / 0.18, (1.0 - ny) / 0.18, 1.0)
        edge_alpha = max(0.0, min(1.0, ex * ey))
        if edge_alpha <= 0.02:
            continue

        crest = max(0.0, min(1.0, (float(wave[idx]) + 0.46) / 0.92))
        depth_t = max(0.0, min(1.0, (z + 1.8) / 3.4))
        c_mix = float(carve[idx])

        dot_vis = edge_alpha * (0.16 + 0.84 * c_mix) * (0.30 + 0.70 * depth_t)
        if dot_vis <= 0.04:
            continue

        if crest > 0.62:
            t_acc = (crest - 0.62) / 0.38
            col = lerp_color(theme["dot_mid"], theme["accent"], t_acc * 0.92)
        else:
            col = lerp_color(theme["dot_dim"], theme["dot_mid"], crest / 0.62)

        final_col = lerp_color(bg, col, dot_vis)
        r = (1.6 + 1.5 * depth_t + 0.7 * max(0.0, crest - 0.55)) * (0.85 + 0.15 * c_mix)
        draw.ellipse((x - r, y - r, x + r, y + r), fill=final_col)

    arm_focal = 590.0
    arm_zcam = 5.4

    rings = [
        {"r": 1.15, "segs": 90, "rx": 0.62, "ry": phase, "rz": 0.28, "accent": False, "width": 2.4, "ticks": 24},
        {"r": 0.92, "segs": 80, "rx": -0.78 + 0.18 * math.sin(phase), "ry": -phase, "rz": -0.45, "accent": True, "width": 2.8, "ticks": 0},
        {"r": 0.70, "segs": 70, "rx": 1.15, "ry": phase * 2.0, "rz": 0.65, "accent": False, "width": 2.0, "ticks": 12},
    ]

    prims = []

    for ring in rings:
        angles = np.linspace(0.0, 2.0 * math.pi, ring["segs"], endpoint=False)
        pts = np.stack([
            ring["r"] * np.cos(angles),
            np.zeros_like(angles),
            ring["r"] * np.sin(angles),
        ], axis=1)
        pts = rot_z(rot_y(rot_x(pts, ring["rx"]), ring["ry"]), ring["rz"])
        rx_p, ry_p, rz_p, _ = project(pts, focal_cx, focal_cy, focal=arm_focal, z_cam=arm_zcam)

        for i in range(ring["segs"]):
            j = (i + 1) % ring["segs"]
            z_mid = 0.5 * (rz_p[i] + rz_p[j])
            depth = max(0.0, min(1.0, (z_mid + 1.25) / 2.5))
            if ring["accent"]:
                col = lerp_color(theme["wire_back"], theme["accent"], 0.25 + 0.75 * depth)
            else:
                col = lerp_color(theme["ring_back"], theme["ring_front"], depth)
            col = lerp_color(bg, col, 0.30 + 0.70 * depth)
            w = ring["width"] * (0.72 + 0.40 * depth)
            prims.append((z_mid, "line", (float(rx_p[i]), float(ry_p[i]), float(rx_p[j]), float(ry_p[j])), col, w))

        if ring["ticks"] > 0:
            t_angles = np.linspace(0.0, 2.0 * math.pi, ring["ticks"], endpoint=False)
            r_in = ring["r"] - 0.055
            r_out = ring["r"] + 0.055
            p_in = np.stack([r_in * np.cos(t_angles), np.zeros_like(t_angles), r_in * np.sin(t_angles)], axis=1)
            p_out = np.stack([r_out * np.cos(t_angles), np.zeros_like(t_angles), r_out * np.sin(t_angles)], axis=1)
            p_in = rot_z(rot_y(rot_x(p_in, ring["rx"]), ring["ry"]), ring["rz"])
            p_out = rot_z(rot_y(rot_x(p_out, ring["rx"]), ring["ry"]), ring["rz"])
            x1, y1, z1, _ = project(p_in, focal_cx, focal_cy, focal=arm_focal, z_cam=arm_zcam)
            x2, y2, z2, _ = project(p_out, focal_cx, focal_cy, focal=arm_focal, z_cam=arm_zcam)
            for i in range(ring["ticks"]):
                zm = 0.5 * (z1[i] + z2[i])
                depth = max(0.0, min(1.0, (zm + 1.25) / 2.5))
                col = lerp_color(bg, theme["ring_front"], 0.22 + 0.62 * depth)
                prims.append((zm, "line", (float(x1[i]), float(y1[i]), float(x2[i]), float(y2[i])), col, 1.8))

    for b_offset in (0.0, math.pi):
        ang = phase * 2.0 + b_offset
        pt = np.array([[0.92 * math.cos(ang), 0.0, 0.92 * math.sin(ang)]])
        pt = rot_z(rot_y(rot_x(pt, -0.78 + 0.18 * math.sin(phase)), -phase), -0.45)
        bx, by, bz, _ = project(pt, focal_cx, focal_cy, focal=arm_focal, z_cam=arm_zcam)
        depth = max(0.0, min(1.0, (float(bz[0]) + 1.25) / 2.5))
        prims.append((float(bz[0]) + 0.05, "dot", (float(bx[0]), float(by[0]), 5.0 + 2.0 * depth), lerp_color(bg, theme["accent"], 0.35 + 0.45 * depth), 0))
        prims.append((float(bz[0]) + 0.06, "dot", (float(bx[0]), float(by[0]), 2.7 + 1.1 * depth), theme["accent_bright"], 0))

    core = ICO_VERTS * 0.44
    core = rot_z(rot_y(rot_x(core, 0.55 + phase), phase), 0.35 * math.sin(phase))
    cx_p, cy_p, cz_p, _ = project(core, focal_cx, focal_cy, focal=arm_focal, z_cam=arm_zcam)

    for i, j in ICO_EDGES:
        zm = 0.5 * (cz_p[i] + cz_p[j])
        depth = max(0.0, min(1.0, (zm + 0.55) / 1.1))
        col = lerp_color(theme["wire_back"], theme["wire_front"], depth)
        col = lerp_color(bg, col, 0.35 + 0.65 * depth)
        prims.append((zm, "line", (float(cx_p[i]), float(cy_p[i]), float(cx_p[j]), float(cy_p[j])), col, 1.9 + 1.2 * depth))

    for i in range(len(core)):
        depth = max(0.0, min(1.0, (float(cz_p[i]) + 0.55) / 1.1))
        col = lerp_color(theme["wire_back"], theme["accent_bright"], depth)
        col = lerp_color(bg, col, 0.45 + 0.55 * depth)
        prims.append((float(cz_p[i]) + 0.02, "dot", (float(cx_p[i]), float(cy_p[i]), 2.2 + 1.8 * depth), col, 0))

    prims.sort(key=lambda item: item[0])
    for _, kind, geom, col, width in prims:
        if kind == "line":
            x1, y1, x2, y2 = geom
            draw.line((x1, y1, x2, y2), fill=col, width=max(1, int(round(width))))
        elif kind == "dot":
            x, y, r = geom
            draw.ellipse((x - r, y - r, x + r, y + r), fill=col)

    return img.resize((OUT_W, OUT_H), Image.Resampling.LANCZOS)


def inject_exact_bg_in_palette(palette_path, bg):
    """Guarantee exact GitHub canvas RGB sits in the palette with zero quantization drift."""
    pal = Image.open(palette_path).convert("RGB")
    px = pal.load()
    # Find the entry closest to bg and snap it to exact bg
    best_xy = (0, 0)
    best_dist = 1e9
    for y in range(pal.height):
        for x in range(pal.width):
            r, g, b = px[x, y]
            d = (r - bg[0]) ** 2 + (g - bg[1]) ** 2 + (b - bg[2]) ** 2
            if d < best_dist:
                best_dist = d
                best_xy = (x, y)
    px[best_xy[0], best_xy[1]] = bg
    pal.save(palette_path)


def encode_gif(theme_name, theme):
    out_gif = ASSETS_DIR / f"banner-{theme_name}.gif"
    bg = theme["bg"]
    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        for i in range(FRAMES):
            frame = render_frame(i, theme)
            frame.save(tmp_path / f"f_{i:03d}.png")

        palette = tmp_path / "palette.png"
        pattern = str(tmp_path / "f_%03d.png")
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error",
                "-framerate", str(FPS),
                "-i", pattern,
                "-vf", "palettegen=max_colors=64:stats_mode=full:reserve_transparent=0",
                str(palette),
            ],
            check=True,
        )
        inject_exact_bg_in_palette(palette, bg)
        # Error-diffusion dithering produces 0 error on exact bg pixels, keeping outer edges 100% seamless
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error",
                "-framerate", str(FPS),
                "-i", pattern,
                "-i", str(palette),
                "-lavfi", "paletteuse=dither=sierra2_4a:diff_mode=rectangle",
                "-loop", "0",
                str(out_gif),
            ],
            check=True,
        )

    # Verify outer corners match exact GitHub canvas color
    check_im = Image.open(out_gif).convert("RGB")
    corners = [
        check_im.getpixel((0, 0)),
        check_im.getpixel((OUT_W - 1, 0)),
        check_im.getpixel((0, OUT_H - 1)),
        check_im.getpixel((OUT_W - 1, OUT_H - 1)),
    ]
    if any(c != bg for c in corners):
        raise RuntimeError(f"{theme_name} GIF corner mismatch: expected {bg}, got {corners}")

    size_kb = out_gif.stat().st_size / 1024.0
    print(f"Generated {out_gif.relative_to(ROOT)} ({OUT_W}x{OUT_H}, {FRAMES}f @ {FPS}fps, {size_kb:.1f} KB, exact bg={bg})")


def main():
    for name, theme in THEMES.items():
        encode_gif(name, theme)


if __name__ == "__main__":
    main()
