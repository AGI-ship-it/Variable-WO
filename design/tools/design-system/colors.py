"""Colour maths for the design-system builder (no dependencies).

Builds 11-step tonal scales (50-950) in OKLCH from one brand hex,
keeps the exact brand colour at its nearest step, clips to sRGB,
and checks WCAG contrast.
"""
import math

STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
L_TARGET = [0.975, 0.945, 0.89, 0.815, 0.715, 0.625, 0.535, 0.455, 0.385, 0.315, 0.235]
C_FACTOR = [0.10, 0.20, 0.38, 0.62, 0.85, 1.0, 1.0, 0.92, 0.80, 0.68, 0.55]


def hex_to_rgb(h):
    h = h.strip().lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    if len(h) != 6:
        raise ValueError(f"Bad hex colour: #{h}")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def rgb_to_hex(rgb):
    return "#" + "".join(f"{round(max(0, min(1, c)) * 255):02X}" for c in rgb)


def _to_lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _from_lin(c):
    return 12.92 * c if c <= 0.0031308 else 1.055 * (c ** (1 / 2.4)) - 0.055


def rgb_to_oklch(rgb):
    r, g, b = (_to_lin(c) for c in rgb)
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l, m, s = (math.copysign(abs(x) ** (1 / 3), x) for x in (l, m, s))
    L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s
    A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s
    B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    return L, math.hypot(A, B), math.degrees(math.atan2(B, A)) % 360


def oklch_to_rgb_raw(L, C, H):
    a = C * math.cos(math.radians(H))
    b = C * math.sin(math.radians(H))
    l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    bb = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    return r, g, bb


def oklch_to_rgb(L, C, H):
    """Reduce chroma until the colour fits sRGB."""
    c = C
    for _ in range(40):
        r, g, b = oklch_to_rgb_raw(L, c, H)
        if all(-0.0005 <= x <= 1.0005 for x in (r, g, b)):
            break
        c *= 0.93
    return tuple(_from_lin(max(0, min(1, x))) for x in oklch_to_rgb_raw(L, c, H))


def luminance(hex_):
    r, g, b = (_to_lin(c) for c in hex_to_rgb(hex_))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a, b):
    la, lb = sorted((luminance(a), luminance(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def on_color(hex_):
    """White or near-black text, whichever contrasts more."""
    return "#FFFFFF" if contrast(hex_, "#FFFFFF") >= contrast(hex_, "#0B0F14") else "#0B0F14"


def scale(hex_, chroma_override=None):
    """Return (dict step->hex, base_step)."""
    L0, C0, H0 = rgb_to_oklch(hex_to_rgb(hex_))
    C = C0 if chroma_override is None else chroma_override
    base_i = min(range(len(STEPS)), key=lambda i: abs(L_TARGET[i] - L0))
    out = {}
    for i, step in enumerate(STEPS):
        if i == base_i:
            out[step] = "#" + hex_.strip().lstrip("#").upper()
        else:
            out[step] = rgb_to_hex(oklch_to_rgb(L_TARGET[i], C * C_FACTOR[i], H0))
    return out, STEPS[base_i]


def neutral_from(hex_):
    _, _, H = rgb_to_oklch(hex_to_rgb(hex_))
    out = {}
    for i, step in enumerate(STEPS):
        out[step] = rgb_to_hex(oklch_to_rgb(L_TARGET[i] + (0.01 if i == 0 else 0), 0.012, H))
    return out


# ------------------------------------------------------------------ system colours
# Greys for backgrounds, borders, text and icons. Value: a neutral step, "surface" (white / dark surface),
# "canvas" (neutral-50 / darker than surface in dark), "primary" or "overlay". Dark mode follows the mirrored scale.
SYSTEM = [
    ("Background", [
        ("bg-canvas", "canvas", "Page background behind cards and panels"),
        ("bg-surface", "surface", "Cards, panels, dialogs, menus, inputs"),
        ("bg-subtle", "muted", "Table headers, side navigation, wells, code blocks"),
        ("bg-hover", 100, "Hover on rows, menu items and ghost buttons"),
        ("bg-selected", 200, "Selected or pressed rows, items and tabs"),
        ("bg-disabled", 100, "Disabled fields and buttons"),
        ("bg-inverse", 900, "Tooltips and dark toasts"),
        ("bg-overlay", "overlay", "Scrim behind dialogs and drawers"),
    ]),
    ("Border", [
        ("border-subtle", 100, "Dividers inside cards, table rows, list separators"),
        ("border-default", 200, "Cards, panels, tabs, section lines"),
        ("border-strong", 300, "Inputs, selects, checkboxes at rest"),
        ("border-hover", 400, "Inputs on hover"),
        ("border-disabled", 200, "Disabled inputs"),
        ("border-focus", "primary", "Focused inputs (with the focus ring)"),
    ]),
    ("Text", [
        ("text-primary", 950, "Headings and body text"),
        ("text-secondary", 700, "Descriptions, labels, table headers"),
        ("text-tertiary", 600, "Hints, placeholders, timestamps"),
        ("text-disabled", 400, "Disabled labels and values (no contrast rule)"),
        ("text-inverse", "surface", "Text on bg-inverse"),
    ]),
    ("Icon", [
        ("icon-default", 700, "Icons next to text and in buttons"),
        ("icon-muted", 500, "Decorative and secondary icons (3:1 or more)"),
        ("icon-disabled", 300, "Disabled icons"),
        ("icon-inverse", "surface", "Icons on bg-inverse"),
    ]),
]
SYSTEM_OVERLAY = "rgb(11 15 20/.5)"
SYSTEM_OVERLAY_DARK = "rgb(0 0 0/.65)"


def system_css(v):
    """CSS value for one system token in :root."""
    return {"canvas": "var(--neutral-50)", "surface": "var(--surface)", "muted": "var(--surface-muted)", "primary": "var(--color-primary)",
            "overlay": SYSTEM_OVERLAY}.get(v, f"var(--neutral-{v})")


def darker(hx, amount=.35):
    """Mix a hex colour with black (dark canvas sits below the dark surface)."""
    h = hx.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    return "#" + "".join(f"{round(x * (1 - amount)):02X}" for x in (r, g, b))
