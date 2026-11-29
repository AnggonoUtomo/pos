# Komponen Installer POS

Paket ini memasang POS Modular ERP-Lite beserta runtime yang dipilih admin.
Hak cipta dan ketentuan masing-masing vendor tetap berlaku. Tidak mengklaim
bahwa seluruh komponen dibuat oleh pengembang POS atau berlisensi sama.

## Komponen

| Komponen | Versi | Sumber / ketentuan |
| --- | --- | --- |
| PHP Windows TS x64 | 8.4.28 VS17 | https://www.php.net/license/ ; license.txt disimpan pada runtime/php |
| Apache HTTP Server x64 | 2.4.71 VS18 | https://www.apachelounge.com/download/ ; Apache License 2.0 dan notice disimpan pada runtime/apache |
| .NET self-contained | 10.0.15 | https://github.com/dotnet/runtime/blob/main/LICENSE.TXT ; notice tersedia pada folder licenses |
| WebView2 SDK | 1.0.4370.26 | SDK license dan notice asli disimpan pada folder licenses |
| WebView2 Evergreen x64 | Versi pada manifest komponen | https://developer.microsoft.com/en-us/microsoft-edge/webview2/ ; runtime Microsoft dibagikan tanpa modifikasi |
| Visual C++ x64 runtime | 14.52.37029 | https://visualstudio.microsoft.com/license-terms/ ; installer Microsoft tanpa modifikasi |
| Inno Setup compiler | 6.7.4 | https://jrsoftware.org/files/is/license.txt ; compiler hanya alat build, copyright pada installer dipertahankan |
| Dependency Composer/JavaScript aplikasi | Sesuai lockfile | Lisensi vendor/asset tetap disertakan dalam payload; tidak mengubah lisensi library menjadi lisensi POS |

MySQL, mysql dan mysqldump **tidak dibundel**. Admin menyiapkannya sendiri
dengan ketentuan vendor yang berlaku. Tidak ada izin Oracle yang diklaim telah
diperoleh. Driver printer, QZ Tray, SDK/compiler developer dan data toko tidak
dibundel sebagai data awal aplikasi.

## Persetujuan Opsi

Saat menjalankan installer, admin memilih pemasangan runtime Microsoft yang
belum tersedia, lalu menyetujui opsi server otomatis, pemicu Laravel Scheduler,
trust CA lokal POS dan firewall LAN pada wizard konfigurasi. Runtime yang lebih
baru tidak diturunkan versinya. Runtime bersama tidak dihapus saat uninstall.
MySQL/service/database existing tidak diambil alih.

CA dibuat unik untuk instalasi toko; hanya sertifikat CA publik yang diberikan
kepada perangkat LAN. Private key tidak boleh dibagikan. Tidak ada bypass TLS.

## Status Kandidat

Build privat dapat dipakai untuk penerimaan terkontrol. Compiler/hash PASS bukan
bukti Windows bersih, perangkat printer/scanner, LAN atau operasional toko sudah
lulus. User memilih paket tanpa code signing pada 30 November 2026, tanpa
perubahan aplikasi atau CA HTTPS. Paket dapat memunculkan SmartScreen; jangan mematikan
proteksi Windows. Review ketentuan distribusi/publisher dan penerimaan Windows
tetap dilakukan sebelum membagikan kepada klien sebagai rilis produksi.
