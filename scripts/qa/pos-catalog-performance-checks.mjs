import assert from 'node:assert/strict';
import path from 'node:path';

export async function checkPosCatalogPerformance({ page, checks, artifacts, imageUrl, originalBytes }) {
    const catalog = page.locator('section[aria-label="Katalog barang"]');
    const idle = () => page.locator('section[aria-label="Katalog barang"][aria-busy="false"]').waitFor();
    const search = page.getByLabel('Cari barang', { exact: true });
    const camera = () => page.getByRole('article').filter({ hasText: 'Kamera IP 2MP' });
    const requests = []; const imageRequests = []; const aborted = [];
    await idle(); await camera().waitFor();
    await camera().getByRole('img', { name: 'Kamera IP 2MP', exact: true }).evaluate((image) => image.decode());
    const track = (request) => {
        const address = new URL(request.url());
        if (address.pathname === '/pos/catalog') requests.push({ query: address.searchParams.get('search'), at: Date.now() });
        if (request.url() === imageUrl) imageRequests.push(request.url());
    };
    page.on('request', track);
    await search.fill('a'); await page.waitForTimeout(450);
    await search.fill('ab'); await page.waitForTimeout(450);
    assert.equal(requests.length, 0, 'Satu/dua karakter tidak membuat request katalog.');
    const responseFor = (query) => page.waitForResponse((res) => new URL(res.url()).pathname === '/pos/catalog' && new URL(res.url()).searchParams.get('search') === query);
    const burst = responseFor('Kamera');
    const started = Date.now();
    await search.fill('Kam'); await search.pressSequentially('era', { delay: 20 });
    assert.equal((await burst).status(), 200); await idle();
    assert.equal(requests.length, 1, 'Satu burst menjadi satu pencarian server.');
    assert(requests[0].at - started >= 280, 'Debounce menunggu pengetikan.');
    const oldCard = await camera().elementHandle();
    const stableImages = imageRequests.length;
    const narrowed = responseFor('Kamera IP');
    await search.fill('Kamera IP');
    await page.waitForTimeout(100);
    assert(await oldCard.evaluate((node) => node.isConnected), 'Kartu tidak dibongkar selama debounce.');
    assert(await camera().getByRole('button', { name: 'Tambah Kamera IP 2MP', exact: true }).isDisabled());
    await narrowed; await idle();
    assert(await oldCard.evaluate((node) => node.isConnected), 'Hasil dengan ID sama mempertahankan kartu.');
    assert.equal(imageRequests.length, stableImages, 'Gambar yang sama tidak dimuat ulang untuk pengetikan.');

    const lag = async (route) => {
        if (new URL(route.request().url()).searchParams.get('search') === 'CCTV') await new Promise((resolve) => setTimeout(resolve, 800));
        await route.continue().catch(() => {});
    };
    page.on('requestfailed', (request) => { if (new URL(request.url()).pathname === '/pos/catalog') aborted.push(request.url()); });
    await page.route('**/pos/catalog?**', lag);
    const stale = page.waitForRequest((req) => new URL(req.url()).pathname === '/pos/catalog' && new URL(req.url()).searchParams.get('search') === 'CCTV');
    await search.fill('CCTV'); await stale;
    const latest = responseFor('Kamera');
    await search.fill('Kamera'); await latest; await idle();
    await page.waitForTimeout(900);
    assert(aborted.length > 0, 'Request usang dibatalkan.');
    assert((await catalog.getByRole('article').allTextContents()).every((text) => text.includes('Kamera')));
    await page.unroute('**/pos/catalog?**', lag);
    const browse = responseFor(''); await search.fill(''); await browse; await idle();

    const image = await page.request.get(imageUrl);
    assert.equal(image.status(), 200);
    assert.match(image.headers()['content-type'], /image\/webp/);
    const previewBytes = (await image.body()).length;
    assert(previewBytes < originalBytes);
    const size = await camera().getByRole('img', { name: 'Kamera IP 2MP', exact: true }).evaluate((img) => ({ width: img.naturalWidth, height: img.naturalHeight }));
    assert(size.width <= 640 && size.height <= 640);
    for (const [view, viewport] of [['Visual', { width: 1440, height: 900 }], ['Klasik', { width: 1024, height: 768 }]]) {
        await page.setViewportSize(viewport);
        await page.getByLabel(`Tampilan ${view}`, { exact: true }).click();
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        await page.screenshot({ path: path.join(artifacts, `catalog-performance-${view.toLowerCase()}.png`), fullPage: true });
    }
    page.off('request', track);
    checks.push(`Pencarian POS: 0 request untuk 1-2 karakter, 1 request/burst, debounce >=280 ms, abort/stale dan kartu/gambar stabil PASS`);
    checks.push(`Upload 1600x1200: original ${originalBytes} byte -> WebP ${size.width}x${size.height}, ${previewBytes} byte; Visual desktop/Klasik tablet PASS`);
}
