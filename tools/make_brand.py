"""Generates the Digital Dynasty Ventures brand assets (SVG paths from real font outlines).
Run: python3 tools/make_brand.py   (fonts in _fonts/, not shipped)"""
import json, os
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.varLib import instancer

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = os.path.join(HERE, '_fonts')

def outline(fontpath, text, size, tracking=0, wght=None, features=None):
    tt = TTFont(fontpath)
    if wght and 'fvar' in tt:
        tt = instancer.instantiateVariableFont(tt, {'wght': wght})
        tmp = os.path.join(F, '_inst.ttf'); tt.save(tmp); fontpath = tmp; tt = TTFont(tmp)
    upem = tt['head'].unitsPerEm
    blob = hb.Blob.from_file_path(fontpath)
    face = hb.Face(blob); font = hb.Font(face)
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties()
    hb.shape(font, buf, features or {'kern': True, 'liga': False})
    gs = tt.getGlyphSet(); order = tt.getGlyphOrder()
    s = size / upem
    x = 0.0; parts = []
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        name = order[info.codepoint]
        pen = SVGPathPen(gs, ntos=lambda v: ('%.2f' % v).rstrip('0').rstrip('.'))
        tp = TransformPen(pen, (s, 0, 0, -s, x + pos.x_offset * s, 0))
        gs[name].draw(tp)
        d = pen.getCommands()
        if d: parts.append(d)
        x += pos.x_advance * s + tracking
    return ' '.join(parts), x - tracking

# --- Wordmark ---------------------------------------------------------------
dd_d, dd_w = outline(os.path.join(F, 'is.ttf'), 'Digital Dynasty', 40)
ven_d, ven_w = outline(os.path.join(F, 'manrope.ttf'), 'VENTURES', 10.5, tracking=4.6, wght=600)

# --- Emblem (72 x 64): two interlocked D forms, one ivory, one champagne gold ---
SW = 3.4
D1 = 'M12 10H28A22 22 0 0 1 28 54H12Z'
D2 = 'M28 10H44A22 22 0 0 1 44 54H28Z'
EMBLEM_VB = (0, 0, 72, 64)

GOLD_DEFS = ('<linearGradient id="ddvg" x1="0" y1="0" x2="1" y2="1">'
             '<stop offset="0" stop-color="#E4D6AE"/><stop offset=".5" stop-color="#B9A16B"/>'
             '<stop offset="1" stop-color="#8C7745"/></linearGradient>')

def emblem_svg(ink, with_defs=True):
    return (f'<path d="{D1}" fill="none" stroke="{ink}" stroke-width="{SW}" stroke-linejoin="miter"/>'
            f'<path d="{D2}" fill="none" stroke="url(#ddvg)" stroke-width="{SW}" stroke-linejoin="miter"/>')

def write(name, content):
    os.makedirs(os.path.join(HERE, 'public', 'brand'), exist_ok=True)
    open(os.path.join(HERE, 'public', 'brand', name), 'w').write(content)

IVORY, OBS = '#F6F7F4', '#090B0A'
def emblem_file(ink, bg=None, pad=8):
    w, h = 72 + pad*2, 64 + pad*2
    r = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="Digital Dynasty Ventures">'
            f'<defs>{GOLD_DEFS}</defs>{r}<g transform="translate({pad} {pad})">{emblem_svg(ink)}</g></svg>')

# primary lockup: emblem left, wordmark right
LOCK_H = 64
tx = 72 + 22
asc = 30  # baseline of "Digital Dynasty"
def lockup_file(ink, gold_text='url(#ddvg)'):
    W = tx + max(dd_w, ven_w) + 4
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.1f} {LOCK_H}" role="img" aria-label="Digital Dynasty Ventures">'
            f'<defs>{GOLD_DEFS}</defs>{emblem_svg(ink)}'
            f'<path transform="translate({tx} {asc})" d="{dd_d}" fill="{ink}"/>'
            f'<path transform="translate({tx+1} {asc+22})" d="{ven_d}" fill="{gold_text}"/></svg>'), W

p_dark, W = lockup_file(IVORY); p_light, _ = lockup_file(OBS, gold_text='#7A6736')
write('logo-primary-dark.svg', p_dark)      # for dark backgrounds
write('logo-primary-light.svg', p_light)    # for light backgrounds
write('emblem-dark.svg', emblem_file(IVORY))
write('emblem-light.svg', emblem_file(OBS))
write('favicon.svg', emblem_file(IVORY, bg=OBS, pad=10).replace('role="img" aria-label="Digital Dynasty Ventures"', ''))
write('social-mark.svg', emblem_file(IVORY, bg=OBS, pad=40))

json.dump({'ddPath': dd_d, 'ddW': round(dd_w, 2), 'venPath': ven_d, 'venW': round(ven_w, 2),
           'D1': D1, 'D2': D2, 'tx': tx, 'asc': asc, 'lockW': round(W, 1), 'lockH': LOCK_H, 'sw': SW},
          open(os.path.join(HERE, 'tools', 'brand.json'), 'w'))
print('lockup width', round(W, 1), 'dd', round(dd_w, 1), 'ven', round(ven_w, 1))
