"""Turns the full-size art into small web pictures in public/art.
Run: python3 scripts/art.py  (needs Pillow). To swap a picture, replace its source and run again.
Set WISP_ART / WISP_APP if the sources live somewhere else."""
import math, os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
APP = os.environ.get('WISP_APP', os.path.expanduser('~/wisp-launcher'))
ART = os.environ.get('WISP_ART', APP + '/design/art/website/ember/assets')
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'art')
jobs = []
def add(src, out, w, q=82, crop=None): jobs.append((src, out, w, q, crop))
# Full-screen pictures, in a laptop and a small size
for s, o in {'hero/tunnel': 'tunnel', 'packs/storehouse': 'storehouse', 'worlds/garden': 'garden', 'skins/room': 'room', 'friends/clearing': 'clearing', 'servers/tea-house-front': 'tea-front', 'sync/sky': 'sky', 'download/hill': 'hill', 'hero/front-gate': 'front-gate'}.items():
    add(f'{ART}/{s}.png', o, 2400, 80); add(f'{ART}/{s}.png', o + '-s', 1200, 74)
add(f'{ART}/servers/room-inside.png', 'tea-room', 1300)
for n in ('hero', 'download'): add(f'{ART}/phone/{n}.png', 'phone-' + n, 1000, 78)
add(f'{ART}/hero/letters.png', 'letters', 1275, 86, (725, 385, 2000, 800))
for n, w in {'branch-left': 900, 'branch-right': 1200, 'shrub': 1100, 'clouds-thin': 2400, 'clouds-medium': 2400, 'clouds-big': 2400}.items(): add(f'{ART}/shared/{n}.png', n, w, 78)
for n in ('look-left', 'look-front', 'look-right', 'from-behind', 'lean', 'happy'): add(f'{ART}/shared/ghost/{n}.png', 'ghost-' + n, 520)
add(f'{ART}/download/giant-lantern.png', 'giant-lantern', 1000)
for n in ('lantern-tall', 'lantern-squat', 'lantern-round', 'lantern-tilted'): add(f'{ART}/download/{n}.png', n, 220)
for n in ('ghost-riding', 'ghost-hugging', 'ghost-peeking', 'ghost-draped'): add(f'{ART}/download/{n}.png', n, 420)
for n in ('plaque', 'rope'): add(f'{ART}/download/{n}.png', n, 700)
for n in ('step-open-file', 'step-drag-ghost', 'step-folder', 'step-window', 'step-shield'): add(f'{ART}/download/{n}.png', n, 300)
add(f'{ART}/app/beam.png', 'beam', 2400); add(f'{ART}/app/rope-streamers.png', 'rope-streamers', 1600)
for n, w in {'panel-wide': 1300, 'plate-dark': 420, 'plate-paper': 420}.items(): add(f'{ART}/looks/{n}.png', n, w)
add(f'{ART}/packs/crate-bench.png', 'crate-bench', 1000); add(f'{ART}/packs/ghost-leaning.png', 'ghost-leaning', 640)
for n in ('lighthouse', 'boat', 'compass', 'tree', 'map', 'gears', 'mushrooms', 'book', 'coral', 'kite-cloud'): add(f'{ART}/packs/{n}.png', 't-' + n, 260)
for n in ('cherry-valley', 'snow-cabin', 'harbour', 'mushroom-wood', 'castle'): add(f'{ART}/worlds/{n}.png', 'w-' + n, 609)
for n in ('painted', 'blank'): add(f'{ART}/skins/traveller-{n}.png', 'traveller-' + n, 760, 84, (300, 200, 1360, 2190))
for n, w in {'rack': 800, 'outfit-tunic': 200, 'outfit-dungarees': 200, 'outfit-robe': 200, 'outfit-cloak': 200, 'ghost-brush': 620}.items(): add(f'{ART}/skins/{n}.png', n, w)
for g in ('hat', 'headband', 'mask', 'blanket'):
    for p in ('sit', 'wave'): add(f'{ART}/friends/{p}-{g}.png', f'{p}-{g}', 420)
for n, w in {'fire-ring': 560, 'flame-tall': 260, 'flame-left': 300, 'flame-low': 340, 'log-left': 500, 'log-right': 500, 'log-straight': 440, 'log-cushion': 592}.items(): add(f'{ART}/friends/{n}.png', n, w)
for n in ('door', 'host-wave', 'ghost-teal', 'ghost-tea', 'ghost-red', 'ghost-pink', 'shadow-hat', 'shadow-scarf', 'shadow-box', 'shadow-leaf'): add(f'{ART}/servers/{n}.png', n, 400)
for n in ('peak-left', 'peak-right'): add(f'{ART}/sync/{n}.png', n, 870)
add(f'{ART}/sync/crate-boat.png', 'crate-boat', 560)
# Pieces that already belong to the app
A = APP + '/src/assets'
add(f'{A}/modern/logo/wordmark.webp', 'wordmark', 480, 90)
for i in range(1, 6): add(f'{A}/modern/petal{i}.webp', f'petal{i}', 60)
add(f'{A}/modern/scene.webp', 'look-wisp', 1400); add(f'{A}/azure/scene.webp', 'look-azure', 1400); add(f'{A}/art/hero-moon-shrine.jpg', 'look-classic', 1400)
R = os.path.join(os.path.dirname(__file__), 'sources')
add(f'{R}/app-home.jpg', 'app-home', 1280, 90); add(f'{R}/native-scene.png', 'look-native', 1400)

