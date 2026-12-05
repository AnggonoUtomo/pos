# Quality Dan Verifikasi

Mulai dari test paling spesifik dan naik ke gate yang lebih luas sesuai risiko.
Jangan mengklaim selesai jika command gagal atau belum dijalankan.

Workspace PC toko kini memakai config/route cache produksi. PHPUnit dan harness
browser MVP memakai path cache khusus testing agar tidak memuat konfigurasi
MySQL produksi. Jangan menjalankan RefreshDatabase, fixture atau QA mutation
dengan bootstrap/cache/config.php produksi. PHPUnit force APP_CONFIG_CACHE dan
APP_ROUTES_CACHE ke storage/framework/testing; harness memakai folder acaknya.
Jangan menghapus cache produksi hanya untuk menjalankan QA disposable.

Prioritas MVP: test terfokus selama coding, satu gate lengkap per paket pada
`work-items/mvp-ready/tasks.md`. Bukti lulus dipakai kembali bila source tidak
berubah. Browser hanya alur berubah pada desktop/tablet representatif, bukan
ulang semua tema/viewport. Ulang gate hanya untuk perubahan yang memengaruhinya.

## Matriks Verifikasi

### Ringkasan Periode Penjualan Dasbor

`php artisan test --compact tests/Feature/DashboardTest.php
tests/Feature/Modules/Reporting/OperationalReports` mencakup permission, nilai
nol, batas WIB/UTC, minggu Senin-Minggu, bulan kalender/tahun/kabisat dan read-only.
Mode `QA_DASHBOARD_PERIODS=1` pada `company-branding-browser.mjs` menggunakan
fixture SQLite/cache/storage terisolasi serta Chrome/Playwright existing.
Memeriksa card/refresh, desktop/tablet, avatar sesuai accent dan viewer tanpa
izin. `QA_DASHBOARD_ACCESS_ONLY=1` dapat melanjutkan tail cek permission saja.
Bukti dan hasil: [work item](work-items/dashboard-sales-periods/tasks.md).

### Logo Dan Posisi Struk

`QA_RECEIPT_BRANDING=1` pada `node scripts/qa/company-branding-browser.mjs`
memakai Playwright existing dan fixture branding SQLite/cache/storage terisolasi.
`QA_BRANDING_CONTINUE` dapat melanjutkan fixture yang sama; baseline invoice,
stok/FIFO/pembayaran disimpan dan diverifikasi tanpa reseed/duplikasi invoice.
Memeriksa konfigurasi left/top/right/hidden, print-media 58/80 mm/A4, nama panjang,
metadata bukti terbaru pada tab lama, header POS/sidebar, gambar lambat dan tanpa
logo. window.print diganti stub di QA; tidak mengirim job printer fisik.
Aktivasi spesifik memakai `activate-company-branding-local.php --receipt-logo-position`,
backup/restore terverifikasi dan fingerprint data existing, tanpa seeder/role.

### Viewer Audit Log

`php artisan test --compact tests/Feature/Modules/Platform/AuditLog
tests/Unit/Modules/Platform/AuditLog` memeriksa authorization seluruh GET,
tidak ada mutation route, whitelist v5 attribute_changes/properties manual,
angka besar, redaksi, search literal/snapshot dihapus, WIB/UTC, pagination,
filter invalid, causer hilang dan catalog tanpa grant.

Mode QA_AUDIT_LOG=1 pada workspace-tables-charts-browser.mjs memakai fixture
disposable; QA_PLAYWRIGHT_MODULE menunjuk instalasi existing. QA_DEVTOOLS_ENTRY
opsional menjalankan smoke MCP actual sebelum alur Chrome/Playwright.
Saat namespace tool tidak tersedia, baca package.json pada instalasi MCP:
gunakan executable di `bin.chrome-devtools-mcp`, bukan entry `main/index.js`
yang bukan launcher server. Baca schema tool dan kirim pageId bila diwajibkan.
Tidak perlu memasang ulang package atau mengubah konfigurasi editor/OS.

Aktivasi `php scripts/qa/activate-audit-log-local.php`: catalog idempotent dua
kali tanpa auto-grant, query JSON/detail MySQL baca-saja dan route cache.
Fingerprint seluruh tabel existing (kecuali cache/session; permissions hanya
baris existing) wajib identik. Tanpa migration, demo, reset atau perubahan .env.

### Area Pencarian Dan Filter

Mode `QA_SEARCH_SURFACES=1` pada
`node scripts/qa/workspace-tables-charts-browser.mjs` memakai
`QA_PLAYWRIGHT_MODULE` existing, Chrome terpasang dan fixture SQLite/cache/view
terisolasi. Periksa DevTools MCP dahulu; gunakan fallback ini bila discovery
atau executable MCP existing tidak merespons.

Memeriksa 19 workspace dengan band filter bertema, batas kontrol dan overflow,
Alt+F/focus, Enter, hasil kosong/reset, pagination serta apply/reset riwayat.
Desktop Light dan tablet Light/Dark representatif, console bersih dan
fingerprint ledger tidak berubah. Tidak melakukan checkout/mutasi toko.
Bukti dan batas scope: [work item](work-items/search-filter-surfaces/README.md).

### Panduan Kontekstual Halaman

`node scripts/qa/page-guides.mjs` memeriksa cakupan seluruh page authenticated
(tidak termasuk auth publik), struktur konten Bahasa Indonesia, judul spesifik,
mapping Inertia, lazy loader, fallback dan kegagalan loader. Tidak perlu runner
frontend/dependency baru.

`node scripts/qa/page-guide-browser.mjs` memakai QA_PLAYWRIGHT_MODULE existing,
Chrome terpasang, fixture MVP SQLite disposable dan cache/view testing terpisah.
Memeriksa lazy chunk, F1/Escape/fokus, pergantian halaman, tidak reload/mutasi,
form belum disimpan, keranjang POS Visual, scroll sheet, desktop/tablet,
dark/reduced motion dan error/retry. `QA_GUIDE_CONTINUE=pos` atau `finance` hanya
mengulang bagian tersebut dan sesudahnya bila pemeriksaan sebelumnya sudah lulus.
Screenshot/report berada di folder ignored storage/framework/testing. Browser
dan server ditutup pada finally; database toko tidak dipakai.

### Gambar Barang

`php artisan test --filter=ItemImageTest --compact` memakai database disposable
dan disk fake. Test menggunakan DatabaseMigrations agar commit serta cleanup
file afterCommit benar-benar terjadi. Meliputi upload, replace/remove, file
invalid, permission kasir/master, harga/barcode, storage/audit gagal dan rollback.

`php scripts/qa/item-image-mysql.php` membuat database acak
`pos_item_image_qa_[16hex]`, menguji schema/morph ULID serta lifecycle file;
database dan direktori fixture dibersihkan pada finally. Bukan database toko.
Jika package baru dipasang, cache konfigurasi harus diperbarui saat deployment
agar default Media Library tersedia; jangan mengabaikan cache produksi lama.

Fallback `node scripts/qa/item-image-browser.mjs` menggunakan
QA_PLAYWRIGHT_MODULE existing dan channel Chrome yang sudah terpasang, tanpa
instalasi. Fixture SQLite parties-browser dan LARAVEL_STORAGE_PATH diisolasi
di storage/framework/testing. Menguji file invalid, multipart upload, preview,
reload, batal/undo, replace/remove, foto POS dan scan barcode dus dengan harga
Installer pada desktop 1440x1000 dan tablet 1024x768. Screenshot/report ignored.
Server dan browser ditutup pada finally; tidak membuat transaksi di data toko.
Coba discovery DevTools dahulu dan catat BLOCKED terpisah bila tool tidak ada.

Mode `QA_ITEM_IMAGE_CROP=1` pada harness gambar menambahkan rasio, drag/zoom,
reset/cancel, preview pixel, submit guard, apply lokal dan simpan/reload hasil
crop WebP. Test helper tanpa browser: `node scripts/qa/item-image-crop.mjs`.
Tidak perlu mengulang mode performa katalog bila source katalog tidak berubah.

### Matriks Umum

| Perubahan | Verifikasi minimum |
| --- | --- |
| Dokumentasi | Link relatif dicek manual sesuai scope dan `git diff --check` |
| Backend behavior | Focused feature/unit test |
| Boundary atau module | Dry-run generator bila relevan, focused test, `route:list`, dan migration/status check bila schema berubah |
| Frontend behavior | `npx eslint resources/js`, `npx tsc --noEmit` dan `npm run build` bila menyentuh React/TS/CSS |
| UI/alur pengguna | QA browser via Chrome DevTools MCP atau catatan `SKIPPED/BLOCKED` beserta fallback |
| Migration | `php artisan migrate:status` dan migrate pada database disposable bila migration baru berisiko |
| API contract | Focused API test dan pembaruan `API.md` |
| Transaksi stok/payment | Focused test untuk no-negative-stock, FIFO, locking, snapshot, dan rollback |

## Command Project

Backend focused test:

```powershell
php artisan test --filter=NamaTestAtauPattern
```

Backend full test:

```powershell
php artisan test
```

Formatter PHP:

```powershell
vendor\bin\pint --dirty
```

Frontend lint:

```powershell
npx eslint resources/js
```

Gunakan lint nonmutating dengan scope source aktif. Script existing
`npm run lint` memakai `eslint . --fix`, sehingga dapat menyentuh arsip
`Old-docs/` atau artefak user `SampleUI/`; jangan gunakan untuk gate pekerjaan
terfokus. Formatter dijalankan hanya pada file yang memang diubah.

