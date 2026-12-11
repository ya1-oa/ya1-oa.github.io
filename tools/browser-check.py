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
PAGES = ['index.html', 'claimetapp.html', 'courier-radar.html', 'bluewayve.html', 'syntara.html', 'selah.html',
         'hall.html', 'opportunity-desk.html', 'petals-and-peril.html', 'diaspora.html', 'aesthetify.html',
         'systems.html', 'archive.html', 'research.html', 'resume.html', 'journal.html',
         'courier-evidence.html', 'console.html', 'kernel.html', '404.html']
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
        b = await pw.chromium.launch(channel='chrome', args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])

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
                    await p.add_script_tag(path=AXE)
                    for scheme in ('light', 'dark'):
                        await p.emulate_media(color_scheme=scheme)
                        r = await p.evaluate("axe.run(document, {runOnly: ['wcag2a','wcag2aa','wcag21aa','wcag22aa']}).then(r => r.violations.map(v => v.id + ':' + v.nodes.length))")
                        check(f'{page} axe WCAG 2.2 AA ({scheme})', not r, ', '.join(r))
                await c.close()

        # 2. Without JavaScript the home page still carries every fact and the artwork.
        c, p = await new_page(b, java_script_enabled=False)
        await p.goto(BASE + 'index.html')
        txt = await p.inner_text('main')
        art = await p.inner_text('.field-layer')
        check('no-JS: résumé, proofs, ledger and contact present', all(s in txt for s in ['Résumé (PDF)', 'Three proofs', 'Engineering ledger', 'galaxielsaga@gmail.com']))
        check('no-JS: contour artwork is pre-rendered', len(art.strip()) > 200)
        await p.goto(BASE + 'kernel.html')
        check('no-JS: kernel explains itself and links to the plain site', 'plain site' in (await p.inner_text('noscript, main')).lower() or await p.locator('noscript').count() == 1)
        await c.close()

        # 3. Reduced motion: the hero renders one frame and offers no animation.
        c, p = await new_page(b, reduced_motion='reduce')
        await p.goto(BASE + 'index.html'); await p.wait_for_timeout(300)
        a = await p.inner_text('.field-layer'); await p.wait_for_timeout(900); b2 = await p.inner_text('.field-layer')
        check('reduced motion: hero is static, Pause control hidden', a == b2 and await p.locator('[data-field-toggle]').is_hidden())
        await c.close()

        # 4. Motion: the hero animates, and Pause stops it (WCAG 2.2.2).
        c, p = await new_page(b)
        await p.goto(BASE + 'index.html'); await p.wait_for_timeout(400)
        a = await p.inner_text('.field-layer'); await p.wait_for_timeout(1200); b2 = await p.inner_text('.field-layer')
        await p.click('[data-field-toggle]'); await p.wait_for_timeout(200)
        x = await p.inner_text('.field-layer'); await p.wait_for_timeout(900); y = await p.inner_text('.field-layer')
        check('hero animates and Pause stops it', a != b2 and x == y and (await p.inner_text('[data-field-toggle]')) == 'Play')
        await c.close()

        # 5. Kernel, keyboard only.
        c, p = await new_page(b, viewport={'width': 1280, 'height': 800})
        await p.goto(BASE + 'kernel.html'); await p.wait_for_timeout(300)
        focused = await p.evaluate('document.activeElement.id')
        await p.keyboard.type('cd wo'); await p.keyboard.press('Tab'); await p.keyboard.press('Enter')
        await p.keyboard.type('cat clai'); await p.keyboard.press('Tab'); await p.keyboard.press('Enter')
        log = await p.inner_text('#k-log')
        check('kernel: prompt focused on load', focused == 'cmd')
        check('kernel: Tab completion + cd + cat work from the keyboard', 'CLAIMETAPP' in log and (await p.inner_text('#k-ps1')).endswith('~/work$'))
        await p.keyboard.press('ArrowUp'); v1 = await p.input_value('#cmd')
        await p.keyboard.press('ArrowUp'); v2 = await p.input_value('#cmd')
        check('kernel: history recall with arrow keys', v1 == 'cat claimetapp.md' and v2 == 'cd work/')
        await p.fill('#cmd', '')
        await p.keyboard.type('echo <img src=x onerror="window.__pwned=1">'); await p.keyboard.press('Enter'); await p.wait_for_timeout(200)
        pwned = await p.evaluate('window.__pwned === 1')
        imgs = await p.locator('#k-log img').count()
        check('kernel: typed markup is inert text (no element, no script)', not pwned and imgs == 0 and '<img src=x' in await p.inner_text('#k-log'))
        await p.keyboard.type('nonsense'); await p.keyboard.press('Enter')
        check('kernel: unknown command is reported, not faked', 'command not found: nonsense' in await p.inner_text('#k-log'))
        # clickable navigation without typing
        await p.click('#k-entries button:has-text("../")'); await p.wait_for_timeout(100)
        check('kernel: navigator buttons work without typing', (await p.inner_text('#k-ps1')).endswith(':~$'))
        # launch + Escape returns focus
        await p.fill('#cmd', 'launch field'); await p.press('#cmd', 'Enter'); await p.wait_for_timeout(800)
        open_ = await p.locator('#k-stage').is_visible()
        canvas = await p.locator('#k-stage canvas').count()
        await p.keyboard.press('Escape'); await p.wait_for_timeout(100)
        check('kernel: launch field opens a WebGL stage; Esc closes it and restores focus',
              open_ and canvas == 1 and await p.locator('#k-stage').is_hidden() and await p.evaluate('document.activeElement.id') == 'cmd')
        check('kernel: no console errors', not p.errors, '; '.join(p.errors[:3]))
        await c.close()

        # 6. Deep link runs a command.
        c, p = await new_page(b)
        await p.goto(BASE + 'kernel.html?run=projects%20production'); await p.wait_for_timeout(300)
        check('kernel: ?run= deep link executes', 'ClaimetApp' in await p.inner_text('#k-log'))
        await c.close()
        await b.close()

        # 7. WebGL unavailable → the text renderer of the same field.
        b = await pw.chromium.launch(channel='chrome', args=['--disable-webgl', '--disable-3d-apis'])
        c, p = await new_page(b)
        await p.goto(BASE + 'kernel.html?run=launch%20field'); await p.wait_for_timeout(800)
        note = await p.locator('.k-stage-note').count()
        art = await p.locator('.k-field pre').first.inner_text() if await p.locator('.k-field pre').count() else ''
        check('kernel: without WebGL, launch field falls back to text', note == 1 and len(art.strip()) > 100)
        await c.close(); await b.close()

    passed = sum(results)
    print(f'\n{passed}/{len(results)} checks passed')
    sys.exit(0 if passed == len(results) else 1)

asyncio.run(main())
