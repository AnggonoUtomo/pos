import assert from 'node:assert/strict';

export async function checkReceiptBranding({ page, upload, checks, shot, fixture, state, context, errors }) {
    await context.addInitScript(() => {
        window.__qaPrints = 0;
        window.print = () => {
            window.__qaPrints++;
        };
    });
    const save = async (target) => {
        const response = target.waitForResponse(
            (res) => ['PUT', 'POST'].includes(res.request().method()) && new URL(res.url()).pathname === '/platform/company-settings',
        );
        await target.getByRole('button', { name: 'Simpan pengaturan', exact: true }).click();
        assert.equal((await response).status(), 303);
        await target.getByText('Pengaturan tersimpan', { exact: true }).waitFor();
    };
    const selectPosition = async (target, position) => {
        const labels = { left: 'Kiri, sejajar nama toko', top: 'Atas tengah', right: 'Kanan, sejajar nama toko', hidden: 'Tanpa logo' };
        await target.getByLabel('Posisi logo pada struk', { exact: true }).click();
        await target.getByRole('option', { name: labels[position], exact: true }).click();
        await save(target);
    };
    const history = new URL('/sales/invoices', page.url()).href;
    const settings = new URL('/platform/company-settings', page.url()).href;
    const open = async (target) => {
        await target.getByRole('button', { name: `Lihat ${state.number}`, exact: true }).click();
        await target.getByRole('dialog').getByTestId('posted-receipt').waitFor();
    };
    await upload();
    await save(page);
    await page.reload();
    assert(await page.locator('[data-sidebar="header"]').getByText('Point Of Sales', { exact: true }).isVisible());
    for (const [paper, position] of [
        ['a4', 'left'],
        ['58mm', 'left'],
        ['58mm', 'right'],
        ['80mm', 'left'],
        ['80mm', 'top'],
        ['80mm', 'right'],
        ['80mm', 'hidden'],
    ]) {
        await page.goto(settings);
        await selectPosition(page, position);
        await page.reload();
        fixture({ operation: 'paper', paper });
        await page.goto(history);
        await open(page);
        const preview = page.getByRole('dialog').locator('.receipt-company-header');
        assert.equal(await preview.getAttribute('data-position'), position);
        if (position !== 'hidden') await preview.locator('img').evaluate((img) => img.decode());
        await page.emulateMedia({ media: 'print' });
        const surface = page.locator('.pos-receipt-print .receipt-paper');
        assert(await surface.isVisible());
        assert.equal(await surface.getAttribute('data-paper'), paper);
        const header = surface.locator('.receipt-company-header');
        assert(await header.evaluate((node) => node.scrollWidth <= node.clientWidth), `${paper}/${position}: header overflow`);
        assert(await header.locator('h2').evaluate((node) => node.scrollWidth <= node.clientWidth), 'Nama panjang tetap muat.');
        if (position === 'hidden') assert.equal(await header.locator('img').count(), 0);
        else {
            const image = await header.locator('img').boundingBox();
            const name = await header.locator('h2').boundingBox();
            if (position === 'left') assert(image.x + image.width <= name.x + 1);
            if (position === 'right') assert(name.x + name.width <= image.x + 1);
            if (position === 'top') assert(name.y >= image.y + image.height);
        }
        await shot(`receipt-${paper}-${position}`);
        await page.emulateMedia({ media: 'screen' });
        await page.getByRole('button', { name: 'Selesai', exact: true }).click();
    }
    checks.push('Posisi persisted left/top/right/hidden; print-media 58/80mm/A4 dan nama panjang tanpa overlap PASS');

    // Main tab retains old shared props; reloading the receipt must use fresh HTTP branding.
    const admin = await context.newPage();
    await admin.goto(settings);
    await selectPosition(admin, 'left');
    await admin.close();
    await open(page);
    assert.equal(await page.getByRole('dialog').locator('.receipt-company-header').getAttribute('data-position'), 'left');
    await page.getByRole('button', { name: 'Selesai', exact: true }).click();
    checks.push('Tab lama memakai branding terbaru dari GET bukti, bukan shared props lama PASS');

    await page.goto(new URL('/pos', history).href);
    const brand = page.getByTestId('pos-brand');
    await brand.locator('img').evaluate((img) => img.decode());
    assert.equal(await brand.evaluate((node) => getComputedStyle(node).backgroundColor), 'rgba(0, 0, 0, 0)');
    const box = await brand.boundingBox();
    assert(box.height >= 36 && box.height <= 48 && box.width <= 100);
    await shot('pos-header-desktop');
    await page.setViewportSize({ width: 1024, height: 768 });
    await shot('pos-header-tablet');
    await page.setViewportSize({ width: 1440, height: 1000 });
    checks.push('Header POS transparan, logo proporsional desktop/tablet dan sidebar Point Of Sales PASS');

    let release;
    const pending = new Promise((resolve) => {
        release = resolve;
    });
    const slow = await context.newPage();
    slow.on('pageerror', (error) => errors.push(error.message));
    await slow.route('**/branding/logo/*', async (route) => {
        await pending;
        await route.continue();
    });
    try {
        await slow.goto(history, { waitUntil: 'domcontentloaded' });
        await open(slow);
        await slow.locator('.pos-receipt-print img').waitFor({ state: 'attached' });
        await slow.getByRole('button', { name: 'Cetak', exact: true }).click();
        assert.equal(await slow.evaluate(() => window.__qaPrints), 0);
        assert(await slow.getByRole('button', { name: 'Cetak', exact: true }).isDisabled());
        release();
        await slow.waitForFunction(() => window.__qaPrints === 1);
        assert(await slow.locator('.pos-receipt-print img').evaluate((img) => img.complete && img.naturalWidth > 0));
        await slow.getByRole('button', { name: 'Cetak', exact: true }).press('Control+p');
        await slow.waitForFunction(() => window.__qaPrints === 2);
    } finally {
        release();
        await slow.close();
    }
    checks.push('Cetak tombol/Ctrl+P menunggu gambar; window.print stub, bukan printer fisik PASS');

    await page.goto(settings);
    await page.getByRole('button', { name: 'Hapus logo', exact: true }).click();
    await save(page);
    await page.goto(history);
    await open(page);
    assert.equal(await page.getByRole('dialog').getByRole('img', { name: 'Logo toko', exact: true }).count(), 0);
    assert.equal(await page.getByRole('dialog').locator('.receipt-company-header').getAttribute('data-position'), 'hidden');
    fixture({ operation: 'verify' });
    checks.push('Tanpa logo tetap mencetak identitas; snapshot invoice, stok/FIFO dan pembayaran identik PASS');
}
