import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

const require = createRequire(import.meta.url);
let permissions = new Set();
let superSystem = false;
const can = (key) => superSystem || permissions.has(key);
const wrapper = (tag) => ({ children, isActive, 'aria-disabled': disabled }) =>
    React.createElement(tag, { 'data-active': isActive, 'aria-disabled': disabled }, children);
const sidebar = Object.fromEntries([
    ['SidebarGroup', 'section'], ['SidebarGroupLabel', 'h2'], ['SidebarMenu', 'ul'],
    ['SidebarMenuItem', 'li'], ['SidebarMenuButton', 'div'], ['SidebarMenuBadge', 'span'],
].map(([name, tag]) => [name, wrapper(tag)]));
const compiled = ts.transpileModule(readFileSync('resources/js/components/nav-main.tsx', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
}).outputText;
const module = { exports: {} };
const imports = {
    '@/components/ui/sidebar': sidebar,
    '@/hooks/use-permission': { usePermission: () => ({ can, canAny: (keys) => superSystem || keys.some(can) }) },
    '@/lib/utils': { cn: (...classes) => classes.filter(Boolean).join(' ') },
    '@inertiajs/react': { usePage: () => ({ url: '/dashboard' }), Link: ({ href, children }) => React.createElement('a', { href }, children) },
};
new Function('require', 'module', 'exports', compiled)((name) => imports[name] ?? require(name), module, module.exports);
const groups = [
    { title: 'Umum', items: [{ title: 'Dasbor', url: '/dashboard' }] },
    { title: 'Penjualan', items: [
        { title: 'Kasir', url: '/pos', permission: 'sales.create' },
        { title: 'Riwayat', url: '/sales/invoices', permission: ['sales.post', 'sales.view'] },
    ] },
    { title: 'Administrasi', items: [{ title: 'Akses rahasia', url: '/platform/identity', permission: 'identity.view' }] },
];
const render = (input = groups) => renderToStaticMarkup(React.createElement(module.exports.NavMain, { groups: input }));

let html = render();
assert(html.includes('Dasbor'));
assert(!html.includes('Kasir'), 'Menu tanpa permission harus hilang, bukan disabled.');
assert(!html.includes('Administrasi') && !html.includes('Penjualan'), 'Grup kosong harus hilang.');
permissions = new Set(['sales.create', 'sales.view']);
html = render();
assert(html.includes('href="/pos"') && html.includes('Riwayat'), 'Permission tunggal dan alternatif harus tampil.');
assert(!html.includes('Akses rahasia') && !html.includes('aria-disabled="true"'));
permissions.clear();
assert(!render().includes('Kasir'), 'Permission yang dicabut tidak boleh tersisa.');
superSystem = true;
html = render();
assert(html.includes('Kasir') && html.includes('Riwayat') && html.includes('Akses rahasia'), 'Bypass super-system tetap berlaku.');
html = render([{ title: 'Mendatang', items: [{ title: 'Segera', url: '', comingSoon: true }] }]);
assert(html.includes('Segera') && html.includes('aria-disabled="true"'), 'Coming-soon bukan penolakan permission.');
console.log('PASS sidebar: permission tunggal/alternatif, grup kosong, pencabutan akses, super-system dan coming-soon.');
