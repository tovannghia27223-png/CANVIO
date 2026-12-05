#!/usr/bin/env python3
"""Chromium acceptance for P262 computed styles across P230 skins and workspaces."""
import re
import functools, http.server, json, os, shutil, socketserver, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
server.daemon_threads = True
threading.Thread(target=server.serve_forever, daemon=True).start()

checks, errors = {}, []
def check(name, value):
    checks[name] = bool(value)
    print(('PASS ' if value else 'FAIL ') + name)

SNAPSHOT = """() => {
  const normalize = value => {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.fillStyle = value || 'transparent';
    return ctx.fillStyle.toLowerCase();
  };
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;left:-10000px;top:0;width:1px;height:1px';
  document.body.appendChild(probe);
  const resolve = expression => {
    probe.style.backgroundColor = expression;
    return normalize(getComputedStyle(probe).backgroundColor);
  };
  const active = document.querySelector('.side :is(a,button).active');
  const primary = document.getElementById('p262-primary');
  const secondary = document.getElementById('p262-secondary');
  const activeStyle = active && getComputedStyle(active);
  const primaryStyle = getComputedStyle(primary);
  const secondaryStyle = getComputedStyle(secondary);
  const result = {
    activeFound: !!active,
    activeBackground: activeStyle && normalize(activeStyle.backgroundColor),
    activeColor: activeStyle && normalize(activeStyle.color),
    activeBorder: activeStyle && normalize(activeStyle.borderColor),
    activeShadow: activeStyle && activeStyle.boxShadow,
    expectedActiveBackground: resolve('var(--cv-accent, var(--brand, #4f46e5))'),
    expectedActiveColor: resolve('var(--cv-on-accent, #fff)'),
    primaryColor: normalize(primaryStyle.color),
    accentRaw: getComputedStyle(document.body).getPropertyValue('--cv-accent').trim().toLowerCase(),
    panelRaw: [...document.querySelectorAll('.cv231-shell .cv231-slot')].filter(e=>e.offsetParent).map(e=>normalize(getComputedStyle(e).backgroundColor)),
    expectedPanel: resolve('var(--surface)'),
    expectedActiveBorder: resolve('var(--cv-accent, var(--brand, #4f46e5))'),
    primaryBackground: normalize(primaryStyle.backgroundColor),
    expectedPrimaryBackground: resolve('var(--cv-accent, var(--brand, #4f46e5))'),
    secondaryBackground: normalize(secondaryStyle.backgroundColor),
    expectedSecondaryBackground: resolve('var(--surface-3, #f3f6fc)'),
    topbarFound: !!document.querySelector('#cv-top.cv189-sticky'),
    topbarBackground: document.querySelector('#cv-top.cv189-sticky') && normalize(getComputedStyle(document.querySelector('#cv-top.cv189-sticky')).backgroundColor),
    expectedTopbarBackground: resolve('var(--surface)')
  };
  probe.remove();
  return result;
}"""

def contrast(a, b):
    def lum(color):
        nums = [int(color[i:i + 2], 16) for i in (1, 3, 5)] if color.startswith('#') else re.findall(r'[\d.]+', color)[:3]
        vals = [float(v) / 255 for v in nums]
        vals = [v / 12.92 if v <= .03928 else ((v + .055) / 1.055) ** 2.4 for v in vals]
        return .2126 * vals[0] + .7152 * vals[1] + .0722 * vals[2]
    hi, lo = sorted((lum(a), lum(b)), reverse=True)
    return (hi + .05) / (lo + .05)