def run(j):
    src, out, w, q, crop = j
    im = Image.open(src)
    im = im.convert('RGBA' if im.mode in ('RGBA', 'P', 'LA') else 'RGB')
    if crop: im = im.crop(crop)
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    p = f'{OUT}/{out}.webp'; im.save(p, quality=q, method=5); return os.path.getsize(p)
def tint(im, *steps):
    """The same sums a browser does for filter: brightness() saturate() sepia(), so the look is identical but costs nothing to draw."""
    a = im.getchannel('A'); im = im.convert('RGB')
    for name, v in steps:
        if name == 'brightness': m = (v, 0, 0, 0, 0, v, 0, 0, 0, 0, v, 0)
        elif name == 'saturate': m = (.213 + .787 * v, .715 - .715 * v, .072 - .072 * v, 0, .213 - .213 * v, .715 + .285 * v, .072 - .072 * v, 0, .213 - .213 * v, .715 - .715 * v, .072 + .928 * v, 0)
        elif name == 'hue':
            c, s = math.cos(math.radians(v)), math.sin(math.radians(v))
            m = (.213 + c * .787 - s * .213, .715 - c * .715 - s * .715, .072 - c * .072 + s * .928, 0, .213 - c * .213 + s * .143, .715 + c * .285 + s * .14, .072 - c * .072 - s * .283, 0, .213 - c * .213 - s * .787, .715 - c * .715 + s * .715, .072 + c * .928 + s * .072, 0)
        else: k = 1 - v; m = (.393 + .607 * k, .769 - .769 * k, .189 - .189 * k, 0, .349 - .349 * k, .686 + .314 * k, .168 - .168 * k, 0, .272 - .272 * k, .534 - .534 * k, .131 + .869 * k, 0)
        im = im.convert('RGB', m)
    im.putalpha(a); return im
B, S, P = 'brightness', 'saturate', 'sepia'
TONES = {'night': ((B, .6), (S, .8)), 'wood': ((B, .7), (P, .25)), 'red': ((B, .8), (S, 1.25)), 'paper': ((B, .98),), 'dawn': ((B, .92), (S, 1.1))}
TINTS = {'clouds-thin': TONES, 'clouds-medium': {**TONES, 'hero': ((B, .62), (S, .9)), 'back': ((B, .45), (S, .8))}, 'clouds-big': {**TONES, 'foot': ((B, .62), (S, .85)), 'trail': ((B, .75),)}}
def tints():
    for n, all in TINTS.items():
        im = Image.open(f'{ART}/shared/{n}.png').convert('RGBA'); im = im.resize((2400, round(im.height * 2400 / im.width)), Image.LANCZOS)
        for t, steps in all.items(): tint(im, *steps).save(f'{OUT}/{n}-{t}.webp', quality=78, method=5)
    im = Image.open(f'{OUT}/cloud-bank.webp').convert('RGBA')
    for t, v in {'far': .72, 'mid': .9}.items(): tint(im, (B, v)).save(f'{OUT}/cloud-bank-{t}.webp', quality=84, method=5)

def letters():
    im = Image.open(f'{ART}/hero/letters.png').convert('RGBA').crop((725, 385, 2000, 800))
    for t, s, b in (('dim', 1.2, .55), ('lit', 1.5, 1.16)): tint(im, (P, .5), ('hue', -14), (S, s), (B, b)).save(f'{OUT}/letters-{t}.webp', quality=90, method=5)

def bank():
    """The right half of the big clouds with a stepped, tapering inner end, so two of them can part like curtains."""
    im = Image.open(f'{ART}/shared/clouds-big.png').convert('RGBA'); k = im.width / 1500
    im = im.crop((round(585 * k), 0, im.width, im.height)); y0 = round(im.height / k) - 290  # numbers below are on a 1500-wide copy
    from PIL import ImageDraw, ImageChops
    top = [(0, 238), (30, 228), (55, 216), (85, 204), (112, 190), (138, 172), (152, 150), (166, 128), (178, 96), (178, 0)]
    low = [(0, 246), (45, 254), (95, 262), (150, 270), (210, 282), (260, 300)]
    step = lambda ps: [q for a, b in zip(ps, ps[1:]) for q in (a, (b[0], a[1]))] + [ps[-1]]
    mask = Image.new('L', im.size, 0)
    pts = step(top)[::-1] + step(low) + [(2000, 300), (2000, 0)]
    ImageDraw.Draw(mask).polygon([(x * k, (y + y0) * k) for x, y in pts], fill=255)
    im.putalpha(ImageChops.multiply(im.split()[3], mask))
    im.resize((1500, round(im.height * 1500 / im.width)), Image.LANCZOS).save(f'{OUT}/cloud-bank.webp', quality=80, method=5)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    with ThreadPoolExecutor(6) as ex: sizes = list(ex.map(run, jobs))
    bank(); tints(); letters()
    print(len(sizes), 'pictures', round(sum(sizes) / 1e6, 1), 'MB')