Frontend typecheck:

```powershell
npx tsc --noEmit
```

Frontend build:

```powershell
npm run build
```

Route inspection:

```powershell
php artisan route:list --except-vendor
```

Migration status:

```powershell
php artisan migrate:status
```

Module generator dry-run:

```powershell
php artisan module:make {Domain} {Module} --dry-run
```

Module generator dengan test:

```powershell
php artisan module:make {Domain} {Module} --with-tests
```

Full quality gate sebelum handoff besar:

```powershell
vendor\bin\pint --dirty
php artisan test
npx eslint resources/js
npx tsc --noEmit
npm run build
php artisan route:list --except-vendor
php artisan migrate:status
git diff --check
```

Full gate digunakan untuk perubahan lintas area, risiko tinggi, atau sebelum
release. Jangan menjalankannya berulang tanpa perubahan source.

## QA Draft Transfer Antar-Gudang

Focused: `php artisan test --compact tests/Feature/Modules/Inventory/Transfers tests/Unit/Modules/Inventory/Transfers`.
16 test/126 assertion; full suite777/6142. Typecheck, ESLint resources/js, build2750
module dan Pint scoped PASS. Draft saja, bukan bukti posting transfer FIFO.

`php scripts/qa/transfer-drafts-mysql.php`: local/MySQL disposable random
pos_transfer_draft_qa_ +16hex, selected database diverifikasi sebelum mutation.
Native decimal20,6/no-op, dua worker LOCK WAIT untuk stale edit/current read
gudang, audit rollback, restore/FK/down guard dan fingerprint source/Stock/
Finance/master PASS. Proses/database dibersihkan pada finally.

`php scripts/qa/activate-transfer-drafts-mysql.php`: baseline populated tanpa
migration transfer, child activation dua kali, dua tabel kosong, catalog/grant
dan sumber lama identik. Sesudah draft fixture, aktivasi ulang menjaga data.
Cache permission QA diisolasi array; tidak mengakses grant/data bisnis user.

`php scripts/qa/activate-transfer-drafts-local.php`: CLI local/MySQL, advisory
lock, satu path migration dan TransfersAccessSeeder saja. Fingerprint seluruh
kolom/row existing (metadata permission/migration existing per row), tanpa grant,
demo/master reset atau mutasi ledger. Jalankan tanpa operasi bersamaan; DDL
MySQL tidak rollback otomatis. Local Ran batch26, dua aktivasi PASS, draft0.

`node scripts/qa/transfer-drafts-devtools.mjs` memakai QA_DEVTOOLS_ENTRY executable
MCP existing, isolated stdio, roots workspace, SQLite disposable dan password
random stdin. CRUD/lifecycle versi4, locale Indonesia, filter/empty, viewer,
shortcut/palette, Light/Dark expanded/collapsed desktop1440/tablet1024/768,
console/network dan fingerprint PASS. Screenshot/report ignored
storage/framework/testing. MCP namespace langsung juga lulus discovery/list_pages
dan guest redirect ke login pos.test tanpa error console. Tidak memakai sesi user.
Mobile ditunda; posting/pengiriman/penerimaan transfer memerlukan work item baru.

## QA Settlement Refund Returns

### Penerimaan Uang Retur Supplier

`php scripts/qa/purchase-return-refund-mysql.php`: database MySQL disposable
pos_purchase_refund_qa_ +16hex, bukan DB user. Migration/status, empat worker
LOCK WAIT (race quote dan replay), residual/nol exact6, nominal24 digit,
rollback audit, FK/down guard serta fingerprint purchase/Stock/Finance asal.
Koneksi aktual diverifikasi, seluruh worker/database dibersihkan pada finally.

`php scripts/qa/activate-purchase-return-refund-mysql.php`: baseline populated
tanpa dua migration baru, readiness false/true, aktivasi dua kali dan rerun
setelah settlement. Cache permission parent/child diisolasi array saat mengganti
koneksi agar catalog DB user tidak terbawa ke QA. Tabel/data/grant/metadata lama
harus identik; lima tabel baru kosong setelah aktivasi tanpa grant/demo.

`php scripts/qa/activate-purchase-return-refund-local.php`: hanya CLI local/MySQL,
advisory lock, dua migration exact path dan ReturnsAccessSeeder additive. Jalankan
saat tidak ada operasi bersamaan. Tidak seed master, membuat receipt, reset akun,
atau mengubah grant. Fingerprint semua data/kolom lama kecuali cache, serta row
metadata migrations/permissions existing. DDL MySQL tidak rollback otomatis;
jangan down/drop tabel berhistori untuk membatalkan penerimaan.

Browser: `node scripts/qa/purchase-return-refund-devtools.mjs` dengan
QA_DEVTOOLS_ENTRY executable MCP existing; isolated stdio/roots workspace, SQLite
disposable/password random stdin. Desktop1440/tablet1024/768 Light/Dark sidebar
expanded/collapsed, quote exact6 Indonesia, penolakan selisih mikro, shortcut,
hasil/nol/viewer readonly, Finance history/detail, palette, console/network dan
fingerprint. Screenshot/report ignored storage/framework/testing; server/browser
ditutup dan database disposable dihapus. Tidak mengubah profil/session user.
Focused: PurchaseReturnRefundTest, PurchaseRefundReceiptTest, PurchaseRefundBasisTest
dan RefundAllocationTest. Scope mobile, kredit supplier dan reversal tetap di luar.

`php scripts/qa/sale-return-refund-mysql.php` memakai MySQL disposable random
`pos_return_refund_qa_` +16 hex, salinan config URL null dan SELECT DATABASE()
sebelum migration/writer. Fixture transaksi CCTV nyata berjalan pada testing,
bukan DB/session user. Native QA memeriksa empty up/down/status, quote readonly,
initial scope race dua retur dengan quote lama, dua retry bersamaan, replay JSON,
hasil nol/sen terakhir, rollback Returns audit setelah Finance, FK/down guard dan
fingerprint source/Stock. Empat worker harus terbukti LOCK WAIT. Semua child dan
database dibersihkan pada finally, tanpa mencetak credential atau payload pribadi.

Focused: `php artisan test --compact tests/Feature/Modules/Sales/Returns/SettleReturnRefundTest.php tests/Feature/Modules/Sales/POS/RefundBasisLookupTest.php`.
Scope command ini backend/HTTP. Browser desktop/tablet dan integrasi history
tersedia pada Increment 5. Schema lokal refund Ran batch22 pada Increment 6.

## QA Writer Refund Finance

`php scripts/qa/sale-refund-payment-mysql.php` memerlukan local/MySQL dan
membuat database acak `pos_refund_pay_qa_` dengan suffix16 hex, bukan DB user.
Gunakan sebelum mengklaim writer refund verified: migration/status/up-down,
decimal30,2/native nominal28 digit, worker LOCK WAIT/replay satu payout,
current read status/mapping, audit veto, guard master dan FK/down guard.
Worker membaca database/source/split melalui stdin tanpa credential; config
koneksi existing tidak dicetak dan cleanup database/proses berjalan pada finally.
URL koneksi dinonaktifkan pada salinan config QA dan SELECT DATABASE() harus
cocok dengan nama disposable sebelum menjalankan migration atau writer.

Focused: `php artisan test --compact tests/Feature/Modules/Finance/Payments/RecordSaleRefundPaymentTest.php tests/Unit/Modules/Finance/Payments/RefundSettlementTest.php`.
Tidak memasang dependency, menjalankan demo/payout di DB lokal, atau mengaktifkan
endpoint refund bebas. Schema lokal Ran batch22 melalui aktivasi Increment 6,
bukan efek native QA. QA scope invoice/stale quote dan UI memakai command
tersendiri agar writer Finance tidak menjadi pengaman hak retur.

## QA Aktivasi Refund

`php scripts/qa/activate-sale-return-refund-mysql.php` menguji dua aktivasi pada
DB MySQL disposable populated, readiness false menjadi true, lima tabel baru
tetap kosong, catalog unik, serta role/grant/source/Stock existing identik.
Sesudah settlement fixture, aktivasi ulang juga harus menjaga ledger/alokasi.
Koneksi aktual diverifikasi sebelum migration; cleanup pada finally.

`php scripts/qa/activate-sale-return-refund-local.php` hanya CLI local/MySQL,
advisory lock, dua path migration refund dan catalog Returns tanpa grant/demo/
reset/payout. Jalankan pada keadaan tidak ada operasi bersamaan. Fingerprint
semua kolom/data tabel existing kecuali cache (metadata migrations/permissions
existing diperiksa per row), termasuk role/pivot/source/Stock/Finance/audit.
Penambahan hanya lima tabel refund dan catalog/migration yang diizinkan; rerun
tidak menghapus atau membayar ulang histori. MySQL DDL tidak rollback otomatis
jika guard gagal; jangan memakai down/drop untuk menghapus settlement posted.
Detail operasi dan bukti pada [work item refund](work-items/sale-return-refund/README.md).

## QA Browser Dengan Chrome DevTools MCP

Untuk perubahan UI/browser, agent wajib mencoba Chrome DevTools MCP lebih dulu.
Jika tool tidak tersedia atau gagal setelah percobaan wajar, catat status
`BLOCKED` dan gunakan fallback yang tersedia.

## Catatan Vite Hot File Lokal

