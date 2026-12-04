# Tasks: Installer POS Windows Standalone

## Status

### Target Aktif: Windows 10 x64, 4 Desember 2026

- [x] Tetapkan minimum Windows 10 dan hentikan penggantian komponen Windows 8.
  - Acceptance: batas paket Windows 10 x64 1809/build 17763 ke atas dan Windows
    11 x64; .NET/WebView2 serta modul POS tetap dipertahankan.
  - Verification: instruksi terbaru user dan PLAN aktif.
- [x] Increment 1: selaraskan pemeriksaan OS installer dan wizard.
  - Acceptance: Windows 10/11 x64 diterima; OS/build lama, x86 dan ARM64 ditolak;
    Inno, guard pemasangan dan preflight memakai batas yang konsisten.
  - Verification: regresi batas versi/arsitektur native dan diff check.
  - Hasil: regresi baru mereproduksi penolakan Windows 10 sebelum perbaikan;
    harness `dotnet run --project deployment/windows/tests/Pos.Deployment.Tests`
    kemudian PASS 58 kasus. `git diff --check` PASS. Tidak mengubah OS/database.
- [x] Increment 2: bangun kandidat EXE privat baru dari source tersimpan.
  - Acceptance: vendor pin tetap; source aplikasi/schema/frontend tidak berubah;
    checksum dan lokasi EXE dicatat; tidak memasang POS pada PC toko.
  - Verification: harness native, payload hash, fixture HTTPS dan compiler.
  - Hasil: build source `eac60f5515705b19f9ab4b6b1b15c096a61c6c60` PASS;
    tooling bersih, 58 kasus native PASS, 7.884 file reuse terverifikasi,
    7.890 file payload baru terverifikasi, fixture HTTPS PASS, compiler exit 0.
    Schema fingerprint tetap
    `93b746adde3d66973702b8554993744f88ed864fa473a9b323a73891e2d85995`.
  - EXE: `storage/app/private/windows-installer/builds/i-bdc371f94428/output/POS-Setup-eac60f551570-win-x64.exe`
    (458.189.063 byte), disertai file `.sha256`.
  - SHA256: `0e568efe9d28bb60336252a448ce22c82911b80679f45e19f025e28be154b164`;
    dicocokkan ulang terhadap EXE hasil build.
  - Bukti privat pada folder build yang sama: `build-report.json`,
    `application-verification.json`, `isolated-runtime-verification.json`,
    `windows10-preflight.json` dan `compiler.log`.
    `buildVerified=true`, `installVerified=false`, `cleanWindows=PENDING`,
    `signed=false` sesuai keputusan user tanpa signing.
- [ ] Increment 3: verifikasi OS minimum secara bertahap tanpa QA modul berulang.
  - Acceptance: preflight host read-only tidak lagi menolak Windows 10; lifecycle
    instalasi Windows 10 bersih tetap terpisah dan tidak diwarisi dari VM Lite.
  - Verification: output preflight dan bukti instalasi bila lingkungan tersedia.
  - Status parsial: preflight native pada host Windows 10 Enterprise build 19045
    tidak lagi menolak OS. Exit 2 hanya karena proses non-admin, sesuai guard
    UAC; `installationPerformed=false`, `databaseConnectionVerified=false`.
    Lifecycle instalasi Windows 10 bersih tetap PENDING; tidak memasang POS
    pada host. QA browser modul SKIPPED karena UI/alur bisnis tidak berubah.

### Kajian Windows 8: Tidak Dilanjutkan

Checklist kajian berikut adalah catatan target sebelumnya, bukan pekerjaan aktif.

- [x] Izin kajian pengganti lapisan desktop/setup/service diterima.
  - Acceptance: Laravel/React/MySQL/modul dan data POS dipertahankan; komponen
    diajukan dengan bukti sebelum dipasang atau dibundel.
  - Verification: persetujuan eksplisit user; bukan izin implementasi kandidat.
- [x] Selesaikan kajian dokumenter komponen dan usulan jalur pengganti.
  - Acceptance: membahas native helper/browser, CRT dan MySQL, serta membedakan
    dukungan resmi, kandidat eksperimen dan runtime yang belum diverifikasi.
  - Verification: [hasil kajian](KAJIAN-WINDOWS-8.md), sumber primer dan diff check.
- [x] Konfirmasi kebutuhan: seluruh server, database dan kasir pada Windows 8.
  - Acceptance: bukan hanya klien yang mengakses server terpisah.
  - Verification: jawaban eksplisit user pada 4 Desember 2026.
- [x] Telusuri penyebab penolakan kandidat dan catat revisi PLAN.
  - Acceptance: guard installer/native dan dependensi .NET/WebView2 dijelaskan.
  - Verification: source existing dan dokumentasi primer vendor; diff check.
- [ ] Increment 1: sepakati matriks OS/CPU dan pengganti komponen deployment.
  - Acceptance: tidak memakai runtime usang atau mengganti MySQL/stack secara
    diam-diam; revisi ADR bila keputusan desktop berubah.
  - Verification: matriks kompatibilitas dan persetujuan PLAN komponen.
  - Status: kajian selesai; pilihan binary/CRT/browser, kelayakan MySQL pada
    Windows 8, lingkungan uji dan persetujuan komponen masih terbuka.
- [ ] Increment 2: implementasikan paket privat sesuai keputusan yang disetujui.
  - Acceptance: bootstrap, UI dan lifecycle kompatibel; modul/data POS utuh.
  - Verification: test terfokus tooling dan build kandidat; belum klaim OS PASS.
- [ ] Increment 3: uji satu lifecycle pada OS minimum dan smoke OS host.
  - Acceptance: install/login/HTTPS/reboot/backup/restore/repair/uninstall nyata.
  - Verification: bukti runtime, exit code dan fingerprint; laporkan rentang
    OS aktual, bukan hanya installer berhasil dibuka.

Jangan sekadar menurunkan `MinVersion` atau membangun ulang kandidat existing
dan menyebutnya kompatibel Windows 8. Belum ada perubahan source/runtime
installer pada revisi kebutuhan ini. QA Lite yang lulus di bawah tetap berlaku
hanya untuk kandidat sebelumnya, tidak diwariskan ke target baru.

### Bukti Kandidat Sebelumnya Pada Windows 11 Lite, 4 Desember 2026

- **PASS aktual pada VM Lite terisolasi**: MySQL 8.4.13 manual, pemasangan
  payload EXE, WebView2 158.0.4370.45, wizard database/pemilik, migrasi,
  HTTPS terpercaya, server dan Laravel Scheduler. `RuntimeReady=true`.
- Login pemilik melalui aplikasi WebView2 berhasil sampai Dasbor Operasional.
  Menutup aplikasi kasir mempertahankan kedua service dalam status `Running`.
  Tombol Backup sekarang pada Pengelola Server berhasil menghasilkan SQL
  143.129 byte di `C:\ProgramData\POS\backups`.
- Reboot/startup **PASS**: MySQL, server POS dan Scheduler otomatis `Running`
  sebelum login Windows; fingerprint konfigurasi dan media tidak berubah.
- Restore SQL ke schema baru `posqa_restore_20261204` **PASS**: 73 tabel
  permanen identik; cache, session dan activity log tidak dibandingkan karena
  berubah selama operasi. Database aktif tidak ditimpa.
- Update dengan EXE yang sama serta wizard Repair **PASS**, exit installer 0.
  Backup SQL/recovery ZIP dibuat sebelum penimpaan; `update-guard.json` ditutup.
  Seluruh 73 tabel permanen, identity instalasi, konfigurasi/APP_KEY dan media
  tetap sama. Ini bukan uji upgrade ke versi/schema lain.
- WebView2 dijalankan sebagai `posqa_operator` yang bukan anggota Administrators;
  login pemilik sampai dasbor **PASS**, tanpa elevasi aplikasi kasir.
- Uninstall EXE aktual **PASS**, exit 0: binary, service dan trust CA milik POS
  dilepas; MySQL, WebView2, database 77 tabel, satu pemilik, tujuh role,
  58 permission, konfigurasi/APP_KEY, media, dua SQL backup dan recovery ZIP
  tetap ada. Data/password pemilik tidak berubah dibanding hasil restore.
