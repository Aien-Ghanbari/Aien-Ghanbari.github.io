"""Build the static site from the design sources.

Sources (this folder):
  template.html  page markup and CSS, with {{holes}} filled in by the script
  core.js        the Component class: photo animation and section reveals
  extras.js      project animations, menu animation and the easter egg

Output (repo root): index.html, assets/site.css, assets/site.js
Run from anywhere:  python src/build.py

Project links are listed in PROJECT_LINKS below. A link into GitHub is checked
at build time and left out while it is not visible to the public (a private
repository gives 404), so making a repository public only needs a rebuild.
"""
import json, os, re, urllib.error, urllib.request

SRC = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(SRC)


def read(name):
    with open(os.path.join(SRC, name), encoding='utf-8') as f:
        return f.read()


def write(rel, text):
    with open(os.path.join(ROOT, rel), 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)


def rep(s, a, b):
    assert s.count(a) == 1, 'expected once: ' + a[:60]
    return s.replace(a, b)


THEME = dict(ink='#0f1b33', bg='#f4f5f7', accent='#1f3a6b', accent2='#b3261e', muted='#5a6273', line='#d5d9e0',
             panel='#ffffff', rulerBg='#f4f5f7', eb=[255, 255, 255], ef=[15, 27, 51], tintA='#dde4f0', tintB='#f5dedc',
             tint0='#eef0f3', labelInk='#ffffff', mono="'JetBrains Mono', monospace", ruler=False)

GH = 'https://github.com/Aien-Ghanbari/'

# Each project card's links, in order. Fill in a repository here when it exists.
PROJECT_LINKS = {
    'anomaly': [('Report', GH + 'Anomaly-segmentation-project/blob/master/comparison/Segmentation_Report%20(1).pdf'),
                ('GitHub', GH + 'Anomaly-segmentation-project')],
    'maintenance': [('Paper', 'https://ieeexplore.ieee.org/abstract/document/10892744'),
                    ('IKT 2024', 'https://www.iktconference.ir/2024')],
    'traffic': [],
    'eu': [('GitHub', GH + 'eu-law-multilingual-classifier')],
}


def public(url):
    """True when a GitHub page can be seen without signing in."""
    req = urllib.request.Request(url, method='HEAD', headers={'User-Agent': 'site-build'})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status == 200
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return False
        raise


def links_html(key):
    shown = []
    for label, url in PROJECT_LINKS[key]:
        if url.startswith(GH) and not public(url):
            print('hidden (not public yet):', label, url)
            continue
        shown.append(f'<a class="nl" href="{url}" target="_blank" rel="noopener" style="font-weight: 600">{label}</a>')
    if not shown:
        return ''
    return '<div style="display: flex; gap: 18px; margin-top: auto">' + ''.join(shown) + '</div>'


VISION = ('<canvas id="view" style="aspect-ratio: 1 / 1; width: 100%; display: block; cursor: crosshair" '
          'role="img" aria-label="Aien\'s portrait as pixels, then grayscale, then a sliding 3 by 3 filter that finds '
          'edges, then object detection"></canvas><div class="vw-st">'
          '<span id="btns" style="display:contents"></span></div>')

# ---- script ---------------------------------------------------------------
js = read('core.js').replace('__THEME__', json.dumps(THEME))
js = rep(js, 'this.state = { st: 0 };', 'this.state = { st: 0, on: {}, egg: 0, boxes: [] };')
js = rep(js, 'componentDidMount() {\n', 'componentDidMount() {\n    this.setupExtras();\n')
js = rep(js, '  componentWillUnmount() {', read('extras.js') + '  componentWillUnmount() {')
js = rep(js, '    return {\n      stageName', '    return Object.assign(this.extraVals(), {\n      stageName')
tail = '    };\n  }\n}\n'
assert js.endswith(tail)
js = js[:-len(tail)] + '    });\n  }\n}\n'

STATE = """class DCLogic {
  constructor(p) { this.props = p; }
  setState(s) { if (typeof s === 'function') s = s(this.state); Object.assign(this.state, s); render(); }
}
"""

RENDER = r"""
const comp = new Component({});
window.comp = comp;
const $ = (id) => document.getElementById(id);

function render() {
  const v = comp.renderVals();
  const btns = $('btns');
  btns.textContent = '';
  v.stages.forEach((s) => {
    const b = document.createElement('button');
    b.className = 'vst'; b.textContent = s.n; b.style.background = s.bg; b.style.color = s.fg; b.onclick = s.pick;
    btns.appendChild(b);
  });
  document.querySelectorAll('[data-cls]').forEach((el) => { el.className = (el.dataset.base + ' ' + (v[el.dataset.cls] || '')).trim(); });
  document.querySelectorAll('[data-sty]').forEach((el) => { el.style.cssText = v[el.dataset.sty] || ''; });

  const host = $('eggHost');
  if (!v.eggOn) { host.textContent = ''; return; }
  if (!host.firstChild) {
    host.innerHTML = '<div class="egg"><div class="scan"></div><div id="bx"></div>' +
      '<div class="etoast" role="status"><span id="em"></span><button class="ebtn">Close</button></div></div>';
  }
  host.querySelector('.ebtn').onclick = v.closeEgg;
  $('em').textContent = v.eggMsg;
  const bx = $('bx');
  if (bx.childElementCount !== v.boxes.length) {
    bx.textContent = '';
    v.boxes.forEach((b) => {
      const d = document.createElement('div');
      d.className = 'dbox';
      d.style.cssText = 'left:' + b.x + 'px;top:' + b.y + 'px;width:' + b.w + 'px;height:' + b.h + 'px;border-color:' + b.c + ';animation-delay:' + b.d + 'ms';
      const l = document.createElement('span');
      l.className = 'dlab'; l.style.background = b.c; l.textContent = b.t;
      d.appendChild(l); bx.appendChild(d);
    });
  }
}

render();
comp.componentDidMount();
"""

