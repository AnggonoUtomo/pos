# Tasks: Application UI Baseline

## Koreksi Sidebar, 4 Desember 2026

- [x] Baca aturan project dan petakan komponen sidebar/permission bersama.
- [x] Scope sesuai masukan user: scrollbar tipis dan menu tanpa akses hidden;
  backend, role database, transaksi serta installer tidak berubah.
- [x] Increment koreksi: tampilkan scrollbar tipis dan filter menu/grup.
  - Acceptance: hanya menu berizin tampil; permission tunggal/alternatif dan
    super-system tetap benar, grup kosong hilang, scroll/tooltip tetap bekerja.
  - Verification: regresi render NavMain, lint, typecheck, build dan browser
    desktop/tablet expanded/collapsed; tanpa mengulang QA transaksi.
- [x] Perbarui panduan dan catat hasil verifikasi, lalu commit.

Hasil koreksi:

- Regresi `node scripts/qa/sidebar-navigation.mjs`: FAIL sebelum perbaikan,
  PASS sesudahnya untuk permission tunggal/alternatif, grup kosong, pencabutan
  akses, super-system dan coming-soon. Menu coming-soon tetap disabled;
  menu yang ditolak permission tidak dirender.
- ESLint tiga file TSX/guide yang berubah, `npx tsc --noEmit`, `npm run build`
  (2.975 module), `node scripts/qa/page-guides.mjs` (34 halaman) dan
  `git diff --check`: PASS. Tidak ada perubahan schema/backend.
- Discovery Chrome DevTools MCP: namespace tidak tersedia; executable existing
  dari `bin.chrome-devtools-mcp` dicoba via stdio terisolasi, tetapi `new_page`
  gagal. Status MCP **BLOCKED**, tidak disamakan dengan PASS.
- Fallback Chrome/Playwright existing: PASS pada desktop 1440x768 dan tablet
  1024x768; scrollbar thin, scroll expanded/collapsed, retensi posisi setelah
  navigasi Inertia, tooltip, super-system, kasir dan akun tanpa permission.
  URL inventory yang ditolak tetap HTTP 403. Tidak ada error JavaScript.
- Bukti screenshot/report: direktori ignored
  `storage/framework/testing/mvp-browser-8e1576531eeb0e50/visual-report.json`.
  Fixture SQLite/cache terisolasi dan fingerprint ledger tetap; tidak memakai
  akun atau database toko. Browser/server QA ditutup pada finally.
- Panduan Dasbor in-app dan `docs/user-guide/01-alur-global.md` diperbarui.
  Installer existing tidak dibangun ulang; tidak mengubah service/runtime OS.

## Sebelum Mulai

- [x] `AGENTS.md` dibaca.
- [x] `docs/README.md`, `docs/ARCHITECTURE.md`,
  `docs/FOLDER-STRUCTURE.md`, `docs/QUALITY.md`, dan `docs/WORKFLOW.md`
  dirujuk sesuai scope.
- [x] Intent user dikonfirmasi dengan `interview-me`.
- [x] Scope dibatasi ke UI baseline standar awal final.
- [x] Non-scope disepakati: belum membuat transaksi real, FIFO, payment posting,
  query data backend item/customer/gudang, atau route palsu.
- [x] Module target disebut ke user: lintas module UI baseline.
- [x] Dampak database, route, permission, UI, seeder, audit, soft delete, stok,
  FIFO, payment, tax, diskon, dan pricing dicek.
- [x] QA automated dan Chrome DevTools MCP direncanakan.
- [x] `Old-docs/` tidak disentuh.

## Increment 1: Audit UI Starterkit Dan Route Aktif

- [x] Audit layout dan komponen UI starterkit.
  - Acceptance: layout admin, sidebar, page starterkit, komponen shadcn/ui, dan
    hook permission terinventarisasi.
  - Verification: `rg` audit UI.
- [x] Audit route aktif.
  - Acceptance: route yang benar-benar ada tercatat; tidak ada asumsi route
    palsu untuk module yang belum tersedia.
  - Verification: `php artisan route:list --except-vendor`.
- [x] Audit status Sonner.
  - Acceptance: diketahui apakah package/component Sonner sudah tersedia.
  - Verification: `npm list sonner --depth=0`.
- [x] Tentukan target route awal untuk coding berikutnya.
  - Acceptance: admin tetap memakai `dashboard` sebagai entry awal; POS mock
    direkomendasikan memakai route nyata authenticated `pos.index`.
  - Verification: review manual hasil audit.
