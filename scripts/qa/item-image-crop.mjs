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
const { cropImageFile } = module.exports;
const image = { naturalWidth: 1600, naturalHeight: 1200 };
const rectangle = cropRectangle(1600, 1200, 1, 2, 50, 50);
const calls = [];
const canvas = {
    getContext: () => ({ drawImage: (...args) => calls.push(args) }),
    toBlob: (callback, type, quality) => {
        assert.equal(type, 'image/webp'); assert.equal(quality, 0.95);
        callback(new Blob(['crop'], { type }));
    },
};
globalThis.document = { createElement: (tag) => { assert.equal(tag, 'canvas'); return canvas; } };
const file = await cropImageFile(image, rectangle, 'camera.png');
assert.equal(file.name, 'camera-crop.webp'); assert.equal(file.type, 'image/webp');
assert.equal(canvas.width, 600); assert.equal(canvas.height, 600);
assert.deepEqual(calls[0], [image, 500, 300, 600, 600, 0, 0, 600, 600]);
canvas.toBlob = (callback) => callback(new Blob(['fallback'], { type: 'image/png' }));
assert.equal((await cropImageFile(image, rectangle, 'camera.jpg')).name, 'camera-crop.png');
canvas.toBlob = (callback) => callback(null);
await assert.rejects(cropImageFile(image, rectangle, 'camera.png'), /gagal diproses/);
canvas.toBlob = (callback) => callback(new Blob([new Uint8Array(2 * 1024 * 1024 + 1)], { type: 'image/webp' }));
await assert.rejects(cropImageFile(image, rectangle, 'camera.png'), /melebihi 2 MB/);
canvas.getContext = () => null;
await assert.rejects(cropImageFile(image, rectangle, 'camera.png'), /tidak tersedia/);
console.log('PASS crop: geometri, export file, fallback PNG, batas 2 MB dan kegagalan canvas.');