Laravel Vite akan membaca asset dari dev server bila `public/hot` ada. Jika
`http://pos.test` memuat URL seperti `http://127.0.0.1:5173/@vite/client`,
`http://[::1]:5173/@vite/client`, atau `@react-refresh` sementara
`npm run dev` tidak berjalan, hapus `public/hot` atau jalankan kembali
`npm run dev`. Aplikasi juga memiliki guard lokal yang menghapus `public/hot`
stale saat dev server tidak reachable. File `public/hot` bersifat runtime lokal
dan sudah di-ignore oleh git, sehingga tidak boleh menjadi acuan deployment.

Urutan akses eksplisit:

1. Cari tool DevTools melalui `tool_search` dengan kata kunci Chrome DevTools
   atau browser testing.
2. Load skill `browser-testing-with-devtools` bila pekerjaan UI membutuhkan QA
   browser.
3. Buka halaman target pada browser yang dikontrol tool.
4. Cek console error, network error penting, DOM state, permission visibility,
   loading state, dan empty/error state.
5. Ambil screenshot atau catatan visual bila halaman berubah signifikan.
6. Untuk layout admin, cek sidebar expanded/collapsed pada desktop dan tablet
   landscape/portrait. QA mobile ditunda sesuai scope project saat ini.
7. Untuk POS fullscreen, cek desktop/tablet viewport, fokus input cepat, cart,
   dialog payment, dan state stok/harga.

Catat hasil dengan format singkat:

```text
Chrome DevTools QA: PASS
- URL:
- Viewport:
- Console:
- Catatan:
```

atau:

```text
Chrome DevTools QA: BLOCKED
- Alasan:
- Fallback:
```

## QA Draft Retur Penjualan

Posting fisik diuji melalui `php scripts/qa/sale-return-posting-mysql.php`:
DB random disposable, dua proses PHP independen dipertemukan pada warehouse
lock; tepat satu menang saat request gabungan melebihi sisa terjual. Menguji
cost BOX/base exact, cumulative/residual, replay, audit rollback lintas module,
source invoice/consumption/Finance immutable, rollback posted ditolak dan
biaya nol dapat dijual ulang. Finally cleanup, tanpa DB user dimutasi.

Script browser di bawah menerima `--posting` untuk QA konfirmasi/keyboard,
filter status, readonly posted, hidden edit/hapus/post dan source fingerprint
serta delta stok. DevTools MCP dan Playwright PASS; full525 test/4057 assertion.
Aktivasi schema+catalog `php scripts/qa/activate-sale-return-posting-local.php`
dua kali PASS, migration batch21; fingerprint memakai kolom existing dan
menjaga seluruh data lama tanpa grant/demo/reset/posting.
Lihat [bukti posting](work-items/sale-return-posting/tasks.md).

`php artisan test --filter='ReturnQuantityTest|ReturnDraftTest|ReturnsScaffoldTest'`:
kuantitas/base exact, snapshot tanpa HPP, permission/super-system invariant,
CRUD versioned/soft delete/restore, veto model/audit rollback, demo aman,
pagination/literal search dan fingerprint source ledger. Native MySQL:
`php scripts/qa/sales-returns-mysql.php`, database random pos_returns_qa_ di luar
DB user, decimal20,6/JSON exact, peer lock timeout/current-read stale rejection,
FK/unique, lifecycle/audit rollback, down/up disposable dan finally cleanup.

DevTools: `node scripts/qa/sales-returns-devtools.mjs`, QA_DEVTOOLS_ENTRY menunjuk
executable MCP yang sudah terpasang. Bila namespace tidak muncul, script ini
memakai JSON-RPC stdio initialize/tools/list/tools/call dan roots/list hanya
workspace POS. Chrome headless isolated, credential random stdin, SQLite QA,
snapshot UID untuk operasi dan evaluate_script read-only untuk framing. Tidak
menonaktifkan filesystem guard MCP: roots client didaftarkan agar screenshot
di workspace diizinkan. Tidak memakai profil/session user atau install package.

Playwright existing: `node scripts/qa/sales-returns-browser.mjs` dengan
QA_PLAYWRIGHT_MODULE. Melengkapi CRUD/filter/invalid qty/retry500 terkontrol,
permission readonly/403, keyboard/palette dan Light/Dark expanded/collapsed
desktop1440/tablet1024/768. Tidak menguji mobile. Screenshot dan ledger
fingerprint diverifikasi, console error disengaja dipisahkan dari unexpected.
Bukti akhir: [work item](modules/Sales/Returns/work-items/draft-foundation/tasks.md).

## QA Riwayat Pembayaran

`php artisan test --filter=PaymentHistoryTest`: permission khusus, filter split
sama/literal/tanggal Jakarta, privacy snapshot sesudah master berubah, pagination,
405 mutation dan GET fingerprint. Backend full480 test/3845 assertion PASS.
Typecheck/ESLint/build2730 dan scoped Pint; audit npm/composer diperiksa sebelum
delivery. Tidak ada schema/dependency/module baru; generator tidak relevan.

`php scripts/qa/payment-history-mysql.php`: local/MySQL, database random
pos_payment_history_qa_ berbeda dari DB user, finally cleanup. Native union/date/
LIKE escape, split akun+metode, sale28digit/2pecahan dan purchase24digit/6pecahan
exact, kas masuk bersih, snapshot tanpa metadata rekening dan fingerprint read
PASS. Ini read-only, bukan klaim concurrency writer atau saldo kas mencukupi.

`node scripts/qa/payment-history-browser.mjs` memakai QA_PLAYWRIGHT_MODULE existing,
fixture testing/sqlite payment-history-browser- random dan password random stdin.
Menguji filter/date reload/literal/empty split, kas masuk bersih, retry sesudah
500 terkontrol, abort/stale response, permission403, shortcut/palette serta
desktop1440/tablet1024/768 Light/Dark expanded/collapsed/detail framing. Console
error500/403 yang sengaja diinjeksi harus dipisahkan dari error tidak terduga.
Artefak ignored storage/framework/testing. Server/browser ditutup pada finally.
Pada resume18 Oktober2026, Chrome DevTools MCP BLOCKED karena namespace tool
tidak tersedia lagi setelah interupsi; discovery kosong. Gunakan fallback ini,
jangan menyalin status PASS DevTools dari pekerjaan sebelumnya.

`php scripts/qa/activate-payment-history-local.php` dua kali: catalog history
permission saja, tanpa grant/reset/seed/pay/migration. Fingerprint seluruh data
existing termasuk akun/ledger/audit/migration identik, pengecualian cache/cache_locks
dan tambahan row permissions; permission lama dipertahankan. migrate:status
tetap batch1..19 Ran, tidak ada schema baru. Demo halaman baca tidak menambah
transaksi ke data toko. Bukti [work item](modules/Finance/Payments/work-items/payment-history/tasks.md).

## QA Pembayaran Pembelian Lunas

`php artisan test --filter='PurchasePaymentTest|RecordPurchasePaymentTest|PurchasePaymentDemoTest'`:
RED/GREEN writer5, orkestrasi5 dan demo3; full gate 476 test/3757 assertion PASS.
Typecheck, ESLint resources/js, build2724 module, scoped Pint, npm audit0 dan
composer audit --locked bersih. Contract sale/FIFO tidak diubah.

`php scripts/qa/purchase-payment-mysql.php`: local/mysql, DB random
pos_purchase_pay_qa_ berbeda dari DB user dan finally cleanup. Worker native
double payment diblokir LOCK WAIT pada order, lalu replay satu disbursement;
snapshot MySQL JSON canonical tetap aman setelah master nonaktif. Audit veto
Purchasing rollback Finance, nominal6 exact, empty up/down menjaga legacy,
posted down/FK restrict dan Stock fingerprint diperiksa. Current read metode
diuji dengan worker menunggu akun dan peer mengubah status metode.
Jangan menganggap SQLite membuktikan row lock atau kas mencukupi.

`node scripts/qa/purchase-payment-browser.mjs` memakai QA_PLAYWRIGHT_MODULE
existing tanpa instalasi. Fixture testing/sqlite purchase-payment-browser-
random, password random stdin. Underpayment/error preservation, split, payer
view/pay tanpa manage/post, replay dua operator, filter/readonly/audit dan hash
Stock identik PASS. Desktop1440/tablet1024/768, Light/Dark expanded/collapsed,
dialog/footer framing dan console kosong. Artefak ignored
storage/framework/testing/purchase-payment-browser-d4eadadded57da69.

Chrome DevTools MCP tersedia sesudah user restart VSCode. PASS langsung pada
login pos.test/assets200 dan workflow authenticated payer di server disposable:
dialog, POST pay302/GET200, badge Lunas/detail readonly, console kosong. Jangan
langsung navigate setelah click login sebelum menunggu state login selesai.
Resize tool aktual768x637 karena batas jendela host; matriks ukuran penuh melalui
Playwright. Screenshot ke path workspace ditolak roots MCP; screenshot inline
berhasil, tanpa bypass root. `purchase-payment-devtools.mjs` menyediakan server
fixture terisolasi; credential QA wajib runtime stdin/env, jangan ditulis ke
file/artefak atau diprint. Server dibatasi10 menit dan ditutup sesudah QA.

