import type { PageGuideContent } from '@/components/shared/page-guide/types';
export default {
    title: 'Panduan Dasbor',
    description: 'Baca ringkasan toko serta penjualan harian, mingguan dan bulanan.',
    sections: [
        {
            title: 'Peringatan stok minimum',
            steps: [
                'Bila memiliki izin stok minimum, periksa jumlah pasangan barang/gudang yang perlu diperiksa dan yang habis.',
                'Pilih Lihat peringatan untuk membuka daftar. Hanya pengaturan aktif dengan master aktif yang dihitung.',
                'Gunakan Muat ulang ringkasan setelah transaksi untuk membaca saldo terbaru. Peringatan tidak memblokir penjualan atau membuat pembelian.',
            ],
        },
        {
            title: 'Membaca ringkasan',
            steps: [
                'Periksa waktu pembaruan dan tanggal hari ini dalam WIB.',
                'Bandingkan penjualan hari ini, minggu ini (Senin sampai Minggu), dan bulan ini (tanggal pertama sampai terakhir). Rentang tanggal tertera pada card.',
                'Semua nilai penjualan adalah nota lunas seluruh gudang sebelum dikurangi retur, bukan laba.',
                'Baca nilai penjualan, pembelian diterima serta pembayaran masuk dan keluar. Chart memakai angka ringkasan yang sama.',
                'Gunakan Muat ulang ringkasan jika perlu mengambil data terbaru.',
            ],
        },
        {
            title: 'Menelusuri transaksi',
            steps: [
                'Buka nomor pada Penjualan terbaru untuk menuju riwayat dan melihat bukti.',
                'Gunakan Laporan operasional untuk memilih periode atau gudang, atau Buka POS untuk melayani pembeli.',
            ],
        },
    ],
    notes: [
        'Menu sidebar hanya menampilkan halaman yang diizinkan untuk akun Anda. Gunakan scrollbar tipis untuk menelusuri menu yang panjang, termasuk saat sidebar diringkas.',
        'Avatar inisial pada topnav mengikuti accent yang dipilih melalui menu Tema. Foto profil, bila ada, tetap ditampilkan.',
        'Arus pembayaran bukan saldo rekening atau laba. Nilai persediaan adalah posisi terkini.',
        'Ringkasan toko memerlukan izin laporan. Kasir hanya melihat penjualan miliknya kecuali diberi izin melihat semua.',
    ],
} satisfies PageGuideContent;
