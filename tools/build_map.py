# Builds a flat line-art SVG of the Indian Sundarbans from OpenStreetMap data (ODbL).
# usage: python3 -I build.py osm.json out.svg pins.json
import json, sys, math
src, out_svg, out_pins = sys.argv[1:4]
d = json.load(open(src))
W0, W1, S0, N0 = 88.0, 89.15, 21.55, 22.72           # lon west/east, lat south/north
K = math.cos(math.radians((S0 + N0) / 2))
VW = 1000; SC = VW / ((W1 - W0) * K); VH = round((N0 - S0) * SC)
def P(lon, lat): return ((lon - W0) * K * SC, (N0 - lat) * SC)
def inside(lon, lat, m=0.05): return W0 - m <= lon <= W1 + m and S0 - m <= lat <= N0 + m
def rdp(pts, eps):
    if len(pts) < 3: return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]; dx, dy = x2 - x1, y2 - y1; L = math.hypot(dx, dy) or 1e-9
    i, dm = 0, 0
    for k in range(1, len(pts) - 1):
        dd = abs(dy * pts[k][0] - dx * pts[k][1] + x2 * y1 - y2 * x1) / L
        if dd > dm: i, dm = k, dd
    if dm > eps: return rdp(pts[:i + 1], eps)[:-1] + rdp(pts[i:], eps)
    return [pts[0], pts[-1]]
def path(geom, eps=0.9, closed=False):
    pts = [P(g['lon'], g['lat']) for g in geom]
    pts = rdp(pts, eps)
    if len(pts) < 2: return ''
    s = 'M' + ' L'.join('%.1f %.1f' % p for p in pts)
    return s + ('Z' if closed else '')
coast, rivers, border, named = [], [], [], {}
LABEL = {'Hooghly': 'Hooghly', 'Matla': 'Matla', 'Ichamati': 'Ichamati', 'Ichamati River': 'Ichamati', 'Raimangal': 'Raimangal',
         'Kalindi': 'Kalindi', 'Saptamukhi': 'Saptamukhi', 'Thakuran': 'Thakuran', 'Bidyadhari': 'Bidyadhari', 'Haribhanga': 'Haribhanga'}
forest_ways = []
for e in d['elements']:
    t = e.get('tags', {})
    if e['type'] == 'way':
        g = e.get('geometry') or []
        if not any(inside(p['lon'], p['lat']) for p in g): continue
        if t.get('natural') == 'coastline': coast.append(path(g, .7))
        elif t.get('waterway') == 'river':
            rivers.append(path(g, .9))
            n = t.get('name:en') or t.get('name') or ''
            if n in LABEL: named.setdefault(LABEL[n], []).extend(g)
        elif t.get('boundary') == 'administrative': border.append(path(g, .9))
    elif e['type'] == 'relation':
        for m in e.get('members', []):
            if m.get('role') == 'outer' and m.get('geometry'): forest_ways.append([(p['lon'], p['lat']) for p in m['geometry']])
# join the forest's outer ways into closed rings
rings = []
ways = [w[:] for w in forest_ways]
while ways:
    ring = ways.pop(0)
    changed = True
    while changed and ring[0] != ring[-1]:
        changed = False
        for i, w in enumerate(ways):
            if w[0] == ring[-1]: ring += w[1:]
            elif w[-1] == ring[-1]: ring += w[::-1][1:]
            elif w[-1] == ring[0]: ring = w + ring[1:]
            elif w[0] == ring[0]: ring = w[::-1] + ring[1:]
            else: continue
            ways.pop(i); changed = True; break
    rings.append(ring)