`php scripts/qa/apply-purchase-payment-local.php` dua kali PASS: migration
Finance000005 batch18 lebih dahulu lalu Purchase000006 batch19 Ran, catalog pay
tanpa grant/seed/pay. Fingerprint seluruh kolom/data existing dan permission lama
identik; pengecualian hanya metadata migrations/cache/cache_locks dan tambahan
katalog permission. DDL terpisah dari transaction catalog. Seeder pembayaran
demo hanya local/testing eksplisit, bukan deployment atau pembayaran data user.
Bukti [work item](work-items/purchase-paid-settlement/tasks.md).

## QA Penerimaan Pembelian Penuh

Focused: `php artisan test --filter='PurchasePostingTest|PurchaseStockReceiptTest|PurchaseReceiptDemoTest'`.
Full test 17 Oktober 2026: 463 test/3666 assertion PASS. Typecheck, ESLint source,
build2723 module, scoped Pint, npm audit0 dan composer audit --locked PASS.

Native: `php scripts/qa/purchase-full-receipt-mysql.php`. Guard local/mysql,
DB random pos_full_receipt_qa_ berbeda dari DB user, worker stdin tanpa secret,
finally drop database disposable. Barrier membuktikan LOCK WAIT melalui
information_schema.innodb_trx: duplicate post satu receipt, receipt dahulu versus
sale, dan sale dahulu versus receipt. Saldo akhir5/nilai320000, FIFO old-first,
tidak lost update/audit ganda. Native FK/unique, audit veto rollback lintas
module, empty up/down legacy, posted down guard dan query purchase-only PASS.
Sale memakai writer Inventory nyata, bukan invoice/Finance palsu. SQLite test
tidak dianggap membuktikan locking; helper perlu akses membuat DB dan melihat
transaction metadata di MySQL disposable, bukan privilege tambahan aplikasi.

Chrome DevTools MCP: BLOCKED pada sesi ini, discovery tool tidak tersedia.
Fallback Playwright existing melalui QA_PLAYWRIGHT_MODULE tanpa instalasi:
`node scripts/qa/purchase-receipt-browser.mjs`. Fixture purchase-receipt-browser-
guarded testing/sqlite dengan password random stdin. Stale dua tab/replay,
receiver view/post tanpa manage, filter/posted readonly, saldo/kartu purchase-only
dan Finance kosong PASS. Desktop1440/tablet1024/768, Light/Dark, sidebar expanded/
collapsed, framing dialog/total/footer dan console kosong. Screenshot konfirmasi
tablet dan saldo diperiksa visual. Regresi purchase-drafts-browser.mjs juga PASS.
Artefak ignored storage/framework/testing/purchase-receipt-browser-276d5c6316c8c338
dan purchase-drafts-browser-fdf050aa443efb10; server/browser ditutup pada finally.

Aktivasi: `php scripts/qa/apply-purchase-receipt-local.php` dua kali kemudian
`php artisan migrate:status`: Stock000003 batch16 dan PurchaseOrders000004 batch17
Ran. Stock lebih dahulu karena FK receipt. Fingerprint membandingkan seluruh
kolom existing (bukan kolom nullable baru), tabel selain migrations/cache/cache_locks/
permissions, serta tiap row permission lama. Hanya schema/catalog, tanpa grant,
reset akun, demo atau posting draft user; master/stock/finance/audit identik.
DDL migration terpisah dari transaction catalog; down menolak histori posted.
PurchaseOrdersReceiptDemoSeeder local/testing hanya eksplisit pada demo/disposable,
memakai action nyata dan skip demo posted/trashed/versi atau catatan diubah.
Tidak otomatis dipanggil saat aktivasi. Bukti
[work item](work-items/purchase-full-receipt/tasks.md).

## QA Draft Pembelian

Focused: php artisan test --filter='PurchaseDraftTest|PurchaseLineValueTest|PurchaseOrdersHttpTest'.
Format shared/preview exact: node scripts/qa/item-ratio-format.mjs dan
node scripts/qa/purchase-draft-format.mjs. Full gate tetap wajib sebelum delivery.

Native MySQL: php scripts/qa/purchase-drafts-mysql.php. Guard local/mysql,
database random prefix pos_purchase_qa_ dan finally cleanup; tidak memakai DB
user untuk test destructive. Memeriksa stale version/current supplier read
sesudah peer commit, unique/FK, audit veto, demo/up-down, dan ledger stok existing
tetap identik. Ini bukan klaim seluruh skenario concurrency telah diuji.

Chrome DevTools dicoba dahulu untuk URL/assets/console terisolasi. Alur
authenticated: gunakan Playwright existing melalui QA_PLAYWRIGHT_MODULE, lalu
node scripts/qa/purchase-drafts-browser.mjs. Fixture guarded testing/sqlite
dengan prefix purchase-drafts-browser-; credential random stdin, tidak memakai
akun user. CRUD/restore/detail/error/stale dua tab/format/permission/shortcut/
palette dan desktop-tablet Light/Dark expanded/collapsed. Screenshot/report
ignored pada storage/framework/testing; browser/server ditutup pada finally.
Periksa framing konten/total/footer, bukan hanya bounding box dialog.

Aktivasi: php scripts/qa/apply-purchase-drafts-local.php dua kali, kemudian
migrate:status. Hanya migration/catalog permission; fingerprint seluruh tabel
existing kecuali migrations/cache/cache_locks dan preservasi tiap permission
lama. Tidak men-seed draft demo, mengubah master/ledger, grant atau reset akun.
Demo operasional module hanya eksplisit pada local/testing; bukan aktivasi
otomatis database bisnis. Migration DDL terpisah dari transaction catalog.

## QA Draft Retur Pembelian

Native MySQL disposable: `php scripts/qa/purchase-returns-mysql.php`. Guard
local/MySQL, memverifikasi `SELECT DATABASE()` dan membuat schema acak
`pos_purchase_returns_qa_[16hex]`; database dihapus pada `finally`. Memeriksa
DECIMAL(20,6), migration up/down kosong dan down populated guard, create/update/
no-op/delete/restore, stale current-read setelah snapshot REPEATABLE READ,
rollback audit, unique/FK dan fingerprint PO/receipt/Stock/FIFO/Finance/audit
asal yang harus tetap sama. Bukan load test atau bukti seluruh interleaving.

Aktivasi disposable: `php scripts/qa/activate-purchase-returns-mysql.php`.
Menyiapkan database populated acak dengan migration draft dan satu draft
existing tetapi tanpa migration posting, lalu menjalankan
`apply-purchase-returns-local.php --qa-database=...` dua kali. Memeriksa
kolom/data existing, migration, permission lama, user/role/grant, source dan
ledger tetap identik; permission `post` baru tercatat sekali tanpa grant, draft
Returns existing tetap utuh. Database QA dibersihkan. Ketiga permission
(view/manage/post) diuji; tidak ada auto-grant. Setelah lulus, aktivasi lokal yang
disetujui: `php scripts/qa/apply-purchase-returns-local.php` dua kali. Script
lokal memerlukan APP_ENV local/MySQL, verifikasi database aktif, advisory lock,
dan hanya migration module plus catalog permission; tanpa demo, grant, reset,
receipt atau pembayaran. Periksa `php artisan migrate:status --path=app/Modules/Purchasing/Returns/Database/Migrations`.

## QA Posting Retur Pembelian

`php artisan test --compact tests/Feature/Modules/Purchasing/Returns`
bersama `tests/Feature/Modules/Inventory/Stock/PurchaseReturnStockTest.php` memeriksa
posting atomik, version/replay, permission, layer receipt asal, no-negative dan
rollback audit. `php scripts/qa/purchase-returns-mysql.php` menjalankan
migration dan alur posting pada MySQL disposable, termasuk current read dan
penolakan pengeluaran dari layer lain. Aktivasi diuji dua kali pada database
disposable dengan `activate-purchase-returns-mysql.php`, lalu dua kali lokal
melalui `apply-purchase-returns-local.php`; tidak ada seed/grant/posting data
bisnis.

UI: `node scripts/qa/purchase-return-posting-devtools.mjs` dengan
`QA_DEVTOOLS_ENTRY` menunjuk entry JavaScript Chrome DevTools MCP yang sudah
terpasang. Runner mengikuti pola stdio existing, tanpa memasang dependency:
credential acak via stdin fixture, SQLite disposable dengan guard path,
Chrome isolated/headless, server localhost sementara dan cleanup pada finally.
Report/screenshot ignored mencakup posting Ctrl+Enter, readonly, kekurangan layer,
Sonner, filter, viewer, shortcut/palette, console/network, Light/Dark pada
1440x1000, 1024x768, 768x1024. Screenshot tetap ditinjau visual.

Jika namespace tool editor hilang tetapi server sudah tersedia, gunakan runner
stdio ini untuk QA konkret. Catat metode `Chrome DevTools MCP existing stdio
isolated`; ini tetap menjalankan MCP yang sama. Jangan memasang ulang paket atau
menganggap server VS Code yang running otomatis terekspos ke sesi Codex.
Jika executable existing juga tidak dapat diakses, barulah catat BLOCKED dan
gunakan fallback yang tersedia.

## QA Master Supplier

Sesudah build, jalankan `php artisan test --filter=Suppliers` dan
`php scripts/qa/suppliers-mysql.php` untuk database MySQL disposable (guard
local/mysql, nama random, dihapus pada finally). Native QA menguji unique
case-insensitive termasuk trashed, locked current read, audit veto rollback,
demo idempotent dan migration up/down. Tidak mengklaim seluruh race sudah diuji.

