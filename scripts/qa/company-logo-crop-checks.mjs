import assert from 'node:assert/strict';

export async function prepareLogoCrop({ page, shot, checks }) {
    const preview = page.getByTestId('company-logo-preview').locator('img');
    await preview.evaluate((img) => img.decode());
    const initial = await preview.getAttribute('src');
    const mutations = [];
    const track = (request) => {
        if (['POST', 'PUT', 'DELETE'].includes(request.method()) && new URL(request.url()).pathname === '/platform/company-settings')
            mutations.push(request.method());
    };
    page.on('request', track);
    const open = async () => {
        await page.getByRole('button', { name: 'Potong logo', exact: true }).click();
        await page.getByRole('img', { name: 'Pratinjau crop', exact: true }).waitFor();
    };
    await open();
    assert(await page.getByRole('button', { name: 'Simpan pengaturan', exact: true }).isDisabled());
    assert(await page.getByLabel('File logo', { exact: true }).isDisabled());
    await page.getByRole('slider', { name: 'Zoom', exact: true }).press('End');
    await page.getByRole('button', { name: 'Batal crop', exact: true }).click();
    assert.equal(await preview.getAttribute('src'), initial);
    await open();
    await page.getByRole('radio', { name: 'Rasio 1:1', exact: true }).click();
    const zoom = page.getByRole('slider', { name: 'Zoom', exact: true });
    for (let i = 0; i < 10; i++) await zoom.press('ArrowRight');
    assert.equal(await zoom.inputValue(), '2');
    await page.getByRole('slider', { name: 'Posisi horizontal', exact: true }).press('Home');
    await page.getByRole('button', { name: 'Atur ulang crop', exact: true }).click();
    assert.equal(await zoom.inputValue(), '1');
    assert.equal(await page.getByRole('slider', { name: 'Posisi horizontal', exact: true }).inputValue(), '50');
    const canvas = page.getByRole('img', { name: 'Pratinjau crop', exact: true });
    assert.equal(await canvas.evaluate((node) => node.getContext('2d').getImageData(1, 1, 1, 1).data[3]), 255);
    await canvas.scrollIntoViewIfNeeded();
    await shot('logo-crop-desktop');
    await page.setViewportSize({ width: 1024, height: 768 });
    await canvas.scrollIntoViewIfNeeded();
    await shot('logo-crop-tablet');
    const region = page.getByRole('region', { name: 'Crop logo', exact: true });
    assert(await region.evaluate((node) => node.scrollWidth <= node.clientWidth), 'Crop tidak overflow panel logo.');
    await zoom.press('Control+Enter');
    await page.waitForTimeout(150);
    assert.deepEqual(mutations, [], 'Crop dan Ctrl+Enter tidak mengirim pengaturan.');
    await page.getByRole('button', { name: 'Terapkan crop', exact: true }).click();
    await region.waitFor({ state: 'hidden' });
    await preview.evaluate((img) => img.decode());
    assert.deepEqual(await preview.evaluate((img) => [img.naturalWidth, img.naturalHeight]), [400, 400]);
    assert.deepEqual(mutations, [], 'Terapkan crop hanya memperbarui file lokal.');
    assert(await page.getByRole('button', { name: 'Simpan pengaturan', exact: true }).isEnabled());
    await open();
    const source = await canvas.boundingBox();
    assert(Math.abs(source.width / source.height - 2) < 0.02, 'Crop ulang memakai sumber asli.');
    await page.getByRole('button', { name: 'Batal crop', exact: true }).click();
    await page.setViewportSize({ width: 1440, height: 1000 });
    page.off('request', track);
    checks.push('Crop logo: preview pixel, rasio/zoom/reset/cancel, source asli, no auto-submit dan desktop/tablet PASS');
}

export async function verifyLogoCrop({ page, checks }) {
    await page.reload();
    const preview = page.getByTestId('company-logo-preview').locator('img');
    await preview.evaluate((img) => img.decode());
    assert.deepEqual(await preview.evaluate((img) => [img.naturalWidth, img.naturalHeight]), [400, 400]);
    const response = await page.request.get(await preview.getAttribute('src'));
    assert.match(response.headers()['content-type'], /image\/webp/);
    const header = page.locator('[data-sidebar="header"]');
    assert.equal(await header.evaluate((node) => getComputedStyle(node).borderBottomWidth), '1px');
    checks.push('Crop tersimpan/reload WebP 400x400 dan pemisah area logo sidebar PASS');
}

export async function checkItemCropMount({ page, checks, png }) {
    await page.goto(new URL('/inventory/items', page.url()).href);
    await page.getByRole('button', { name: 'Tambah barang', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Gambar utama', { exact: true }).setInputFiles({ name: 'item.png', mimeType: 'image/png', buffer: png });
    await dialog.getByRole('button', { name: 'Potong gambar', exact: true }).click();
    const canvas = dialog.getByRole('img', { name: 'Pratinjau crop', exact: true });
    await canvas.waitFor();
    assert.equal(await canvas.evaluate((node) => node.getContext('2d').getImageData(1, 1, 1, 1).data[3]), 255);
    await dialog.getByRole('button', { name: 'Batal crop', exact: true }).click();
    await dialog.getByRole('button', { name: 'Batal', exact: true }).click();
    checks.push('Barang memakai crop shared dan batal tanpa menyimpan master PASS');
}