- [x] Catat gap UI baseline.
  - Acceptance: gap NavItem, disabled/coming soon, Toaster, komponen Sonner, dan
    route POS tercatat.
  - Verification: review manual catatan audit pada dokumen ini.

## Increment 2: Sonner Toast Baseline

- [x] Pastikan dependency Sonner tersedia.
  - Acceptance: `sonner` terdaftar pada package dependency, atau ada alasan
    eksplisit bila memakai mekanisme lain.
  - Verification: `npm list sonner --depth=0`.
- [x] Tambahkan komponen shadcn/ui Sonner bila belum ada.
  - Acceptance: file UI Sonner tersedia pada lokasi shadcn/ui project.
  - Verification: review file dan `npm run build`.
- [x] Pasang `Toaster` pada root/layout yang tepat.
  - Acceptance: toast dapat dipanggil dari page/layout tanpa pemasangan ulang per
    fitur.
  - Verification: `npm run build`.
- [x] Tambahkan contoh pola toast CRUD untuk baseline UI.
  - Acceptance: ada contoh success/error toast yang akan menjadi pola module
    CRUD berikutnya.
  - Verification: `npm run lint` dan review manual.

## Increment 3: Admin ERP Sidebar Controlled

- [x] Perluas tipe navigasi frontend.
  - Acceptance: `NavItem` mendukung metadata yang dibutuhkan seperti permission,
    disabled, coming soon, badge, dan/atau children tanpa memaksa route palsu.
  - Verification: `npm run build`.
- [x] Susun peta navigasi module.
  - Acceptance: Platform, Inventory, Sales, Purchasing, Finance, dan Reporting
    tampil sebagai arah produk.
  - Verification: review manual sidebar.
- [x] Implement item controlled untuk module yang belum memiliki route nyata.
  - Acceptance: item tanpa route nyata disabled/coming soon dan tidak clickable
    ke URL palsu.
  - Verification: Chrome DevTools MCP dan review DOM/link.
- [x] Gunakan permission UX.
  - Acceptance: `usePermission()` dan `isSuperSystem` dipakai hanya untuk UX;
    backend tetap authority.
  - Verification: review source dan `npm run build`.
- [x] Verifikasi layout admin desktop dan responsive dasar.
  - Acceptance: sidebar expanded/collapsed dan mobile drawer tidak overlap.
  - Verification: Chrome DevTools MCP.

## Increment 4: POS Fullscreen Mock Realistis

- [x] Tambahkan route nyata authenticated untuk POS mock.
  - Acceptance: route bernama `pos.index` tersedia dan tidak menggantikan route
    transaksi real masa depan.
  - Verification: `php artisan route:list --except-vendor`.
- [x] Buat page POS fullscreen.
  - Acceptance: page memakai layout fullscreen, bukan admin card/dashboard
    layout.
  - Verification: `npm run build`; browser QA desktop/tablet `BLOCKED` karena
    Chrome DevTools MCP tidak tersedia pada sesi ini.
- [x] Tambahkan search item mock.
  - Acceptance: kasir melihat area pencarian item yang jelas dan ergonomis.
  - Verification: review manual source UI dan `npm run build`.
- [x] Tambahkan cart mock.
  - Acceptance: cart menampilkan item, qty, satuan, harga, diskon, subtotal, dan
    total.
  - Verification: review manual source UI dan `npm run build`.
- [x] Tambahkan kontrol gudang dan customer level.
  - Acceptance: gudang dan customer level terlihat sebagai bagian alur POS sejak
    awal.
  - Verification: review manual source UI dan `npm run build`.
- [x] Tambahkan diskon, pajak, dan payment drawer mock.
  - Acceptance: drawer payment menampilkan multi payment secara mock tanpa
    mutation backend.
  - Verification: review manual source UI dan `npm run build`.

## Increment 5: Folder Modular Frontend Dan Polish

- [x] Letakkan komponen fitur dekat page.
  - Acceptance: komponen POS berada di
    `resources/js/pages/sales/pos/components` atau path modular yang disepakati.
  - Verification: review struktur file.
- [x] Batasi shared components.
  - Acceptance: `resources/js/components/shared` hanya dibuat bila ada komponen
    lintas fitur yang benar-benar stabil.
  - Verification: review struktur file.
- [x] Rapikan import dan naming frontend.
  - Acceptance: technical naming tetap English, label UI Bahasa Indonesia.
  - Verification: `npm run lint` dan review manual.