Chrome DevTools dicoba dahulu. Untuk alur authenticated tanpa credential user,
gunakan Playwright existing dengan `QA_PLAYWRIGHT_MODULE` lalu
`node scripts/qa/suppliers-browser.mjs`. Fixture di
`tests/Browser/suppliers-fixture.php` hanya menerima SQLite disposable di lokasi
testing dengan prefix guarded. Credential random via stdin; browser/server
ditutup pada finally. Memverifikasi CRUD/reload/restore nonaktif, error duplikat,
filter/empty, shortcut/palette, permission UX/backend, persistence dan audit
redacted. Screenshot Light/Dark desktop/tablet expanded/collapsed dan report
disimpan ignored di storage/framework/testing, tidak ikut commit.

Aktivasi lokal eksplisit: `php scripts/qa/apply-suppliers-local.php`.
Hanya schema module/katalog permission/demo baru; fingerprint seluruh tabel
existing (kecuali cache/cache_locks/migrations) dan setiap baris lama pada
suppliers/permissions/activity_log harus identik. Script tidak memberi grant,
reset akun, mengubah master lama atau membuat transaksi. Jalankan ulang untuk
memastikan additive/idempotent. Migration DDL terpisah dari transaksi seed;
seeder gagal tidak otomatis menurunkan schema.

## Fallback QA Inventory

Jika Chrome DevTools MCP tidak tersedia, script
`scripts/qa/inventory-browser.mjs` dapat memakai Playwright Core dan Chromium
yang sudah tersedia. Jangan memasang dependency tanpa instruksi user.
Jalankan `npm run build` dahulu dan pastikan `public/hot` tidak mengarah ke
dev server yang mati. Contoh PowerShell, sesuaikan path package lokal:

```powershell
$env:QA_PLAYWRIGHT_MODULE = 'C:/path/to/node_modules/playwright-core'
node scripts/qa/inventory-browser.mjs
```

Script memakai PHP CLI dan `tests/Browser/inventory-fixture.php` untuk membuat
database SQLite disposable di `storage/framework/testing/`, server loopback
sementara, akun QA/credential random runtime, dan browser terisolasi. Tidak
memutasi MySQL pengguna, memerlukan akun produksi, atau mencetak credential.
Browser/server ditutup sesudah QA. Screenshot dan `report.json` lokal di-ignore
Git, bukan artefak yang ikut commit.

Coverage: CRUD/restore gudang, satuan dan barang, barcode, rasio exact/invalid,
base unit terkunci, guard referensi, readonly permission, search/empty, keyboard,
palette, profil authenticated, framing desktop/tablet, dark/default/clean serta
console. Opsi `--masters-only`, `--items-only`, `--guard-only` mempersempit QA;
jalankan tanpa opsi untuk penutupan work item. Fallback PASS tidak berarti
Chrome DevTools MCP PASS; catat kedua status dengan jujur.

## Fallback QA Identity

Dengan package Playwright Core/Chromium existing dan build terbaru, jalankan:

```powershell
$env:QA_PLAYWRIGHT_MODULE = 'C:/path/to/node_modules/playwright-core'
node scripts/qa/identity-browser.mjs
```

Fixture `tests/Browser/identity-fixture.php` hanya menerima SQLite disposable
berprefix identity-browser di storage/framework/testing. Akun manager, viewer,
delegate dan staff dibuat sementara dengan credential random melalui stdin,
bukan akun MySQL lokal. Server loopback/browser ditutup di finally.
Coverage: CRUD role, sync permission, assignment persisted/reload, role terpakai,
last-super, readonly/delegated manager, search/empty, Sonner, shortcut/palette,
desktop expanded/collapsed, tablet landscape/portrait dan dark/clean.
Script juga memverifikasi self-delete profil: password salah, last-super ditolak
dan tetap authenticated, password/error cleared, ordinary account deletion dan
logout, dialog light/dark/desktop/tablet serta Sonner/keyboard. Akun yang dihapus
hanya akun fixture disposable, tidak menggunakan credential/akun MySQL nyata.
Manajemen pengguna: tambah/edit, role tersimpan, duplicate email/konfirmasi
password, password cleared, status badge, inactive login ditolak, sesi lama
sesudah reaktivasi ditolak dan login baru berhasil, users-only navigation/palette
serta delegated operator. Remember recaller diverifikasi lewat UserStatusTest;
workflow browser tidak mengklaim kontrol remember UI starter kit sudah diperbaiki.
Screenshot/report.json lokal di-ignore. CSS font Bunny eksternal distub agar QA
tidak tergantung jaringan; font fallback dipakai dan CDN tidak termasuk gate.
Status fallback PASS tetap terpisah dari DevTools MCP BLOCKED.

## QA Stok Awal Dan FIFO Foundation

Backend: `php artisan test --filter=Stock` dan regresi Items/Warehouses. Domain
memakai decimal string exact; test SQLite memeriksa schema/up/down dan rollback,
bukan bukti lock MySQL. Untuk MySQL local, jalankan:

```powershell
php scripts/qa/stock-mysql.php
```

Script membuat database baru bernama generated pos_stock_qa dengan suffix random
tervalidasi, menjalankan migration/demo di database itu, dan memakai dua koneksi
REPEATABLE READ untuk menginterleave perubahan rasio sesudah consistent read
draft. Memeriksa stale rejection, urutan lock base/selected unit, idempotency,
sekali per pasangan dan DECIMAL besar exact. Database disposable dibersihkan
di finally; bukan load test seluruh race, tidak memutasi database pengguna.

QA browser terisolasi:

```powershell
$env:QA_PLAYWRIGHT_MODULE = 'C:/path/to/node_modules/playwright-core'
node scripts/qa/stock-browser.mjs
```

Gunakan package existing, build terbaru dan fixture tests/Browser/stock-fixture.php.
SQLite berprefix stock-browser, server loopback, credential random via stdin,
timezone Asia/Jakarta; tanpa akun MySQL nyata. Coverage: draft CRUD/restore,
cost positif, multi-satuan exact, posting immutable, duplicate pair, saldo/kartu,
filter gudang, viewer/editor, shortcut/palette, sidebar collapse dan dark.
Desktop 1440x1000; tablet 1024x768/768x1024. Screenshot/report lokal ignored;
browser/server selalu ditutup. Chrome DevTools tetap dicoba dahulu; smoke login
bukan bukti seluruh workflow Stock. Catat cakupan masing-masing alat.

scripts/qa/apply-stock-local.php hanya untuk penerapan additive yang eksplisit:
migration/permission Stock, fingerprint akun/role/pivot/master sebelum/sesudah,
tanpa demo Stock. Jangan memakai migrate:fresh atau menjalankan demo tanpa arahan
pada MySQL pengguna.

## QA Pengeluaran Stock

`php artisan test --filter=StockIssue` mencakup schema legacy-preserving,
no-negative/agregat, replay/payload conflict, source line unique, multigudang,
snapshot signed ledger, FIFO order/residual, inactive master, corruption guard,
rollback persistence/audit exception/veto dan larangan down berisi posted data.

`php scripts/qa/stock-issues-mysql.php` memakai database generated disposable
pos_stock_issues_qa dan dua koneksi RR. Memeriksa stale/current balance dan replay
header/lines, native migration up/down, FK RESTRICT, transaction boundary dan
worker proses lain yang terbukti LOCK WAIT lalu ditolak saat stok terakhir
habis. Perlu akses metadata innodb_trx pada MySQL local. Cleanup finally;
gagal menghasilkan exit1 tanpa menampilkan payload/credential. Bukan load test
seluruh interleaving atau bukti checkout/payment end-to-end.

`node scripts/qa/stock-quantity-format.mjs` memeriksa 11 kasus angka Indonesia,
termasuk -0,5/-0,000001 dan nilai besar tanpa float. Node24 existing mendukung
import erasable TypeScript source; tidak memasang runner/dependency baru.

`node scripts/qa/stock-issues-browser.mjs` dengan QA_PLAYWRIGHT_MODULE existing
memakai fixture stock-fixture --issues pada SQLite/profile terisolasi.
Demo kabel CCTV keluar0,5m hanya di disposable, memeriksa signed ledger,
saldo9,5, filter dokumen, readonly, desktop/tablet Light/Dark dan console.
Screenshot/report ignored. DevTools tetap dicoba; smoke redirect/login bukan
klaim authenticated CRUD. Mobile tidak diuji, theme tidak diubah.

`php scripts/qa/apply-stock-issues-local.php` hanya MySQL local: migration
additive tanpa seeder/grant/reset atau pengeluaran pengguna. Fingerprint semua
kolom yang sudah ada sebelum migration dipertahankan; kolom snapshot nullable
baru tidak dianggap mutation historis. Tabel issue baru harus kosong.

## QA Pelanggan Dan Level

`php artisan test --filter=Parties` memeriksa CRUD, soft delete/restore,
permission/super-system, level aktif/terpakai, unique termasuk trashed,
rollback data/audit, no-op, privasi kontak dan demo idempotent.
`php scripts/qa/parties-mysql.php` memakai database generated pos_parties_qa
dengan suffix random tervalidasi, dua koneksi REPEATABLE READ, current read
sesudah snapshot stale, dirty-check status, FK restrict dan cleanup. Tidak
menguji seluruh interleaving/load concurrency produksi.

```powershell
$env:QA_PLAYWRIGHT_MODULE = 'C:/path/to/node_modules/playwright-core'
node scripts/qa/parties-browser.mjs
```

