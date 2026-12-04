import assert from 'node:assert/strict';
import path from 'node:path';

export async function checkSidebarNavigation({ page, browser, password, url, shot, checks, artifacts }) {
    const content = page.locator('[data-sidebar="content"]');
    await page.setViewportSize({ width: 1440, height: 768 });
    await content.waitFor();
    assert.equal(await content.evaluate((el) => getComputedStyle(el).scrollbarWidth), 'thin');
    assert(await content.evaluate((el) => el.scrollHeight > el.clientHeight));
    const box = await content.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.wheel(0, 1800);
    await page.waitForTimeout(300);
    assert(await content.evaluate((el) => el.scrollTop > 0));
    await shot('sidebar-expanded-desktop');
    const reports = content.getByRole('link', { name: 'Laporan Operasional', exact: true });
    await reports.scrollIntoViewIfNeeded();
    const before = await content.evaluate((el) => el.scrollTop);
    await reports.click();
    await page.waitForURL('**/reports/operations');
    assert(Math.abs(await content.evaluate((el) => el.scrollTop) - before) < 3, 'Posisi scroll navigasi tetap.');
    await page.locator('[data-sidebar="trigger"]').click();
    await page.waitForTimeout(300);
    assert.equal(await content.evaluate((el) => getComputedStyle(el).scrollbarWidth), 'thin');
    const collapsed = await content.boundingBox();
    await page.mouse.move(collapsed.x + collapsed.width / 2, collapsed.y + collapsed.height / 2);
    await page.mouse.wheel(0, -1800);
    await page.waitForTimeout(300);
    assert(await content.evaluate((el) => el.scrollTop) < before, 'Scroll collapsed tetap berfungsi.');
    await reports.hover();
    await page.getByRole('tooltip').filter({ hasText: 'Laporan Operasional' }).first().waitFor();
    await shot('sidebar-collapsed-desktop');
    await page.locator('[data-sidebar="trigger"]').click();
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.waitForTimeout(300);
    assert.equal(await content.evaluate((el) => getComputedStyle(el).scrollbarWidth), 'thin');
    await shot('sidebar-expanded-tablet');
    checks.push('Super-system: scrollbar thin, wheel scroll, retensi posisi dan tooltip collapsed desktop/tablet PASS');

    for (const [email, allowed] of [['qa-empty-cashier@example.test', true], ['qa-limited@example.test', false]]) {
        const context = await browser.newContext({ viewport: { width: 1024, height: 768 } });
        try {
            await context.route('https://fonts.bunny.net/**', (route) => route.fulfill({ contentType: 'text/css', body: '' }));
            const limited = await context.newPage();
            const errors = [];
            limited.on('pageerror', (error) => errors.push(error.message));
            await limited.goto(`${url}/login`);
            await limited.getByLabel('Email address').fill(email);
            await limited.getByLabel('Password', { exact: true }).fill(password);
            await limited.getByRole('button', { name: 'Log in', exact: true }).click();
            await limited.waitForURL('**/dashboard');
            const menu = limited.locator('[data-sidebar="content"]');
            await menu.getByRole('link', { name: 'Dasbor', exact: true }).waitFor();
            assert.equal(await menu.locator('[aria-disabled="true"]').count(), 0);
            assert.equal(await menu.locator('a[href="/platform/identity"], a[href="/inventory/items"], a[href="/reports/operations"]').count(), 0);
            assert.equal(await menu.getByRole('link', { name: 'Riwayat Penjualan', exact: true }).count(), allowed ? 1 : 0);
            assert.equal(await menu.locator('[data-sidebar="group-label"]').allTextContents().then((labels) => labels.includes('Keuangan') || labels.includes('Inventori')), false);
            const denied = await context.request.get(`${url}/inventory/units`);
            assert.equal(denied.status(), 403, 'Backend tetap menolak akses URL langsung.');
            await limited.screenshot({ path: path.join(artifacts, allowed ? 'sidebar-cashier-tablet.png' : 'sidebar-no-permission-tablet.png'), fullPage: true });
            assert.deepEqual(errors, []);
            checks.push(`${allowed ? 'Kasir' : 'Tanpa permission'}: menu/grup tanpa akses hidden, menu alternatif sesuai izin, URL langsung 403 PASS`);
        } finally { await context.close(); }
    }
}
