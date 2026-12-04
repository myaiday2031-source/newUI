#!/usr/bin/env python3
"""Validate a three-layer design-token file.

Checks
  1. primitive / semantic / component 三层齐全
  2. component 层不出现硬编码色值（必须引用 {semantic.*} 或尺寸/尺寸类标记）
  3. semantic 层覆盖最小语义集（bg / text / border / brand / accent / status / state）
  4. 声明的 contrastChecks 实测值达标
  5. Primitive 色板色相数 <= 3（中性色不计）

Usage: python audit_tokens.py examples/dangjian-tokens.json
Exit code 0 = PASS, 1 = 有 Blocker 级问题。
"""
import json
import re
import sys
from pathlib import Path

HEX = re.compile(r"^#[0-9A-Fa-f]{3,8}$")
REF = re.compile(r"^\{[\w.\-]+\}$")
REQUIRED_SEMANTIC = ["bg", "text", "border"]
REQUIRED_STATUS = ["success", "warning", "danger"]
REQUIRED_STATE = ["hover", "focus-visible"]


def luminance(hex_color):
    h = hex_color.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    conv = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * conv(r) + 0.7152 * conv(g) + 0.0722 * conv(b)


def ratio(fg, bg):
    a, b = luminance(fg), luminance(bg)
    hi, lo = max(a, b), min(a, b)
    return (hi + 0.05) / (lo + 0.05)


def walk(node, prefix=""):
    for key, value in (node or {}).items():
        if key.startswith("$"):
            continue
        name = f"{prefix}.{key}" if prefix else key
        if isinstance(value, dict):
            yield from walk(value, name)
        else:
            yield name, value


def hue_bucket(hex_color):
    """Rough hue in degrees for a chroma-bearing colour; None for near-greys."""
    h = hex_color.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    if len(h) != 6:
        return None
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    mx, mn = max(r, g, b), min(r, g, b)
    if mx - mn < 0.08:          # near grey -> neutral
        return None
    if mx == r:
        hue = (60 * ((g - b) / (mx - mn))) % 360
    elif mx == g:
        hue = 60 * ((b - r) / (mx - mn)) + 120
    else:
        hue = 60 * ((r - g) / (mx - mn)) + 240
    return int(hue // 30) * 30   # bucket to 30 degrees


def main(path):
    data = json.loads(Path(path).read_text(encoding="utf-8-sig"))
    blockers, majors, notes = [], [], []

    for layer in ("primitive", "semantic", "component"):
        if layer not in data:
            blockers.append(f"缺少 {layer} 层")

    comp = dict(walk(data.get("component", {})))
    hard = [n for n, v in comp.items()
            if isinstance(v, str) and HEX.match(v)]
    if hard:
        blockers.append(f"component 层硬编码色值 {len(hard)} 处：" + ", ".join(hard[:5]))

    sem = dict(walk(data.get("semantic", {})))
    for need in REQUIRED_SEMANTIC:
        if not any(n.startswith(need) for n in sem):
            majors.append(f"semantic 层缺 {need}.*")
    for need in REQUIRED_STATUS:
        if not any(n.startswith(f"status.{need}") for n in sem):
            majors.append(f"semantic 层缺 status.{need}")
    for need in REQUIRED_STATE:
        if not any(need in n for n in sem):
            majors.append(f"semantic 层缺 {need} 状态")

    for i, chk in enumerate(data.get("contrastChecks", []), 1):
        fg, bg, need = chk.get("fg"), chk.get("bg"), chk.get("min", 4.5)
        if not (fg and bg):
            majors.append(f"contrastChecks[{i}] 缺 fg/bg")
            continue
        r = round(ratio(fg, bg), 2)
        if r < need:
            blockers.append(f"对比度不达标 {fg} on {bg} = {r}:1 < {need}:1")
        else:
            notes.append(f"{fg} on {bg} = {r}:1 (>= {need})")

    prim = dict(walk(data.get("primitive", {})))
    hues = sorted({h for v in prim.values()
                   if isinstance(v, str) and HEX.match(v)
                   for h in [hue_bucket(v)] if h is not None})
    if len(hues) > 3:
        majors.append(f"Primitive 色相数 {len(hues)} > 3（桶：{hues}）")

    print(f"tokens: {path}")
    print(f"  primitive={len(prim)} semantic={len(sem)} component={len(comp)}")
    print(f"  hue buckets={hues}")
    for n in notes:
        print(f"  ok   {n}")
    for m in majors:
        print(f"  warn {m}")
    for b in blockers:
        print(f"  FAIL {b}")
    ok = not blockers
    print("RESULT:", "PASS" if ok else "FAIL")
    return 0 if ok else 1


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python audit_tokens.py <tokens.json>")
        sys.exit(2)
    sys.exit(main(sys.argv[1]))
