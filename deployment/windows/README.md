# Build POS Windows Standalone

## Status

Paket installer offline lengkap diimplementasikan: desktop WebView2, runtime
Apache/PHP privat, wizard database/pemilik, HTTPS, service web dan pemicu Laravel
Scheduler opsional, backup sebelum update, repair dan uninstall tanpa hapus data.
Statusnya **kandidat privat, belum disahkan pada Windows bersih**. Tidak
menjalankan pemasangan service/trust/firewall/runtime pada PC toko sebagai QA.

Target aktif: Windows 10 x64 versi 1809/build 17763 atau lebih baru, termasuk
Windows 11 x64. Windows 8/8.1 tidak dilanjutkan; .NET/WebView2 tetap.
Guard paket bukan bukti semua edisi Windows memiliki dukungan vendor aktif.

Revisi user 23 November 2026: MySQL beserta mysql/mysqldump dipasang manual
oleh admin, tidak dibundel atau dikelola installer. Pengajuan Oracle dihentikan
sebelum dikirim. Manifest membedakan vendor bundled dari prasyarat eksternal.
`-Distribution` membangun EXE dari payload aplikasi PASS yang source frontend dan
lockfile-nya identik. Pin/hash/signature vendor dan smoke HTTPS diperiksa sebelum
compiler. Tidak membeli lisensi atau mengganti MySQL/lisensi POS. Review hak
distribusi final dan penerimaan Windows tetap wajib sebelum rilis klien.

## Isi

- `components.lock.json`: SDK/SHA512 dan pin SHA256 vendor runtime/compiler;
  prasyarat MySQL manual dipisahkan dari komponen bundled.
- `app-files.json`: source build dan payload yang boleh disalin.
- `build.ps1`: build privat dari commit aplikasi, test pengaman, EXE preflight,
  lalu opsional vendor produksi/aset frontend di staging baru.
- `scripts/package-installer.ps1`, `installer/pos.iss`: build satu EXE offline.
- `src/Pos.Setup`: wizard WinForms, verifier, TLS dan lifecycle milik instalasi.
- `src/Pos.Desktop`: kasir WebView2 non-admin, profil lokal dan origin terbatas.
- `src/Pos.Scheduler`: host Windows tanpa terminal; web dan Scheduler terpisah.
- `config/`: template Apache/PHP tanpa path atau credential toko.
- `tests/Pos.Deployment.Tests`: assertion harness .NET tanpa test SDK eksternal.
- `scripts/verify-payload.ps1`: pemeriksaan ulang payload menggunakan verifier
  yang sudah dibangun. Tidak menjalankan Laravel atau mengakses database.

Semua SDK, download, staging dan report berada di
`storage/app/private/windows-installer/`, diabaikan Git. Jangan membagikan
direktori tersebut sebagai installer; staging mengandung dependency builder.
Hanya `application/` hasil akhir yang dinilai sebagai payload aplikasi.
Jika ada recovery build, ikuti `applicationDirectory`/`applicationManifest`
pada `build-report.json`; artefak pada `discardedArtifacts` tidak boleh dipakai.

## Menjalankan Build Privat

Dari root repository, memakai PowerShell Windows bawaan:

```powershell
./deployment/windows/build.ps1 -SourceCommit <commit-40-karakter> -FetchBuildTools -ApplicationPayload
```

Untuk paket EXE, setelah vendor pada lock dan build aplikasi PASS tersedia:

```powershell
pwsh -NoProfile -File ./deployment/windows/build.ps1 -SourceCommit <commit-40-karakter> -Distribution -VerifiedApplicationBuild <folder-build-aplikasi-PASS>
```

Builder paket memakai PowerShell 7 (`pwsh`, build-only), bukan runner aplikasi.
Hasil ada di `storage/app/private/windows-installer/builds/i-*/output/`:
satu `POS-Setup-*-win-x64.exe` dan checksum SHA256. Report di parent menyatakan
`buildVerified`, `installVerified`, source aplikasi dan hash source tooling.
Jangan membagikan seluruh staging. EXE tanpa code signing sesuai keputusan user
30 November 2026; proteksi
Windows tidak boleh dimatikan untuk menyembunyikan warning publisher.

