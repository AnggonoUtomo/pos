import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const module = { exports: {} };
const code = ts.transpileModule(readFileSync('resources/js/pages/inventory/items/lib/image-crop.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
new Function('module', 'exports', code)(module, module.exports);
const { cropRectangle } = module.exports;
assert.deepEqual(cropRectangle(1600, 1200, 1, 1, 50, 50), { x: 200, y: 0, width: 1200, height: 1200 });
assert.deepEqual(cropRectangle(1600, 1200, 1, 2, 50, 50), { x: 500, y: 300, width: 600, height: 600 });
assert.deepEqual(cropRectangle(1600, 1200, 4 / 3, 1, 0, 0), { x: 0, y: 0, width: 1600, height: 1200 });
assert.deepEqual(cropRectangle(600, 1200, 1, 1, 50, 50), { x: 0, y: 300, width: 600, height: 600 });
for (const ratio of [1, 4 / 3, 3 / 4, 16 / 9]) {
    for (const zoom of [-1, 1, 2, 3, 99]) {
        for (const position of [-100, 0, 50, 100, 500]) {
            const rect = cropRectangle(1600, 1200, ratio, zoom, position, position);
            assert(rect.x >= 0 && rect.y >= 0 && rect.width > 0 && rect.height > 0);
            assert(rect.x + rect.width <= 1600.000001 && rect.y + rect.height <= 1200.000001);
            assert(Math.abs(rect.width / rect.height - ratio) < 0.000001);
        }
    }
}
assert.deepEqual(cropRectangle(1, 1, 1, 1, 50, 50), { x: 0, y: 0, width: 1, height: 1 });
for (const args of [[0, 100, 1], [100, -1, 1], [100, 100, 0], [NaN, 100, 1], [100, 100, Infinity]]) {
    assert.throws(() => cropRectangle(...args, 1, 50, 50), RangeError);
}
console.log('PASS crop: rasio, zoom, posisi, batas gambar dan input invalid.');