- Ringkasan bukti privat: `verification/acceptance-final-20261204.json`.
  Rincian: `acceptance-core-20261204.json`,
  `webview2-owner-login-20261204.png`, `manual-backup-success-20261204.png`,
  `reboot-20261204.json`, `restore-20261204.json`, `retention-20261204.json`,
  `installer-exit-20261204.json`, `update-20261204.json`,
  `nonadmin-20261204.json`, `nonadmin-owner-login-20261204.png`,
  `repair-success-20261204.png`, `inno-completed-20261204.png`,
  `uninstaller-exit-20261204.json`, `uninstall-20261204.json` dan
  `uninstall-success-20261204.png`.
  Lokasi relatif terhadap `storage/app/private/windows-installer/`.
- Kelanjutan memakai boot normal disk existing. Setup sebelumnya belum membuat
  data. Guard integritas menemukan satu file `resources/js/pages/dashboard.tsx`
  berbeda checksum dari 7.890 file; file rusak disimpan sebagai bukti privat,
  lalu dipulihkan dari payload build asli yang cocok manifest. Setup sesudahnya
  lulus tanpa mengubah source/manifest atau melewati pemeriksaan checksum.
  Penyebab kerusakan file belum dipastikan; jangan menganggapnya bug source POS.
- **Paket penerimaan kompatibilitas Lite ini selesai.** Instalasi guest terakhir
  sengaja di-uninstall untuk uji retensi dan VM dimatikan secara normal; jangan
  menganggap POS masih terpasang di guest atau otomatis memasangnya kembali.
  Jangan mengulang build, inisialisasi, atau gate yang lulus pada source sama.
- Yang tetap terbuka: Windows 11 resmi, LAN dari klien terpisah, uji backup
  terjadwal pada jam pilihan, pemulihan lengkap file config/key/media dari ZIP,
  serta perangkat fisik. SQL restore dan retensi file tidak diklaim sebagai
  rehearsal pemulihan seluruh server. Hasil Lite bukan baseline Windows resmi.
- Tidak ada source/dependency/schema bisnis yang berubah; PHP/native/frontend
  gate existing dipakai kembali. QA browser menggunakan UI Automation dan
  screenshot WebView2 di guest karena Chrome DevTools MCP tidak tersedia;
  tidak memakai halaman Laragon host sebagai bukti instalasi standalone.

### Konteks Pemulihan Lingkungan

- Kandidat EXE tetap `output/POS-Setup-f0b2b44162c8-win-x64.exe` pada build
  `i-ab32339b4f1d`; jangan rebuild atau mengulang gate source yang tidak berubah.
- Target hanya VM privat `POS-QA-LITE-20261130`, disk aktif
  `POS-QA-ADMIN-20261203.vdi`. Disk pertama dan VM asal tetap dipertahankan.
- Windows pada disk admin sudah mencapai `IMAGE_STATE_COMPLETE`, terverifikasi
  dari log `Panther/UnattendGC/setupact.log`. Login Administrator dengan
  credential QA berhasil sampai persiapan profil/first-logon. Jangan memasang
  ulang OS atau membuat disk baru. Desktop, token admin dan Guest Additions
  7.2.14 sekarang terverifikasi lewat Guest Control.
- Boot empat CPU mencapai layar hitam; satu CPU berhasil melanjutkan OOBE/login.
  Satu CPU hanya diagnosis kompatibilitas, bukan baseline Windows 11 resmi.
- Save state melaporkan `E_ACCESSDENIED` saat menyimpan konfigurasi, tetapi
  file `.sav` selesai ditulis. `adoptstate` pada VM yang sama berhasil;
  resume berhasil tanpa membuat ulang disk atau memasang ulang Windows.
  Sesudah itu disk sudah berubah: jangan mengadopsi kembali `.sav` lama.
- Interupsi berikutnya mencatat `WM_ENDSESSION`; VM berhenti saat host shutdown.
  Kelanjutan pukul 22.48 WIB melakukan boot normal disk existing, bukan restore
  RAM lama. Login/shell mengarah ke Administrator/`explorer.exe`; hive hanya
  dibaca dari PE lalu di-unload, tanpa perubahan akun/UAC/SAM.
- Paket MySQL, VC++, helper dan EXE POS sudah tersalin; seluruh SHA256 cocok
  dengan host. MySQL dan akun khusus terverifikasi pada
  `verification/mysql-guest-ready-20261203.json`. EXE POS sudah dijalankan;
  hasil setup/login aktual mengikuti titik lanjut aktif di atas.
  Jangan mengulang persiapan OS atau build.
  Log aktif: `verification/continuation-current-20261203.log`.
- NIC/share tetap nonaktif. Tidak ada perubahan Hyper-V/VBS atau pemasangan
  runtime/service POS pada host. Konfigurasi VM asal tetap cocok SHA256.
  Windows resmi dan LAN belum lulus; lifecycle Lite mengikuti hasil di atas.

### Ringkasan Kandidat Sebelumnya

30 November 2026: paket EXE offline utuh berhasil dikompilasi. Payload, runtime
HTTPS fixture dan native gate lulus, tanpa memasang komponen pada PC toko.
Penerimaan Windows bersih tetap pending karena user mengonfirmasi lingkungan
belum tersedia. Implementasi selesai tidak sama dengan instalasi klien lulus.

Checklist paket final:

- [x] Scope final, batas OS/MySQL dan file implementasi dicatat sebelum coding.
- [x] Pin/download/hash/signature serta notice/lisensi vendor disertakan;
  review hak distribusi final tetap gate rilis klien.
- [x] Implementasi desktop WebView2 dengan origin/profil/print terbatas;
  native build/policy dan UI interaktif Lite lulus; printer tetap pending.
- [x] Implementasi host web/Scheduler tanpa terminal serta ownership/ACL;
  tidak mengklaim SCM/ACL aktual sudah diuji pada Windows bersih.
- [x] Implementasi wizard instalasi/HTTPS/LAN dan opsi OS eksplisit.
- [x] Implementasi backup/update/repair/uninstall tanpa reset data/key;
  lifecycle/SQL restore Lite lulus; pemulihan seluruh server tetap pending.
- [x] Build satu EXE offline lengkap, manifest, checksum dan panduan.
- [x] Gate terfokus/review lulus; source dipisahkan dari binary dan file user.
- [ ] Penerimaan pada Windows bersih: pending lingkungan, bukan compiler PASS.

PLAN diterima untuk memulai Increment 1. Tanggal: 22 November 2026.
MySQL tetap dipilih untuk aplikasi tertutup. Revisi 23 November 2026: dipasang
manual oleh admin, bukan dibundel; pengajuan Oracle dihentikan. Distribusi
penuh saat itu belum diimplementasikan; status terbaru mengikuti hasil paket
30 November di bawah. Checklist increment lama tetap membedakan acceptance
runtime yang belum diuji dari implementasi source.
Checklist dicentang sesudah hasil diperiksa, bukan saat pekerjaan dimulai.

## Hasil Paket EXE, 30 November 2026

### Eksekusi Penerimaan Lanjutan

User meminta menjalankan gate yang pending dan mengonfirmasi clone disiapkan
setelah RAM cukup. Instruksi terakhir: sederhana, **tanpa signing dan tanpa
mengubah aplikasi**. Tidak ada lagi permintaan credential atau pengadaan signer.
Status berikut adalah hasil pemeriksaan aktual, bukan install yang disimulasikan.

- [x] Periksa hash kandidat existing: cocok dengan SHA256 rilis di bawah.
- [x] Periksa Authenticode: **NotSigned**; belum ada publisher/timestamp yang
  dapat disahkan. Hasil ini bukan klaim bahwa proses signing sudah dijalankan.
- [x] Periksa host: Windows 10 Enterprise build 19045, RAM total sekitar 7,88 GB;
  RAM kosong terukur sekitar 2,59 GB lalu 2,97 GB dan terakhir 3,24 GB,
  proses agent non-admin.
- [x] Periksa VirtualBox: WS-RTR2-01 terdaftar sebagai Windows 11, poweroff,
  alokasi 5.230 MB; tidak ada VM berjalan atau clone QA terdaftar.
  Label guest bukan bukti baseline bersih atau versi MySQL di dalamnya.
- [x] Periksa isolasi: VM asal masih memakai host-only dan mapping share global
  RTR2. Tidak ada NIC/share/global setting yang diubah atau guest diboot.
- [x] Periksa signer lokal: CurrentUser/My dan LocalMachine/My terbaca, tidak
  ditemukan certificate Code Signing dengan private key. SignTool tidak ditemukan
  pada PATH/lokasi Windows SDK standar. Ini tidak menilai token/cloud/PFX eksternal.