- [x] Cek tidak ada visual overlap utama.
  - Acceptance: admin dan POS tidak memiliki teks/tombol saling tindih pada
    viewport target.
  - Verification: review source layout; Chrome DevTools MCP `BLOCKED` pada sesi
    ini.

## Increment 6: Final Verification Dan Handoff

- [x] Jalankan lint frontend.
  - Acceptance: lint selesai tanpa error.
  - Verification: `npm run lint`.
- [x] Jalankan build frontend.
  - Acceptance: production build selesai tanpa error.
  - Verification: `npm run build`.
- [x] Jalankan route check.
  - Acceptance: route POS/admin yang ditambahkan muncul sesuai nama dan tidak ada
    route palsu.
  - Verification: `php artisan route:list --except-vendor`.
- [x] Jalankan whitespace check.
  - Acceptance: tidak ada whitespace error.
  - Verification: `git diff --check`.
- [x] Jalankan Chrome DevTools QA.
  - Acceptance: admin desktop/tablet dan POS desktop/tablet lulus atau alasan
    BLOCKED dicatat. Mobile POS dilewati sesuai instruksi user.
  - Verification: Chrome DevTools MCP.
- [x] Update hasil verifikasi dan status work item.
  - Acceptance: checklist ini berisi command, hasil, risiko, dan gap terbuka.
  - Verification: review manual dokumen.

## Increment 7: Dashboard Shell Reference Polish

- [x] Pelajari pola lokal `SampleUI/dashboard-shell-01`.
  - Acceptance: pola sidebar, sticky top nav, content container, dan accent
    badge teridentifikasi tanpa menyalin folder sample ke source aktif.
  - Verification: review source sample.
- [x] Selaraskan admin header dengan pola dashboard shell.
  - Acceptance: header admin memiliki top nav, shortcut Dasbor/POS, status
    gudang, status Finance Lite, breadcrumb, sidebar trigger, dan user menu.
  - Verification: `npm run build`; Chrome DevTools MCP desktop/tablet.
- [x] Tambahkan accent badge pada sidebar.
  - Acceptance: `NavItem` mendukung `badgeTone`; badge POS aktif dan menu
    coming soon memiliki tone berbeda sesuai area.
  - Verification: `npm run lint`; review source.
- [x] Ganti placeholder dashboard dengan dashboard operasional baseline.
  - Acceptance: dashboard menampilkan ringkasan penjualan, transaksi POS, stok,
    retur, status gudang, dan baseline multi gudang/multi satuan/harga level.
  - Verification: `npm run build`; Chrome DevTools MCP desktop/tablet.
- [x] Update dokumen work item.
  - Acceptance: Increment 7 tercatat pada `README.md`, `plan.md`, dan
    `tasks.md`.
  - Verification: review manual; `git diff --check`.

## Increment 8: Sidebar Footer Dan Theme Toggle Top Nav

- [x] Hapus footer menu pada sidebar.
  - Acceptance: sidebar tidak lagi menampilkan user menu pada area footer.
  - Verification: review source; Chrome DevTools MCP desktop/tablet.
- [x] Tambahkan toggle light/dark pada top nav.
  - Acceptance: toggle memakai mekanisme `useAppearance()` existing dan berada
    sebelum user menu top nav.
  - Verification: Chrome DevTools MCP desktop/tablet.
- [x] Pastikan user menu tetap tersedia.
  - Acceptance: user menu masih ada pada top nav.
  - Verification: Chrome DevTools MCP snapshot.

## Increment 9: Collapsed Sidebar Scroll Dan Tooltip

- [x] Sembunyikan batang scrollbar sidebar tanpa mematikan fungsi scroll.
  - Acceptance: area sidebar tetap memakai overflow scroll/auto dan scrollbar
    tidak tampil secara visual.
  - Verification: review source; Chrome DevTools MCP.
- [x] Aktifkan scroll saat sidebar collapsed.
  - Acceptance: mode collapsed tidak memakai `overflow-hidden` pada
    `SidebarContent`.
  - Verification: Chrome DevTools MCP.
- [x] Tambahkan tooltip untuk logo/sidebar entry utama.
  - Acceptance: logo memiliki tooltip saat sidebar collapsed; menu module tetap
    memakai tooltip existing.
  - Verification: Chrome DevTools MCP snapshot/hover.

