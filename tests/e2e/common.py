import os
HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.environ.get('KING_URL', 'http://localhost:4173')
OUT = os.path.join(HERE, 'shots')
os.makedirs(OUT, exist_ok=True)
results, errors = [], []
def check(name, ok, detail=''):
    results.append((name, bool(ok), detail)); print(('PASS ' if ok else 'FAIL ') + name + (' — ' + str(detail) if detail != '' else ''), flush=True)
INIT = """(() => { const AC = window.AudioContext; window.__acs = []; if (AC) { window.AudioContext = function(...a){ const c = new AC(...a); window.__acs.push(c); return c }; window.AudioContext.prototype = AC.prototype } })()"""
def new_page(browser, w, h, tag='', **kw):
    ctx = browser.new_context(viewport={'width': w, 'height': h}, **kw)
    ctx.add_init_script(INIT)
    pg = ctx.new_page()
    pg.on('console', lambda m: errors.append(f'[{tag or f"{w}x{h}"}] console.{m.type}: {m.text}') if m.type in ('error', 'warning') else None)
    pg.on('pageerror', lambda e: errors.append(f'[{tag or f"{w}x{h}"}] pageerror: {e}'))
    return ctx, pg
def sec(pg, sel):
    return pg.evaluate("""(s) => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); return { top: r.top + scrollY, h: e.offsetHeight, vh: innerHeight } }""", sel)
def goto_frac(pg, sel, f, wait=1400):
    m = sec(pg, sel)
    pg.evaluate("y => window.scrollTo(0, y)", m['top'] + f * (m['h'] - m['vh']))
    pg.wait_for_timeout(wait)
def shot(pg, name): pg.screenshot(path=f'{OUT}/{name}.png')