- [x] Periksa tidak ada service PosStandaloneWeb/PosStandaloneScheduler terpasang
  pada host. Installer, service, trust, firewall, database dan cache toko tidak diubah.
- [x] Buat clone baru dengan pengecualian RAM yang disetujui user.
  - Revisi izin 30 November: user mengizinkan satu percobaan VM 4 GB pada RAM
    host tersedia sekitar 3,98 GB; tidak mematikan VS Code/layanan toko.
  - Acceptance: minimal guest 4 GB, host masih memiliki headroom; fingerprint
    asal tetap, tidak reuse disk parsial dan tidak boot sebelum isolasi terbukti.
  - Verification: **PASS** penyiapan clone, bukan boot Windows/installer;
    hasil percobaan aktual dicatat di bawah.
- [ ] Sahkan baseline Windows bersih dan prasyarat MySQL 8.4 di guest.
  - Verification: MySQL **PASS** pada VM Lite, baseline Windows resmi tetap
    **PENDING**. Keduanya bukan satu status kelulusan.
- [x] Jalankan setup inti dan login pemilik pada VM Lite terisolasi.
  - Acceptance: database baru, tanpa data toko, HTTPS dipercaya dan WebView2
    menampilkan dasbor setelah login; tidak memasang runtime pada host.
  - Verification: wizard sukses, 77 tabel/48 migration, satu akun pemilik,
    tujuh role/58 permission, kedua service `Running`, screenshot login aktual.
- [x] Verifikasi tutup kasir dan manual backup pada instalasi guest.
  - Acceptance: server/Scheduler tetap berjalan setelah kasir ditutup;
    backup dari tombol Pengelola Server menghasilkan SQL nonkosong.
  - Verification: service aktual dan screenshot backup sukses; SQL 143.129 byte.
- [x] Verifikasi reboot dan startup otomatis sebelum login Windows.
  - Acceptance: tiga service otomatis berjalan; konfigurasi/media tetap sama.
  - Verification: waktu boot baru, service `Running/Automatic`, fingerprint.
- [x] Restore SQL pada schema disposable terpisah.
  - Acceptance: database aktif tidak ditimpa; isi permanen cocok.
  - Verification: exit restore 0, 73 tabel cocok, nol mismatch.
- [x] Jalankan EXE update schema sama dan wizard Repair sampai selesai.
  - Acceptance: backup sebelum overwrite, tanpa reset akun/key/data.
  - Verification: exit installer 0; guard ditutup; 73 tabel dan fingerprint cocok.
- [x] Buka kasir dan login sebagai pengguna Windows non-admin.
  - Acceptance: WebView2 dan HTTPS bekerja tanpa menjalankan kasir elevated.
  - Verification: owner proses `posqa_operator`, bukan anggota Administrators;
    screenshot dasbor setelah login dari profil WebView2 baru.
- [x] Jalankan uninstaller EXE dan periksa retensi.
  - Acceptance: komponen POS dilepas; MySQL, akun/data/key/media/backup disimpan.
  - Verification: exit 0; service/trust/binary hilang; database dan hash tetap.
- [ ] Sahkan Windows resmi, LAN, backup pada jam pilihan dan full recovery ZIP.
  - Verification: **PENDING**; hasil Lite/SQL restore bukan penggantinya.
- [x] Tetapkan **UNSIGNED_BY_USER_DECISION**: signing dikeluarkan dari scope,
  bukan dianggap signature PASS. EXE/hash, aplikasi dan CA HTTPS tidak diubah;
  tidak mematikan SmartScreen/antivirus atau membuat sertifikat pengganti.
- [ ] Sahkan penerimaan rilis klien berdasarkan gate yang masih terbuka.

Hasil readiness disimpan terpisah di `verification/acceptance-readiness-*.json`.
Laporan aktual: `storage/app/private/windows-installer/verification/acceptance-readiness-20261130T012048-bfe1e3c1.json`.
Gate PHP/native/HTTPS yang source-nya sama tidak diulang. Bukti kompatibilitas
terbaru adalah laporan 4 Desember di atas. `INSTALL_VERIFIED=false` pada laporan
build lama tidak diubah menjadi penerimaan Windows resmi; Windows resmi/LAN
tetap pending meskipun setup dan lifecycle Lite sudah lulus.

### Percobaan Clone Dan Boot Terbatas, 30 November 2026

- [x] User mengizinkan mencoba VM 4 GB meskipun RAM tersedia di bawah target
  kehati-hatian 4,5 GB. Saat penyiapan terukur sekitar 4,06 GB tersedia.
- [x] Full clone current state berhasil, tanpa memakai disk parsial lama:
  `POS-QA-WS-RTR2-01-20261130T202448`, UUID
  `727a9fa9-9925-44c0-84fb-c1fbbddb1287`.
- [x] Konfigurasi dan seluruh disk VM asal cocok SHA256 sebelum/sesudah clone;
  VM asal tetap poweroff. Clone memakai RAM 4.096 MB, dua CPU, delapan NIC
  none, USB/clipboard/drag-and-drop/VRDE nonaktif.
- [x] Percobaan boot headless dilakukan dengan share global dilepas dan
  ketidakhadiran share pada clone diperiksa sebelum start. VirtualBox berhasil
  memulai proses VM, tetapi ini bukan bukti Windows berhasil boot.
- [ ] Baseline Windows di dalam clone: **BLOCKED_ENVIRONMENT**. Screenshot
  sekitar 30 detik gagal `Unsupported resolution ... 0x0`; log masih menunjukkan
  fase EFI, belum ada bukti login/desktop Windows. Probe dihentikan setelah
  kegagalan pengambilan layar, bukan observasi tanpa batas. Log menyebut NEM
  `Snail execution mode` melalui Hyper-V; belum membuktikan akar masalah atau
  bahwa RAM habis. Host masih melaporkan sekitar 3,7 GB tersedia saat probe.
- [x] Clone dimatikan setelah ACPI tidak menyelesaikan shutdown dalam jendela
  tunggu; tidak menjalankan installer atau mengubah Windows/Hyper-V host.
- [x] Share global `RTR2` dipulihkan dengan atribut semula. Command restore
  menolak path lama `G:\RTR2` karena foldernya tidak ada. Setelah seluruh proses
  VirtualBox berhenti, metadata global dibackup lalu hanya node mapping tersebut
  dikembalikan; `showvminfo` memverifikasi mapping terbaca lagi. Tidak membuat
  folder di drive G, mengubah mapping ke lokasi lain, atau membuang registrasi clone.
- [x] Pemeriksaan akhir: tidak ada VM berjalan; asal dan clone poweroff;
  konfigurasi asal tetap cocok. Tidak memasang service/trust/firewall/runtime,
  mengubah aplikasi/DB toko, atau membangun ulang EXE.
- [ ] MySQL 8.4 guest, install POS, WebView2, lifecycle/reboot/restore dan LAN:
  **NOT_RUN**, tetap menunggu guest Windows yang dapat dipakai.

Bukti privat: `verification/clone-20261130T202448.json`,
`verification/POS-QA-WS-RTR2-01-20261130T202448-boot.json`, dan log clone di
`vms-20261130T202448/`. Jangan mem-boot clone manual selama mapping global
masih aktif; isolasi share wajib diperiksa ulang. Tidak mengulang boot atau
mengubah fitur virtualisasi/keamanan host secara otomatis.

### Perbaikan Boot Clone Dan Kelanjutan Penerimaan

- [x] Baca log aktual; temukan laporan upstream VirtualBox #799 yang sesuai
  dengan versi 7.2.14, EFI/NEM, dua CPU, dan tampilan 0x0.
- [x] Terapkan empat CPU hanya pada clone; isolasi memakai profil VirtualBox privat.
  - Acceptance: RAM 4 GB, NIC/share/clipboard mati, registry privat hanya clone,
    konfigurasi global default dan VM asal tidak berubah.
  - Verification: periksa profil/konfigurasi, hash default sebelum/sesudah.
- [x] Jalankan startup bounded dengan screenshot yang tidak gagal prematur.
  - Acceptance: bukti tampilan aktual; tidak menganggap proses running sebagai
    Windows berhasil login atau baseline Windows bersih.
- [ ] Lanjutkan instalasi/lifecycle pada guest bila akses dan prasyarat tersedia.
  - Acceptance: tidak menebak credential atau memasang runtime pada host toko.

