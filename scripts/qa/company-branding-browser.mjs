import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
assert(process.env.QA_PLAYWRIGHT_MODULE, 'Gunakan Playwright existing.');
const { chromium } = createRequire(import.meta.url)(process.env.QA_PLAYWRIGHT_MODULE);
const continuation = process.env.QA_BRANDING_CONTINUE;
const layoutOnly = process.env.QA_BRANDING_LAYOUT_ONLY === '1';
const receiptMode = process.env.QA_RECEIPT_BRANDING === '1';
const dashboardMode = process.env.QA_DASHBOARD_PERIODS === '1';
assert(!continuation || /^[a-f0-9]{16}$/.test(continuation), 'ID resume tidak valid.');
const id = continuation ?? randomBytes(8).toString('hex');
const artifacts = path.join(root, 'storage/framework/testing', `company-branding-${id}`);
const database = path.join(root, 'storage/framework/testing', `parties-browser-${id}.sqlite`);
await mkdir(path.join(artifacts, 'framework/views'), { recursive: true });
await mkdir(path.join(artifacts, 'framework/cache'), { recursive: true });
if (!continuation) await writeFile(database, '');
const port = await new Promise((resolve, reject) => {
    const socket = createServer();
    socket.once('error', reject);
    socket.listen(0, '127.0.0.1', () => {
        const value = socket.address().port;
        socket.close(() => resolve(value));
    });
});
const url = `http://127.0.0.1:${port}`;
const env = {
    ...process.env,
    APP_ENV: 'testing',
    APP_DEBUG: 'false',
    APP_URL: url,
    APP_KEY: `base64:${randomBytes(32).toString('base64')}`,
    APP_CONFIG_CACHE: path.join(artifacts, 'config.php'),
    APP_ROUTES_CACHE: path.join(artifacts, 'routes.php'),
    LARAVEL_STORAGE_PATH: artifacts,
    DB_CONNECTION: 'sqlite',
    DB_DATABASE: database,
    CACHE_STORE: 'array',
    SESSION_DRIVER: 'database',
    SESSION_COOKIE: `branding_qa_${id}`,
    SESSION_DOMAIN: 'null',
    SESSION_SECURE_COOKIE: 'false',
    MAIL_MAILER: 'array',
    BCRYPT_ROUNDS: '4',
};
const password = randomBytes(32).toString('hex');
const fixture = spawnSync('php', [continuation ? 'tests/Browser/company-branding-resume.php' : 'tests/Browser/parties-fixture.php'], {
    cwd: root,
    env,
    input: JSON.stringify({ password, company_branding: true }),
    encoding: 'utf8',
    windowsHide: true,
});
assert.equal(fixture.status, 0, fixture.stderr);
const receiptFixture = (input) => {
    const result = spawnSync('php', ['tests/Browser/receipt-branding-fixture.php'], {
        cwd: root,
        env,
        input: JSON.stringify(input),
        encoding: 'utf8',
        windowsHide: true,
    });
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
};
const receiptState = receiptMode ? receiptFixture({ operation: 'seed' }) : null;
const server = spawn('php', ['-S', `127.0.0.1:${port}`, path.join(root, 'vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php')], {
    cwd: path.join(root, 'public'),
    env,
    stdio: 'ignore',
    windowsHide: true,
});
const checks = continuation ? JSON.parse(await readFile(path.join(artifacts, 'report.json'), 'utf8')).checks : [];
const errors = [];
let browser;
let page;
try {
    for (let i = 0; i < 80; i++) {
        try {
            if ((await fetch(`${url}/login`, { signal: AbortSignal.timeout(3000) })).ok) break;
        } catch {
            /* Await isolated server. */
        }
        await new Promise((resolve) => setTimeout(resolve, 250));
    }
    browser = await chromium.launch({ headless: true, channel: 'chrome' });
    const makeContext = async (viewport = { width: 1440, height: 1000 }) => {
        const context = await browser.newContext({ viewport });
        await context.route('https://fonts.bunny.net/**', (route) => route.fulfill({ contentType: 'text/css', body: '' }));
        return context;
    };
    const context = await makeContext();
    page = await context.newPage();
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
    });
    const login = async (target, role) => {
        await target.goto(`${url}/login`);
        assert.match(await target.title(), /Saka POS/);
        await target.getByLabel('Email address').fill(`qa-${role}@example.test`);
        await target.getByLabel('Password', { exact: true }).fill(password);
        await target.getByRole('button', { name: 'Log in', exact: true }).click();
        await target.waitForURL('**/dashboard');
    };
    const shot = async (name, target = page) => {
        assert(await target.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: overflow`);
        await target.screenshot({ path: path.join(artifacts, `${name}.png`), fullPage: true, animations: 'disabled' });
    };
    const uploadFixture = spawnSync(
        'php',
        [
            '-r',
            '$im=imagecreatetruecolor(800,400);imagefill($im,0,0,imagecolorallocate($im,235,250,249));imagefilledrectangle($im,80,80,300,320,imagecolorallocate($im,10,110,100));imagestring($im,5,340,195,"SAKA QA",imagecolorallocate($im,25,45,45));imagepng($im);',
        ],
        { cwd: root, windowsHide: true },
    );
    assert.equal(uploadFixture.status, 0);
    const upload = async (name = 'logo.png') =>
        page.getByLabel('File logo', { exact: true }).setInputFiles({ name, mimeType: 'image/png', buffer: uploadFixture.stdout });
    const preview = () => page.getByTestId('company-logo-preview').locator('img');
    const sidebar = () => page.locator('[data-sidebar="header"] img[alt="Saka POS"]');
    const save = async () => {
        const response = page.waitForResponse(
            (res) => ['POST', 'PUT'].includes(res.request().method()) && new URL(res.url()).pathname === '/platform/company-settings',
        );
        await page.getByRole('button', { name: 'Simpan pengaturan', exact: true }).click();
        assert.equal((await response).status(), 303);
        await page.getByText('Pengaturan tersimpan', { exact: true }).waitFor();
    };
    await login(page, 'manager');
    await page.goto(`${url}/platform/company-settings`);
    let second;
    const guestContext = await makeContext({ width: 1024, height: 768 });
    const guest = await guestContext.newPage();
    guest.on('pageerror', (error) => errors.push(error.message));
    if (dashboardMode) {
        const { checkDashboardPeriods } = await import('./dashboard-period-checks.mjs');
        await checkDashboardPeriods({ page, makeContext, login, checks, shot, url });
    } else if (receiptMode) {
        const { checkReceiptBranding } = await import('./receipt-branding-checks.mjs');
        await checkReceiptBranding({ page, upload, checks, shot, fixture: receiptFixture, state: receiptState, context, errors });
    } else if (layoutOnly) {
        if (process.env.QA_BRANDING_LAYOUT_TAIL !== '1') {
            await page.getByLabel('Nama toko', { exact: true }).fill('Toko CCTV QA');
            await upload();
            if (process.env.QA_BRANDING_CROP === '1') {
                const { prepareLogoCrop } = await import('./company-logo-crop-checks.mjs');
                await prepareLogoCrop({ page, shot, checks });
            }
            await save();
            if (process.env.QA_BRANDING_CROP === '1') {
                const { verifyLogoCrop } = await import('./company-logo-crop-checks.mjs');
                await verifyLogoCrop({ page, checks });
            }
        }
        const checkBrand = async (target, container, minWidth, minHeight, caption = 'Saka POS') => {
            const logo = container.locator('img[alt="Saka POS"]');
            await logo.evaluate((img) => img.decode());
            let box;
            let name;
            for (let i = 0; i < 40; i++) {
                box = await logo.boundingBox();
                name = await container.getByText(caption, { exact: true }).boundingBox();
                if (box.width >= minWidth && box.height >= minHeight && name && name.y >= box.y + box.height) break;
                await target.waitForTimeout(50);
            }
            assert(box.width >= minWidth && box.height >= minHeight, 'Ukuran logo jelas');
            assert(name.y >= box.y + box.height, 'Nama di bawah logo');
            assert.equal(await logo.evaluate((img) => getComputedStyle(img).backgroundColor), 'rgba(0, 0, 0, 0)');
            assert.equal(
                await container
                    .locator('a')
                    .first()
                    .evaluate((link) => getComputedStyle(link).backgroundColor),
                'rgba(0, 0, 0, 0)',
            );
            assert(await target.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        };
        const header = page.locator('[data-sidebar="header"]');
        await checkBrand(page, header, 150, 80, 'Point Of Sales');
        await shot('brand-sidebar-expanded');
        await page.getByRole('button', { name: 'Toggle Sidebar', exact: true }).first().click();
        await sidebar().evaluate((img) => img.decode());
        const collapsed = await sidebar().boundingBox();
        assert(collapsed.width >= 38 && collapsed.height >= 38);
        await shot('brand-sidebar-collapsed');
        await guest.goto(`${url}/login`);
        await checkBrand(guest, guest.locator('body'), 190, 96);
        await shot('brand-login-tablet', guest);
        await guest.setViewportSize({ width: 1440, height: 1000 });
        await shot('brand-login-desktop', guest);
        await page.setViewportSize({ width: 1024, height: 768 });
        await page.getByRole('button', { name: 'Toggle Sidebar', exact: true }).first().click();
        await checkBrand(page, header, 150, 80, 'Point Of Sales');
        await shot('brand-sidebar-tablet');
        checks.push('Logo besar transparan; nama di bawah; sidebar expanded/collapsed dan login desktop/tablet PASS');
        if (process.env.QA_BRANDING_CROP === '1') {
            const { checkItemCropMount } = await import('./company-logo-crop-checks.mjs');
            await checkItemCropMount({ page, checks, png: uploadFixture.stdout });
        }
    } else {
        if (!continuation) {
            await page.getByLabel('Nama toko', { exact: true }).fill('Toko CCTV QA');
            await page.getByLabel('Alamat', { exact: true }).fill('Alamat latihan QA');
            await page.getByLabel('Telepon', { exact: true }).fill('021-0000000');
            await page.getByLabel('Catatan struk', { exact: true }).fill('Terima kasih QA');
            await page
                .getByLabel('File logo', { exact: true })
                .setInputFiles({ name: 'invalid.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg/>') });
            await page.locator('aside[aria-label="Logo toko"]').getByText('Pilih JPG, PNG atau WebP maksimal 2 MB.', { exact: true }).waitFor();
            await upload();
            await preview().evaluate((img) => img.decode());
            assert.match(await preview().getAttribute('src'), /^blob:/);
            await save();
            const first = await preview().getAttribute('src');
            assert.match(first, /\/branding\/logo\//);
            await sidebar().evaluate((img) => img.decode());
            assert.equal(await sidebar().getAttribute('src'), first);
            const binary = await page.request.get(first);
            assert.equal(binary.status(), 200);
            assert.match(binary.headers()['content-type'], /image\/webp/);
            assert.deepEqual(await preview().evaluate((img) => [img.naturalWidth, img.naturalHeight]), [512, 256]);
            await page.reload();
            await preview().evaluate((img) => img.decode());
            assert.equal(await preview().getAttribute('src'), first);
            await shot('settings-desktop');
            await page.getByRole('button', { name: 'Toggle Sidebar', exact: true }).first().click();
            assert(await sidebar().isVisible());
            await shot('settings-sidebar-collapsed');
            checks.push('Validasi SVG, preview lokal, upload/simpan/reload WebP 512x256, sidebar expanded/collapsed PASS');
            await guest.goto(`${url}/login`);
            await guest.getByRole('img', { name: 'Saka POS', exact: true }).evaluate((img) => img.decode());
            assert.equal(await guest.getByRole('img', { name: 'Saka POS', exact: true }).getAttribute('src'), first);
            await shot('login-logo', guest);
            checks.push('Login guest memakai logo sama dan title Saka POS PASS');
            await page.getByRole('button', { name: 'Hapus logo', exact: true }).click();
            await page.getByRole('button', { name: 'Batalkan perubahan logo', exact: true }).click();
            assert.equal(await preview().getAttribute('src'), first);
            await upload('replacement.png');
            await save();
            second = await preview().getAttribute('src');
            assert.notEqual(second, first);
            assert.equal((await page.request.get(first)).status(), 404);
            await page.addInitScript(() => localStorage.setItem('appearance', 'dark'));
            await page.setViewportSize({ width: 1024, height: 768 });
            await page.reload();
            await preview().evaluate((img) => img.decode());
            await shot('settings-dark-tablet');
            checks.push('Replace/undo, old URL 404 dan dark tablet PASS');
        } else {
            await preview().evaluate((img) => img.decode());
            second = await preview().getAttribute('src');
            await guest.goto(`${url}/login`);
            checks.push('Resume fixture sama; hasil upload/login/sidebar sebelumnya dipakai kembali.');
        }
        const viewerContext = await makeContext({ width: 1024, height: 768 });
        const viewer = await viewerContext.newPage();
        viewer.on('pageerror', (error) => errors.push(error.message));
        await login(viewer, 'viewer');
        await viewer.goto(`${url}/platform/company-settings`);
        assert(await viewer.getByLabel('Nama toko', { exact: true }).isDisabled());
        assert(await viewer.getByLabel('File logo', { exact: true }).isDisabled());
        assert.equal(await viewer.getByRole('button', { name: 'Simpan pengaturan', exact: true }).count(), 0);
        assert.equal(
            (await viewer.request.put(`${url}/platform/company-settings`, { data: { name: 'Tidak boleh', version: 2, remove_logo: true } })).status(),
            419,
        );
        await shot('settings-readonly-tablet', viewer);
        checks.push('View-only UI disabled; request tanpa CSRF ditolak 419. Permission 403 terverifikasi oleh feature test PASS');
        await page.getByRole('button', { name: 'Hapus logo', exact: true }).click();
        await save();
        assert.equal(await preview().count(), 0);
        assert.equal(await sidebar().count(), 0);
        assert.equal((await page.request.get(second)).status(), 404);
        await guest.reload();
        assert.equal(await guest.getByRole('img', { name: 'Saka POS', exact: true }).evaluate((node) => node.tagName.toLowerCase()), 'svg');
        checks.push('Hapus tersimpan dan fallback ikon login/sidebar PASS');
    }
    assert.deepEqual(errors, []);
    await writeFile(path.join(artifacts, 'report.json'), JSON.stringify({ status: 'PASS', checks, errors }, null, 2));
    console.log(JSON.stringify({ status: 'PASS', checks, artifacts }, null, 2));
} catch (error) {
    if (page) await page.screenshot({ path: path.join(artifacts, 'failure.png'), fullPage: true }).catch(() => {});
    await writeFile(path.join(artifacts, 'report.json'), JSON.stringify({ status: 'FAIL', checks, errors, error: error.message }, null, 2));
    throw error;
} finally {
    if (browser) await browser.close();
    server.kill();
    await new Promise((resolve) => {
        if (server.exitCode !== null) resolve();
        else server.once('exit', resolve);
    });
}
