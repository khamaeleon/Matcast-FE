# 앱 아이콘·스플래시 마크 만들기: assets/design/*.svg → assets/*.png (rsvg-convert 필요)
#   python3 scripts/make-icons.py
# 마크 디자인: ChatGPT 시안(레이더 콘셉트 — 지도 핀 안의 방송 전파)을 벡터로 옮긴 것.
import math, subprocess

R, T, ring = 40, 92, 11               # 핀 머리 반지름, 끝점 거리, 테두리 두께
th = math.asin(R / T)
tx, ty = R * math.cos(th), R * math.sin(th)
pin = f"M {-tx:.2f} {ty:.2f} A {R} {R} 0 1 1 {tx:.2f} {ty:.2f} L 0 {T} Z"
r2 = R - ring
hole = f"M {-r2} 0 A {r2} {r2} 0 1 0 {r2} 0 A {r2} {r2} 0 1 0 {-r2} 0 Z"
cy = 12

def arc(r, deg=48):
    a = math.radians(deg)
    x1, y1 = -r * math.sin(a), cy - r * math.cos(a)
    return f"M {x1:.2f} {y1:.2f} A {r} {r} 0 0 1 {-x1:.2f} {y1:.2f}"

def mark(color, extra):
    return (f'<g {extra}><path d="{pin} {hole}" fill="{color}" fill-rule="evenodd"/>'
            f'<circle cx="0" cy="{cy}" r="5.5" fill="{color}"/>'
            f'<path d="{arc(14)}" stroke="{color}" stroke-width="6.5" stroke-linecap="round" fill="none"/>'
            f'<path d="{arc(23.5)}" stroke="{color}" stroke-width="6.5" stroke-linecap="round" fill="none"/></g>')

def svg(size, bg, color, scale):
    s = size * scale / (R + T)        # 마크 높이(R+T)를 캔버스의 scale 비율로
    rect = f'<rect width="{size}" height="{size}" fill="{bg}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 {size} {size}">{rect}'
            + mark(color, f'transform="translate({size / 2} {size / 2 - (T - R) / 2 * s}) scale({s})"') + '</svg>')

INK, BRAND = '#15122E', '#FF7A1F'     # src/theme.ts 의 text·brand
FILES = {
    'icon': svg(1024, BRAND, INK, 0.60),             # 기본 앱 아이콘
    'adaptive-icon': svg(1024, None, INK, 0.44),     # Android 적응형 전경(안전 영역 안), 배경색은 app.config.ts
    'monochrome-icon': svg(1024, None, '#FFFFFF', 0.44),  # Android 13 테마 아이콘
    'splash-icon': svg(1024, None, INK, 0.58),       # Android 12+ 스플래시는 가운데 원(약 2/3)만 보여서 작게
    'favicon': svg(196, BRAND, INK, 0.62),
    'mark': svg(512, None, INK, 0.92),               # 앱 화면에서 쓰는 마크
}
for name, body in FILES.items():
    open(f'assets/design/{name}.svg', 'w').write(body)
    subprocess.run(['rsvg-convert', f'assets/design/{name}.svg', '-o', f'assets/{name}.png'], check=True)
print('assets/*.png 갱신')