Runtime vendor dikunci di manifest; hash/signature salah berarti berhenti.
Smoke menjalankan Apache/PHP bundled pada port loopback acak, CA fixture tanpa
trust OS, data sementara, tanpa koneksi DB. Login/aset offline/cookie secure,
redirect `/login`, media publik dan penolakan URL privat diuji. Ini bukan
kelulusan SCM, MySQL 8.4, WebView2 interaktif atau Windows bersih.

`-FetchBuildTools` hanya mengunduh SDK ZIP ke folder privat bila belum ada;
bukan menjalankan installer SDK global. Hash SHA512 diperiksa sebelum ekstraksi,
publisher `dotnet.exe` harus Microsoft/Authenticode Valid, versi SDK harus sama
dengan `global.json`. Jangan mengubah ExecutionPolicy global atau bypass proteksi
Windows bila script diblokir; minta admin meninjau script dan kebijakan setempat.

Tanpa `-ApplicationPayload`, hanya test dan EXE preflight yang dibangun.
Build aplikasi awal memerlukan koneksi internet dan tool pembuat PHP 8.4/Composer/Node/npm;
ini bukan dependency yang akan diwajibkan pada komputer klien. Runtime PHP
bundled dinilai melalui smoke terisolasi pada build paket, bukan runtime Laragon.

Pipeline aplikasi:

1. `git archive` hanya path allowlist pada commit, bukan menyalin workspace.
2. Tolak symlink/submodule/traversal/duplicate dan file privat pada source.
   Marker `.git` kosong membatasi pencarian ignore Tailwind ke staging;
   `.gitignore` dari commit menghindari scanning vendor/node_modules. Tidak ada
   metadata repository atau marker tersebut yang masuk payload.
3. `composer install --no-dev --no-scripts --no-plugins` dari lockfile.
   Tidak memanggil seeder, `artisan`, migrasi atau key generation.
4. `composer check-platform-reqs --no-dev`, `npm ci`, typecheck, lint tanpa
   `--fix`, lalu build Vite. Environment aplikasi builder tidak diwariskan.
5. Salin payload final tanpa node_modules/build cache/storage lokal. Buat
   `application-manifest.json`: commit, panjang file dan SHA256 setiap file.
   Build juga menolak CSS yang kehilangan utilitas dasar Tailwind; exit Vite
   saja tidak cukup untuk meluluskan staging di dalam direktori ignored.
6. Verifier menolak file tambahan/hilang/berubah, direktori privat walau kosong,
   env/SQL/key/media/cache/hot/LSP, serta symlink/junction.
7. `build-report.json` menghubungkan commit aplikasi, hash script/EXE/manifest/
   lockfile dengan hasil. Tooling belum committed ditandai, tidak disamarkan
   sebagai build dari commit bersih.

Build gagal tidak menghapus staging atau data lain. Periksa artefak gagal
sebelum membuat build baru; tidak ada recursive cleanup otomatis.

## Pemeriksaan Terfokus

Dengan SDK portable yang sudah tersedia, dari root repository:

```powershell
./storage/app/private/windows-installer/tools/dotnet-10.0.404/dotnet.exe run --project deployment/windows/tests/Pos.Deployment.Tests/Pos.Deployment.Tests.csproj -c Release --no-restore
```

Gunakan environment proses yang sama dengan builder: `DOTNET_ROOT`,
`DOTNET_CLI_HOME`, `NUGET_PACKAGES` menunjuk direktori privat dan
`DOTNET_GENERATE_ASPNET_CERTIFICATE=false`. SDK dapat membuat sertifikat
development pada first-run tanpa opsi terakhir; builder menonaktifkannya.
Jangan memakai `dotnet test` untuk harness ini: tidak ada test adapter yang
akan menemukannya. Exit nonzero dan nama kasus adalah indikator gagal.