## Increment 10: Shortcut Operasi Dan Command Palette

- [x] Tambahkan aturan UI/UX shortcut operasi lintas module.
  - Acceptance: `AGENTS.md` dan `docs/ARCHITECTURE.md` mencatat kewajiban
    shortcut operasi halaman dan command palette top nav.
  - Verification: review dokumen; `git diff --check`.
- [x] Buat komponen reusable shortcut operasi workspace.
  - Acceptance: komponen dropdown dapat menerima daftar shortcut page-specific.
  - Verification: `npm run lint`; `npm run build`.
- [x] Pasang shortcut operasi di dashboard.
  - Acceptance: dropdown shortcut tampil di atas panel workspace dashboard.
  - Verification: Chrome DevTools MCP desktop/tablet.
- [x] Tambahkan command palette pada top nav.
  - Acceptance: command palette bisa dibuka dari tombol top nav dan
    `Ctrl+K`/`Cmd+K`; command aktif tidak membuat route palsu.
  - Verification: Chrome DevTools MCP desktop/tablet.

## Increment 11: Accent Theme Dan Icon Color Polish

- [x] Tambahkan accent theme operasional.
  - Acceptance: tersedia Default, Clean Default, Grey, Stone, Forest, Ruby,
    Quartz, Aurora, Copper, Saffron, Plum.
  - Verification: Chrome DevTools MCP; review CSS token.
- [x] Polish theme menu top nav.
  - Acceptance: mode Light/Dark/System dan accent theme dapat dipilih dari top
    nav tanpa route baru.
  - Verification: Chrome DevTools MCP desktop/tablet.
- [x] Beri warna semantic pada icon utama.
  - Acceptance: icon command palette, top nav, dan dashboard summary tidak flat
    monokrom.
  - Verification: review source; Chrome DevTools MCP.
- [x] Pastikan top nav dan dashboard ikut accent theme.
  - Acceptance: workspace, top nav, card dashboard, tabel, dan panel operasional
    memakai token theme, bukan hanya sidebar.
  - Verification: Chrome DevTools MCP desktop/tablet.
- [x] Perbaiki overlap top nav terhadap sidebar collapsed.
  - Acceptance: icon menu sidebar dan tooltip tetap terlihat saat sidebar
    collapse.
  - Verification: Chrome DevTools MCP desktop/tablet collapsed sidebar.
- [x] Atur behavior top nav solid ke glass on scroll.
  - Acceptance: top nav tidak terlihat melayang saat posisi awal dan berubah
    menjadi glass setelah workspace discroll.
  - Verification: Chrome DevTools MCP desktop/tablet scroll state.
- [x] Terapkan accent theme pada POS fullscreen.
  - Acceptance: background, topbar, panel item, cart, summary, payment drawer,
    dan icon POS memakai token theme aktif.
  - Verification: source review; `npm run lint`; `npm run build`; browser QA
    bila Chrome DevTools MCP tersedia.

## Increment 12: Light Top Nav Dan Sidebar Balance

- [x] Tukar intensitas surface top nav dan sidebar light theme.
  - Acceptance: top nav light memakai tint halus seperti background sidebar
    awal, sidebar light memakai tint top nav sebelumnya, dan dark sidebar tidak
    diubah.
  - Verification: review CSS token; `npm run build`.
- [x] Bersihkan `public/hot` lokal yang mengarah ke Vite dev server mati.
  - Acceptance: `public/hot` tidak ada saat membuka `http://pos.test` tanpa
    `npm run dev`.
  - Verification: request `http://pos.test`; `Test-Path public/hot`.
- [x] Dokumentasikan guard Vite hot file.
  - Acceptance: `docs/QUALITY.md` menjelaskan penyebab dan tindakan saat asset
    mencoba dimuat dari `127.0.0.1:5173`.
  - Verification: review dokumen.

## Hasil Verifikasi

