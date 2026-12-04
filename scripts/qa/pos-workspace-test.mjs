import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync('resources/js/pages/sales/pos/lib/workspace.ts', 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const workspace = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);
const { initialPosContext } = workspace;
const main = { id: 'main', name: 'Gudang Utama Latihan' };
const retail = { id: 'retail', levelName: 'Eceran' };
assert.deepEqual(initialPosContext([main, { id: 'other', name: 'Cadangan' }], [retail, { id: 'trade', levelName: 'Grosir' }]), {
    warehouseId: 'main',
    customerId: 'retail',
});
assert.deepEqual(initialPosContext([], []), { warehouseId: '', customerId: '' });
assert.deepEqual(initialPosContext([main, { id: 'duplicate', name: 'Gudang Utama Kedua' }], [retail, retail]), { warehouseId: '', customerId: '' });
assert.deepEqual(initialPosContext([{ id: 'other', name: 'Bukan Gudang Utama' }], [{ id: 'trade', levelName: 'Grosir' }]), {
    warehouseId: '',
    customerId: '',
});
assert.equal('workspaceView' in workspace, false, 'Pemilih view lama tidak lagi diekspor.');
assert.equal('workspaceViewKey' in workspace, false);
const page = readFileSync('resources/js/pages/sales/pos/index.tsx', 'utf8');
assert.doesNotMatch(page, /Tampilan Klasik|Tampilan Visual|workspaceView|setView/);
assert.match(page, /data-pos-view="visual"/);
console.log('PASS: default unik/tidak tersedia/ambigu dan POS Visual tanpa pemilih/preferensi lama.');
