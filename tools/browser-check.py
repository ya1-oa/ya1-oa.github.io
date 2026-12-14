#!/usr/bin/env python3
"""Browser acceptance checks for Meridian (local tool, not a site dependency).

Requires Python Playwright and a Chromium/Chrome install. axe-core is optional:
pass its path with AXE=/path/to/axe.min.js to add automated WCAG checks.

    python3 -m http.server 8765 &        # from the repository root
    python3 tools/browser-check.py [base_url]

Prints one line per check and exits non-zero if any check fails.
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8765/').rstrip('/') + '/'
AXE = os.environ.get('AXE')
PAGES = ['index.html', 'syntara.html', 'journal.html', 'courier-evidence.html', 'console.html', '404.html']
results = []

def check(name, ok, detail=''):
    results.append(ok)
    print(f"{'PASS' if ok else 'FAIL'}  {name}{('  — ' + detail) if detail else ''}")

async def new_page(browser, **ctx):
    c = await browser.new_context(**ctx)
    p = await c.new_page()
    p.errors = []
    p.on('console', lambda m: p.errors.append(m.text) if m.type == 'error' else None)
    p.on('pageerror', lambda e: p.errors.append(str(e)))
    p.on('response', lambda r: p.errors.append(f'{r.status} {r.url}') if r.status >= 400 and r.url.startswith(BASE) and not r.url.endswith('favicon.ico') else None)
    return c, p

async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel='chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])

        # 1. Every page loads without console errors or failed same-origin requests,
        #    and has no horizontal overflow on a 360px phone.
        for page in PAGES:
            for w in (1280, 360):
                c, p = await new_page(b, viewport={'width': w, 'height': 800})
                await p.goto(BASE + page); await p.wait_for_timeout(300)
                overflow = await p.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
                check(f'{page} @{w}px loads cleanly, no horizontal overflow', not p.errors and overflow <= 1,
                      '; '.join(p.errors[:3]) + (f' overflow={overflow}' if overflow > 1 else ''))
                if AXE and w == 1280:
                    # Judge the settled state: reveal every stop as if scrolled to it.
                    await p.evaluate("document.querySelectorAll('.stop').forEach(s => s.classList.add('in'))"); await p.wait_for_timeout(1500)
                    await p.wait_for_timeout(1100)
                    await p.add_script_tag(path=AXE)
                    for scheme in ('light', 'dark'):
                        await p.emulate_media(color_scheme=scheme)
                        r = await p.evaluate("axe.run(document, {runOnly: ['wcag2a','wcag2aa','wcag21aa','wcag22aa']}).then(r => r.violations.map(v => v.id + ':' + v.nodes.length))")
                        check(f'{page} axe WCAG 2.2 AA ({scheme})', not r, ', '.join(r))
                await c.close()

        # 2. Without JavaScript every word is readable and the field is still there.
        c, p = await new_page(b, java_script_enabled=False)
        await p.goto(BASE + 'index.html')
        txt = await p.inner_text('main')
        check('no-JS: résumé, work, experience and contact present', all(x in txt for x in ['résumé.pdf', 'ClaimetApp', 'Experience', 'galaxielsaga@gmail.com']))
        check('no-JS: contour field is pre-rendered; terminal stays hidden', len((await p.inner_text('.field-l')).strip()) > 500 and await p.locator('#dock').is_hidden())
        await c.close()

        # 3. Reduced motion: the background holds still.
        c, p = await new_page(b, reduced_motion='reduce', viewport={'width': 1280, 'height': 800})
        await p.goto(BASE + 'index.html'); await p.wait_for_timeout(800)
        a = await p.screenshot(); await p.wait_for_timeout(900); b2 = await p.screenshot()
        check('reduced motion: background is static', a == b2)
        await c.close()

        # 4. With motion: the 3D terrain is drawn and moves as you scroll.
        c, p = await new_page(b, viewport={'width': 1280, 'height': 800})
        await p.goto(BASE + 'index.html'); await p.wait_for_timeout(900)
        check('3D terrain is active (WebGL2)', await p.locator('canvas.terrain').count() == 1 and await p.locator('.field').is_hidden())
        a = await p.screenshot(clip={'x': 700, 'y': 400, 'width': 500, 'height': 300})
        await p.evaluate("scrollTo(0, document.documentElement.scrollHeight / 2)"); await p.wait_for_timeout(1500)
        b2 = await p.screenshot(clip={'x': 700, 'y': 400, 'width': 500, 'height': 300})
        check('terrain changes with scroll', a != b2)

        # 5. Terminal and page are one system.
        await p.evaluate("scrollTo(0, 0)"); await p.wait_for_timeout(300)
        await p.keyboard.press('/')
        check('"/" focuses the terminal', await p.evaluate('document.activeElement.id') == 'cmd')
        await p.keyboard.type('cd wo'); await p.keyboard.press('Tab'); await p.keyboard.type('claim'); await p.keyboard.press('Tab'); await p.keyboard.press('Enter')
        await p.wait_for_timeout(1500)
        top = await p.evaluate("document.getElementById('claimetapp').getBoundingClientRect().top")
        check('cd scrolls the page to the stop', abs(top) < 80, f'top={top}')
        check('prompt shows the stop', (await p.inner_text('#ps1')).endswith('~/work/claimetapp$'))
        await p.evaluate("document.getElementById('lab').scrollIntoView()"); await p.wait_for_timeout(900)
        check('scrolling changes the working directory', (await p.inner_text('#ps1')).endswith('~/lab$'))
        await p.fill('#cmd', 'next'); await p.press('#cmd', 'Enter'); await p.wait_for_timeout(1500)
        top = await p.evaluate("document.getElementById('experience').getBoundingClientRect().top")
        check('next travels to the following stop', abs(top) < 80, f'top={top}')
        await p.fill('#cmd', 'cat ~/work/syntara/README.md'); await p.press('#cmd', 'Enter'); await p.wait_for_timeout(300)
        check('cat prints full notes into the dock', 'SYNTARA' in await p.inner_text('#dock-out') and await p.locator('#dock-out').is_visible())
        await p.keyboard.press('ArrowUp')
        check('history recall', await p.input_value('#cmd') == 'cat ~/work/syntara/README.md')
        await p.fill('#cmd', 'echo <img src=x onerror="window.__pwned=1">'); await p.press('#cmd', 'Enter'); await p.wait_for_timeout(200)
        check('typed markup is inert text', not await p.evaluate('window.__pwned === 1') and await p.locator('#dock-out img').count() == 0)
        await p.click('#dock-toggle'); await p.evaluate("document.getElementById('lab').scrollIntoView()"); await p.wait_for_timeout(600)
        await p.locator('#lab .lab-name').first.click(); await p.wait_for_timeout(300)
        check('clicking a lab entry runs it in the terminal', 'cat ~/lab/' in await p.inner_text('#dock-out'))
        await p.fill('#cmd', 'launch field'); await p.press('#cmd', 'Enter'); await p.wait_for_timeout(900)
        opened = await p.locator('#stage canvas').count() == 1
        await p.keyboard.press('Escape'); await p.wait_for_timeout(100)
        check('launch field opens WebGL; Esc closes and restores focus', opened and await p.locator('#stage').is_hidden() and await p.evaluate('document.activeElement.id') == 'cmd')
        await p.fill('#cmd', 'cd ~/work/syntara/architecture'); await p.press('#cmd', 'Enter'); await p.wait_for_timeout(2000)
        check('cd crosses into the Syntara page', 'syntara.html' in p.url and (await p.inner_text('#ps1')).endswith('architecture$'))
        await p.wait_for_timeout(1200)
        check('Syntara page renders the PSX replay', await p.locator('canvas.psx').count() == 1)
        await p.evaluate("document.getElementById('run-weaver').scrollIntoView({block:'center', behavior:'instant'})"); await p.wait_for_timeout(2500)
        hud = await p.text_content('#hud')
        check('HUD replays the run at Weaver', 'weaver' in hud.lower() and 'calls 5/6' in hud.lower() and 'test model' in hud.lower(), hud)
        check('node labels show recorded outcomes', await p.evaluate("[...document.querySelectorAll('#psx-labels span')].some(s => s.textContent.startsWith('Axiom · structure · succeeded · 1 call') && +s.style.opacity > 0.5)"))
        await p.evaluate("document.getElementById('run-checkpoint').scrollIntoView({block:'center', behavior:'instant'})"); await p.wait_for_timeout(2500)
        check('replay ends completed with the recorded totals', 'completed' in (await p.text_content('#hud')).lower() and 'checks 12/12' in (await p.text_content('#hud')).lower())
        await p.fill('#cmd', 'cat run-8a737927.log'); await p.press('#cmd', 'Enter'); await p.wait_for_timeout(500)
        check('the run log is a real file in the terminal', 'Checkpoint commit 1d25210971' in (await p.text_content('#dock-out') or ''))
        check('no console errors during the journey', not p.errors, '; '.join(p.errors[:3]))
        await c.close()

        # 6. Deep link and old URLs.
        c, p = await new_page(b)
        await p.goto(BASE + 'index.html?run=projects'); await p.wait_for_timeout(400)
        check('?run= deep link executes', 'Courier Radar' in await p.inner_text('#dock-out'))
        await p.goto(BASE + 'claimetapp.html'); await p.wait_for_timeout(800)
        check('old case-study URL lands on its stop', p.url.endswith('index.html#claimetapp'))
        await c.close()

        # 6b. Phones: the Syntara scene has its own window and no panel ever covers it.
        c, p = await new_page(b, viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        await p.goto(BASE + 'syntara.html'); await p.wait_for_timeout(1500)
        await p.evaluate("document.getElementById('run-weaver').scrollIntoView({block:'start', behavior:'instant'})"); await p.wait_for_timeout(2500)
        win = await p.evaluate("(() => { const r = document.querySelector('canvas.psx').getBoundingClientRect(); return [r.top, r.bottom, innerHeight]; })()")
        check('phone: the scene is a window across the top', win[0] == 0 and 0.35 * win[2] < win[1] < 0.55 * win[2], str(win))
        covered = await p.evaluate("(() => { const bottom = document.querySelector('canvas.psx').getBoundingClientRect().bottom; const z = +getComputedStyle(document.querySelector('canvas.psx')).zIndex; return [...document.querySelectorAll('.tty')].filter(e => { const r = e.getBoundingClientRect(); return r.top < bottom - 1 && r.bottom > 0 && +getComputedStyle(e).zIndex >= z; }).length; })()")
        check('phone: no panel is drawn over the scene', covered == 0)
        hud = (await p.text_content('#hud')).lower()
        check('phone: the replay tracks the stop under the window', 'weaver' in hud and 'calls 5/6' in hud, hud)
        await c.close()
        await b.close()

        # 7. Without WebGL, launch field falls back to text.
        b = await pw.chromium.launch(channel='chrome', args=['--disable-webgl', '--disable-3d-apis'])
        c, p = await new_page(b)
        await p.goto(BASE + 'index.html?run=launch%20field'); await p.wait_for_timeout(800)
        check('without WebGL, the stage uses the text field', await p.locator('.stage-note').count() == 1 and len((await p.locator('#stage .field-l').first.inner_text()).strip()) > 100)
        await p.goto(BASE + 'index.html'); await p.wait_for_timeout(500)
        check('without WebGL, the page falls back to the text field', await p.locator('canvas.terrain').count() == 0 and await p.locator('.field').is_visible())
        await c.close(); await b.close()

    passed = sum(results)
    print(f'\n{passed}/{len(results)} checks passed')
    sys.exit(0 if passed == len(results) else 1)

asyncio.run(main())