Hasil perbaikan: clone dengan empat CPU berhasil mencapai layar login Windows.
Enam screenshot berhasil selama observasi 180 detik. Akun lab lama meminta
penggantian password kedaluwarsa dan pemilik tidak mengingat password; akun
tidak ditebak/reset. Minimum RAM host yang terukur saat observasi sekitar
403 MB, lalu kembali sekitar 800 MB. Guest dimatikan setelah probe; hash profil
VirtualBox default dan konfigurasi asal tetap sama. Ini mitigasi boot yang
terverifikasi, bukan klaim akar bug hypervisor internal sudah dibuktikan.

Bukti: `verification/boot-recovery-20261130T203940.json`, screenshot `*-6.png`
menampilkan login. Profil privat: `verification/vbox-profile-20261130T203940/`.
Tidak melepas/mengubah share global pada percobaan perbaikan ini.

- [x] Siapkan ISO read-only berisi EXE POS, checksum dan panduan; hash EXE cocok
  kandidat. ISO QA tidak memuat source, credential, backup atau data toko.
- [x] User memilih ISO Windows Lite miliknya hanya untuk kompatibilitas terisolasi.
  Identifikasi media sebagai build 26100.4061; pilih Compact + Defender (index 2).
- [x] Buat VM `POS-QA-LITE-20261130` dengan disk dinamis 64 GB baru, empat CPU,
  RAM 4 GB, TPM 2, Secure Boot aktif, NIC/share/clipboard nonaktif. Akun QA baru
  memakai secret privat yang tidak ditampilkan; tidak memakai akun lama.
- [x] Singkirkan command bypass hardware bawaan template VirtualBox sebelum
  menghasilkan answer file; tidak menambahkan aktivator atau product key.
- [x] Jalankan setup Windows dari desktop PE khusus media Lite; pemasangan OS
  ke disk kosong sudah dimulai. Ini bukan instalasi POS atau Windows resmi PASS.
- [x] User mengizinkan MySQL resmi dipasang manual hanya di VM QA, bukan host/bundel.
- [ ] Selesaikan pemasangan Windows dan verifikasi akses desktop guest.
- [ ] Verifikasi paket MySQL, pasang prasyarat guest, lalu jalankan installer POS.

Setup guest/provenance: `verification/lite-qa-setup-20261130.json`.
Data/answer file QA privat di `vms-lite-20261130/` memakai ACL terbatas ke user,
SYSTEM dan administrator. Jangan menyalin folder tersebut ke paket klien.

### Kelanjutan Penerimaan, 3 Desember 2026

- [x] Verifikasi unduhan MySQL QA: 136.339.456 byte, MD5 sesuai vendor,
  Authenticode Valid dengan publisher Oracle; tidak dijalankan pada host.
- [x] Siapkan media prasyarat QA terpisah dari EXE POS; MySQL tidak dibundel.
- [x] Selesaikan penerapan image Windows pada disk QA pertama dan bootloader;
  desktop serta akun `posqa` benar-benar terbuka. Media tetap Lite terisolasi.
- [x] Diagnosis penghalang elevasi: `net user posqa` menunjukkan keanggotaan
  grup lokal kosong, Administrator bawaan nonaktif, dan UAC tidak menyediakan
  persetujuan admin. Instalasi Guest Additions belum berhasil pada akun ini.
- [x] Simpan disk QA pertama dan siapkan disk kosong baru dengan provisioning
  Administrator unattended; tidak mengedit SAM, reset password atau mematikan UAC.
  - Acceptance: UUID VM QA, delapan NIC none dan tidak ada share diverifikasi;
    konfigurasi asal/default tetap cocok hash; secret hanya melalui file privat.
  - Verification: `verification/lite-admin-provisioning-20261203.json`.
- [x] Mulai setup Windows klasik pada disk baru; pemilihan image/akun otomatis
  dari answer file privat, tanpa aktivator atau data toko.
- [x] Verifikasi desktop admin dan akses Guest Additions pada disk baru.
  - Verification: login Administrator berhasil; Guest Control memverifikasi
    hostname POSQA, model VirtualBox dan token administrator. Guest Additions
    7.2.14 dipasang di guest; service yang awalnya STOPPED berhasil dijalankan.
- [x] Salin dan cocokkan SHA256 paket QA dan kandidat EXE di guest.
  - Verification: seluruh lima file cocok. Opsi VirtualBox `--no-replace`
    semula menolak direktori lalu menghasilkan file kosong; helper kini memakai
    tujuan file eksplisit, memeriksa existing file sebelum copy dan checksum
    sesudah copy. Tidak ada paket kosong yang dijalankan.
- [ ] Pasang MySQL 8.4 manual di guest dan verifikasi schema/akun khusus.
- [ ] Jalankan EXE POS aktual sampai wizard, pemilik pertama, HTTPS dan WebView2.
- [ ] Verifikasi lifecycle yang tersedia; catat LAN/Windows resmi secara terpisah.

Input keyboard VM dikirim bertahap dan fokus jendela diperiksa agar command
tidak terpotong. Helper QA berada di `verification/`, bukan source aplikasi
atau komponen installer yang dibagikan. Hasil PHP/native/build pada source
yang sama tetap dipakai kembali; belum mengubah INSTALL_VERIFIED menjadi true.

### Artefak Build

Artefak privat: `storage/app/private/windows-installer/builds/i-ab32339b4f1d/`.
Hanya EXE pada `output/` dan checksum yang menjadi kandidat distribusi; jangan
membagikan staging, recovery, cache builder atau direktori private lainnya.

- EXE: `output/POS-Setup-f0b2b44162c8-win-x64.exe`.
- Versi file: `0.1.338.0`; ukuran 458.189.425 byte (sekitar 458 MB).
- SHA256: `0daccd7aceb6950f54146bccd311d0f874e08e225fc3ee2c1865b7f4af75ec75`.
- Checksum berdampingan dengan EXE; `build-report.json` mengikat source,
  tooling, hash vendor dan bukti gate. Compiler final: `compiler-version.log`.
- Status: **BUILD_VERIFIED**, **INSTALL_VERIFIED=false**, **CLEAN_WINDOWS_PENDING**.

| Pemeriksaan | Hasil dan batas |
| --- | --- |
| Payload aplikasi | PASS, 7.890 file; source `f0b2b44162c8a73a19c0f448954ea858657c6412`, manifest/hash allowlist, tanpa data toko |
| Reuse vendor/frontend | PASS; source frontend dan lockfile identik dengan build aplikasi terverifikasi `095b625c1b73`; tidak mengulang typecheck/lint/build yang tidak berubah |
| Native assertion harness | PASS, 57 kasus, tanpa service/database/registry mutation |
| Native publish | PASS Setup/Desktop/Host, warnings-as-errors; lockfile konsisten. Host multi-file agar tidak bergantung pada temp/profil virtual account |
| NuGet audit | PASS tiga project, 0 vulnerability, termasuk dependency transitive; JSON `audit-Pos.*.json` privat |
| Apache/PHP/HTTPS bundled | PASS aktual: CA custom-root fixture tanpa trust OS, port loopback acak, login/aset offline/cookie secure, root langsung login, media publik dan penolakan env/SQL/program pada media |
| Compiler Inno 6.7.4 | PASS; satu EXE offline dengan PHP 8.4.28 TS, Apache 2.4.71, .NET self-contained, VC redist dan WebView2 offline |
| Regresi PHP aplikasi | Hasil source sama dipakai kembali: 1.050 test, 8.426 assertion, 1 skip opt-in MySQL; tidak mengulang gate tanpa perubahan aplikasi |
| Parser/diff/link/source review | Diperiksa sebelum save point; scope hanya deployment dan dokumentasi terkait |
| Browser/DevTools | SKIPPED, tidak ada perubahan halaman React/web. HTTP fixture bukan QA WebView2/WinForms interaktif; native UI/print tetap pending lingkungan penerimaan |
| Migration/status toko | SKIPPED, tidak ada migration/schema bisnis baru atau aktivasi pada DB toko |
| Windows bersih/MySQL 8.4/SCM/reboot/LAN/repair/restore | PENDING lingkungan; tidak ditutup oleh compile atau smoke loopback |
| Code signing | UNSIGNED_BY_USER_DECISION, bukan blocker penerimaan atau signature PASS |
| Hak distribusi vendor final | Review rilis klien tetap terpisah; keputusan unsigned tidak menghapus ketentuan vendor |