`Pos.Setup.exe --preflight-defaults` membaca OS/admin/port HTTPS/folder/nama service POS;
exit `0` berarti pemeriksaan awal lulus, `2` konflik/prasyarat belum terpenuhi,
`1` error pembacaan/argumen. Exit 0 bukan izin lisensi atau bukti install.
Port DB yang terpakai bukan konflik, karena MySQL dikelola admin. Preflight
ini tidak menguji koneksi/hak database atau ketersediaan alat backup;
output CLI menyatakan `databaseConnectionVerified=false`.
Windows 10 x64 1809/build 17763 ke atas dan Windows 11 x64 adalah target;
lifecycle edisi dan QA OS bersih tetap wajib.
Helper `Pos.Setup.exe` tanpa argumen membuka pemeriksaan PC dan tab **Database dan pemilik**.
Tab kedua kini dapat memeriksa MySQL 8.4/alat manual/dua akun dengan grant
minimum serta menginisialisasi database kosong dari payload terverifikasi.
Mode internal tersebut bukan pemasangan server/runtime. Installer EXE memakai
`--configure <program-root>` untuk wizard lengkap dan `--manage <program-root>`
untuk pengelola server; kedua mode meminta UAC. Panduan:
[setup admin](../../docs/user-guide/INSTALLER-WINDOWS.md#wizard-internal-database-baru).
`--preflight-defaults` tetap hanya pemeriksaan PC, bukan koneksi DB yang belum
diisi user. `--preview-setup <path-png-baru>` hanya menggambar form kosong untuk
review tampilan, tanpa mutasi database/OS atau membuka jendela setup interaktif.

Helper `scripts/setup-database.php` disertakan pada satu path exact dalam payload.
`--check`/`--initialize` menerima JSON privat melalui stdin; jangan menjalankan
dengan credential pada argumen atau JSON tersimpan di source. Inisialisasi
mengunci schema dengan GET_LOCK, memeriksa kosong ulang, memakai migration
existing dan daftar seed katalog eksplisit; tidak memakai DatabaseSeeder,
IdentityAccessSeeder, demo/lifecycle atau migrate:fresh. Hasil parsial disimpan
untuk admin, bukan dihapus otomatis. Password web dan APP_KEY berada di data
root privat; credential maintenance tidak dipersistenkan.
Helper setup self-contained dapat mengekstrak library native ke cache sementara
.NET. Mode pemeriksaan tidak memasang runtime global atau service. Host service
multi-file tidak bergantung pada ekstraksi ke profil virtual account. Artefak
tanpa code signing sesuai keputusan user.

## Batas Keamanan Dan Handoff

Manifest hash membuktikan integritas terhadap manifest, bukan autentisitas
publisher. User memilih tanpa signing; status ini tidak menghapus validasi
signature vendor, checksum maupun risiko Unknown publisher/SmartScreen.
Distribusi manifest tepercaya tetap diperlukan. Preflight bukan pengganti pemeriksaan ulang sebelum mutasi pada
installer lengkap. Disk minimum/opsi/path final masih perlu pengukuran paket
vendor; alat awal tidak meluluskan kebutuhan disk instalasi penuh.

Ketentuan [Inno Setup LICENSE](https://jrsoftware.org/files/is/license.txt)
mengizinkan pemakaian komersial dengan syarat yang tercantum. Permintaan
pembelian pada situs tidak dicatat sebagai kewajiban membeli otomatis.
Tetap pertahankan notice/lisensi semua komponen sebelum mendistribusikan paket.

Database/akun/cache produksi, driver, QZ dan konfigurasi Laragon tidak dibaca
untuk payload atau diubah. File LSP user dan Old-docs tidak dipakai. Ikuti
[PLAN](../../docs/work-items/windows-standalone-installer/plan.md) dan
[checklist aktual](../../docs/work-items/windows-standalone-installer/tasks.md)
sebelum melanjutkan increment berikutnya.
