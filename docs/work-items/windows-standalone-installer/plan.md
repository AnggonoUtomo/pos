# PLAN: Installer POS Windows Standalone

## Target Aktif Windows 10, 4 Desember 2026

User menetapkan minimum Windows 10, menggantikan permintaan Windows 8.
Rencana penggantian desktop/deployment untuk Windows 8 tidak dilanjutkan.
.NET self-contained, WebView2, PHP/Apache dan MySQL manual tetap dipertahankan;
tidak ada perubahan modul, schema atau data toko.

Baseline paket: Windows 10 x64 versi 1809 (build 17763) atau lebih baru,
termasuk Windows 11 x64. Ini batas produk, bukan janji dukungan seluruh edisi
Windows dari vendor. Dukungan .NET pada Windows 10 mengikuti edisi/lifecycle
[Microsoft](https://learn.microsoft.com/en-us/dotnet/core/install/windows).
Windows 8/8.1, Windows x86 dan ARM64 bukan sasaran paket ini.

Urutan implementasi yang disetujui melalui perubahan target user:

1. Tambahkan regresi batas versi/arsitektur pada harness native.
2. Selaraskan guard Inno, wizard, pemasangan native dan metadata; gunakan satu
   pemeriksaan OS native agar batas wizard dan installer tidak berbeda lagi.
3. Commit source, lalu build EXE privat baru dengan SDK/vendor pin existing.
   Reuse vendor/frontend aplikasi yang tidak berubah dan sudah diverifikasi;
   jalankan hanya gate native, payload dan runtime HTTPS yang terdampak.
4. Jalankan preflight read-only pada host Windows 10. Jangan memasang service,
   sertifikat, firewall atau POS pada host. Catat kandidat baru terpisah dari
   bukti lifecycle kandidat lama pada VM Windows 11 Lite.
5. Uji lifecycle instalasi Windows 10 bersih tetap pending bila VM belum ada;
   build/preflight tidak disamakan dengan kelulusan instalasi OS minimum.

## Kajian Windows 8 Yang Tidak Dilanjutkan

User meminta minimum Windows 8 dan mengonfirmasi seluruh paket server,
database serta kasir berjalan standalone pada satu PC, bukan klien LAN saja.
Ini adalah target baru; bukan klaim kandidat EXE existing sudah mendukungnya.
Arsitektur paket pengganti belum dipilih atau disetujui untuk implementasi.

User kemudian menyetujui kajian pengganti desktop/setup/service. Hasil:
[kajian Windows 8](KAJIAN-WINDOWS-8.md). Kandidat bersyarat adalah Inno +
helper Win32/C++ + browser modern berdukungan legacy; belum ada komponen exact
yang disetujui dibundel. CRT existing dan MySQL juga mempunyai batas vendor,
sehingga kajian tidak boleh dianggap izin menurunkan guard dan langsung build.

Penyebab penolakan existing: `installer/pos.iss` menetapkan
`MinVersion=10.0.22000`, dan RuntimeDeployment/SetupWizard/preflight juga
mensyaratkan Windows 11 x64. Desktop, setup dan service memakai .NET 10;
WebView2 yang dibundel adalah versi 158. Menghapus guard saja tidak memenuhi
kompatibilitas runtime.

Urutan revisi yang diusulkan, sebelum mengubah executable:

1. Tetapkan matriks Windows 8.0/8.1/10/11 dan arsitektur CPU. Kandidat existing
   hanya x64; tidak menganggap Windows x86 otomatis termasuk dukungan baru.
2. Tentukan pengganti shell/launcher/service .NET 10 dan engine desktop yang
   benar-benar berjalan pada OS minimum serta mendukung UI Tailwind 4.
   Jangan memilih WebView2 109 yang tidak menerima patch keamanan sebagai
   solusi produksi otomatis. Penggantian keputusan ADR-022 memerlukan
   persetujuan eksplisit dan revisi ADR setelah kandidat teknis jelas.
3. Validasi kombinasi PHP 8.4, webserver, CRT, TLS, MySQL manual dan alat backup.
   Pisahkan dukungan resmi vendor dari hasil kompatibilitas eksperimental.
   MySQL tetap dipasang manual; tidak mengganti engine/versinya diam-diam.
4. Setelah PLAN komponen disetujui, ubah hanya tooling deployment dan paket
   runtime yang diperlukan. Tidak mengubah modul bisnis, schema, data toko,
   framework Laravel/React, atau menurunkan stack aplikasi tanpa izin.
5. Build kandidat privat, lalu satu alur install -> login -> reboot -> backup
   dan restore -> repair/update -> uninstall pada OS minimum. Tambahkan smoke
   test OS host yang dituju; jangan mengulang seluruh QA modul POS.
6. Baru nyatakan rentang OS setelah executable/runtime/UI terbukti. Installer
   lama dan bukti Lite tetap dipertahankan, bukan ditimpa atau disahkan ulang.

Sumber batas komponen:
- [.NET Windows](https://learn.microsoft.com/en-us/dotnet/core/install/windows).
- [WebView2 pada Windows 7/8/8.1](https://blogs.windows.com/msedgedev/2022/12/09/microsoft-edge-and-webview2-ending-support-for-windows-7-and-windows-8-8-1/).
- [Browser minimum Tailwind 4](https://tailwindcss.com/docs/compatibility).
- [PHP Windows](https://www.php.net/manual/en/install.windows.manual.php).
- [Platform MySQL](https://www.mysql.com/support/supportedplatforms/database.html).

## Status Dan Batas Izin

Disetujui user untuk mulai Increment 1, 22 November 2026. Persetujuan mencakup
tooling build privat, staging dan preflight; bukan pemasangan service atau
perubahan database/OS PC toko sekarang. Scope mengikuti [PRD](PRD.md) dan
[README](README.md). Increment berikutnya tetap mengikuti batas PLAN ini.

Revisi user 23 November 2026: MySQL dipasang manual oleh admin klien, bukan
dibundel ke installer. Pengajuan Oracle dihentikan sebelum dikirim. Server,
mysql dan mysqldump tidak diunduh, disalin atau didistribusikan dalam paket.
Database engine tetap MySQL. Rilis penuh tetap menunggu implementasi, pin dan
lisensi komponen yang benar-benar dibundel serta QA Windows; bukan otomatis
siap setelah MySQL dikeluarkan. Payload/preflight internal dinilai terpisah.

## Pelaksanaan Penerimaan, 30 November 2026

User meminta eksekusi Windows bersih dan lifecycle/LAN. Instruksi terakhir user
mengeluarkan signing dari scope: gunakan installer unsigned, tanpa mengubah
aplikasi. Fokus pekerjaan ini penerimaan paket existing, bukan updater ringan,
upgrade schema, fitur bisnis baru atau pemasangan standalone pada PC toko.

1. Periksa hash/status Authenticode installer, host/RAM, registrasi/status VM,
   konfigurasi NIC/share dan kesiapan certificate/tool signing secara read-only.
   Simpan hasil baru pada `storage/app/private/windows-installer/verification/`.
   Gunakan kembali gate source/artifact yang tidak berubah.
2. User mengonfirmasi clone disiapkan **setelah RAM cukup**. Sebelum melanjutkan,
   sediakan minimal sekitar 4,5 GB RAM host kosong untuk clone 4 GB dan overhead;
   angka ini guard operasional, bukan bukti performa. Windows 11 sendiri
   mensyaratkan minimal [RAM 4 GB](https://learn.microsoft.com/en-us/windows/whats-new/windows-11-requirements).
   Jangan menutup VS Code/aplikasi atau layanan toko, mem-boot VM asal, menurunkan
   guest ke bawah minimum atau melanjutkan clone parsial lama secara paksa.
   Revisi izin 30 November 2026: setelah RAM aktual sekitar 3,98 GB dan tidak
   ada aplikasi lain yang dapat ditutup, user menyetujui satu percobaan guest
   4 GB meskipun di bawah target kehati-hatian 4,5 GB. Tidak menutup VS Code
   atau layanan toko; hentikan percobaan jika resource/VirtualBox bermasalah.
   Ini bukan penurunan minimum RAM Windows 11 atau bukti QA lulus.
3. Saat prasyarat siap, buat clone baru dengan path unik; fingerprint asal,
   matikan NIC/share pada clone sebelum boot dan buktikan baseline guest bersih.
   Mapping share global existing tidak boleh dibiarkan terpapar. Izin lama OFF
   sementara harus disertai restore persis setelah QA, VM lain tetap mati;
   tidak mengubahnya selama clone belum akan diboot.
4. Admin menyediakan MySQL 8.4/client/dump dan schema/akun khusus di guest.
   Jalankan satu rangkaian install offline -> owner/login -> WebView2 non-admin
   -> close/reboot/startup/Scheduler -> backup -> repair/update schema sama
   -> recovery/restore disposable -> uninstall/retensi data. Catat fingerprint
   akun, key, media dan transaksi sebelum/sesudah, serta exit code/screenshot.
5. Uji LAN dari klien terpisah ke origin canonical: trust hanya CA publik,
   login/media/cookie, private URL dan batas firewall/DB. Loopback atau guest
   tanpa klien terpisah tidak menutup LAN_VERIFIED; perangkat fisik tetap terpisah.
6. Signing tidak dikerjakan atas instruksi user. Tidak meminta credential,
   memasang signing tool, membeli sertifikat, membuat self-signed atau mengubah
   trust Windows untuk menyamarkan status unsigned. Unknown publisher/SmartScreen
   dapat muncul; proteksi Windows tidak dimatikan. Hash/checksum tetap wajib.
   Validasi signature vendor resmi tetap berlaku. CA HTTPS POS tidak berubah.

Keluaran: checklist hasil aktual beserta bukti privat. Jangan membangun ulang
aplikasi atau memberi status INSTALL/LAN PASS bila guest belum siap. Status signing
adalah UNSIGNED_BY_USER_DECISION, bukan signature valid atau blocker menunggu signer.
Tidak mengklaim QA source otomatis sebagai pengganti penerimaan Windows.

## Perbaikan Lingkungan Penerimaan, 30 November 2026

User meminta akar masalah diperbaiki dan pengerjaan dilanjutkan, bukan hanya
mengulang gate. Scope berikut hanya clone QA dan tooling privat, bukan host
Windows toko atau perubahan stack aplikasi:

1. Cocokkan log EFI/NEM dengan
   [issue VirtualBox #799](https://github.com/VirtualBox/virtualbox/issues/799).
   Ubah clone dari dua menjadi empat CPU; RAM tetap 4 GB. Tidak menonaktifkan
   Hyper-V/VBS, mengganti versi VirtualBox global atau mengubah VM asal.
2. Gunakan `VBOX_USER_HOME` privat yang hanya mendaftarkan clone, tanpa global
   share. Periksa registry/profile yang benar sebelum boot; konfigurasi default
   host harus tetap cocok hash. Ini menghindari melepas mapping RTR2 yang basi.
3. Perbaiki probe: kegagalan screenshot awal bukan bukti boot gagal; beri batas
   waktu startup yang jelas, tangkap layar/log aktual dan hentikan clone sesudahnya.
4. Bila guest bisa diakses, periksa OS/prasyarat dan lanjutkan penerimaan installer
   pada guest. Credential Windows/MySQL tidak ditebak atau diambil dari VM asal.
   Bila diperlukan, login diserahkan langsung ke pemilik tanpa meminta password di chat.

Hasil awal: empat CPU berhasil mencapai login Windows; password akun lab lama
kedaluwarsa dan tidak diketahui pemilik. User kemudian menyediakan ISO di
`D:\Master\OS\W11Lite-June25` dan secara eksplisit memilihnya hanya untuk uji
kompatibilitas terisolasi, tanpa aktivator. Boleh membuat VM baru dengan disk
kosong khusus QA, empat CPU/4 GB, NIC/share mati dan akun QA privat. Tidak
menimpa disk clone/asal, menggunakan aktivator, atau mengklaim media Ghost Spectre
sebagai Windows Microsoft standar. Varian Compact + Defender dipilih agar
tidak sengaja memakai varian dengan proteksi yang dihapus. Hasil ini tidak
menutup penerimaan baseline Windows resmi. MySQL tetap prasyarat manual.
User juga mengizinkan unduh paket MySQL 8.4 resmi dan pemasangan manual hanya
di VM QA baru tersebut. Verifikasi checksum/signature Oracle sebelum dipakai;
tetap dilarang membundelnya ke EXE POS atau mengubah MySQL/OS host toko.

Kelanjutan 3 Desember 2026: image Windows pada disk QA pertama berhasil mencapai
desktop, tetapi akun `posqa` tidak memiliki keanggotaan grup lokal dan tidak
dapat menyetujui UAC. Akun Administrator bawaan masih nonaktif. Jangan mengubah
SAM, mematikan UAC, atau melakukan reset/bypass akun untuk menutup hambatan ini.
Provisioning diulang hanya pada disk QA kosong baru, memakai AutoLogon
Administrator dan password privat melalui
[mekanisme unattended Microsoft](https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/enable-and-disable-the-built-in-administrator-account?view=windows-11).
Disk QA pertama tetap disimpan; VM asal dan profil VirtualBox default tidak
diubah. Setup klasik dari media Lite dipakai untuk pemasangan lengkap, bukan
klaim penerimaan Windows resmi. MySQL dan installer POS diuji sesudah admin
guest benar-benar dapat digunakan.

Checkpoint berikutnya pada tanggal yang sama: OOBE disk admin, login desktop,
token administrator dan Guest Additions sudah terverifikasi. Jangan mengulang
provisioning disk/OS. Payload QA sudah cocok SHA256; pemasangan MySQL sedang
menyiapkan data guest. Lanjutkan dari status aktif pada `tasks.md`, bukan dari
percobaan boot lama. Semua hasil ini hanya kompatibilitas media Lite terisolasi,
bukan penerimaan Windows resmi, LAN, atau installer POS sampai login.

## Usulan Komponen

| Komponen | Kandidat | Batas |
| --- | --- | --- |
| Installer | Inno Setup, satu EXE x64 offline | Kunci versi dan ketentuan komersial sebelum build |
| Desktop/setup helper | C# WinForms, .NET 10 LTS self-contained win-x64 | Tidak butuh .NET SDK/runtime global klien; cek dukungan edisi Windows |
| WebView2 | Evergreen Runtime dengan offline Standalone Installer | Deteksi existing, tanpa downgrade; tetap perlu strategi patch keamanan |
| Webserver | Apache 2.4 x64, kandidat binary Apache Lounge | ASF merilis source, bukan binary Windows; sumber binary perlu diverifikasi |
| PHP | PHP 8.4 x64 Thread Safe sebagai module Apache | Cocokkan ABI/compiler/redist; extension berdasar lockfile/fitur nyata |
| MySQL | 8.4 LTS x64, prasyarat eksternal manual | Admin memasang server dan mysql/mysqldump; tidak dibundel atau dikelola installer |
| Redist | Visual C++ x64 yang cocok | Paket Microsoft terverifikasi; tidak downgrade/hapus shared runtime |
| Scheduler | Helper service .NET menjalankan `artisan schedule:run` | Opsional, single-instance, tanpa PowerShell/console berkala |
| QZ Tray | Komponen vendor offline opsional | Cek versi/hash/signature/lisensi; bukan aktivasi physical print |

Patch version, URL, SHA256, signature/publisher, dukungan OS dan lisensi dikunci
pada manifest Increment 1. Tidak memakai moving latest untuk rilis bernomor
sama. Node/npm, Composer, SDK .NET dan compiler hanya untuk build di staging.
Tidak menambah Redis, phpMyAdmin, Docker, SSR/queue worker tanpa consumer nyata,
service wrapper pihak ketiga, atau driver printer semua merek.

## Gate Keputusan Sebelum Implementasi

1. Terima/revisi komponen dan [ADR-022](../../decisions/ADR-022-INSTALLER-WINDOWS-STANDALONE-WEBVIEW2.md).
2. Windows 10 x64 1809/build 17763 ke atas dan Windows 11 x64 menjadi target.
   Windows 10 dinilai per edisi/lifecycle dan
   dukungan seluruh runtime, bukan berdasarkan berjalan di PC developer.
   OS yang tidak memenuhi kebijakan dukungan menjadi blocker rilis untuk OS itu.
3. Review lisensi redistribusi Apache/PHP, redist, .NET, WebView2, QZ
   dan compiler installer. MIT pada composer.json bukan izin semua bundel.
   Bila ada kebutuhan lisensi komersial, minta keputusan pemilik. Jangan
   membeli, mengganti database, atau mengganti lisensi POS sendiri.
4. Terima pengecualian terbatas aturan OS: installer yang dijalankan admin boleh
   memasang komponen yang dipilih. Laravel/HTTP tetap dilarang memasang OS service.
   Tidak memberi izin install paket/service/cert/firewall di PC toko sekarang.
5. Terima rancangan CA lokal per instalasi dan onboarding trust klien LAN tanpa
   bypass TLS. Code-signing memerlukan publisher/credential milik pemilik;
   tanpa signing, catat risiko SmartScreen, jangan mematikan proteksi Windows.
6. Sediakan Windows disposable/VM bersih untuk uji install/reboot. Tidak ada
   VM/tooling berarti QA pending, bukan PASS. Build tool yang belum tersedia
   tidak otomatis dipasang global hanya karena dotnet.exe ditemukan.

## Penutupan Izin Oracle Dan Lingkungan Windows

User meminta menuntaskan kedua gate pada 22 November 2026. Ini memberi scope
untuk menyiapkan pengajuan resmi dan memeriksa lingkungan uji, bukan kewenangan
menerbitkan izin Oracle, menandatangani kontrak, membeli lisensi, atau
mengaktifkan/mengubah VM existing tanpa konfirmasi pemilik.

### MySQL Manual Menggantikan Pengajuan Oracle

User membatalkan kebutuhan pengajuan/bundel MySQL: "nanti install manual".
Draft privat tidak dikirim dan ditandai dibatalkan; tidak meminta identitas
legal/login Oracle lagi. Gate izin bundel MySQL menjadi NOT_APPLICABLE untuk
rancangan tanpa binary MySQL ini, bukan bukti izin telah terbit atau pendapat
bahwa seluruh kewajiban lisensi hilang. Bundel ulang memerlukan keputusan baru.

Admin memasang MySQL dan menyiapkan database khusus baru yang kosong, akun
aplikasi terbatas serta akun migration/maintenance sesuai kebutuhan. Installer
nantinya meminta konfigurasi loopback/port/database/user dan path absolut
mysql/mysqldump yang tersedia; password lewat input privat, bukan argumen/log.
Uji koneksi, versi, hak akses, database kosong dan alat backup sebelum mutation.
Prasyarat belum terpenuhi harus menghentikan setup dengan pesan yang jelas,
bukan mengunduh MySQL diam-diam atau memakai database toko existing.

Installer tidak menginisialisasi datadir, memasang/mengubah/start/stop service
MySQL, mengganti credential server, atau menghapus MySQL saat uninstall.
Status port DB yang terpakai bukan konflik preflight maupun bukti MySQL siap;
koneksi dan hak akses harus diuji terpisah pada tahap setup. Offline berlaku
sesudah admin menyediakan prasyarat manual. Tes Windows bersih harus mencatat
MySQL dipasang manual dahulu, bukan mengklaim tanpa prasyarat eksternal.

Scope penyesuaian awal: dokumentasi ini, PRD/README/checklist/ADR-022,
`deployment/windows/components.lock.json`, pesan preflight dan test terfokus.
Koneksi/provisioning database tetap pekerjaan Increment 2, bukan sudah tersedia.

### Lingkungan Uji Yang Diperiksa

Pemeriksaan lokal read-only menemukan Windows 10 Enterprise x64 build 19045,
RAM sekitar 7,9 GB dan ruang kosong C sekitar 109,3 GB. VirtualBox 7.2.14
sudah terpasang di Program Files dengan Authenticode Valid/Oracle. Binary
tidak berada di PATH, sehingga pemeriksaan PATH saja semula tidak menemukannya.
Ini bukan alasan memasang hypervisor baru.

Pada pemeriksaan awal, registry VirtualBox default memiliki dua VM:
`WS-RTR2-01` bertipe Windows11_64 dan `DFIR-RTR2-01` bertipe Ubuntu_64.
Saat itu hanya metadata konfigurasi dibaca, sebelum izin clone diberikan.
Nama/tipe OS bukan bukti Windows sudah terpasang, berlisensi atau bersih.
Baseline guest yang bersih, status lisensi dan kemampuan boot belum terbukti.
HypervisorPresent terdeteksi, tetapi firmware virtualization/SLAT dilaporkan
false oleh CIM; kapabilitas nested VM tidak disimpulkan dari hasil ini.

Pemilik kemudian memilih `WS-RTR2-01` dan secara eksplisit menyetujui clone
`POS-QA-WS-RTR2-01` terisolasi untuk QA. Discovery VirtualBox menemukan VM asal
poweroff, tanpa snapshot, dengan adapter host-only dan shared folder host
writable/auto-mount. Karena itu VM asal tidak diboot untuk pemeriksaan ini.
Clone penuh hanya dari current state, di ignored folder build privat;
nonaktifkan seluruh NIC/shared folder clone sebelum boot. Jangan mengubah
network/share, reset OS, restore snapshot, menghapus disk atau menjalankan
installer pada VM asal. Checkpoint clone sebelum QA bukan bukti baseline
bersih. Verifikasi konfigurasi/disk asal sebelum dan setelah clone.

Discovery berikutnya memastikan `RTR2` merupakan global mapping VirtualBox,
bukan share lokal VM. Pemilik mengizinkan menonaktifkannya sementara hanya
ketika QA, dengan VM lain mati, lalu memulihkannya persis setelah clone QA
mati. Jangan menghapus global share ketika hanya sedang menyiapkan clone.
RAM host tersedia sekitar 2,5-3,6 GB saat workspace dipakai. VS Code tidak
perlu ditutup untuk melanjutkan pengembangan; jangan memaksa boot guest pada
sesi kerja yang terbatas. Penyiapan clone powered-off dan uji guest adalah
dua tahap berbeda; boot tetap memerlukan pemeriksaan resource/isolasi ulang.

Clone pertama terputus dengan RPC_S_SERVER_UNAVAILABLE/0x800706ba. User
menyampaikan mungkin mengakhiri proses Oracle/VirtualBox melalui Task Manager.
Ini penjelasan yang mungkin sesuai gejala, bukan bukti crash internal server
atau bug POS. Tidak ditemukan event crash VBox terkait pada jendela yang
diperiksa. Pertahankan artefak gagal; retry terbatas satu kali di direktori
privat baru, tanpa menimpa atau mendaftarkan image parsial sebagai VM sehat.

Pemulihan 23 November 2026 menemukan retry kedua juga tidak selesai: hanya
disk parsial 3.170.893.824 byte pada `vms-attempt-2/`, tanpa file konfigurasi
atau registrasi VM QA. Session eksekusi lama tidak tersedia lagi. Log
`VBoxSVC.log.3` merekam `WM_QUERYENDSESSION` dan `WM_ENDSESSION: shutdown`
pada 22 November 2026 pukul 17.16 WIB; sesi Windows berakhir ketika clone
berjalan. Tidak menyimpulkan kehabisan RAM atau crash VirtualBox dari ini.
Tidak menjalankan retry ketiga otomatis, mem-boot image parsial, atau
menghapus kedua hasil parsial. VM asal dan VM DFIR tidak dijalankan;
global share tetap seperti semula. Uji Windows bersih masih BLOCKED_ENVIRONMENT.
SHA256 konfigurasi dan seluruh VDI asal cocok dengan fingerprint sebelum
percobaan. Bukti privat: `qa-vm-source-before.json`, `qa-vm-source-after.json`
dan `qa-vm-recovery-report.json` di folder build privat. Ini verifikasi VM
asal tidak berubah, bukan bukti clone atau Windows bersih lulus.

Jika baseline VM pilihan tidak dapat dibuktikan bersih, pemilik menyediakan
ISO Windows 11 yang sah atau PC uji terpisah. Opsi
ISO resmi tersedia di [Windows 11 Enterprise Evaluation](https://www.microsoft.com/en-us/evalcenter/evaluate-windows-11-enterprise);
registrasi/persetujuan lisensi evaluasi dilakukan pemilik, bukan aktivasi
produksi atau penggantian Windows PC toko. Tidak mengunduh ISO dari mirror
acak atau menggunakan bypass TPM/Secure Boot/aktivasi.

Urutan uji setelah media/VM dan izin penggunaan dikonfirmasi:

1. Gunakan VM khusus dari install/snapshot bersih; validasi OS/edisi/arsitektur,
   lifecycle, status evaluasi/lisensi dan tidak ada Laragon/tool developer/POS.
2. Isolasi dari database toko dan jaringan produksi. Input hanya artefak
   build yang hash-nya cocok; tidak share repository, env, backup, sertifikat
   privat, credential atau disk VM existing. Jangan mengubah adapter VM lab.
3. Ambil snapshot bersih milik QA. Catat ID VM/snapshot, versi OS dan checksum
   artefak. Jangan me-restore snapshot atau uninstall pada VM kerja pemilik.
4. Sekarang hanya EXE preflight yang tersedia: uji launch native, verifier,
   penolakan konflik/prasyarat dan absence of mutation. Ini bukan install QA.
5. Setelah Increment 2-4 siap dan gate distribusi tuntas, admin memasang MySQL
   manual pada OS uji; uji installer penuh offline: validasi MySQL eksternal
   -> runtime privat -> owner -> login -> alur fixture -> backup/restore
   -> close/reboot -> repair/update/uninstall. Internet mati saat pengujian
   offline; uji LAN terpisah pada jaringan uji dengan trust TLS sah.
6. Simpan hasil dan bukti aktual. Preflight atau compiler PASS tidak boleh
   menaikkan INSTALL_VERIFIED, LAN_VERIFIED, STORE_READY atau PHYSICAL status.

Windows Sandbox bukan pengganti otomatis VM Windows 11/reboot/LAN. Dukungan
dan persistensi restart berbeda menurut versi; gunakan
[dokumentasi Microsoft](https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/)
jika opsi itu dipilih. Tidak mengaktifkan fitur Windows, service atau restart
host dari pekerjaan penutupan gate ini.

## Data Dan Payload

```text
C:/Program Files/POS/
  desktop/                 WebView2 non-administrator
  tools/                   setup/maintenance, scheduler host
  runtime/                 Apache/PHP dan .NET privat, tanpa MySQL
  releases/<release-id>/   Laravel, vendor produksi, asset build
C:/ProgramData/POS/
  config/                  env dan konfigurasi privat
  storage/                 media, cache aplikasi, session, log
  cache/<release-id>/      cache bootstrap/config/route per rilis
  backups/                 backup privat
  certificates/            key/cert per instalasi
  logs/                    log instalasi/service yang disanitasi
%LOCALAPPDATA%/POS/WebView2/ profil browser per user Windows
```

Ini default usulan, belum dibuat. ProgramData tidak writable/readable untuk
Everyone: ACL dipisahkan per fungsi; kasir tidak membaca env/key/DB/backup.
Desktop hanya membaca metadata publik nonsecret URL/status/versi. Service web
bukan LocalSystem; kontrol server/maintenance memerlukan admin.
Datadir/service MySQL berada pada instalasi manual milik admin, bukan folder
atau service milik POS. Repair/update/uninstall POS tidak mengelolanya.

Build dari source commit dan lockfile di staging bersih, bukan copy workspace.
Allowlist payload menolak `.env*`, key, SQL, storage/media/backup toko, LSP,
hardware-drivers, config/route cache produksi, public/hot, .git, node_modules,
tests, Old-docs dan companion hardware. Vendor produksi dan asset dibangun ulang
di staging, tanpa membersihkan cache/hot instalasi produksi.

Mode standalone hanya dari environment proses deployment terpercaya, bukan
header/request. Gunakan override env/storage/cache Laravel yang tersedia;
tanpa mode itu bootstrap existing identik. Backup configurable ke data root,
fallback non-standalone tetap `base_path('backups')`. Format basename output
tetap kompatibel dengan adapter ArtisanBackupExecutor, tanpa adapter baru.

## Alur Instalasi Baru

1. Validasi payload, OS, disk, admin, path/port dan ownership instalasi. Gagal
   preflight berarti tidak mutasi. Tanpa ExecutionPolicy override atau pipe-to-exec.
2. Tampilkan opsi server otomatis, LAN, pemicu Scheduler, dan QZ. Pilihan
   backup aktif/jam tetap dari UI Laravel; tidak menyalin jadwal 22.00 toko ini.
3. Validasi koneksi MySQL manual loopback, database khusus kosong, hak akun
   terpisah dan mysql/mysqldump. Tidak membuat datadir/service atau mengambil
   alih instance/akun database existing; kegagalan prasyarat menghentikan setup.
4. Buat installation ID, ACL dan APP_KEY unik per instalasi. Simpan konfigurasi
   koneksi privat tanpa secret di command line, log, repository atau rilis.
5. Migration hanya DB baru terverifikasi; tanpa migrate:fresh, DROP existing,
   import dump toko, DatabaseSeeder atau demo/lifecycle seeder.
6. Manifest menjalankan hanya seeder katalog permission aman per module lalu
   role produksi. Uji tidak membuat akun/master/transaksi atau menimpa grant.
7. Wizard lokal meminta nama/email/password/konfirmasi. Usulan akun pertama
   pemilik/admin instalasi ber-role `super-system`; owner-supervisor tetap
   profil tugas existing. Tidak membuat alias super-admin atau mengubah matriksnya.
8. CLI milik Identity menerima input melalui stdin/pipe terbatas, bukan route
   HTTP atau argumen password. Action -> port -> adapter, validation/hash,
   transaction/lock dan audit tanpa secret. Tidak mengimpor model privat modul lain.
9. Menolak bootstrap pada DB berisi akun/data toko. Dua setup bersamaan hanya
   menghasilkan satu owner. Retry tidak mereset credential/APP_KEY; interupsi
   sesudah commit dideteksi, bukan diatasi dengan seed/reset. Marker file bukan
   satu-satunya pengaman. Bootstrap tertutup setelah setup, tanpa registrasi publik.
10. LAN belum dibuka sebelum setup selesai. Bangun cache rilis dan cek login/TLS.
    Buka desktop non-admin ke login. Identitas toko diisi di UI existing;
    readiness produksi boleh tetap pending sampai operator melengkapinya.
    Jangan melonggarkan `pos:readiness --production` agar wizard terlihat lulus.

## Background, LAN Dan Desktop

- Nama kandidat: PosStandaloneWeb, PosStandaloneScheduler. MySQL tetap service
  eksternal yang disiapkan admin, tidak termasuk start/stop atau autostart POS.
  Catat ownership/installation ID; konflik service tidak diambil alih. Opsi
  otomatis menentukan Automatic/Manual. Mode Manual punya start/stop native
  admin; menutup desktop tidak menghentikan server seluruh toko.
- Scheduler opsional memakai PHP absolut bundled, working directory rilis dan
  path mysql/mysqldump manual khusus proses. Single-instance/overlap guard, timeout/shutdown/log
  aman. Hanya memicu Laravel Scheduler, bukan membuat ulang BackupWindow atau
  menambah scheduled task duplikat. Tidak menampilkan console berkala.
- Port kandidat HTTPS 8443; port DB mengikuti MySQL manual loopback milik admin.
  Konflik listener HTTPS ditampilkan untuk dipilih,
  bukan mematikan service lain. Tidak mengubah PATH global, hosts atau pos.test.
- Pilih alamat LAN/hostname canonical yang bisa dijangkau. Desktop dan klien
  memakai origin konsisten; gambar, route Ziggy/Inertia, upload/struk tidak
  boleh menunjuk localhost klien. DNS/reservasi DHCP tetap tugas admin jaringan.
- CA lokal unik dan leaf certificate SAN sesuai alamat; key privat dibatasi ACL.
  Trust server hanya dengan persetujuan admin. Klien mengimpor public CA dengan
  prosedur OS yang sah; jangan membagikan key CA atau bypass certificate error.
  Perubahan IP membutuhkan konfigurasi/cert ulang, bukan mematikan HTTPS.
- Firewall HTTPS hanya profil Private/subnet yang dipilih; tidak membuka
  MySQL/QZ/manajemen atau internet publik. Tidak mengganti sertifikat QZ.
- Production/debug mati, timezone Asia/Jakarta, secure cookie, document root
  public, directory listing mati. Alias/junction media hanya public storage,
  tidak mengeksekusi PHP. Env/backup/key/private harus 404/403 lewat HTTP.
- WebView2 menampilkan login/UI existing, tanpa welcome page. Profil per user;
  navigation dibatasi origin, tautan eksternal ditangani aman. Tidak ada generic
  JavaScript bridge ke process/shell/SQL, file privat atau privilege elevated.
- Uji session, focus/shortcut/scanner keyboard, upload/download, resize, popup
  struk dan print dialog pada WebView2 aktual, bukan asumsi dari Chrome.
- QZ opsional tetap tray user, bukan service/print-server tablet. Existing
  installation tidak ditimpa/di-upgrade tanpa izin. Prompt/trust tetap sah.
  Uji WebView2-WSS QZ bila dipilih. Jangan memasukkan driver APD/CT428S privat,
  menyalakan physical print, atau membuat gateway struk baru dalam packaging ini.

## Backup Dan Lifecycle Rilis

- Backup manual memakai command/UI existing dengan mysql/mysqldump instalasi manual.
  Restore disposable `--verify` memakai credential maintenance privat dalam
  proses dan path config cache maintenance terisolasi; override DB environment
  tidak boleh mengandalkan cache aplikasi web yang sudah dibangun. Tidak
  memberi global CREATE/DROP pada akun web.
- Recovery menyertakan APP_KEY/config/media bisnis, bukan SQL saja. Bundel
  recovery privat tidak masuk installer/unduhan web. Salinan di PC sama tidak
  melindungi dari kerusakan PC; off-device tetap tanggung jawab operasional.
- Update offline: preflight, maintenance, backup terverifikasi, stop service
  milik instalasi, stage release, migration teruji, cache baru, health check,
  baru aktivasi. Tolak downgrade tidak kompatibel dan jangan reset data/key.
- Repair tidak reinitialize DB/akun. Uninstall hanya executable/service/rule
  milik instalasi; DB/media/config/key/backup dipertahankan. Purge tidak masuk scope.
  MySQL manual dan shared QZ/WebView2/redist tidak dihapus. Cleanup trust CA dijelaskan terpisah,
  bukan pencabutan diam-diam yang merusak klien/produk lain.
- Rollback file hanya jika schema kompatibel. Tidak down-migrate/restore
  otomatis atas transaksi baru. Bila tidak aman, tahan maintenance dan minta admin.

## Allowlist Usulan

Daftar berikut diterima untuk implementasi sesuai increment. Pada Increment 1
hanya tooling deployment, ignore build privat, dan dokumentasi terkait yang
diubah. Perluasan exact file list harus direvisi/disetujui sebelum coding;
tidak membuat folder/class kosong.

Existing: `AGENTS.md`, `.gitignore`, `bootstrap/app.php`,
`app/Console/Commands/BackupPos.php`,
`app/Modules/Platform/Identity/ServiceProvider.php`,
`tests/Feature/Console/BackupPosTest.php`, `docs/FOLDER-STRUCTURE.md`,
`docs/QUALITY.md`, `docs/README.md`, `docs/DECISIONS.md`,
`docs/modules/Platform/Identity/README.md`,
`docs/modules/Platform/OperationalSettings/README.md`,
`docs/work-items/mvp-ready/OPERASIONAL.md`,
`docs/work-items/mvp-ready/DEPLOY-WINDOWS.md`.

File baru Laravel:

```text
config/standalone.php
app/Modules/Platform/Identity/Application/Actions/CreateInitialOwner.php
app/Modules/Platform/Identity/Application/Contracts/InitialOwnerRepository.php
app/Modules/Platform/Identity/Infrastructure/Persistence/Repositories/DatabaseInitialOwnerRepository.php
app/Modules/Platform/Identity/Presentation/Console/Commands/InitializeOwnerCommand.php
tests/Feature/Modules/Platform/Identity/InitialOwnerTest.php
tests/Feature/Console/StandaloneRuntimeTest.php
docs/user-guide/INSTALLER-WINDOWS.md
```

File baru di bawah `deployment/windows/` (setiap butir adalah path exact):

```text
README.md
build.ps1
global.json
components.lock.json
app-files.json
config/httpd.conf.template
config/php.ini.template
installer/pos.iss
src/Pos.Desktop/Pos.Desktop.csproj
src/Pos.Desktop/packages.lock.json
src/Pos.Desktop/Program.cs
src/Pos.Desktop/MainForm.cs
src/Pos.Desktop/app.manifest
src/Pos.Setup/Pos.Setup.csproj
src/Pos.Setup/packages.lock.json
src/Pos.Setup/Program.cs
src/Pos.Setup/SetupWizard.cs
src/Pos.Setup/InstallationCoordinator.cs
src/Pos.Setup/RuntimeConfiguration.cs
src/Pos.Setup/ServiceManager.cs
src/Pos.Setup/CertificateManager.cs
src/Pos.Setup/PayloadVerifier.cs
src/Pos.Setup/app.manifest
src/Pos.Scheduler/Pos.Scheduler.csproj
src/Pos.Scheduler/packages.lock.json
src/Pos.Scheduler/Program.cs
src/Pos.Scheduler/SchedulerService.cs
tests/Pos.Deployment.Tests/Pos.Deployment.Tests.csproj
tests/Pos.Deployment.Tests/packages.lock.json
tests/Pos.Deployment.Tests/InstallationSafetyTests.cs
tests/Pos.Deployment.Tests/PayloadTests.cs
tests/Pos.Deployment.Tests/SchedulerTests.cs
tests/Pos.Deployment.Tests/DesktopPolicyTests.cs
scripts/verify-payload.ps1
scripts/smoke-install.ps1
```

SDK dikunci pada global.json dan NuGet pada lockfile per project; package
tidak floating. Build dapat langsung memakai csproj, tanpa solution tambahan.
Binary/SDK/cache/report build di ignored
`storage/app/private/windows-installer/`; bin/obj diabaikan.
Tidak mengubah composer/npm dependency, migration, route/frontend bisnis,
module Hardware atau driver OS tanpa perluasan izin.

## Increment Dan QA

### Paket Final Implementasi 29 November 2026

User meminta meneruskan sampai installer utuh tanpa berhenti pada foundation.
Scope diterima tetap sama: Inno Setup 6, runtime privat Apache/PHP, desktop
WebView2, dua service opsional, HTTPS/LAN dan lifecycle aman. Windows bersih
belum tersedia; lanjut build implementasi dan catat penerimaan runtime terpisah.
Tidak menjalankan installer/service/firewall/certificate trust pada PC ini.

File target mengikuti allowlist native di atas, ditambah file deployment nyata:
`src/Pos.Setup/DeploymentState.cs` untuk metadata ownership lintas executable,
`scripts/package-installer.ps1` untuk pin/hash/signature/staging vendor,
`THIRD-PARTY-NOTICES.md`, serta test lifecycle pada harness existing. NuGet
Microsoft.Web.WebView2 dipin pada desktop dan ServiceController pada host
Windows; bukan dependency baru aplikasi Laravel. Compiler Inno memakai mode
portable resmi, hanya dalam build privat tanpa registry/uninstaller global.

Runtime Apache/PHP/host disimpan versioned `runtime/<release-id>/` agar update
gagal tidak menimpa runtime aktif sebelumnya. Data/key/DB tetap di root terpisah.
Update fase pertama hanya untuk schema migration identik, menolak downgrade
dan perubahan schema tanpa rencana migrasi. Backup/recovery sebelum update;
tidak melakukan down migration atau silent restore transaksi. Uninstall hanya
melepas komponen OS dengan ownership ID/path yang cocok, tidak purge database
atau data root. Opsi server autostart/LAN/trust CA/Scheduler terlihat pada wizard.


### Lanjutan 29 November 2026: Wizard Database Baru

Instruksi melanjutkan penyelesaian installer mengikuti scope yang diterima.
Target saat ini tooling deployment, bukan perubahan aturan/module bisnis.
Tambahkan helper `deployment/windows/scripts/setup-database.php`, test
`tests/Unit/Deployment/StandaloneDatabaseSetupTest.php`, dan implementasikan
`InstallationCoordinator.cs` yang sudah ada pada allowlist native. Wizard
menggunakan helper ini melalui stdin JSON privat; tanpa shell/password argumen.
Helper memeriksa MySQL 8.4, InnoDB, schema benar-benar kosong dan akun web/DDL
terpisah dengan grant langsung terbatas pada schema. Role MySQL/global grant
ditolak secara konservatif. `--check` hanya baca; `--initialize` memegang
advisory lock lalu memeriksa ulang sebelum migrate biasa dan seed katalog
permission/role produksi eksplisit. Tidak memakai DatabaseSeeder/AccessSeeder
Identity yang membuat akun baku, migrate:fresh, demo atau lifecycle.

Konfigurasi/data hanya boleh dibuat pada direktori eksternal baru yang dipilih
admin. Akun maintenance tidak dipersistenkan. Error/log tidak menyalin exception
SQL/credential. Interupsi/DDL gagal mempertahankan hasil parsial dan menolak
inisialisasi ulang pada schema berisi objek, bukan menghapusnya otomatis.
Setup owner tetap melalui command Identity existing. Paket ini belum menjadi
izin menyalakan server/service/firewall/certificate atau menutup QA Windows.
File pendukung exact: `tests/Feature/Console/StandaloneCatalogTest.php`,
`deployment/windows/app-files.json`, `PayloadVerifier.cs`, `Program.cs`,
`SetupWizard.cs`, csproj/test harness existing, README tooling/work item,
tasks, status `components.lock.json` dan panduan installer. Helper deployment masuk payload melalui satu
path exact, bukan membolehkan seluruh direktori deployment. Preview native
`--preview-setup` hanya menggambar form kosong, tidak memeriksa/menyiapkan DB.


### Paket Lanjutan: Inti Setup Standalone Dan Pemilik Pertama

Dilanjutkan atas instruksi user 23 November 2026. Kerjakan bagian Increment 2
yang tidak memerlukan pemasangan runtime/service pada PC toko: bootstrap
env/storage/cache eksternal, lokasi backup dan mysql/mysqldump manual, serta
command lokal `identity:initialize-owner`. Vendor offline/installer native dan
QA Windows Increment 1 tetap terbuka; paket ini tidak menutupnya secara semu.
Pekerjaan dilanjutkan setelah interupsi pada 27 November 2026, tanpa aktivasi
runtime, migration atau akun baru pada database toko.

Mode standalone hanya aktif dari environment proses `POS_STANDALONE=1`,
`POS_DATA_ROOT` absolut di luar direktori aplikasi dan `POS_RELEASE_ID` satu
segmen aman. Struktur config/storage/cache disiapkan installer/admin, bukan
dibuat diam-diam oleh HTTP. Env privat harus ada; cache bootstrap/config/route
dipaksa ke data root per rilis. Mode OFF mempertahankan path existing.

Bootstrap pemilik mensyaratkan role super-system guard web yang telah disiapkan
seeder produksi. Action -> port -> adapter, transaction dan lock role yang sama
menserialkan dua setup. Semua tabel operasional harus kosong; pengecualian hanya
metadata migrasi/katalog akses, cache, audit pembuatan role produksi, dan singleton
OperationalSettings persis default migration. Tidak memakai model privat modul
lain, tidak menyetel grant/password existing atau menjalankan seeder demo.

CLI menerima prompt password tersembunyi atau JSON stdin terbatas 8 KiB; tidak
ada argumen password/route setup. Validasi dan audit atomic, error disanitasi;
rerun menolak tanpa mengubah akun yang telah dibuat. Koneksi/versi/hak MySQL,
wizard native dan restore aktual tetap harus diverifikasi terpisah, bukan
disimpulkan dari SQLite atau test action.

Exact file list mengikuti allowlist di atas: config/standalone.php,
bootstrap/app.php, BackupPos.php, CreateInitialOwner.php,
InitialOwnerRepository.php, DatabaseInitialOwnerRepository.php,
InitializeOwnerCommand.php, Identity/ServiceProvider.php, InitialOwnerTest.php,
StandaloneRuntimeTest.php, BackupPosTest.php, docs Identity/OperationalSettings,
work item ini dan docs/user-guide/INSTALLER-WINDOWS.md. Tidak ada dependency baru,
migration, perubahan UI/route bisnis atau aktivasi produksi.

| No | Hasil utuh | Verifikasi |
| --- | --- | --- |
| 0 | PLAN/PRD/checklist/ADR Proposed | diff/link/review scope; tanpa runtime QA |
| 1 | Payload offline terverifikasi dan EXE bootstrap | manifest, hash/signature/license, payload safety, build staging |
| 2 | DB baru -> owner -> login -> backup | first-owner race/retry/authorization, bootstrap/path, backup/restore disposable |
| 3 | Desktop -> LAN/HTTPS -> service/scheduler pilihan | native UI aktual, close/reboot/failure, negative TLS/URL, backup terjadwal nyata |
| 4 | Update/repair/uninstall aman | failure injection, fingerprint akun/key/media/ledger, restore, schema rollback gate |
| 5 | Paket calon rilis pada Windows bersih | satu regresi lengkap, offline install, checksum dan handoff; unsigned sesuai keputusan user |

Command rencana (belum dijalankan), pada staging/VM/DB disposable saja:

```powershell
php artisan test --compact tests/Feature/Modules/Platform/Identity/InitialOwnerTest.php tests/Feature/Console/StandaloneRuntimeTest.php tests/Feature/Console/BackupPosTest.php
dotnet test deployment/windows/tests/Pos.Deployment.Tests/Pos.Deployment.Tests.csproj
node scripts/qa/page-guides.mjs
```

Untuk Increment 1, test deployment menggunakan executable assertion harness
tanpa dependency NuGet: `dotnet run --project deployment/windows/tests/Pos.Deployment.Tests/Pos.Deployment.Tests.csproj`.
`dotnet test` di atas baru berlaku jika test SDK benar-benar ditambahkan.
Ini menghindari package tanpa consumer; setiap assertion gagal menghasilkan
exit code nonzero dan nama kasus, bukan sekadar script yang selalu sukses.

Build staging: `composer check-platform-reqs --no-dev`, `npm ci`,
`npx tsc --noEmit`, lint source aktif nonmutating, `npm run build`.
Test PHP lengkap satu kali di gate akhir; gunakan kembali hasil source/artifact
sama dan ulang hanya gate terdampak perubahan.

QA fixture utuh: setup -> isi toko/master fixture -> shift -> POS lunas ->
stok/FIFO/payment/invoice konsisten -> backup/restore. Tidak ada transaksi QA
pada DB toko. Uji desktop/tablet representatif, bukan semua kombinasi tema.
Chrome DevTools MCP untuk web bila tersedia; catat BLOCKED/fallback sesuai
QUALITY. WebView2 remote debugging hanya build QA/loopback, mati di produksi.
Browser Chrome/mock bukan bukti WebView2; VM bersih/reboot/native tetap wajib.
Tablet/printer/scanner fisik yang tidak tersedia tetap PENDING.

Pisahkan BUILD_VERIFIED, INSTALL_VERIFIED, LAN_VERIFIED, STORE_READY dan
PHYSICAL_PENDING. Tick Scheduler bukan bukti backup/restore. Commit scoped per
increment lulus; push hanya sesudah paket selesai/instruksi eksplisit. Binary
dan secret tidak masuk Git. Ukuran/waktu/disk minimum baru ditetapkan dari artifact.

## Batas Berhenti

File orkestrasi paket final: `deployment/windows/src/Pos.Setup/RuntimeDeployment.cs`.
Smoke build hanya menjalankan child Apache/PHP fixture tanpa service/trust OS
atau database. Host service memakai publish self-contained multi-file agar tidak
mengandalkan ekstraksi native DLL ke profil/temp virtual service account.
Builder paket final memakai PowerShell 7; bukan prasyarat aplikasi klien.

Sumber binary/lisensi/ABI/OS belum jelas, payload berisi data toko, first-owner
guard gagal, ownership instalasi tidak terbukti, recovery berisiko hilang data,
atau TLS hanya bekerja setelah bypass: hentikan dan minta keputusan. Jangan
membeli lisensi/signing, mengganti stack, atau memperbaiki dependency lain sendiri.

## Referensi Primer

- [WebView2 distribution/offline](https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/distribution).
- [.NET self-contained](https://learn.microsoft.com/en-us/dotnet/core/deploying/)
  dan [dukungan Windows](https://learn.microsoft.com/en-us/dotnet/core/install/windows).
- [Apache Windows](https://httpd.apache.org/docs/2.4/platform/windows.html).
- [PHP Windows/TS/redist](https://www.php.net/downloads.php?os=windows).
- [MySQL Windows](https://dev.mysql.com/doc/refman/8.4/en/windows-installation.html),
  [service](https://dev.mysql.com/doc/refman/8.4/en/windows-start-service.html),
  [kebijakan OEM/ISV](https://www.mysql.com/about/legal/licensing/oem/).
- [Inno Setup dan lisensi yang ditautkan vendor](https://jrsoftware.org/inno-setup).
- [Laravel deployment](https://laravel.com/docs/12.x/deployment)
  dan [Scheduler](https://laravel.com/docs/12.x/scheduling#running-the-scheduler).
- [QZ deployment](https://qz.io/docs/deployment).

Diakses 22 November 2026. Verifikasi versi/dukungan kembali ketika manifest
dikunci. Gate lisensi adalah kebutuhan keputusan, bukan opini hukum.