Perbaikan selama gate: MPM Windows sudah compiled-in sehingga tidak dimuat
sebagai DLL module; lock host diselaraskan setelah single-file dinonaktifkan;
staging dipendekkan karena batas MAX_PATH Inno 6. Probe awal sempat gagal tanpa
diagnostik rinci, probe fixture berikutnya lulus. Diagnostik khusus fixture kini
hanya type/stack tanpa message/body/credential, timeout startup ditangani dengan
batas waktu, dan cleanup tidak menutupi kegagalan proses yang belum dimulai.
Tidak mengklaim akar kegagalan probe pertama terbukti dari log generik.

Build dilanjutkan dari payload yang sudah lulus; hanya publish/probe/compiler
yang terdampak diulang. `build-report.json` mencatat resume, source tooling dirty
saat build, SHA256 source/binary dan gate. Staging percobaan gagal dipertahankan
privat; tidak dianggap kandidat lain yang boleh dibagikan.

Review keamanan: service memiliki ownership ID + ImagePath; OS choices terlihat;
private data/APP_KEY tidak berada pada document root; recovery ZIP memuat CA
private key sehingga disimpan di `recovery/` khusus admin, bukan folder backup
yang dapat dibaca service web. Tidak ada bypass TLS, akun baku, demo seed,
silent reset/restore, service takeover atau penghapusan database saat uninstall.

Tidak disentuh: `.env`/cache/DB/transaksi/role produksi, konfigurasi Laragon,
service/task/firewall/trust Windows existing, driver/QZ, VM, Old-docs dan LSP user.
Save point source dibuat setelah gate; binary tetap privat dan tidak masuk Git.

## Sebelum Mulai

- [x] AGENTS, README, ARCHITECTURE, FOLDER-STRUCTURE, WORKFLOW dan QUALITY dibaca.
- [x] Windows x64/offline/WebView2/server LAN dikonfirmasi user.
- [x] Opsi server otomatis dan database baru/setup pemilik dikonfirmasi user.
- [x] Ownership deployment/Identity/OperationalSettings disebut.
- [x] Bootstrap, seeder akun/permission/role, backup dan readiness diperiksa.
- [x] Referensi primer runtime/installer ditinjau; ketidakpastian dicatat.
- [x] Source baseline dan file LSP user dicatat; Old-docs tidak disentuh.
- [x] Acceptance, increment, QA dan rollback ditulis.
- [x] PLAN/komponen/allowlist/ADR/pengecualian OS diterima user.
- [ ] Gate lisensi distribusi, dukungan OS dan lingkungan QA dituntaskan; signing tidak diwajibkan user.

## Revisi MySQL Manual Dan Pemulihan QA Windows

Instruksi awal 22 November: lengkapi izin Oracle dan uji Windows bersih.
Revisi 23 November: abaikan pengajuan Oracle; MySQL dipasang manual nanti.
Tidak mengubah scope bisnis atau memberi izin pembelian, install hypervisor
atau perubahan VM existing secara diam-diam.

- [x] Hentikan pengajuan Oracle dan tetapkan MySQL sebagai prasyarat manual.
  - Acceptance: tidak mengirim draft, membeli lisensi, mengganti engine atau
    mengklaim izin diperoleh. Kebutuhan identitas/SSO tidak dilanjutkan.
  - Verification: instruksi user, PRD/PLAN/ADR-022 diperbarui; draft privat
    ditandai dibatalkan dan tidak masuk Git/payload.
- [x] Selaraskan manifest dan preflight dengan prasyarat MySQL manual.
  - Acceptance: tidak ada MySQL pada komponen bundled/nama service milik POS;
    listener DB existing bukan konflik atau bukti koneksi valid. Distribusi
    tetap ditolak karena installer lengkap belum diimplementasikan.
  - Verification: test terfokus, publish native, manifest dan pesan preflight.
    RED listener DB terbukti, GREEN 45 kasus; publish PASS. CLI read-only
    exit 2 pada Windows 10/non-admin, databaseConnectionVerified=false.
    Manifest tidak membundel MySQL dan Distribution ditolak sebelum build baru.
- [ ] Implementasikan validasi koneksi/DB kosong/hak akses/alat backup manual.
  - Acceptance: Increment 2, tanpa mutasi service/datadir/akun MySQL existing,
    tanpa password pada argumen/log atau database toko sebagai fixture.
  - Verification: policy helper dan wizard tersedia 29 November; check koneksi
    nyata/initialize penuh MySQL 8.4 tetap pending lingkungan disposable.
- [x] Periksa kesiapan lingkungan Windows secara read-only.
  - Acceptance: tidak install/start/stop hypervisor atau menyentuh VM pemilik.
  - Verification: CIM/registry/config metadata; VirtualBox 7.2.14 terpasang,
    Authenticode Valid/Oracle, dua VM terdaftar. Tidak ada VM dijalankan.
- [x] Konfirmasi VM khusus/ISO Windows 11/PC uji serta izin penggunaannya.
  - Hasil: user memilih WS-RTR2-01 dan menyetujui clone POS-QA-WS-RTR2-01;
    clone harus tanpa jaringan/shared folder sebelum boot, VM asal utuh.
- [x] Diagnosis interupsi dan verifikasi fingerprint VM asal setelah percobaan.
  - Verification: daftar VM/running VM, log VBoxSVC dan SHA256 seluruh VDI
    serta konfigurasi. Kedua hash identik dengan catatan sebelum percobaan;
    laporan privat qa-vm-source-after.json dan qa-vm-recovery-report.json.
- [ ] Buat clone penuh dan verifikasi isolasi serta fingerprint VM asal.
  - Acceptance: no overwrite, no snapshot restore/reset pada VM asal;
    seluruh NIC dan shared folder clone OFF sebelum boot.
  - Verification: showvminfo, hash konfigurasi/disk asal dan artefak QA privat.
  - Discovery: share RTR2 ternyata global. User menyetujui OFF sementara saat
    QA dan restore persis setelah clone mati; belum dijalankan saat staging.
  - Attempt 1: FAIL RPC_S_SERVER_UNAVAILABLE/0x800706ba; user mungkin end
    proses Oracle/VirtualBox lewat Task Manager. VM QA belum terdaftar;
    artefak parsial dipertahankan dan bukan image siap pakai. SHA256 config
    VM asal tetap identik, VM asal poweroff. Retry satu kali pada path baru.
  - Attempt 2: INTERRUPTED; pemeriksaan 23 November menemukan hanya VDI
    parsial 3.170.893.824 byte, tanpa konfigurasi/registrasi VM QA dan tanpa
    proses clone aktif. Log VBoxSVC merekam shutdown sesi Windows pada
    22 November pukul 17.16 WIB. Exit code akhir tidak tersedia; jangan
    menyalin diagnosis RPC attempt pertama ke attempt kedua.
  - Tidak ada retry ketiga otomatis atau penghapusan artefak parsial.
    Tidak ada VM diboot atau global share diubah; BLOCKED_ENVIRONMENT.
  - VS Code tidak diwajibkan ditutup. Tidak memaksa boot guest saat RAM host
    terbatas; clone powered-off bukan bukti Windows bersih lulus QA.
- [ ] Buktikan baseline bersih dan jalankan preflight native di Windows uji.
  - Acceptance: tidak ada data toko/dependency developer; OS/lisensi/snapshot
    dan checksum tercatat. VM existing tidak dianggap bersih dari namanya.
  - Verification: bukti runtime pada guest; metadata konfigurasi tidak cukup.
- [ ] Setelah installer lengkap tersedia, uji install/offline/reboot/LAN/recovery.
  - Acceptance: prerequisite implementasi Increment 2-4 benar-benar siap;
    preflight saja tidak menutup penerimaan installer.
  - Verification: skenario Increment 5 pada OS disposable.

Status sekarang: pengajuan Oracle **DIBATALKAN USER, TIDAK DIKIRIM**; izin
bundel MySQL **NOT_APPLICABLE** karena tidak dibundel. Windows bersih
**BELUM DIUJI**. Clone disetujui tetapi dua percobaan belum selesai;
tidak boot/reset atau mengubah VM asal. Tidak ada install atau QA OS yang lulus.

## Increment 0: Dokumentasi Perencanaan

- [x] Susun README, PRD, plan dan tasks sesuai template project.
  - Acceptance: kebutuhan disepakati terpisah dari usulan teknis/izin coding.
  - Verification: review jawaban user dan source terkait.
- [x] Tambahkan ADR-022 Proposed dan tautan indeks dokumentasi.
  - Acceptance: tidak mengubah aturan aktif atau memasang OS service.
  - Verification: review status ADR dan diff tujuh dokumen target.
