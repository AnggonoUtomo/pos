import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

const require = createRequire(import.meta.url);
function load(file, imports = {}) {
    const code = ts.transpileModule(readFileSync(file, 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    const module = { exports: {} };
    new Function('require', 'module', 'exports', code)((name) => imports[name] ?? require(name), module, module.exports);
    return module.exports;
}
const decimal = load('resources/js/lib/decimal-input.ts');
const types = load('resources/js/pages/inventory/stock/types.ts');
const wrapper = ({ children }) => React.createElement('div', null, children);
const componentNames = ['Dialog', 'DialogContent', 'DialogDescription', 'DialogFooter', 'DialogHeader', 'DialogTitle', 'Button', 'Label', 'Autocomplete'];
const components = Object.fromEntries(componentNames.map((name) => [name, wrapper]));
let data;
const { OpeningDialog } = load('resources/js/pages/inventory/stock/components/opening-dialog.tsx', {
    '@/components/input-error': { default: () => null, __esModule: true },
    ...Object.fromEntries(['button', 'dialog', 'label'].map((name) => [`@/components/ui/${name}`, components])),
    'lucide-react': Object.fromEntries(['LoaderCircle', 'Plus', 'Save', 'Trash2'].map((name) => [name, wrapper])),
    sonner: { toast: {} },
    '@/components/shared/autocomplete': components,
    '@/components/ui/input': { Input: (props) => React.createElement('input', props) },
    '@/lib/decimal-input': decimal,
    '../types': types,
    '@inertiajs/react': { useForm: (initial) => {
        data = initial;
        return { data: initial, errors: {}, processing: false };
    } },
});
const record = { warehouse_id: 'warehouse', lines: [{ item_id: 'item', unit_id: 'unit', quantity: '2.000000', unit_cost: '120000.000000' }] };
renderToStaticMarkup(React.createElement(OpeningDialog, { record, options: { items: [], units: [], warehouses: [] }, readOnly: false, onClose() {} }));
assert.equal(data.lines[0].quantity, '2', 'Edit tidak boleh menampilkan nol padding database.');
assert.equal(data.lines[0].unit_cost, '120.000');
for (const value of ['0.000001', '1.250000', '120000.000000', '99999999999999.999999']) {
    assert.equal(decimal.parseDecimalInput(decimal.formatDecimalInput(value)), value.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''));
    assert.equal(types.decimal(value), decimal.formatDecimalInput(value));
}
assert.equal(decimal.parseDecimalInput('1.234,567890'), '1234.567890');
assert.equal(decimal.parseDecimalInput('1.234.567,5'), '1234567.5');
assert.equal(decimal.parseDecimalInput('1.5'), null);
console.log('PASS stok: form edit Indonesia, grouping, pecahan enam desimal, presisi besar dan tampilan detail.');
