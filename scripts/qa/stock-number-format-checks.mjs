import assert from 'node:assert/strict';

export async function checkStockNumberFormat({ page, url, shot, checks }) {
    await page.goto(`${url}/inventory/stock`);
    await page.getByRole('button', { name: 'Tambah stok awal', exact: true }).click();
    const dialog = page.getByRole('dialog');
    for (const label of ['Gudang', 'Barang 1', 'Satuan 1']) {
        await page.getByLabel(label, { exact: true }).click();
        await page.getByRole('option').first().click();
    }
    const quantity = page.getByLabel('Kuantitas 1', { exact: true });
    const cost = page.getByLabel('Harga pokok 1', { exact: true });
    const save = async (method, expectedQuantity, expectedCost) => {
        const response = page.waitForResponse((res) => res.request().method() === method && new URL(res.url()).pathname.includes('/inventory/stock/openings'));
        await dialog.getByRole('button', { name: 'Simpan draft', exact: true }).click();
        const result = await response;
        const input = result.request().postDataJSON();
        assert.equal(input.lines[0].quantity, expectedQuantity);
        assert.equal(input.lines[0].unit_cost, expectedCost);
        await dialog.waitFor({ state: 'hidden' });
        await page.locator('section[aria-busy="false"]').waitFor();
    };
    await quantity.fill('2');
    await cost.fill('120.000');
    await save('POST', '2', '120000');
    const edit = page.getByRole('button', { name: /^Edit SA-/ }).first();
    const number = (await edit.getAttribute('aria-label')).slice(5);
    await edit.click();
    assert.equal(await quantity.inputValue(), '2');
    assert.equal(await cost.inputValue(), '120.000');
    await shot('stock-numbers-edit-desktop');
    await quantity.fill('1.5');
    await dialog.getByRole('button', { name: 'Simpan draft', exact: true }).click();
    await dialog.getByText('Gunakan angka Indonesia, misalnya 2 atau 1,5; maksimal enam desimal.', { exact: true }).waitFor();
    await quantity.fill('1,25');
    await cost.fill('120.000,5');
    await save('PUT', '1.25', '120000.5');
    await page.reload();
    await page.getByRole('button', { name: `Edit ${number}`, exact: true }).click();
    assert.equal(await quantity.inputValue(), '1,25');
    assert.equal(await cost.inputValue(), '120.000,5');
    checks.push('Tambah/edit/reload: kuantitas dan harga pokok tidak berubah; format invalid ditolak PASS');
    await page.setViewportSize({ width: 1024, height: 768 });
    await shot('stock-numbers-edit-tablet');
    await dialog.getByRole('button', { name: 'Batal', exact: true }).click();
    await dialog.waitFor({ state: 'hidden' });
    await page.getByRole('button', { name: `Detail ${number}`, exact: true }).click();
    await dialog.getByRole('cell', { name: '1,25', exact: true }).waitFor();
    await dialog.getByRole('cell', { name: 'Rp 120.000,5', exact: true }).waitFor();
    await dialog.getByRole('cell', { name: 'Rp 150.000,625', exact: true }).waitFor();
    await shot('stock-numbers-detail-tablet');
    await dialog.getByRole('button', { name: 'Tutup', exact: true }).click();
    await dialog.waitFor({ state: 'hidden' });
    for (const name of ['Saldo stok', 'Kartu stok']) {
        await page.getByRole('button', { name, exact: true }).click();
        await page.locator('section[aria-busy="false"]').waitFor();
        assert(!/\d\.0{6}(?:\s|$)/.test(await page.locator('table tbody').innerText()));
    }
    checks.push('Format stok Indonesia: tambah, edit, invalid, canonical payload, reload, detail, saldo/kartu stok desktop/tablet PASS; tanpa posting');
}