forest = ' '.join(path([{'lon': a, 'lat': b} for a, b in r], 1.2, True) for r in rings if len(r) > 3)
# river label positions: middle point of the named river inside the view
labels = []
for name, g in named.items():
    g = [p for p in g if inside(p['lon'], p['lat'], 0)]
    if not g: continue
    g.sort(key=lambda p: p['lat']); p = g[len(g) // 2]
    labels.append((name, P(p['lon'], p['lat'])))
CREAM = '#f4ede2'; TEAL = '#7fd0c8'
svg = []
svg.append('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" role="img" aria-label="Line map of the Indian Sundarbans: rivers, plain land and the mangrove forest">' % (VW, VH))
svg.append('<defs><pattern id="mangrove" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="10" stroke="%s" stroke-width="1.2" stroke-opacity=".28"/></pattern>'
           '<clipPath id="view"><rect width="%d" height="%d"/></clipPath></defs>' % (TEAL, VW, VH))
svg.append('<g clip-path="url(#view)" fill="none" stroke-linecap="round" stroke-linejoin="round">')
if False and forest: svg.append('<path d="%s" fill="url(#mangrove)" fill-rule="evenodd" stroke="%s" stroke-opacity=".55" stroke-width="1.4" stroke-dasharray="5 5"/>' % (forest, TEAL))
svg.append('<path d="%s" stroke="%s" stroke-opacity=".55" stroke-width=".9"/>' % (' '.join(r for r in rivers if r), TEAL))
svg.append('<path d="%s" stroke="%s" stroke-opacity=".8" stroke-width="1.1"/>' % (' '.join(c for c in coast if c), CREAM))
svg.append('<path d="%s" stroke="#d68a4f" stroke-opacity=".7" stroke-width="1.6" stroke-dasharray="2 6"/>' % ' '.join(b for b in border if b))
svg.append('</g><g font-family="Google Sans Flex, system-ui, sans-serif" fill="%s">' % CREAM)
for name, (x, y) in labels:
    svg.append('<text x="%.0f" y="%.0f" font-size="15" font-style="italic" fill="%s" fill-opacity=".85" text-anchor="middle" paint-order="stroke" stroke="#0c2525" stroke-width="4">%s</text>' % (x, y, TEAL, name))
def tag(txt, lon, lat, size=15, op=.7, sp=3, anchor='middle'):
    x, y = P(lon, lat)
    svg.append('<text x="%.0f" y="%.0f" font-size="%d" letter-spacing="%d" fill-opacity="%.2f" text-anchor="%s" font-weight="600">%s</text>' % (x, y, size, sp, op, anchor, txt))
tag('PLAIN LAND', 88.32, 22.62, 18, .75, 5); tag('farms and villages', 88.32, 22.585, 13, .6, 1)
tag('MANGROVE FOREST', 88.78, 21.86, 18, .8, 5); tag('Sundarban Tiger Reserve', 88.78, 21.825, 13, .65, 1)
tag('BAY OF BENGAL', 88.0, 21.585, 16, .55, 6, 'start')
tag('BANGLADESH', 89.06, 22.62, 14, .5, 4)
svg.append('</g></svg>')
open(out_svg, 'w').write('\n'.join(svg))
AT = {'Hingalganj': [22.47, 88.98], 'Hasnabad': [22.57, 88.91], 'Sandeshkhali-I': [22.39, 88.82], 'Sandeshkhali-II': [22.29, 88.93],
      'Haroa': [22.60, 88.68], 'Minakhan': [22.52, 88.74], 'Canning-I': [22.31, 88.66], 'Canning-II': [22.33, 88.55],
      'Basanti': [22.19, 88.66], 'Gosaba': [22.16, 88.80], 'Kultali': [22.06, 88.53], 'Joynagar-I': [22.18, 88.42],
      'Joynagar-II': [22.11, 88.46], 'Mathurapur-I': [22.13, 88.37], 'Mathurapur-II': [22.01, 88.42], 'Sagar': [21.66, 88.08],
      'Namkhana': [21.77, 88.23], 'Kakdwip': [21.87, 88.19], 'Patharpratima': [21.79, 88.36]}
pins = {k: [round(P(v[1], v[0])[0] / VW * 100, 2), round(P(v[1], v[0])[1] / VH * 100, 2)] for k, v in AT.items()}
json.dump({'w': VW, 'h': VH, 'pins': pins}, open(out_pins, 'w'))
print('svg', VW, VH, 'coast', len(coast), 'rivers', len(rivers), 'forest rings', len(rings), 'labels', [l[0] for l in labels])
