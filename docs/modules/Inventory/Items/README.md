# Inventory/Items

## Status

Active: fondasi backend Increment 4A/4B selesai dan terverifikasi pada
9 Oktober 2026; endpoint internal data/store tersedia sejak Increment 5B pada
10 Oktober 2026. CRUD backend dan UI desktop/tablet tersedia pada Increment 6;
lookup barang/satuan serta guard histori stok awal tersedia melalui Stock.
Transaksi POS/pembelian tersedia pada module masing-masing; Items menyediakan
katalog/satuan dan metadata gambar, bukan pemilik posting transaksi.

## Tujuan Dan Boundary

Pengembangan gambar utama: [work item](work-items/item-image/README.md).
Satu gambar opsional memakai Media Library, tetap terpisah dari barcode per
satuan dan tidak mengubah harga/stok. Panduan operator:
[gambar dan barcode](../../../user-guide/GAMBAR-BARANG.md).
Upload/ganti gambar menghasilkan preview privat WebP maksimal 640 x 640,
quality 80 tanpa upscale. Original tetap disimpan, endpoint memprioritaskan
preview dan fallback original untuk gambar lama. Tidak ada konversi massal.
Crop/preview upload tersedia pada form yang sama, termasuk quick-create:
[scope dan QA](work-items/image-crop/README.md). Apply hanya mengganti File lokal;
server tetap menerima upload melalui workflow serta validasi existing.

Memiliki barang, SKU, base unit, satuan jual/beli, barcode per satuan barang,
dan rasio langsung ke base unit. Workflow form menyimpan matrix harga melalui
public contract Sales/Parties, bukan memiliki persistence harga. Tidak memiliki stok, FIFO,
payment atau transaksi POS. Kategori/merek adalah metadata opsional milik Items,
dengan halaman master terpisah, bukan module atau bounded context baru.

## Public Boundary Dan Dependency

CreateItem adalah use case internal. Data input berada di Application/DTOs;
port persistence berada di Application/Contracts. Model Eloquent tetap privat.
ItemUnitUsage memiliki consumer ManageUnit untuk guard satuan terpakai, termasuk
referensi terhapus. Tidak membuat event/contract transaksi hipotetis. Items memakai UnitLookup dan UnitData dari
public boundary Units untuk membaca satuan aktif, bukan model Eloquent Units.

ItemStockLookup/ItemStockData memiliki consumer Stock (form, draft/posting dan
demo). Lookup aktif memuat unit/rasio melalui adapter Items; lock memerlukan
transaction default bersama dan satuan dikunci dahulu. Relasi unit memakai
current locking read ketika diminta, bukan eager read snapshot lama MySQL.
ManageItem memakai StockUsage: barang berhistori tidak boleh dihapus/nonaktif,
unit existing tidak boleh dibuang atau rasionya berubah. Rename, barcode/flag
dan tambahan unit tetap diperbolehkan; snapshot posted tidak ikut berubah.

Domain ConversionRatio bebas framework dan memakai brick/math yang sudah
tersedia melalui dependency Laravel. ServiceProvider menghubungkan repository
ke adapter serta memuat migration/route. Route data/store memanggil ListItems
dan SaveItemCatalog melalui Presentation; HasMiddleware memakai can per action.
UI resources/js/pages/inventory/items memakai komponen lokal untuk tabel, form,
dan editor konversi. Response/validation contract tersedia pada docs/API.md.

## Data, Permission, Dan Demo

- items dan item_units memiliki ULID dan soft delete sebagai master mutable.
- SKU dan barcode unik tetap direservasi setelah soft delete.
- Permission awal: inventory.view dan inventory.manage, guard web.
- Perubahan diaudit memakai inventory.items dan inventory.item_units.
- ItemsDemoSeeder memerlukan Units demo terlebih dahulu; memanggil CreateItem
  dan tidak menimpa barang existing, termasuk data terhapus.