| Command | Hasil | Catatan |
| --- | --- | --- |
| `rg` audit UI | PASS | Layout starterkit, route usage, hook permission, dan Sonner references terinventarisasi |
| `php artisan route:list --except-vendor` | PASS | 22 routes; `pos.index` tersedia pada `/pos` |
| `npm list sonner --depth=0` | PASS | `sonner@2.0.8` terpasang |
| `npm run lint` | PASS | ESLint selesai tanpa error setelah Increment 6 |
| `npm run build` | PASS | Vite production build selesai setelah Increment 6 |
| `php artisan test --filter=PosRouteTest` | PASS | Guest redirect ke login dan authenticated user bisa membuka POS mock |
| `git diff --check` | PASS | Tidak ada whitespace error |
| Review struktur frontend | PASS | POS berada di `resources/js/pages/sales/pos/components`; `resources/js/components/shared` tidak dibuat karena belum ada consumer lintas fitur |
| Chrome DevTools MCP | PASS | POS desktop/tablet dan admin desktop/tablet lulus; tidak ada horizontal overflow; console bersih. Mobile QA dilewati sesuai instruksi user |
| `npm run lint` | PASS | ESLint selesai tanpa error setelah Increment 7 |
| `npm run build` | PASS | Vite production build selesai setelah Increment 7 |
| `git diff --check` | PASS | Tidak ada whitespace error setelah Increment 7 |
| Chrome DevTools MCP | PASS | Dashboard shell desktop/tablet lulus; top nav, sidebar badge accent, dan dashboard operasional tampil tanpa horizontal overflow |
| `npm run lint` | PASS | ESLint selesai tanpa error setelah Increment 8 |
| `npm run build` | PASS | Vite production build selesai setelah Increment 8 |
| `git diff --check` | PASS | Tidak ada whitespace error setelah Increment 8 |
| Chrome DevTools MCP | PASS | Sidebar footer menu hilang; top nav memiliki toggle theme dan user menu; desktop/tablet tanpa horizontal overflow |
| `npm run lint` | PASS | ESLint selesai tanpa error setelah Increment 9 |
| `npm run build` | PASS | Vite production build selesai setelah Increment 9 |
| `git diff --check` | PASS | Tidak ada whitespace error setelah Increment 9 |
| Chrome DevTools MCP | PASS | Sidebar collapsed tetap scrollable, scrollbar sidebar hidden, dan tooltip menu/logo tersedia |
| `npm run lint` | PASS | ESLint selesai tanpa error setelah Increment 10 |
| `npm run build` | PASS | Vite production build selesai setelah Increment 10 |
| `git diff --check` | PASS | Tidak ada whitespace error setelah Increment 10 |
| Chrome DevTools MCP | PASS | Shortcut dropdown dashboard dan command palette top nav lulus desktop/tablet |
| `npm run lint` | PASS | ESLint selesai tanpa error setelah Increment 11 |
| `npm run build` | PASS | Vite production build selesai setelah Increment 11 |
| `git diff --check` | PASS | Tidak ada whitespace error setelah Increment 11 |
| Chrome DevTools MCP | PASS | Theme menu dan accent theme lulus desktop/tablet; console bersih |
| Chrome DevTools MCP | PASS | Copper, Saffron, Plum tampil dan token theme berubah; top nav solid saat top dan glass setelah scroll |
| Source review | PASS | POS fullscreen memakai token theme untuk background, topbar, panel, summary, drawer, dan icon operasional |
| `npm run lint` | PASS | ESLint selesai tanpa error setelah POS fullscreen theme polish |
| `npm run build` | PASS | Vite production build selesai setelah POS fullscreen theme polish |
| Chrome DevTools MCP | BLOCKED | Tool Chrome DevTools MCP tidak callable pada sesi resume; package Playwright/Puppeteer juga tidak tersedia di project |
| `php -l app/Providers/AppServiceProvider.php` | PASS | Tidak ada syntax error pada guard hot file lokal |
| `vendor\bin\pint --dirty` | PASS | Format PHP sesuai Pint |
| `npm run lint` | PASS | ESLint selesai tanpa error setelah light top nav/sidebar balance |
| `npm run build` | PASS | Vite production build selesai setelah light top nav/sidebar balance |
| Request `http://pos.test` dengan `public/hot` stale | PASS | Status 200; tidak ada `5173`, `@vite/client`, atau `@react-refresh`; `public/hot` IPv4/IPv6 stale terhapus |
| Chrome DevTools MCP `http://pos.test` | PASS | Saat Vite dev server hidup di `[::1]:5173`, asset dev termuat tanpa console error; network Vite status 200 |
| `php artisan test --filter=PosRouteTest` | PASS | 2 test, 3 assertion lulus |
| `git diff --check` | PASS | Tidak ada whitespace error |
| `Test-Path public/hot` | PASS | Mengembalikan `False`; `pos.test` tidak dipaksa memakai Vite dev server mati |

Jangan menambahkan pekerjaan baru ke checklist ini tanpa persetujuan user.