- [x] Periksa whitespace, link lokal dan scope staged dokumentasi.
  - Acceptance: hanya tujuh dokumen target dalam scope commit; tidak ada
    source/runtime berubah atau file LSP user yang diikutsertakan.
  - Verification: diff check, 53 tautan relatif valid, review diff scoped;
    commit wajib memakai path explicit, bukan seluruh index milik user.

## Increment 1: Payload Offline Terverifikasi

Pecahan kerja pada increment ini (tidak menandai paket lengkap lulus):

- [x] Staging aplikasi dari commit, manifest file/hash dan penolakan data privat.
- [x] Test negatif payload/path/konflik dan preflight native read-only.
- [ ] Pin seluruh vendor bundled, validasi prasyarat manual dan build EXE lengkap.
- [ ] QA Windows disposable; tidak menggunakan PC toko sebagai target install.

- [ ] Kunci manifest komponen, NuGet/build tool, sumber, hash dan lisensi.
  - Acceptance: ABI/arsitektur/OS cocok; signature/hash/lisensi gagal berarti
    berhenti, bukan bypass atau mirror acak. Exact file list dilengkapi dahulu.
  - Verification: verifier manifest, review vendor license/support matrix.
- [ ] Buat build staging dari source commit dan lockfile.
  - Acceptance: vendor produksi dan asset siap; tidak ada env/key/SQL/media/
    backup/cache/hot/LSP/driver privat atau dependency Laragon terselip.
  - Verification: allowlist payload, path traversal/symlink checks,
    `composer check-platform-reqs --no-dev`, typecheck/lint/build staging.
  - Hasil parsial: payload aplikasi PASS, 7.884 file; tool builder masih
    menggunakan PHP lokal. Runtime PHP/Apache bundled belum dipin/diuji,
    sehingga item payload offline lengkap ini belum ditutup.
- [ ] Buat EXE bootstrap/preflight yang tidak mutasi saat gagal.
  - Acceptance: offline, konflik port/path/service jelas, tanpa takeover;
    UAC/lisensi/opsi OS terlihat, tidak download saat install.
  - Verification: PayloadTests, InstallationSafetyTests, instalasi disposable.
  - Hasil parsial: EXE preflight self-contained dibangun dan CLI read-only
    diuji; bukan Inno installer/wizard instalasi lengkap. Tidak ada opsi OS
    aktif, service dibuat, atau klaim native UI/clean install sudah lulus.
- [x] Catat hasil dan commit scoped tanpa binary/runtime data.
  - Acceptance: source, manifest dan artifact/checksum terhubung.
  - Verification: review diff dan report; tidak push parsial otomatis.

## Increment 2: Setup Baru, Akun Pertama Dan Backup

Paket lanjutan 23 November: inti bootstrap/runtime dan CLI pemilik pertama.
Gate vendor/installer native/Windows dari Increment 1 tetap pending.
Dilanjutkan setelah interupsi pada 27 November 2026.

- [x] Scope paket dan target Platform/Identity diumumkan sebelum coding.
- [x] Arsitektur, folder canonical, Identity dan OperationalSettings ditinjau.
- [x] RED test pemisahan path dan privasi error; negative tests prasyarat/owner.
  - Verification: root path awal masih workspace, prefix cache Windows dan
    detail DomainException terdeteksi; dikoreksi lalu test terfokus lulus.
- [x] Implementasi runtime eksternal dan lokasi backup/tool manual tanpa aktivasi.
- [x] Implementasi CLI/action/port/adapter owner dengan lock dan audit atomic.
- [x] Uji login owner, rerun, data existing, validation, rollback dan error privat.
- [x] Uji native MySQL dua setup bersamaan, retry dan backup/restore disposable.
  - Verification: MySQL 8.0.30 lokal, 1 test/17 assertions. Kedua proses terbukti
    LOCK WAIT pada role sama; exit 0/1, satu akun/pivot/audit, retry mempertahankan
    fingerprint akun, dump dan restore identik. Database QA dibuang; sisa
    pos_owner_qa_* = 0. Tidak membuktikan kandidat MySQL 8.4/Windows bersih.
- [x] Uji terfokus bootstrap/backup/Identity dan regresi auth terkait.
  - Verification: satu gate PHP penuh 1.042 test, 8.323 assertions, 1 skip
    opt-in MySQL yang sudah dijalankan terpisah dan lulus; tidak mengulangnya.
- [x] Perbarui panduan/status berdasarkan bukti lalu commit scoped.
  - Verification: panduan admin/module dan status parsial selaras; lint/syntax,
    diff dan 22 tautan lokal pada enam dokumen lulus. Commit memakai path exact
    agar file LSP staged/untracked milik user tetap tidak ikut.

- [ ] Implementasikan env/storage/cache/backup khusus standalone.
  - Acceptance: mode OFF identik baseline; backup fallback/output kompatibel;
    media publik tersedia tetapi private/backup/key tidak dapat diakses web.
  - Verification: StandaloneRuntimeTest, BackupPosTest, path dengan spasi.
  - Hasil parsial: path dan backup teruji; mapping media/negative HTTP pada
    webserver standalone belum tersedia sehingga acceptance penuh tetap terbuka.
- [ ] Validasi MySQL manual dan DB khusus kosong, katalog permission/role produksi.
  - Acceptance: loopback/akun khusus/hak minimum dan mysql/mysqldump tersedia;
    tidak memasang/mengubah service/datadir MySQL; tanpa migrate:fresh,
    seed demo/lifecycle, reset key/password atau memakai DB toko existing.
  - Verification: daftar data awal dan fingerprint DB disposable.
  - Hasil parsial: guard pristine/lock owner teruji. Source helper check versi,
    engine/grant/schema kosong dan provisioning katalog tersedia 29 November;
    jalur PDO/DDL penuh MySQL 8.4 belum diuji, tidak dianggap lulus instalasi.
- [ ] Buat wizard lokal dan bootstrap owner CLI milik Identity.
  - Acceptance: password bukan argumen/log, hash/validation/audit atomic,
    satu super-system pertama, tanpa route setup/registrasi publik.
  - Verification: InitialOwnerTest (race, rerun, DB berisi akun/data,
    password invalid, audit/transaction gagal, interupsi setelah commit).
  - Hasil parsial: CLI/action/port/adapter/audit dan source wizard native tersedia;
    build/preview statis PASS, setup interaktif aktual MySQL 8.4 pending.
- [ ] Uji login dan backup/restore pada instalasi baru.
  - Acceptance: tidak ada akun baku; mysql/mysqldump tersedia; user web tidak
    diberi global CREATE/DROP. Profil toko belum diisi tetap pending operator.
  - Verification: login terisolasi dan restore fingerprint disposable;
    cek recovery meliputi config/key/media, bukan SQL saja.
  - Hasil parsial: login melalui HTTP test dan SQL restore disposable PASS;
    wizard/install baru, akun web minimum serta recovery key/media belum diuji.
- [ ] Catat hasil dan commit scoped.
  - Acceptance: tanpa perubahan transaksi/identifier/grant akun toko lama.
  - Verification: focused tests di atas dengan ENV/cache QA terpisah.
  - Save point inti setup selesai; acceptance Increment 2 penuh tetap terbuka
    sesuai item wizard/validasi/recovery yang masih pending di atas.

### Checklist Lanjutan 29 November: Setup Database Dan Wizard

- [x] Periksa source aktual, baseline commit dan batas OS/database yang disetujui.
- [x] Umumkan target deployment dan catat exact file tambahan sebelum coding.
- [x] RED/GREEN validasi input, grant minimum, schema kosong dan error privat.
  - Verification: helper belum ada menghasilkan RED; GREEN 8 test/103 assertion
    termasuk fixture katalog, pembuatan pemilik dan login HTTP terisolasi.
- [x] Implementasikan helper check/initialize dengan lock dan katalog tanpa demo.
  - Acceptance: kode tersedia; tidak menyamakan pure policy/SQLite dengan
    eksekusi MySQL 8.4. Schema tidak kosong ditolak dan tidak ada cleanup DDL.
- [x] Hubungkan wizard ke proses PHP tanpa shell/credential pada argumen.
  - Verification: review ProcessStartInfo/ArgumentList, stdin privat, sanitasi
    env, password masking, error generik, timeout dan marker hasil parsial.
- [x] Uji harness native dan publish ulang executable; catat batas QA aktual.
  - Verification: 51 kasus PASS; self-contained publish tanpa warning/error.
    Preview pertama kosong, diperbaiki dengan layout/handle form transparan;
    preview kedua berisi form dan scroll/tombol terlihat tanpa membuka UI kasir.
    Ini render statis, bukan uji koneksi/init interaktif pada Windows bersih.