Fixture tests/Browser/parties-fixture.php hanya menerima database SQLite
disposable parties-browser di storage/framework/testing. Credential random
via stdin, server loopback sementara, browser/profile terisolasi, font CDN
distub dan cleanup server/browser di finally. Coverage: CRUD/persist/reload,
guard level termasuk pelanggan terhapus, filter/empty, readonly/outsider,
shortcut/palette, regresi route Inventory, expanded/collapsed desktop,
tablet 1024x768/768x1024, dark dan console. Screenshot/report lokal ignored.
Smoke DevTools redirect/login tidak diklaim sebagai QA authenticated CRUD.

scripts/qa/apply-parties-local.php hanya migration additive dan permission
catalog local, fingerprint data existing diperiksa. Tidak seed demo atau grant
otomatis, tidak migrate:fresh.

## QA POS Data Dan Keranjang

`php artisan test --filter='PosCartTest|PosReadBoundaryTest|PosRouteTest|LineAmountsTest'`
memeriksa metadata active/non-trashed, pagination/barcode, level harga nyata,
batch read, aggregate stock lintas satuan, precision/rounding/overflow, tamper,
permission/super-system dan fingerprint tanpa mutation. Tidak membuktikan posting
atau reservasi stok; quote read-only harus diperiksa ulang saat posting kelak.

`php scripts/qa/pos-live-local.php` hanya local MySQL, menyiapkan permission key
existing tanpa grant dan memeriksa katalog/quote demo existing. Tidak seed
master/harga/stock ulang. Fingerprint akun/grant/master/harga/stok/ledger/audit
harus identik; tidak mengklaim load/concurrency test. Demo CCTV/level/harga harus
sudah tersedia; script tidak membuat default transaksi.

```powershell
$env:QA_PLAYWRIGHT_MODULE = 'C:/path/to/existing/playwright-core'
node scripts/qa/pos-demo.mjs
node scripts/qa/pos-demo-browser.mjs
```

Nama script pos-demo dipertahankan untuk command QA existing, tetapi sekarang
menguji integrasi data nyata pada fixture SQLite disposable, bukan mock catalog.
Coverage: barcode unit jual, matrix level, backend quote/CSRF, stock error,
context change, subtotal invalidation, delayed real response, controlled 503
dan retry, empty, reset confirmation, shortcuts, cashier-only permission dan
Inventory admin regression. Desktop 1440x1000/tablet 1024x768 Light, tablet
768x1024 Light/Dark. Known console422 validation dan controlled503 diabaikan;
unexpected console/page errors gagal. Screenshot setelah toast habis/animasi
nonaktif, report ignored. Server/browser ditutup; mobile tidak diuji.
Chrome DevTools tetap dicoba dahulu sesuai urutan di atas.

## QA Matrix Harga Barang

`php artisan test --filter=ItemPrice` meliputi exact amount, matrix mandatory,
invalid/duplicate/stale, atomic workflow/audit, no-op, lifecycle ID dan demo
preservation. `php scripts/qa/item-prices-mysql.php` memakai database generated
pos_prices_qa yang tervalidasi, dua koneksi REPEATABLE READ, harga maksimum
DECIMAL(20,2) exact, current read level/unit, rollback dan cleanup. Tidak
memutasi database user atau mengklaim load/concurrency lengkap.

Fallback `node scripts/qa/inventory-browser.mjs --items-only` memakai fixture
Inventory dengan tiga level dan demo harga. Memeriksa required/zero, input
rupiah Indonesia, persist/reload, unit flag, permission readonly, desktop/tablet
Light/Dark serta console. Screenshot finite animation dinonaktifkan agar bukan
capture setengah transisi; dialog harus muat viewport. Dependency existing saja.

Penerapan lokal eksplisit: `php scripts/qa/apply-prices-local.php`, hanya MySQL
local, migration harga additive dan demo sembilan SKU yang dikenal. Fingerprint
akun/grant/master/stok/ledger dan seluruh harga existing diperiksa; seed diulang
tidak menimpa harga edit/trashed. Tidak ada migrate:fresh atau grant otomatis.

## QA Posting POS Atomic

`php artisan test --filter=PosCheckoutTest --compact` memeriksa net multi-payment,
snapshot/no private fields, retry canonical/unique collision, quote stale,
super-system invariant, multi-satuan, rollback sesudah Stock/Finance/invoice
persist gagal, audit veto, ownership/permission, CSRF419 dan posted immutable.
InvoiceSchemaTest memeriksa empty up/down; CheckoutLockBoundaryTest memastikan
lock/read dan published writers memerlukan transaction default caller.

`php scripts/qa/pos-checkout-mysql.php` hanya database generated
pos_checkout_qa_[16hex], dengan fixture CCTV/kelistrikan. Mencakup native DDL,
RR stale harga/customer/unit/method/flag jual (field error spesifik), dua worker
LOCK WAIT untuk replay sumber sama dan perebutan stok terakhir, replay snapshot
peer dan FK. Database/proses dibersihkan. Bukan load test seluruh interleaving;
lock level konservatif dapat menserialisasi checkout lintas gudang.

`php scripts/qa/apply-pos-checkout-local.php` hanya schema/permission catalog
additive. Fingerprint seluruh data bisnis existing termasuk permission lama dan
grant harus identik; hanya tiga key POS guard web yang boleh ditambahkan, tidak
grant/reset atau seed invoice. Metadata migrations dan cache/cache_locks turunan
dikecualikan (Spatie menginvalidasi cache). Tabel invoice baru wajib kosong.

Regresi katalog/quote memakai pos-demo-browser.mjs existing, terpisah dari QA
UI pembayaran di bawah. Dropdown Shortcut harus selesai mengembalikan fokus setelah Escape
sebelum Alt+F diuji; script menunggu state, bukan mengganti shortcut aplikasi.
DevTools discovery tetap dicoba; jika tool tidak tersedia catat BLOCKED, tidak
mengklaim fallback sebagai DevTools PASS. Desktop/tablet Light/Dark, bukan mobile.

## QA UI Checkout POS

`node scripts/qa/pos-payment-ui.mjs` memeriksa parsing rupiah Indonesia/scale2,
BigInt tanpa float, aturan lunas/satu cash/unique, overflow, ULID crypto dan shape
recovery. Non-cash berlebih tidak boleh menampilkan kembalian palsu.

```powershell
$env:QA_PLAYWRIGHT_MODULE = 'C:/path/to/existing/playwright-core'
node scripts/qa/pos-checkout-browser.mjs
node scripts/qa/pos-demo-browser.mjs
```

Coba discovery Chrome DevTools MCP dahulu; jika tool tidak tersedia catat
BLOCKED terpisah dari hasil fallback. Browser memakai Playwright existing,
server loopback/profile terisolasi dan SQLite parties-browser-[16hex] pada
storage/framework/testing. Fixture memakai credential random via stdin, demo
master relasional CCTV/kelistrikan dan stok disposable; tidak membuat transaksi
di database pengguna. Font CDN distub, browser/server ditutup pada finally.
Verification helper menolak environment/database/path lain dan hanya mengeluarkan
counts; repricing untuk QA terbatas ke fixture. Artefak screenshot/report ignored.

Coverage checkout: multi-payment/kembalian, metode gagal/reload, noncash berlebih,
double submit, respons hilang setelah commit lalu pending reload/retry payload/key
identik, stok/payment tidak ganda, quote stale422/cart tetap, create-only tidak
bisa membayar, storage unavailable mencegah POST, receipt GET/reload/cetak.
Desktop1440x1000, tablet1024x768/768x1024, Light/Dark; screenshot diperiksa visual
dan overflow. Cetak memeriksa portal receipt saja, background putih dan scroll
lock dilepas pada media print termasuk Dark. Window.print distub: tidak mengklaim
driver/printer fisik atau pagination receipt panjang telah diuji. Mobile tidak diuji.

503/ERR_FAILED/422 yang diinjeksi dicatat terpisah; console/page error lain gagal.
Regresi katalog/quote/shortcut memakai pos-demo-browser, bukan mengganti QA
checkout. Bukti row lock/concurrency tetap melalui helper MySQL di atas, tidak
dianggap terbukti oleh SQLite/browser. Recovery hanya per user/tab; hilang tab/
storage memerlukan rekonsiliasi sebelum membuat pembayaran baru dengan key baru.

## QA Riwayat Penjualan

`php artisan test --filter=InvoiceHistoryTest --compact` memeriksa guest/outsider/
create-only, post own scope pada rows/count/options/detail, view dan super-system,
filter WIB tepat midnight/end-day, literal wildcard/SQL-like text, master changed/
deleted snapshot, pagination stable, nominal besar exact, whitelist/tamper dan
read tidak mengubah invoice/Stock/Finance/activity. Inertia backend test memakai
withoutVite; validasi asset nyata dilakukan pada build/browser terpisah.

`php scripts/qa/pos-checkout-mysql.php` juga memeriksa read history native:
grouped snapshot choices, scope, LIKE escape, batas tanggal WIB dan decimal string;
tetap hanya database generated/cleanup, bukan database bisnis pengguna.

```powershell
$env:QA_PLAYWRIGHT_MODULE = 'C:/path/to/existing/playwright-core'
node scripts/qa/invoice-history-browser.mjs
```

