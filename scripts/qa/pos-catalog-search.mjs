import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const code = ts.transpileModule(readFileSync('resources/js/pages/sales/pos/hooks/use-catalog.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const timers = new Map();
const calls = [];
const refs = [];
let effect; let cleanup; let cursor; let nextId = 0;
const module = { exports: {} };
const policy = { exports: {} };
new Function('module', 'exports', ts.transpileModule(readFileSync('resources/js/pages/sales/pos/lib/catalog-search.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText)(policy, policy.exports);
const imports = {
    '../lib/catalog-search': policy.exports,
    react: {
        useEffect: (callback) => { effect = callback; },
        useState: () => [null, () => {}],
        useRef: (initial) => refs[cursor++] ??= { current: initial },
    },
    '../lib/request': { posRequest: (url, signal) => { calls.push({ url, signal }); return Promise.resolve({ items: [] }); } },
};
new Function('require', 'module', 'exports', 'setTimeout', 'clearTimeout', 'route', code)(
    (name) => imports[name] ?? require(name), module, module.exports,
    (fn, delay) => { timers.set(++nextId, { fn, delay }); return nextId; },
    (id) => timers.delete(id), () => '/pos/catalog',
);
const render = (query, warehouse = 'warehouse', page = 1) => {
    cleanup?.(); cursor = 0;
    module.exports.useCatalog(warehouse, 'customer', query, page, 0);
    cleanup = effect();
};
render('a');
assert.equal(timers.size, 0, 'Satu karakter tidak boleh menjadwalkan request.');
render('ab');
assert.equal(timers.size, 0);
render('abc');
assert.equal([...timers.values()][0].delay, 300);
render('abcd');
assert.equal(timers.size, 1, 'Burst mengetik hanya menyisakan satu timer.');
let timer = [...timers.values()][0]; timers.clear(); timer.fn();
await Promise.resolve();
assert.equal(calls.length, 1);
assert.equal(new URL(calls[0].url, 'https://pos.test').searchParams.get('search'), 'abcd');
render('abcde');
assert(calls[0].signal.aborted, 'Request usang dibatalkan.');
render('abcde', 'other');
assert.equal([...timers.values()][0].delay, 0, 'Pergantian konteks tidak menunggu debounce ketik.');
render('');
assert.equal([...timers.values()][0].delay, 0, 'Browse kosong tetap segera dimuat.');
render('abc', '');
assert.equal(timers.size, 0, 'Tanpa konteks tidak ada request.');
cleanup?.();
console.log('PASS katalog: minimum 3, debounce 300 ms, satu burst, abort, browse dan konteks.');
