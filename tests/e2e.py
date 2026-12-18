# Сквозной тест: открывает приложение, проходит тренировку дня, пробные варианты и все страницы; ловит ошибки JS.
# Запуск: python -m http.server 8765 (в папке приложения), затем python tests/e2e.py
import asyncio, random, sys
from playwright.async_api import async_playwright
GOOD = True
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/'
async def answer(pg):
    # отвечает на текущий вопрос случайно (или верно с вероятностью 1/2)
    for _ in range(60):
        nxt = pg.locator('.next')
        if await nxt.count(): await nxt.first.click(); return True
        if await pg.locator('.done').count(): return False
        step = pg.locator('button:has-text("Следующий шаг")')
        if await step.count(): await step.first.click(); continue
        opts = pg.locator('.part:last-of-type .opt:not([disabled]), .task > .opts .opt:not([disabled])')
        chips = pg.locator('.mchips')
        nums = pg.locator('.numin input:not([disabled])')
        coefs = pg.locator('input.coef:not([disabled])')
        check = pg.locator('.checkbar:not([hidden]) button')
        if await check.count(): await check.nth(random.randrange(await check.count())).click(); continue
        if await coefs.count():
            for i in range(await coefs.count()): await coefs.nth(i).fill(str(random.randint(1, 3)))
            await pg.locator('button:has-text("Проверить")').last.click(); continue
        if await nums.count():
            await nums.first.fill(str(random.choice([1, 2, 0.5, 10]))); 
            ok = pg.locator('.stepq button:has-text("OK")')
            if await ok.count(): await ok.last.click()
            continue
        if await pg.locator('.mchips .chip:not([disabled])').count():
            for i in range(await chips.count()):
                c = chips.nth(i).locator('.chip:not([disabled])')
                if await c.count(): await c.nth(random.randrange(await c.count())).click()
            continue
        n = await opts.count()
        if n and GOOD and await pg.evaluate("window.__xem?.spec?.type === 'choice'") and not await pg.locator('.part').count():
            right = await pg.evaluate("window.__xem.spec.options.find(o=>o.ok).t")
            for i in range(n):
                if await opts.nth(i).get_attribute('data-t') == right or False: pass
            # find by text via evaluate on rendered order is hard: use index of option whose innerHTML matches
            idx = await pg.evaluate('''(() => { const sp = window.__xem.spec; const els=[...document.querySelectorAll('.task > .opts .opt')]; return els.findIndex(e => e._ok); })()''')
            if idx >= 0: await opts.nth(idx).click(); continue
        if n:
            multi = await pg.locator('.opt.multi:not([disabled])').count()
            if multi:
                for i in random.sample(range(n), 2): await opts.nth(i).click()
            elif await pg.locator('.seq').count():
                for i in range(n): await opts.nth(i).click()
            else: await opts.nth(random.randrange(n)).click()
            continue
        await pg.wait_for_timeout(100)
    raise Exception('stuck at ' + (await pg.locator('main').inner_text())[:300])

async def main():
    errors = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 420, 'height': 860})
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.on('console', lambda m: m.type == 'error' and errors.append(m.text))
        await pg.goto(URL); await pg.wait_for_selector('.start')
        await pg.evaluate("localStorage.setItem('xemoge:settings', JSON.stringify({sound:false, minutes:30}))")
        for day in range(3):
            await pg.goto(URL); await pg.wait_for_selector('.start'); await pg.goto(URL + '#play'); await pg.wait_for_selector('.task')
            n = 0
            while await answer(pg): n += 1
            print('day', day, 'answered', n)
            # «перемотать» время: сдвинуть сроки повторения
            await pg.evaluate("""(() => { const s = JSON.parse(localStorage.getItem('xemoge:srs')||'{}'); for (const c of Object.values(s)) { c.due -= 3*864e5; c.last -= 3*864e5; } localStorage.setItem('xemoge:srs', JSON.stringify(s)); })()""")
        for part in (1, 2):
            await pg.goto(URL); await pg.wait_for_selector('.start'); await pg.goto(URL + f'#mock/{part}'); await pg.wait_for_selector('.task')
            n = 0
            while await answer(pg): n += 1
            print('mock', part, 'answered', n, (await pg.locator('.done .say').first.inner_text()))
        for t in range(1, 24):
            await pg.goto(URL); await pg.wait_for_selector('.start'); await pg.goto(URL + f'#play/t/{t}'); await pg.wait_for_selector('.task')
            n = 0
            while await answer(pg): n += 1
        print('all topics ok')
        for h in ['', '#ref', '#progress', '#t/20']:
            await pg.goto(URL + h); await pg.wait_for_timeout(300)
        await pg.goto(URL + '#progress'); await pg.wait_for_timeout(300)
        snap = await pg.evaluate("import('./js/core/progress.js').then(async P => { const {ITEMS} = await import('./js/data/gen.js'); return P.reportLink(P.snapshot(ITEMS)); })")
        print('report link length', len(snap))
        await pg.goto(snap); await pg.wait_for_selector('.banner')
        await pg.screenshot(path='/tmp/shot_report.png', full_page=True)
        await b.close()
    print('ERRORS:', errors[:10] if errors else 'none')
    sys.exit(1 if errors else 0)
asyncio.run(main())