DevTools discovery dahulu; BLOCKED jika tool tidak tersedia, fallback existing
dicatat terpisah. Fixture parties-browser SQLite guarded memakai seed master
module CCTV/kelistrikan dan PostInvoice nyata:28 invoice, dua kasir/dua gudang.
tests/Browser/invoice-history-data.php hanya menerima path/environment disposable,
credential via stdin dan menolak seed jika invoice sudah ada. Fingerprint
invoice/Stock/Finance/activity sebelum/sesudah browser harus identik.
Browser: own/view/outsider/create-only, filters/URL/reload/pagination, shortcut/
palette, historical master, receipt error/reload/stale cancel/print dan readonly.
Desktop1440x1000, tablet1024x768/768x1024, Light/Dark, expanded/collapsed;
console unexpected kosong,503 yang diinjeksi terpisah. Browser/server ditutup
pada finally, report/screenshot ignored dan diperiksa visual. Bukan mobile,
printer fisik, load test atau rekonsiliasi otomatis transaksi ambigu.

## QA Penerimaan Internal Finance

`php artisan test --filter=RecordSalePaymentTest --compact` mencakup net cash,
snapshot/privacy/actor, replay canonical/conflict, validasi master, history HTTP
guard termasuk super-system, assignment recheck, audit veto/rollback dan FK.
PaymentReceiptSchemaTest mencakup empty up/down additive. SQLite bukan bukti
row lock atau precision nominal besar native MySQL.

`php scripts/qa/payment-records-mysql.php` hanya membuat database generated
pos_payment_records_qa_[16hex], tidak menulis transaksi database pengguna.
Mencakup native migration, RR stale status/assignment, replay/current history,
nominal di atas integer aman JS dan batas decimal30,2, worker proses terpisah
terbukti LOCK WAIT lalu replay receipt yang sama, FK RESTRICT serta guard down.
Database generated dibersihkan, error teredaksi/exit1. Bukan load test seluruh
interleaving invoice+Stock+Finance sebelum integrasi POS selesai.

`php scripts/qa/apply-payment-records-local.php` hanya migration Finance local
additive, fingerprint seluruh kolom/tabel pada schema project aktif (kecuali
metadata migrations). Tidak seed/grant/reset atau membuat transaksi pengguna.
Tabel baru harus kosong. Jangan down migration yang sudah berisi penerimaan.
Browser regresi master memakai helper di bawah; guard histori baru diperiksa
HTTP/action/MySQL; QA UI checkout Sales/POS memakai helper terpisah di atas.

## QA Master Finance/Payments

`php artisan test --filter=Payments` mencakup ULID, permission tiap mutation,
CRUD/restore, unique termasuk trashed, kompatibilitas/akun aktif, guard referensi
termasuk metode terhapus, no-op, privasi audit, rollback, filter/choices dan demo
idempotent tanpa grant. Migration up/down memakai database test disposable.

`php scripts/qa/payments-mysql.php` membuat database generated
pos_payments_qa dengan suffix random tervalidasi. Dua koneksi REPEATABLE READ
menguji reference current read sesudah snapshot lama, akun terbaru saat
assignment, dirty check, assignment berubah saat restore, FK RESTRICT dan demo
idempotent. Cleanup database disposable pada finally; bukan load test atau
bukti semua interleaving concurrency produksi.

```powershell
$env:QA_PLAYWRIGHT_MODULE = 'C:/path/to/existing/playwright-core'
node scripts/qa/payments-browser.mjs
```

Coba discovery Chrome DevTools MCP dahulu. Jika tool tidak tersedia, catat
BLOCKED dan gunakan fallback existing di atas tanpa memasang dependency.
Fixture `tests/Browser/payments-fixture.php` hanya SQLite disposable
payments-browser pada storage/framework/testing. Credential random via stdin,
server loopback/profile terisolasi, font CDN distub, browser/server ditutup pada
finally. Screenshot/report ignored, bukan data pengguna.

Coverage browser: CRUD/restore dua master, relasi persist/reload, pilihan akun
sesuai jenis dan reset saat jenis berubah, metadata conditional/masked, kode
duplikat/error, guard akun terpakai termasuk metode terhapus, filter/search/empty,
readonly/outsider, shortcut/palette, sidebar expanded/collapsed, Light/Dark,
desktop1440x1000 dan tablet1024x768/768x1024. Mobile tidak diuji. Console/page
error tidak terduga harus gagal; screenshot diperiksa visual dan overflow.

`php scripts/qa/apply-payments-local.php` hanya MySQL local: migration Finance
additive, katalog permission tanpa grant dan demo dua akun/tiga metode yang
idempotent. Fingerprint data existing user/role/pivot/master/harga/stok/ledger
serta row Finance/audit/permission existing harus identik. Tidak migrate:fresh,
reset password, membuat saldo/payment record, atau mengaktifkan pembayaran POS.

## QA Dependency Security

Untuk pembaruan dependency, gunakan update terarah tanpa audit fix --force.
Periksa diff lockfile/constraint/engine dan audit production maupun dev:

```powershell
npm audit
npm audit --omit=dev
composer audit --locked --no-interaction
node scripts/qa/dependency-security.mjs
php artisan test --filter='MarkdownDependencyTest|NotificationMarkdownTest'
```

Script parser berjalan dalam worker 10 detik tanpa eksekusi shell; memeriksa
line terminator sesudah comment, chain parse/quote, offset invalid/nested dan
kontrol normal concurrently/PostCSS. Test Markdown memeriksa escaping tag
terlarang, table/paragraf bounded, serta HTML/text email reset/verifikasi tanpa
delivery. Tidak mengklaim simulasi DoS produksi atau uji lintas-shell penuh.

## QA Patch HTTP Foundation

`php vendor/bin/phpunit tests/Unit/HttpFoundationHeaderTest.php` mereproduksi
Cache-Control whitespace space/tab/mixed melalui Request/HeaderBag dengan
pcre.backtrack_limit10000 yang dipulihkan pada finally. Directive max-age dan
no-cache tidak boleh hilang; header normal/quoted dan split separator space/tab
tetap kompatibel. RED7.4.18 dan GREEN7.4.21 dicatat pada
[work item patch](work-items/http-foundation-security-patch/README.md).
Jalankan composer audit --locked/validate --strict dan full backend/browser
setelah perubahan package HTTP. Test bounded in-memory, bukan DoS server hidup
atau klaim benchmark seluruh regex/input. Tidak patch vendor manual.

## QA UI Refund Dan Riwayat

`node scripts/qa/sale-return-refund-devtools.mjs` memakai QA_DEVTOOLS_ENTRY
untuk executable MCP existing, stdio/headless/isolated tanpa install atau profile
user. `node scripts/qa/sale-return-refund-browser.mjs` memakai
QA_PLAYWRIGHT_MODULE untuk Playwright existing. Keduanya membuat SQLite disposable,
credential random stdin, server dan session terpisah, kemudian cleanup; artifact
di storage/framework/testing diabaikan Git. Tidak menjalankan payout di DB user.

Smoke DevTools: login, quote/konfirmasi positif dan nol, hasil readonly, history
refund, console/network serta framing1440/1024/768. Playwright: angka Indonesia,
unique split, error403/500, stale quote nyata, abort quote, timeout30s (clock),
5xx dan respons hilang setelah commit, retry body identik/no-duplicate, nol/sen
terakhir, permission/readonly, Light/Dark dan sidebar expanded/collapsed.
Ctrl+Enter harus berfungsi dari level dialog, termasuk nol tanpa input fokus.
Screenshot diperiksa visual; mobile tidak termasuk scope.

`php scripts/qa/payment-history-mysql.php` juga menguji refund28digit/scale2
melalui UNION dengan sale scale2 dan purchase scale6, source_type/detail terpisah,
filter snapshot dan privacy. Pastikan SELECT DATABASE() adalah nama random QA
sebelum migrate; URL koneksi tidak boleh menimpa database disposable.
Bukti aktual pada [checklist refund](work-items/sale-return-refund/tasks.md).

## QA Keranjang Tertahan

- Focused `HeldCartTest` + `PosCheckoutTest`: ownership juga untuk super-system,
  permission, validation, no-ledger hold/cancel, reprice, optimistic version,
  replay dan rollback audit/stock/payment.
- `php scripts/qa/held-carts-mysql.php`: database random `pos_held_qa_*` terpisah,
  migration native ULID/FK, dua checkout warehouse/key berbeda dibuktikan
  menunggu held row yang sama di performance_schema. Tepat satu invoice,
  stock issue dan receipt; worker lain ditolak dan replay pemenang aman.
  Membutuhkan akses create/drop database QA dan baca performance_schema; tidak
  pernah menjalankan reset/seeder pada database toko. DB QA dihapus di finally.
- `node scripts/qa/held-carts-browser.mjs` dengan QA_PLAYWRIGHT_MODULE existing:
  Chrome headless, SQLite/session/storage/server loopback terpisah, fixture
  credential acak via stdin. Tahan/panggil/edit/batal/reload/reprice, dua tab,
  recovery pembayaran, screenshot/framing desktop1440 dan tablet1024.
  `QA_HELD_FOCUS=recovery` membatasi rerun ke recovery/update/cancel jika core
  sudah lulus pada source runtime yang sama; jangan menafsirkannya full run.
- Coba discovery Chrome DevTools MCP dahulu. Jika tidak tersedia, catat BLOCKED
  beserta fallback browser; jangan menyebutnya DevTools PASS. Bukti aktual ada
  pada [checklist](modules/Sales/POS/work-items/held-carts/tasks.md).

## QA Barcode Scanner

