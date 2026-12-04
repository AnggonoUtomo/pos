# Kajian Kompatibilitas Windows 8 Standalone

Status terbaru 4 Desember 2026: user menetapkan minimum Windows 10. Usulan
pengganti komponen di dokumen ini tidak dilanjutkan dan bukan roadmap aktif.
Gunakan [PLAN aktif Windows 10](plan.md#target-aktif-windows-10-4-desember-2026).

## Status Dan Kesimpulan

Tanggal: 4 Desember 2026. User menyetujui **kajian pengganti** lapisan desktop,
setup dan deployment; bukan persetujuan komponen/binary pengganti tertentu.
Kebutuhan: server, database dan kasir berjalan pada satu PC Windows 8, bukan
klien LAN saja. Laravel 12, PHP 8.4, React, MySQL dan modul POS dipertahankan.

**Kajian dokumenter selesai; installer Windows 8 belum tersedia/terverifikasi.**
Kandidat paling masuk akal untuk pembuktian adalah setup native Inno + helper
Win32/C++ + browser modern dengan dukungan legacy, misalnya Supermium.
Ini rekomendasi teknis bersyarat, bukan keputusan ADR atau klaim kompatibilitas.
Belum ditemukan kombinasi lengkap dengan dukungan resmi vendor untuk Windows 8.

Menghapus `MinVersion` tidak cukup. Selain .NET/WebView2, paket CRT existing
dan dukungan MySQL merupakan penghambat terpisah. Jangan memulai penulisan ulang
seluruh installer sebelum prasyarat ini dibuktikan pada OS target.

## Matriks Sasaran

| OS/CPU | Target produk | Bukti sekarang |
| --- | --- | --- |
| Windows 8.0 x64 | Usulan batas minimum literal dari permintaan Windows 8 | Belum diuji; CPU/edisi minimum perlu disahkan |
| Windows 8.1 x64 | Sasaran kompatibilitas tersendiri, bukan pengganti diam-diam Windows 8.0 | Belum diuji |
| Windows 10 x64 | Sasaran paket yang diperluas; edisi/build tetap perlu dicatat | Kandidat existing masih menolak lewat guard Windows 11 |
| Windows 11 x64 | Tetap sasaran | Kandidat lama lulus pada VM Lite saja; bukan bukti paket pengganti |
| Windows x86/ARM | Belum disepakati | Tidak termasuk otomatis; paket existing hanya x64 |

## Temuan Komponen

| Komponen | Temuan sumber primer | Keputusan kajian |
| --- | --- | --- |
| Inno Setup | Batas minimum dapat dikonfigurasi dari Windows 7 SP1; guard project sekarang Windows 11 | Pertahankan kandidat installer; ubah guard hanya setelah payload kompatibel [1] |
| .NET 10 | Windows 8/8.1 tidak didukung | Jangan gunakan untuk target minimum baru [2] |
| .NET Framework | Windows 8.0 historis sampai 4.6.1, Windows 8.1 sampai 4.8; OS tersebut tidak lagi didukung | Retarget net48 tidak menyelesaikan Windows 8.0; tidak memilih framework usang otomatis [3] |
| WebView2 158 | Dukungan 8/8.1 berhenti pada 109 dan tidak menerima patch keamanan baru | Tolak pembekuan WebView2 109 sebagai solusi produksi otomatis [4] |
| Electron | Dukungan OS sebelum Windows 10 berhenti sesudah seri 22 | Electron modern bukan jalan pintas untuk Windows 8 [5] |
| Tailwind 4 | Mengandalkan Chrome 111+, Safari 16.4+, Firefox 128+ | Engine lama bukan hanya risiko keamanan, tetapi juga risiko tampilan [6] |
| Supermium | Pengembang menyatakan dukungan Windows 8.x dan browser Chromium modern | Kandidat eksperimen, bukan browser yang sudah disetujui dibundel [7] |
| PHP | Manual menyebut minimum Windows 8 sejak PHP 8.3 serta kebutuhan CRT yang sesuai | PHP 8.4 tetap; binary, extension dan CRT exact masih perlu dibuktikan [8] |
| Apache Lounge VS18 | Halaman vendor mencantumkan Windows 8/8.1, tetapi meminta CRT terbaru | Jangan menyamakan daftar OS Apache dengan kecocokan seluruh rantai DLL/CRT [9] |
| VC++ 14.52 existing | Dokumentasi Microsoft membatasi CRT terbaru Visual Studio 2026 ke Windows 10/11 dan Server tertentu | Harus menilai ulang pasangan binary/toolset/CRT; tidak sekadar memasang CRT lama di bawah kebutuhan binary [10] |
| MySQL 8.4/manual | Oracle mencantumkan Windows client dua rilis mayor terbaru, bukan Windows 8 | Tidak ada dukungan resmi Windows 8 yang dapat diklaim; butuh pembuktian kompatibilitas dan penerimaan risiko [11] |
| Windows 8 | Dukungan OS dari Microsoft sudah berakhir | Aplikasi yang berhasil berjalan tidak membuat OS kembali didukung/aman [12] |

Supermium yang terlihat saat kajian adalah rilis `v150-r350`, judul versi
`150.7871.289 R3.50`; ini **bukan pin artifact**. Halaman rilis tidak memberikan
bukti aplikasi POS sudah diuji, audit keamanan independen, atau izin distribusi
seluruh komponen. Website proyek tidak berhasil diakses saat kajian; sumber yang
dipakai adalah repository dan halaman rilis resmi pengembang di GitHub.

## Rekomendasi Pengganti Bersyarat

1. Pertahankan Inno sebagai pintu masuk dan wizard lokal. Kandidat helper
   Win32/C++ menggantikan bagian native .NET, bukan menulis ulang aplikasi POS.
   Pemilihan compiler, import API/DLL, manifest dan CRT harus sesuai Windows 8;
   tulisan native atau manifest saja bukan bukti binary kompatibel.
2. Bootstrap database/pemilik tetap memakai helper PHP dan contract stdin
   existing. Credential tidak boleh menjadi argumen proses, log atau file umum.
   Validasi schema/grant, ownership, retry dan larangan reset data tetap berlaku.
3. Helper service memakai Windows Service Control Manager dengan opsi admin
   yang jelas. Webserver/Scheduler berjalan tanpa jendela terminal atau runner
   PowerShell berulang; menutup kasir tidak menghentikan server.
4. Kandidat browser Supermium memakai profil khusus POS dan user non-admin.
   Jangan mengubah browser default, profil pribadi atau policy global Windows.
   Lisensi, asal binary, hash, pembaruan dan kemampuan isolasi masih gate terbuka.
5. Mode aplikasi browser **tidak otomatis setara** wrapper WebView2 existing.
   Wajib membuktikan pembatasan origin, popup/cetak, download, permission,
   penolakan TLS salah dan sandbox. Tidak memakai `--no-sandbox`, bypass TLS,
   atau endpoint remote-debugging terbuka untuk mengatasi ketidakcocokan.
   Bila batas ini tidak dapat dipenuhi, kandidat browser harus ditinjau ulang.
6. MySQL tetap manual pada PC yang sama; tidak diganti MariaDB/SQLite,
   diturunkan versinya, dibundel, atau dipindahkan ke server lain tanpa izin.
   Config, APP_KEY, media, backup dan data tetap di luar binary aplikasi.

## Gerbang Sebelum Build Penuh

- [x] Kebutuhan seluruh paket standalone dan izin kajian dikonfirmasi.
- [x] Guard serta ketergantungan paket existing ditelusuri.
- [x] Kandidat dan batas vendor dibandingkan dengan sumber primer.
- [ ] Sahkan OS/CPU/edisi minimum dan sediakan media/VM Windows 8 yang sah.
- [ ] Pilih pasangan PHP/Apache/CRT yang exact, dapat dipelihara dan lolos probe
  binary pada OS minimum. Jangan mengunduh/menjalankan pengganti tanpa izin.
- [ ] Buktikan MySQL 8.4 manual, koneksi, migration dan dump/restore pada OS itu.
- [ ] Tinjau artifact/lisensi/browser, TLS/sandbox dan batas origin/popup/print.
- [ ] Ajukan komponen terpilih untuk persetujuan dan revisi ADR-022.
- [ ] Baru implementasikan satu paket deployment, lalu satu lifecycle lengkap.

Jika probe CRT/database/browser gagal, hentikan kandidat tersebut dengan bukti
penyebab; jangan mengulang QA modul POS atau mengganti engine/stack diam-diam.
Windows 8 dapat menjadi target **kompatibilitas legacy eksperimental**, tetapi
rilis produksi dengan dukungan resmi menyeluruh belum dapat dijanjikan.

## Verifikasi Dan Batas Pekerjaan

- Kajian source: `.iss`, project native, DesktopPolicy/MainForm,
  InstallationCoordinator, DeploymentState dan SchedulerService existing.
- Sumber vendor diperiksa 4 Desember 2026. Syarat build machine tidak dianggap
  sama dengan syarat executable pada komputer klien.
- Tidak mengunduh/memasang dependency, mengubah source deployment/bisnis,
  membangun EXE, menyalakan VM, atau mengubah database/service/OS toko.
- Verifikasi dokumen: pemeriksaan tautan relatif dan `git diff --check`.
  Test/build/browser/Windows 8 runtime **NOT_RUN**, karena scope kajian saja.

## Sumber Primer

1. [Inno MinVersion](https://jrsoftware.org/inno-setup/documentation/topic_setup_minversion.htm).
2. [.NET pada Windows](https://learn.microsoft.com/en-us/dotnet/core/install/windows).
3. [.NET Framework pada OS lama](https://learn.microsoft.com/en-us/dotnet/framework/install/on-windows-and-server).
4. [Penghentian WebView2 Windows 8/8.1](https://blogs.windows.com/msedgedev/2022/12/09/microsoft-edge-and-webview2-ending-support-for-windows-7-and-windows-8-8-1/).
5. [Penghentian dukungan Electron](https://www.electronjs.org/blog/windows-7-to-8-1-deprecation-notice).
6. [Kompatibilitas Tailwind 4](https://tailwindcss.com/docs/compatibility).
7. [Pengembang Supermium](https://github.com/win32ss/supermium), [rilis yang diperiksa](https://github.com/win32ss/supermium/releases/tag/v150-r350).
8. [Persyaratan PHP Windows](https://www.php.net/manual/en/install.windows.manual.php).
9. [Binary Apache Lounge](https://www.apachelounge.com/download/).
10. [CRT Microsoft](https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist).
11. [Platform MySQL](https://www.mysql.com/support/supportedplatforms/database.html).
12. [Lifecycle Windows 8](https://learn.microsoft.com/en-us/lifecycle/products/windows-8).