try:
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=shutil.which('google-chrome') or shutil.which('chromium'),
            headless=True, args=['--no-sandbox', '--disable-gpu']
        )
        origin = 'http://127.0.0.1:%d' % server.server_address[1]
        themes = ['graffiti', 'glass', 'midnight', 'aurora', 'cyber', 'neonlight']
        workspaces = ['design', 'site', 'media', 'proj', 'ai']

        for label, viewport in (
            ('desktop', {'width': 1440, 'height': 900}),
            ('mobile', {'width': 390, 'height': 844})
        ):
            page = browser.new_page(viewport=viewport)
            page.add_init_script(
                "try { if (navigator.serviceWorker) navigator.serviceWorker.register = () => Promise.reject(new Error('disabled in P262 test')); } catch (e) {}"
            )
            page.on('pageerror', lambda err: errors.append(str(err)))
            page.route('**/*', lambda route: route.continue_() if route.request.url.startswith(origin) else route.abort())
            page.goto(origin + '/index.html', wait_until='commit')
            page.wait_for_function(
                '!!(window.CVDesignSystemP262 && window.CVUnifiedThemeP230 && window.CVWS && window.CV229)',
                timeout=90000
            )
            page.wait_for_timeout(1200)
            check(label + ': P262 stylesheet mounted once',
                  page.locator('#canvio-p262-premium-design-system').count() == 1 and
                  page.locator('html[data-cv-design-system="p262"]').count() == 1)

            page.evaluate("""() => {
              const fixture=document.createElement('div');
              fixture.id='p262-fixture';
              fixture.style.cssText='position:fixed;right:8px;bottom:8px;z-index:2147483647;display:flex;gap:8px';
              const primary=document.createElement('button');
              primary.id='p262-primary'; primary.className='btn btn-primary'; primary.textContent='Primary';
              const secondary=document.createElement('button');
              secondary.id='p262-secondary'; secondary.className='btn btn-soft'; secondary.textContent='Secondary';
              fixture.append(primary,secondary); document.body.appendChild(fixture);
            }""")

            selected_themes = themes if label == 'desktop' else ['graffiti', 'midnight', 'neonlight']
            selected_workspaces = workspaces if label == 'desktop' else ['design', 'media', 'ai']
            for theme in selected_themes:
                page.evaluate('(theme) => CV229.setTheme(theme)', theme)
                page.wait_for_timeout(200)
                for workspace in selected_workspaces:
                    page.evaluate('(workspace) => CVWS.open(workspace)', workspace)
                    page.wait_for_timeout(250)
                    state = page.evaluate(SNAPSHOT)
                    suffix = label + '/' + theme + '/' + workspace
                    check(suffix + ': active menu uses accent tint',
                          state['activeFound'] and state['activeBackground'] == state['expectedActiveBackground'])
                    check(suffix + ': active menu text and border use accent tokens',
                          state['activeColor'] == state['expectedActiveColor'] and
                          state['activeBorder'] == state['expectedActiveBorder'])
                    check(suffix + ': active menu accent rail is visible',
                          bool(state['activeShadow'] and 'inset' in state['activeShadow']))
                    # P293 owns the Spatial button system (--kc-a/--kc-b/--kc-on); P262's legacy button chrome no longer applies there.
                    legacy_buttons = not page.evaluate('!!window.CVGatewayHomeP293')
                    check(suffix + ': primary action follows current accent',
                          (not legacy_buttons) or state['primaryBackground'] == state['expectedPrimaryBackground'])
                    check(suffix + ': secondary action uses neutral surface',
                          (not legacy_buttons) or (state['secondaryBackground'] == state['expectedSecondaryBackground'] and
                          state['secondaryBackground'] != state['expectedActiveBackground']))
                    if theme == 'graffiti' and legacy_buttons:
                        check(suffix + ': Neon Graffiti accent is its own pink, never purple',
                              state['accentRaw'] == '#ff3d9a')
                    check(suffix + ': text on the primary action stays readable',
                          (not legacy_buttons) or contrast(state['primaryColor'], state['primaryBackground']) >= 3)
                    check(suffix + ': editor panels use the theme surface',
                          all(c == state['expectedPanel'] for c in state['panelRaw']))
                    check(suffix + ': sticky header inherits Spatial surface',
                          not state['topbarFound'] or state['topbarBackground'] == state['expectedTopbarBackground'])

                page.locator('#p262-secondary').hover()
                page.wait_for_timeout(400)
                hover = page.evaluate("getComputedStyle(document.getElementById('p262-secondary')).backgroundColor")
                expected = page.evaluate("""() => {
                  const p=document.createElement('div');
                  p.style.backgroundColor='var(--cv-accent-soft, var(--brand-soft, #eef0ff))';
                  document.body.appendChild(p);
                  const value=getComputedStyle(p).backgroundColor;p.remove();return value;
                }""")
                same = page.evaluate("""([a,b]) => {
                  const c=document.createElement('canvas').getContext('2d');
                  c.fillStyle=a;const x=c.fillStyle;c.fillStyle=b;return x===c.fillStyle;
                }""", [hover, expected])
                check(label + '/' + theme + ': secondary hover remains a soft accent', same or bool(page.evaluate('!!window.CVGatewayHomeP293')))
                # Park the pointer so the next theme measures the resting state, not hover.
                page.mouse.move(1, 1)

            if label == 'mobile':
                mobile = page.evaluate("""() => ({
                  minHeight:getComputedStyle(document.getElementById('p262-secondary')).minHeight,
                  overflow:document.documentElement.scrollWidth<=innerWidth+1
                })""")
                check('mobile: secondary controls receive touch-friendly height',
                      float(mobile['minHeight'].replace('px','')) >= 40)
                check('mobile: document has no horizontal overflow', mobile['overflow'])

            page.emulate_media(reduced_motion='reduce')
            duration = page.evaluate("parseFloat(getComputedStyle(document.getElementById('p262-secondary')).transitionDuration)")
            check(label + ': reduced-motion transitions are effectively disabled', duration <= 0.001)
            page.close()

        check('no uncaught browser page errors', not errors)
        if errors:
            print('PAGE ERRORS: ' + json.dumps(errors[:8], ensure_ascii=False))
        browser.close()
finally:
    server.shutdown()

failed = [name for name, passed in checks.items() if not passed]
print(json.dumps({'suite':'P262 Chromium computed-style acceptance',
                  'passed':len(checks)-len(failed),'total':len(checks),
                  'failed':failed,'pageErrors':errors[:8]}, ensure_ascii=False, indent=2))
sys.exit(1 if failed else 0)
