import assert from 'node:assert/strict';

export async function checkDashboardPeriods({ page, makeContext, login, checks, shot, url }) {
    if (process.env.QA_DASHBOARD_ACCESS_ONLY === '1') {
        await checkDashboardAccess({ makeContext, login, checks });
        return;
    }
    await page.goto(`${url}/dashboard`);
    const section = page.getByRole('region', { name: 'Ringkasan operasional dan periode penjualan' });
    const labels = ['Penjualan hari ini', 'Penjualan minggu ini', 'Penjualan bulan ini'];
    for (const label of labels) {
        await section.getByRole('heading', { name: label, exact: true }).waitFor();
        const card = section.locator('.dashboard-metric').filter({ has: page.getByRole('heading', { name: label, exact: true }) });
        assert.match(await card.innerText(), /Rp\s*[\d.]+(?:,\d+)?/);
        assert.match(await card.innerText(), /nota lunas/);
        assert.match(await card.innerText(), /sebelum retur/);
        assert(await card.evaluate((node) => getComputedStyle(node).getPropertyValue('--metric-color').trim().length > 0));
    }
    const totals = await section.locator('.dashboard-metric p.text-2xl').allTextContents();
    const reload = page.waitForResponse((response) => response.request().headers()['x-inertia'] === 'true' && new URL(response.url()).pathname === '/dashboard');
    await page.getByRole('button', { name: 'Muat ulang ringkasan', exact: true }).click();
    const data = await (await reload).json();
    assert(data.props.summary.sales_periods.week.from);
    assert(data.props.summary.sales_periods.month.to);
    assert.deepEqual(await section.locator('.dashboard-metric p.text-2xl').allTextContents(), totals);
    checks.push('Daily/weekly/monthly real props, IDR, ranges, card tones and manual refresh PASS');

    const avatar = page.locator('header[data-scrolled] .bg-primary-solid').first();
    const selectAppearance = async (name) => {
        await page.getByRole('button', { name: 'Tema', exact: true }).click();
        await page.getByRole('menuitem', { name, exact: true }).click();
    };
    const selectAccent = async (name) => {
        await page.getByRole('button', { name: 'Tema', exact: true }).click();
        await page.getByRole('button', { name, exact: true }).click();
        await page.keyboard.press('Escape');
    };
    const avatarColor = async () => avatar.evaluate((node) => {
        const sample = document.createElement('span');
        sample.style.backgroundColor = 'var(--primary-solid)';
        sample.style.color = 'var(--primary-solid-foreground)';
        document.body.append(sample);
        const actual = getComputedStyle(node);
        const expected = getComputedStyle(sample);
        const result = { background: actual.backgroundColor, expected: expected.backgroundColor, foreground: actual.color, expectedForeground: expected.color };
        sample.remove();
        return result;
    });
    const verifyAvatar = async () => {
        const color = await avatarColor();
        assert.equal(color.background, color.expected);
        assert.equal(color.foreground, color.expectedForeground);
        return color.background;
    };
    await selectAppearance('Light');
    await selectAccent('Forest');
    const forest = await verifyAvatar();
    await shot('dashboard-periods-desktop-forest');
    await selectAccent('Ruby');
    assert.notEqual(await verifyAvatar(), forest);
    await selectAppearance('Dark');
    await page.setViewportSize({ width: 1024, height: 768 });
    await verifyAvatar();
    await shot('dashboard-periods-tablet-dark-ruby');
    const bounds = await section.locator('.dashboard-metric').evaluateAll((nodes) => nodes.map((node) => ({ width: node.clientWidth, scroll: node.scrollWidth })));
    assert(bounds.every((box) => box.scroll <= box.width));
    await page.reload();
    await section.waitFor();
    await verifyAvatar();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'ruby');
    checks.push('Desktop/tablet, Light/Dark avatar matches live accent, changes Forest/Ruby and persists on reload; no card overflow PASS');

    await checkDashboardAccess({ makeContext, login, checks });
}

async function checkDashboardAccess({ makeContext, login, checks }) {
    const viewerContext = await makeContext({ width: 1024, height: 768 });
    const viewer = await viewerContext.newPage();
    try {
        await login(viewer, 'viewer');
        assert.equal(await viewer.getByRole('heading', { name: 'Penjualan minggu ini', exact: true }).count(), 0);
        assert.equal(await viewer.getByRole('heading', { name: 'Penjualan bulan ini', exact: true }).count(), 0);
        await viewer.getByText('Ringkasan toko memerlukan izin Laporan Operasional.', { exact: true }).waitFor();
        checks.push('Without reporting permission no weekly/monthly summary UI PASS');
    } finally {
        await viewerContext.close();
    }
}