write('assets/site.js', '// Built by src/build.py from src/core.js and src/extras.js. Edit those, not this file.\n'
      + STATE + js + RENDER)

# ---- markup and style -----------------------------------------------------
tpl = read('template.html')
style, body = tpl.split('</style>', 1)
style = style.replace('<style>', '').strip()
body = body.strip().replace('[[VISION]]', VISION)
body = re.sub(r'\n *\[\[LINKS:(\w+)\]\]', lambda m: (lambda h: '\n        ' + h if h else '')(links_html(m.group(1))), body)
body = re.sub(r'<sc-if.*?</sc-if>', '<div id="eggHost"></div>', body, flags=re.S)
body = re.sub(r'class="([^"{]*?) ?\{\{(\w+)\}\}"', r'class="\1" data-base="\1" data-cls="\2"', body)
body = re.sub(r'style="\{\{(\w+)\}\}"', r'data-sty="\1"', body)
assert '{{' not in body and '<sc-' not in body and '[[' not in body, 'template hole left'

write('assets/site.css', '/* Built by src/build.py from src/template.html. Edit that, not this file. */\n' + style + '\n')

DESC = ('Aien Ghanbari Adivi, data scientist in Turin and MSc Data Science student at Politecnico di Torino. '
        'Projects in computer vision, time series and NLP.')
FONTS = ('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600&amp;family=Inter:wght@400;500;600'
         '&amp;family=JetBrains+Mono:wght@400;500&amp;display=swap')
SITE = 'https://aienghanbari.com/'
LINKEDIN = 'https://www.linkedin.com/in/aien-ghanbari-593b971ba'

# Tells search engines who the page is about, so a search for the name finds it.
PERSON = json.dumps({
    '@context': 'https://schema.org',
    '@graph': [
        {'@type': 'WebSite', '@id': SITE + '#website', 'url': SITE, 'name': 'Aien Ghanbari',
         'alternateName': 'Aien Ghanbari Adivi'},
        {'@type': 'Person', '@id': SITE + '#person', 'name': 'Aien Ghanbari Adivi',
         'alternateName': 'Aien Ghanbari', 'url': SITE, 'image': SITE + 'assets/img/aien.jpg',
         'jobTitle': 'Data scientist',
         'address': {'@type': 'PostalAddress', 'addressLocality': 'Turin', 'addressCountry': 'IT'},
         'affiliation': {'@type': 'CollegeOrUniversity', 'name': 'Politecnico di Torino'},
         'alumniOf': {'@type': 'CollegeOrUniversity', 'name': 'University of Isfahan'},
         'sameAs': [LINKEDIN, GH.rstrip('/')]},
    ],
}, ensure_ascii=False)

HEAD = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>Aien Ghanbari Adivi, data scientist</title>
<meta name="description" content="{DESC}">
<meta property="og:type" content="website">
<meta property="og:title" content="Aien Ghanbari Adivi, data scientist">
<meta property="og:description" content="{DESC}">
<meta property="og:url" content="{SITE}">
<meta property="og:image" content="{SITE}assets/img/aien.jpg">
<link rel="canonical" href="{SITE}">
<script type="application/ld+json">{PERSON}</script>
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="{FONTS}" rel="stylesheet">
<link href="assets/site.css" rel="stylesheet">
<script src="assets/site.js" defer></script>
</head>
<body>
"""
# Stamp the asset links with a content hash: Pages lets browsers cache them for
# 10 minutes, and a new address makes a reload fetch the new file at once.
import hashlib
def stamp(rel):
    with open(os.path.join(ROOT, rel), 'rb') as f: return rel + '?v=' + hashlib.sha256(f.read()).hexdigest()[:10]
HEAD = HEAD.replace('"assets/site.css"', '"' + stamp('assets/site.css') + '"').replace('"assets/site.js"', '"' + stamp('assets/site.js') + '"')
write('index.html', HEAD.replace('<html lang="en">', '<html lang="en">\n<!-- Built by src/build.py from src/template.html. Edit that, not this file. -->', 1) + body + '\n</body>\n</html>\n')
print('built index.html, assets/site.css, assets/site.js')

# ---- search engines ---------------------------------------------------------
write('robots.txt', 'User-agent: *\nAllow: /\n# The CV carries a phone number: keep it out of search results.\nDisallow: /assets/Aien-Ghanbari-Adivi-CV.pdf\n\nSitemap: ' + SITE + 'sitemap.xml\n')
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n'
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
      '  <url><loc>' + SITE + '</loc></url>\n'
      '</urlset>\n')