- [x] Perbarui panduan dan review scope source/docs, bukan file LSP.
- [ ] Uji jalur PDO/grant/DDL/lock helper serta wizard end-to-end pada MySQL 8.4.
  - BLOCKED_ENVIRONMENT: 29 November user menyatakan lingkungan belum tersedia
    dan meminta implementasi dilanjutkan dahulu. Tidak memasang runtime global
    atau menjalankan helper --initialize pada PC/database toko.

Hasil paket source 29 November:

| Pemeriksaan | Hasil |
| --- | --- |
| Regresi PHP satu kali | PASS: 1.050 test, 8.426 assertion, 1 skip opt-in MySQL |
| Native harness | PASS: 51 kasus; tidak mengubah OS/database/registry |
| Native publish | PASS: EXE self-contained; SHA256 `44ca9d672f5ce5c2946c6cf6ccd366b9a61049ba61393535c8b53b2411ad7c89` |
| Preview native | PASS statis; tidak membuktikan UAT/Windows bersih/initialization |
| Pint dan syntax helper | PASS |
| Whitespace/tautan lokal | PASS: git diff --check dan 13 tautan pada lima dokumen |
| Frontend/DevTools | SKIPPED: tidak mengubah UI web; preview WinForms bukan browser QA |
| DB toko/cache produksi/OS install | Tidak dijalankan; tidak memakai DB toko sebagai fixture |
| MySQL 8.4/Windows bersih/recovery key-media | PENDING, tidak ditutup dengan hasil MySQL 8.0.30 sebelumnya |

Artefak privat: `storage/app/private/windows-installer/builds/setup-wizard-6dea6e7f070744c6aebe8d7d1d1a21ae/`.
File EXE, preview dan laporan tidak masuk Git atau dianggap installer distribusi.

## Increment 3: Desktop, Background Dan LAN


- [ ] Bangun shell WebView2 dengan login dan status runtime.
  - Acceptance: non-admin, origin/profil terjaga, tanpa privileged JS bridge;
    shortcut/scanner/fokus/upload/download/popup struk/print dialog bekerja.
  - Verification: DesktopPolicyTests dan WebView2 aktual, bukan Chrome saja.
- [ ] Terapkan service otomatis/manual serta kontrol native admin.
  - Acceptance: close-window tidak stop server; tidak ada terminal berkala,
    service/ACL minimum dan tidak mengambil alih proses produk lain.
  - Verification: boot/reboot/close/crash/start-stop di Windows disposable.
- [ ] Terapkan TLS canonical LAN dan firewall privat.
  - Acceptance: origin/media bukan localhost klien; DB/private tertutup;
    CA unik dan trust sah, tanpa bypass TLS atau ubah router/hosts otomatis.
  - Verification: HTTPS/cookie/negative URL tests dan klien LAN; tablet fisik
    yang tidak tersedia tetap pending, emulasi diberi label.
- [ ] Sediakan Scheduler dan QZ opsional.
  - Acceptance: satu pemicu schedule:run tanpa window; jadwal tetap di Laravel.
    QZ existing tidak ditimpa, physical print tidak diaktifkan.
  - Verification: SchedulerTests, schedule:list, tick, dump terjadwal nyata,
    restore disposable dan WebView2-WSS QZ bila komponen dipilih.
- [ ] Catat hasil dan commit scoped.
  - Acceptance: opsi OFF dan kegagalan vendor bukan sukses palsu.
  - Verification: QA alur berubah saja; jangan ulang semua tema/viewport.

## Increment 4: Repair, Update, Uninstall Dan Recovery

- [ ] Implementasikan repair/update offline dengan ownership/backup gate.
  - Acceptance: akun/key/DB/media tidak direset; aktivasi setelah health;
    downgrade tidak kompatibel ditolak.
  - Verification: failure injection disk/port/migration/service, retry dan
    fingerprint sebelum-sesudah pada instalasi disposable.
- [ ] Implementasikan uninstall tanpa purge data/shared runtime.
  - Acceptance: hanya executable/service/rule milik instalasi dihapus;
    DB/config/key/media/backup dan MySQL/QZ/WebView2/redist user tetap ada.
  - Verification: clean install -> repair/update -> uninstall -> inspeksi data.
- [ ] Buktikan recovery dan rollback tanpa menghilangkan transaksi baru.
  - Acceptance: file rollback hanya schema kompatibel; jika tidak aman,
    maintenance/admin, bukan silent restore/down-migration.
  - Verification: restore disposable termasuk media/config/key, skenario
    schema tidak reversible, review panduan.
- [ ] Catat hasil dan commit scoped.
  - Acceptance: laporan menyebut batas backup pada PC yang sama.
  - Verification: review bukti/diff.

## Increment 5: Penerimaan Paket Utuh

- [ ] Jalankan satu gate regresi lengkap pada kandidat final.
  - Acceptance: PHP/native tests dan typecheck/lint/build lulus; fixture
    shift -> POS lunas -> stok/FIFO/payment/invoice -> backup konsisten.
  - Verification: command PLAN, DB/ENV/cache disposable; reuse hasil unchanged.
- [ ] Uji offline pada Windows bersih tanpa Laragon/tool developer, MySQL manual siap.
  - Acceptance: install/owner/login/LAN/background/reboot/repair/uninstall
    bekerja pada setiap OS yang diklaim, tanpa dependency dari PC pembuat;
    MySQL manual tercatat sebagai prasyarat, bukan dianggap ikut dibundel.
  - Verification: snapshot VM/mesin bersih, network-off, checksum artifact.
- [ ] Tulis panduan installer dan laporan penerimaan.
  - Acceptance: BUILD/INSTALL/LAN/STORE/PHYSICAL dipisahkan; pending printer,
    operator, tablet atau backup terpisah tidak ditutup tanpa bukti.
  - Verification: review panduan Bahasa Indonesia dan hasil QA aktual.
- [ ] Commit akhir dan push ketika seluruh paket selesai/diinstruksikan.
  - Acceptance: hanya source/docs; executable privat dengan checksum,
    tidak ada secret, dump atau binary vendor dalam Git.
  - Verification: diff scoped, status git dan remote sesudah push berizin.

## Sesudah Implementasi

- [ ] Scope dan acceptance selesai, bukan checklist berdasarkan dugaan.
- [ ] Hasil command/test/build/OS dicatat, QA yang tidak relevan diberi alasan.
- [ ] DevTools PASS atau BLOCKED/SKIPPED dengan fallback yang jelas.
- [ ] WebView2 aktual, clean install/reboot/TLS/LAN/recovery diverifikasi.
- [ ] ADR, dokumen module, panduan operator dan batas izin OS selaras.
- [ ] Data toko, cache produksi, Old-docs dan LSP user tetap tidak berubah.

## Hasil Aktual Increment 1 (Parsial)

| Pemeriksaan | Hasil | Catatan |
| --- | --- | --- |
| SDK portable | PASS | 10.0.404, SHA512 cocok metadata Microsoft, dotnet.exe Authenticode Valid/Microsoft; tidak memasang SDK global |
| Harness deployment | PASS | 45 kasus setelah revisi MySQL manual; termasuk RED listener DB lalu GREEN. Dua kasus baru melengkapi 43 pengaman awal |
| Restore locked + publish native | PASS | .NET 10.0.15 self-contained win-x64; NuGet lockfile dan source tooling dicatat |
| `composer install --no-dev --no-scripts --no-plugins` | PASS | 87 package dari composer.lock commit source, staging tanpa env; tidak menjalankan Artisan |
| `composer check-platform-reqs --no-dev --no-plugins` | PASS | PHP builder 8.4.16; bukan bukti PHP runtime bundled |
| `npm ci`, `tsc --noEmit`, ESLint nonmutating | PASS | Staging commit; warning deprecation ESLint existing dicatat tanpa upgrade di luar scope |
| Vite + CSS Tailwind | PASS sesudah koreksi | Ignore walker semula melewatkan source ignored. Marker boundary dan .gitignore commit memperbaiki; CSS final 104.423 byte, empat utilitas dasar diperiksa |
| Manifest + native verifier | PASS | 7.884 file dan checksum seluruh payload; fixture hash yang dirusak ditolak oleh EXE dan wrapper PowerShell |
| Preflight PC ini | PASS penolakan | Exit 2: Windows 10/non-admin ditolak; installationPerformed=false. Bukan INSTALL_VERIFIED |
| `-Distribution` | PASS penolakan | Setelah revisi: BLOCKED_IMPLEMENTATION sebelum build directory baru atau download, bukan izin rilis |
| Syntax PowerShell, diff, scope/link docs | PASS | Pemeriksaan terfokus, file LSP staged user tetap terpisah |
| Lisensi MySQL bundel aplikasi tertutup | NOT_APPLICABLE setelah revisi | MySQL/server/client tools tidak dibundel; dipasang manual admin. Pengajuan Oracle dibatalkan sebelum dikirim, bukan izin telah terbit |
| Vendor runtime lengkap, signing, OS disposable, WebView2/instalasi aktual | PENDING | Tidak menutup Increment 1 penuh atau mulai provisioning produksi |
| PHP regresi/migration/browser DevTools | SKIPPED | Tidak ada source/schema/UI web POS berubah; QA native UI dan clean install tetap pending, bukan diganti mock/Chrome |