Form create/edit mewajibkan semua harga satuan jual x level aktif. SaveItemCatalog
mengorkestrasi katalog dan ItemPriceCatalog dalam satu transaction. ListItems
membaca batch harga melalui contract yang sama. CreateItem internal tetap dapat
dipakai fixture/provisioning tanpa harga; bukan workflow publik barang.
Detail: [work item harga](../../../work-items/item-price-matrix/README.md).

## Operasi

Kategori/merek: [scope dan bukti](work-items/categories-brands/README.md).
`item_categories`/`item_brands` menyimpan kode unik, nama, status dan soft delete;
`items.category_id`/`brand_id` nullable, maksimal satu masing-masing dan tanpa
subkategori. Barang lama tidak diisi otomatis. Referensi barang termasuk yang
terhapus melarang hapus/nonaktif master; guard memakai current locking read.
Urutan lock: level harga (workflow katalog), kategori, merek, satuan, barang.
Update yang tidak mengirim field mempertahankan nilai, null eksplisit melepas.
Audit klasifikasi memakai inventory.item_categories/item_brands; perubahan
referensi barang tercatat inventory.items. Permission inventory.view/manage
existing, tanpa grant baru. Demo master eksplisit local/testing, tidak mengubah
relasi barang existing; relasi contoh berada di fixture QA disposable.
`ItemClassificationLookup.choices` menyediakan id/kode/nama aktif untuk POS dan
quick-create pembelian. `SaleItemCatalog.search` menerima filter opsional
category_id/brand_id sebelum pagination. Scan/findMany/quote/checkout tetap tidak
dibatasi filter; DTO penjualan dan snapshot/FIFO/harga tidak ditambah klasifikasi.
[Panduan operator](../../../user-guide/KATEGORI-MEREK.md).

Editor harga memiliki bantuan markup persen per level aktif, preview dari harga
beli terakhir diterima lintas gudang, lalu Terapkan ke form dan Simpan terpisah.
Preview hanya inventory.manage dan tidak mengubah harga/ledger/audit. Units
mengikuti isian konversi form, harga final tetap bisa diedit. Belum ada pembelian:
harga manual. Lookup public PurchaseCostLookup milik Purchasing dan perhitungan
melalui ItemPriceCatalog.markup milik Parties; tidak mengimpor domain privat.
[Scope/bukti](../../../work-items/price-markup/README.md),
[panduan](../../../user-guide/HARGA-BARANG.md). Tanpa schema/dependency baru.

```powershell
php artisan migrate
php artisan db:seed --class="App\Modules\Inventory\Units\Database\Seeders\UnitsDemoSeeder"
php artisan db:seed --class="App\Modules\Inventory\Items\Database\Seeders\ItemsAccessSeeder"
php artisan db:seed --class="App\Modules\Inventory\Items\Database\Seeders\ItemsDemoSeeder"
php artisan test --filter="Items|UnitLookup"
```

Detail tersedia pada [specification](specification.md), [plan](plan.md), dan
[tasks](tasks.md). Gap typecheck baseline sudah diperbaiki pada commit terpisah
`a1c2854`; hasil gate akhir ada pada work item Inventory Foundation.

SaleItemCatalog menyediakan katalog penjualan untuk Sales/POS: metadata barang
dan unit jual aktif, search/barcode paginated serta batch lookup. Adapter Items
memakai UnitLookup batch, bukan model privat Units; tanpa stok/HPP/pricing di
DTO ini. Contract lengkap pada docs/API.md.

Barcode scanner/label: [work item](../../../work-items/barcode-scanner/README.md).
SaleItemCatalog.scan menerbitkan SaleScanData (SaleItemData + unitId), exact
barcode prioritas atas SKU, termasuk reservasi tombstone dan status/flag aktif.
Generate hanya mengisi field kosong; save memakai validasi/audit existing.
Label Code128 dari data tersimpan memakai JsBarcode, tanpa bulk overwrite.
