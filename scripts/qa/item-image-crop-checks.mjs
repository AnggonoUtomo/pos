import assert from 'node:assert/strict';

export async function prepareItemImageCrop({ page, shot, checks }) {
    const dialog = page.getByRole('dialog');
    const image = () => dialog.getByRole('img', { name: 'Kamera IP 2MP', exact: true });
    await image().evaluate((img) => img.decode());
    const initial = await image().getAttribute('src');
    const mutations = [];
    const track = (request) => {
        if (['POST', 'PUT', 'DELETE'].includes(request.method()) && new URL(request.url()).pathname.startsWith('/inventory/items')) mutations.push(request.url());
    };
    page.on('request', track);
    const open = async () => {
        await dialog.getByRole('button', { name: 'Potong gambar', exact: true }).click();
        await dialog.getByRole('img', { name: 'Pratinjau crop', exact: true }).waitFor();
        await dialog.getByRole('button', { name: 'Terapkan crop', exact: true }).waitFor();
    };
    await open();
    assert(await dialog.getByRole('button', { name: 'Simpan', exact: true }).isDisabled());
    await dialog.getByRole('radio', { name: 'Rasio 1:1', exact: true }).click();
    await dialog.getByRole('slider', { name: 'Zoom', exact: true }).press('End');
    assert.equal(await dialog.getByRole('slider', { name: 'Zoom', exact: true }).inputValue(), '3');
    await dialog.getByRole('button', { name: 'Batal crop', exact: true }).click();
    assert.equal(await image().getAttribute('src'), initial);
    assert.equal(await dialog.getByLabel('Nama barang', { exact: true }).inputValue(), 'Kamera IP 2MP');
    assert(await dialog.getByRole('button', { name: 'Simpan', exact: true }).isEnabled());

    await open();
    await dialog.getByRole('radio', { name: 'Rasio 3:4', exact: true }).click();
    let canvas = dialog.getByRole('img', { name: 'Pratinjau crop', exact: true });
    const portrait = await canvas.boundingBox(); assert(Math.abs(portrait.width / portrait.height - 0.75) < 0.01);
    await dialog.getByRole('radio', { name: 'Rasio 1:1', exact: true }).click();
    const zoom = dialog.getByRole('slider', { name: 'Zoom', exact: true });
    await zoom.press('Home');
    for (let i = 0; i < 10; i++) await zoom.press('ArrowRight');
    assert.equal(await zoom.inputValue(), '2');
    await canvas.scrollIntoViewIfNeeded();
    const bounds = await canvas.boundingBox();
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    await page.mouse.down();
    await page.mouse.move(bounds.x + bounds.width / 2 + 35, bounds.y + bounds.height / 2 + 20, { steps: 5 });
    await page.mouse.up();
    assert(Number(await dialog.getByRole('slider', { name: 'Posisi horizontal', exact: true }).inputValue()) < 50);
    assert(Number(await dialog.getByRole('slider', { name: 'Posisi vertikal', exact: true }).inputValue()) < 50);
    await dialog.getByRole('button', { name: 'Atur ulang crop', exact: true }).click();
    assert.equal(await zoom.inputValue(), '1');
    assert.equal(await dialog.getByRole('slider', { name: 'Posisi horizontal', exact: true }).inputValue(), '50');
    for (let i = 0; i < 10; i++) await zoom.press('ArrowRight');
    const pixels = await canvas.evaluate((node) => Array.from(node.getContext('2d').getImageData(node.width / 2, node.height / 2, 1, 1).data));
    assert.deepEqual(pixels, [40, 110, 120, 255], 'Preview berisi pixel gambar sumber, bukan canvas kosong.');
    await canvas.scrollIntoViewIfNeeded(); await shot('crop-desktop');
    await page.setViewportSize({ width: 1024, height: 768 });
    await canvas.scrollIntoViewIfNeeded(); await shot('crop-tablet');
    const tabletBounds = await canvas.boundingBox();
    assert(tabletBounds.width > 150 && tabletBounds.x >= 0 && tabletBounds.x + tabletBounds.width <= 1024);
    await zoom.press('Control+Enter');
    await page.waitForTimeout(150);
    assert.equal(mutations.length, 0, 'Crop dan Ctrl+Enter tidak mengirim form barang.');
    await dialog.getByRole('button', { name: 'Terapkan crop', exact: true }).click();
    await page.getByRole('region', { name: 'Crop gambar barang', exact: true }).waitFor({ state: 'hidden' });
    assert.notEqual(await image().getAttribute('src'), initial);
    await image().evaluate((img) => img.decode());
    const dimensions = await image().evaluate((img) => [img.naturalWidth, img.naturalHeight]);
    assert.deepEqual(dimensions, [600, 600]);
    assert.equal(mutations.length, 0, 'Terapkan crop hanya mengganti file lokal.');
    // Crop ulang tetap memakai sumber yang dipilih, bukan hasil crop sebelumnya.
    await open();
    await dialog.getByRole('radio', { name: 'Rasio Asli', exact: true }).waitFor();
    canvas = dialog.getByRole('img', { name: 'Pratinjau crop', exact: true });
    const originalRatio = await canvas.boundingBox();
    assert(Math.abs(originalRatio.width / originalRatio.height - 4 / 3) < 0.01);
    await dialog.getByRole('button', { name: 'Batal crop', exact: true }).click();
    await page.setViewportSize({ width: 1440, height: 1000 });
    page.off('request', track);
    checks.push('Crop: rasio, zoom keyboard, drag, reset/cancel, pixel preview, no auto-submit, source retained, desktop/tablet PASS');
}

export async function verifySavedCrop({ page, imageUrl, checks }) {
    const response = await page.request.get(imageUrl);
    assert.equal(response.status(), 200);
    assert.match(response.headers()['content-type'], /image\/webp/);
    const photo = page.locator('tbody tr').filter({ hasText: 'Kamera IP 2MP' }).getByRole('img', { name: 'Kamera IP 2MP', exact: true });
    await photo.evaluate((img) => img.decode());
    assert.deepEqual(await photo.evaluate((img) => [img.naturalWidth, img.naturalHeight]), [600, 600]);
    checks.push(`Crop tersimpan/reload dengan rasio 1:1, preview WebP 600x600 (${(await response.body()).length} byte), no upscale PASS`);
}