### Artefak Privat Dan Provenance

Root build: `storage/app/private/windows-installer/builds/095b625c1b73-19cfb292c5e6402ba024533819ccb270/`.

- Commit aplikasi: `095b625c1b73c2ea1df7e289dbaa4603ba5367c0`.
- Payload diterima: `application-verified/`, bukan `source/` atau `application/`
  lama yang CSS-nya tidak lengkap. Artefak lama tetap ada tetapi ditolak report.
- Manifest: `application-verified-manifest.json`, SHA256
  `593def5c7522e326364c0d45b16a337241f8de722deef9f2be742bc0f41bfbe0`.
- EXE internal `preflight/Pos.Setup.exe` 116.131.982 byte, SHA256
  `d195cb3d561e5aabdd51bcfd1f07ff3f53b871394b2e8db65c930401912039f7`.
- `build-report.json` menghubungkan manifest aplikasi, lockfile dan tooling;
  `tooling-manifest.json` menyimpan hash source build. Tooling belum committed
  ketika build dijalankan ditandai eksplisit. Binary/report tidak masuk Git.
- Gate sebelumnya yang tidak terdampak dipakai kembali. Setelah temuan Tailwind,
  hanya frontend diperbaiki/dibangun ulang; pemeriksaan arsitektur native
  diperbaiki dan publish/probe terkait saja diulang. Tidak mengulang regresi POS.

### Efek Samping SDK Yang Sudah Ditangani

First-run SDK sempat membuat satu ASP.NET development certificate pada
CurrentUser/My, 22 November 2026 16:30:35. Sertifikat baru tersebut dihapus
secara exact thumbprint setelah subject/OID/waktu diperiksa; tidak pernah
ditrust dan sudah tidak ditemukan. Builder kini menetapkan
`DOTNET_GENERATE_ASPNET_CERTIFICATE=false` serta cache/CLI home privat.
Tidak mengubah sertifikat POS/Laragon, database, service, firewall, QZ atau
driver. Jangan memakai cleanup semua sertifikat untuk mengatasi kejadian ini.

### Hasil Revisi MySQL Manual, 23 November 2026

- PRD/PLAN/ADR-022, indeks dan README tooling memakai prasyarat MySQL manual;
  server/mysql/mysqldump tidak ada di daftar runtime bundled. Tidak ada
  pengajuan Oracle dikirim, MySQL dipasang, atau database toko diubah.
- Preflight hanya memeriksa konflik HTTPS/service POS, tidak mengklaim koneksi
  DB valid. Test listener DB existing FAIL sebelum perbaikan lalu 45 kasus
  PASS. Publish native berhasil tanpa restore/dependency baru.
- Artifact preflight terbaru:
  `storage/app/private/windows-installer/builds/manual-mysql-preflight-dcefeed1f1fd4a90a55f1ec0ca80f210/Pos.Setup.exe`.
  SHA256 `dc305ae82e84a9b654ddf2f1c4074fdfd084d0b43f634b548da51723de01418d`,
  116.131.982 byte. verification-report.json mencatat source hash/tooling dirty;
  bukan build aplikasi atau installer lengkap baru.
- CLI native aktual: exit 2, Windows 10/non-admin ditolak, installationPerformed
  dan databaseConnectionVerified keduanya false. Tidak ada service/registry/DB
  yang dimutasi. UI native visual dan Windows bersih tetap BELUM DIUJI.
- Manifest JSON dan penolakan Distribution PASS. Diff/link/scope diperiksa
  sebelum commit; regresi PHP/frontend tidak diulang karena source aplikasi
  POS, schema, asset web dan dependency tidak berubah. DevTools SKIPPED:
  perubahan native/preflight, bukan halaman web; bukan pengganti QA native.
- Konfigurasi dan seluruh disk VM asal cocok SHA256 sebelum/sesudah kedua
  interupsi. Tidak ada VM QA terdaftar atau boot; share global tidak diubah.
  Kedua disk parsial tetap privat dan bukan VM QA yang siap dipakai.

Save point Increment 1 mencakup tooling, ignore build dan dokumentasi terkait.
Commit sampai revisi MySQL manual telah dipush atas instruksi user; paket inti
setup berikutnya dibuat sebagai save point lokal. Work item keseluruhan belum selesai.

## Hasil Inti Setup Standalone, 27 November 2026

| Pemeriksaan | Hasil | Batas |
| --- | --- | --- |
| Runtime/owner/backup negative tests | PASS | Mode OFF, cache Windows, input privat, validasi, rollback audit, login dan retry tercakup dalam gate PHP |
| Native MySQL khusus setup | PASS | 1 test, 17 assertions, 48,692 detik; MySQL 8.0.30 lokal dan client existing, bukan runtime bundled atau kandidat 8.4 |
| Konkurensi owner | PASS | Dua proses terbukti LOCK WAIT; tepat satu exit sukses dan satu ditolak; satu user/pivot/audit |
| Backup/restore fixture | PASS | Dump pada data root terisolasi, restore disposable identik dan fingerprint akun tidak berubah; cleanup QA selesai |
| `php vendor/bin/phpunit` | PASS | 1.042 test, 8.323 assertions, 1 skip native opt-in yang sudah lulus terpisah; 148,426 detik |
| Pint, PHP syntax, diff dan link | PASS | File exact scope; 22 tautan relatif pada enam dokumen valid |
| DevTools/build frontend | SKIPPED | Tidak ada perubahan halaman/asset web; HTTP login test bukan klaim QA browser/WebView2 |
| Migration/status produksi | SKIPPED | Tidak ada migration baru atau aktivasi DB toko; migration fixture saja |
| Native wizard/Windows bersih/LAN/hardware | PENDING | Gate sebelumnya tidak ditutup oleh hasil PHP atau MySQL lokal |

Temuan saat implementasi: cache absolut Windows memerlukan prefix canonical
Laravel; selector standalone disimpan sebelum Dotenv/config-cache dimuat;
error CLI disanitasi termasuk DomainException. Pada MySQL, inspeksi metadata
harus memakai schema koneksi saat ini, bukan seluruh schema server. Perbaikan
tersebut termasuk pada source dan diuji sebelum save point.

Percobaan migration seluruh modul melampaui timeout 40/180 detik pada host.
Fixture native kemudian dibatasi ke schema akun/akses/audit/pengaturan yang
relevan, tanpa mengubah konfigurasi MySQL global atau mengklaim seluruh migration
MySQL lulus. Full schema tetap tercakup SQLite pada regresi PHP; gate migration
MySQL seluruh aplikasi/Windows bersih menunggu kandidat installer lengkap.

Tidak memasang dependency, service, task, sertifikat, driver atau firewall;
tidak mengubah .env/cache produksi, akun toko, role/grant toko, transaksi,
Old-docs atau VM. Data native QA hanya pada database bernama acak terverifikasi
pos_owner_qa_* dan restore disposable, lalu dihapus oleh cleanup milik test.
Tidak menjalankan demo seeder pada deployment; bootstrap pemilik memang tanpa demo.

Laporan privat beserta hash source dan ringkasan gate:
`storage/app/private/windows-installer/verification/standalone-core-20261127-922ec82364934f659a1d6ed3515c5308.json`.
Source ditandai dirty saat verifikasi; commit save point dibuat setelah gate,
tanpa memasukkan laporan atau data fixture ke Git.

Jangan menambah scope tanpa revisi PLAN/persetujuan atau menutup checklist
implementasi sebelum coding dan pemeriksaan terkait benar-benar selesai.