`node scripts/qa/barcode-unit.mjs` menguji encoding JsBarcode/quiet zone, kode
internal string20 digit, leading zero dan decimal BigInt, unit/cost pembelian,
agregasi stok POS. Node24 registerHooks hanya pada harness agar import TS lokal
resolved; bukan loader runtime aplikasi atau dependency baru.

`node scripts/qa/barcode-browser.mjs` dengan QA_PLAYWRIGHT_MODULE existing:
Chrome terpasang, SQLite/session/storage/server loopback disposable. Fixture
barcode_demo hanya untuk testing terpisah, tidak mengubah DB toko. Covers generate/
save/OEM, pixel batang hitam/putih, print terisolasi, scan burst/unknown/qty/stok,
dan draft pembelian/harga/satuan/no-ledger. `QA_BARCODE_FOCUS=purchase` mengulang
hanya pembelian setelah koreksi lokal, bukan klaim full rerun.

Artifact label-visual.html hanya berisi label barang fiktif + CSS, tanpa auth/CSRF/
session; dapat diperiksa memakai Chrome DevTools MCP pada isolated context.
QA interaksi penuh tetap di harness Chrome. Screenshot/sizes/console diverifikasi;
uji optik scanner dan printer fisik tetap UAT, tidak diklaim dari screenshot saja.

## QA Stock Opname

`php artisan test --compact --filter=StockCountTest`: freeze tiga pintu ledger,
context palsu, snapshot, kosong/nol, tambah barang, gudang lain, review/reopen,
permission, selisih tambah/kurang/nol/habis, replay dan audit rollback.

`php scripts/qa/stock-counts-mysql.php`: database generated pos_count_qa_ +16hex,
bukan database toko. Tiga worker nyata LOCK WAIT memverifikasi kedua urutan
start-versus-writer dan posting-versus-retry, exact decimal serta cleanup.

Browser: QA_STOCK_COUNTS=1 dan QA_PLAYWRIGHT_MODULE existing pada
`node scripts/qa/workspace-tables-charts-browser.mjs`. SQLite/session/cache
disposable, DB_URL dinetralkan, koneksi efektif diperiksa sebelum mutation.
Menguji mulai/hitung/review/post out-in/cancel, Indonesia, F1, filter, readonly
posted dan izin desktop/tablet. Transaksi sumber/Finance harus identik, hanya
dua koreksi opname expected. QA_DEVTOOLS_ENTRY opsional memakai executable
MCP cached untuk smoke terpisah; catat blocker bila login MCP tidak selesai.

`php scripts/qa/activate-stock-counts-local.php` hanya sesudah backup terverifikasi:
satu migration, catalog additive tanpa grant/demo/freeze, fingerprint seluruh
data/kolom/metadata existing (kecuali cache/session) dan route cache. DDL MySQL
tidak rollback otomatis. Jangan rollback schema berisi sesi.

## QA Autocomplete Master

`node scripts/qa/autocomplete-unit.mjs` memeriksa label React/nested options,
pencarian literal, deduplikasi ID, metadata disabled dan serializer multipart.
`QA_MASTER_AUTOCOMPLETE=1` pada workspace-tables-charts-browser.mjs memakai
Chrome existing dengan SQLite/cache/session disposable. QA_DEVTOOLS_ENTRY
opsional mencoba executable MCP cached; timeout dicatat BLOCKED, bukan PASS.
Alur: klik/keyboard/empty/Escape, pilihan terkunci, tambah supplier/barang,
cancel parent, isian draft terjaga dan master dapat dipilih sesudah reload.
Tidak membuat draft/posting; fingerprint pembelian/stok/FIFO/Finance identik.

`php scripts/qa/activate-master-autocomplete-local.php` hanya metadata baca-saja,
route cache dan fingerprint seluruh tabel/kolom/grant existing (kecuali
cache/session). Tidak migration, seed, repricing atau mutation toko.
Lihat [checklist](work-items/master-autocomplete/tasks.md).

## QA Bantuan Harga Persen

PriceMarkupTest/MarkupPriceTest/ItemPricesSeederTest menguji acuan pembelian
diterima, bukti receipt, lintas gudang, draft diabaikan, custom level, konversi
exact/rational dan HALF_UP sekali, nol/overflow/invalid/CSRF/permission serta
preview tidak menulis harga/ledger/audit. UnitLookup memakai batch existing.

QA_PRICE_MARKUP=1 pada workspace-tables-charts-browser.mjs memakai fixture
SQLite/cache/session/credential disposable dan Chrome/Playwright existing.
QA_DEVTOOLS_ENTRY opsional untuk bin MCP cached actual, status dilaporkan
terpisah. Menguji persen Indonesia, preview/apply/cancel/no-save, harga manual
setelah apply, save/reload, custom level, tanpa pembelian dan desktop/tablet.

activate-price-markup-local.php memeriksa lookup biaya MySQL existing baca-saja,
memperbarui route cache, membandingkan fingerprint semua tabel/kolom/grant
existing kecuali cache/session. Tidak menjalankan migration, seed atau repricing.
Skenario edge berada pada database test, bukan membuat transaksi di data toko.
[Bukti](work-items/price-markup/tasks.md).

## QA Stok Minimum

Focused MinimumStockTest/StockSeederTest memeriksa batas nol/sama, perubahan
saldo nyata, exact besar, pagination/filter literal, no-op/stale/duplikat,
soft delete/restore, permission independen, master nonaktif dan audit rollback.
minimum-stock-mysql.php memakai database generated pos_minimum_qa_ +16hex,
memeriksa koneksi efektif sebelum migrate dan cleanup finally. Tidak ada
perubahan saldo/FIFO/payment oleh pengaturan.

QA_MINIMUM_STOCK=1 pada workspace-tables-charts-browser.mjs menguji alur berubah
dengan QA_PLAYWRIGHT_MODULE existing. QA_DEVTOOLS_ENTRY dapat memakai bin MCP
cached/stdio untuk smoke nyata, tanpa instalasi/editor/OS runner. Status MCP
dan fallback dicatat terpisah bila gagal. QA_MINIMUM_STOCK_LAYOUT=1 hanya
mengulang layout desktop/tablet setelah class berubah, bukan regresi alur ulang.

Setelah pos:backup --verify, activate-minimum-stock-local.php menjalankan satu
migration dan catalog idempotent tanpa auto-grant/demo/batas toko, memverifikasi
fingerprint semua data/grant existing dan route cache. Tidak rollback schema
berisi pengaturan. Bukti pada [work item](work-items/minimum-stock/tasks.md).

## QA Kategori Dan Merek

Focused ItemClassificationsTest/ItemClassificationIntegrationTest memeriksa
CRUD, ULID/kode tombstone, audit, izin, optional/omit/null, invalid/nonaktif,
filter/pagination, harga dan fingerprint ledger yang tidak berubah.
`php scripts/qa/item-classifications-mysql.php` memakai database acak disposable,
menguji REPEATABLE READ snapshot stale, referensi soft-deleted, current active
read, peer lock timeout serta cleanup. Jangan mengganti targetnya ke DB toko.

QA_ITEM_CLASSIFICATIONS=1 pada workspace-tables-charts-browser.mjs menguji
master CRUD/restore/used guard, Barang/filter, POS Visual, scan di luar
filter dan quick-create pembelian pada desktop/tablet. QA_PLAYWRIGHT_MODULE
memakai library existing; QA_DEVTOOLS_ENTRY opsional memakai bin MCP cached
terisolasi. Fingerprint transaksi/stok/FIFO/Finance wajib identik. Fixture
classification_demo hanya SQLite testing; bukan seed data toko.

Sesudah backup verified, activate-item-classifications-local.php hanya satu
migration additive dan route cache. Hash kolom/baris existing tetap identik;
dua referensi baru nullable, tanpa backfill/seed/grant. DDL MySQL tidak rollback
otomatis; jangan rollback schema berisi data. Bukti pada
[checklist](modules/Inventory/Items/work-items/categories-brands/tasks.md).

## QA Tooling Standalone Windows

[Tooling Windows](../deployment/windows/README.md) memiliki assertion harness
native terpisah dari PHPUnit. Jalankan dengan SDK portable/CLI home privat dan
`DOTNET_GENERATE_ASPNET_CERTIFICATE=false`. Gunakan lockfile dan source commit,
verifikasi semua file payload serta keberadaan utilitas CSS hasil Vite.
Build/preflight read-only bukan bukti install, lisensi, Windows lifecycle,
WebView2 aktual, reboot, LAN, backup/restore atau hardware. Gate tersebut tetap
memerlukan OS disposable dan bukti tersendiri pada
[checklist installer](work-items/windows-standalone-installer/tasks.md).

## Checklist Invariant Transaksi

Saat menyentuh Sales POS, Purchasing, Inventory Stock, Returns, atau Finance
Payments, verifikasi hal berikut sesuai scope:

- [ ] Gudang dipilih dan tervalidasi.
- [ ] Stok tidak bisa minus.
- [ ] FIFO per `item + warehouse`.
- [ ] Semua kuantitas disimpan dalam base unit.
- [ ] Harga mengikuti customer level dan satuan.
- [ ] Diskon persen dan nominal tersimpan sebagai snapshot.
- [ ] Pajak tersimpan sebagai snapshot.
- [ ] Multi payment tidak membuat total bayar tidak konsisten.
- [ ] Posted transaction tidak diedit bebas.
- [ ] Retur, void/reversal, atau adjustment audited.
- [ ] Activity log tidak menggantikan ledger stok/payment.
