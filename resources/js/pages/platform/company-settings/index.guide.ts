import type { PageGuideContent } from '@/components/shared/page-guide/types';
export default {
    title: 'Panduan Pengaturan Toko',
    description: 'Simpan identitas dan informasi toko yang akan dicetak pada transaksi baru.',
    sections: [
        {
            title: 'Mengisi identitas',
            steps: [
                'Siapkan nama, kontak, alamat dan informasi toko yang telah disahkan pemilik.',
                'Isi kolom yang tersedia dan periksa penulisan serta catatan struk.',
                'Simpan pengaturan sesuai izin akun Anda.',
            ],
        },
        {
            title: 'Logo dan nama aplikasi',
            steps: [
                'Saka POS adalah nama aplikasi; Nama toko tetap identitas usaha pada transaksi baru.',
                'Pilih File logo JPG, PNG atau WebP maksimal 2 MB dan 4096x4096 piksel. Periksa preview, lalu Simpan pengaturan untuk memasangnya.',
                'Klik Potong logo untuk memilih rasio, mengatur zoom/posisi atau menggeser preview. Terapkan crop hanya mengganti file di form; Batal crop mempertahankan pilihan sebelumnya.',
                'Selesaikan atau batalkan crop sebelum Simpan pengaturan atau Ctrl+Enter. Kompresi WebP tetap dilakukan server setelah menyimpan.',
                'Ikon Hapus logo menandai penghapusan; Batalkan perubahan logo mengembalikan logo tersimpan. Perubahan baru berlaku setelah Simpan pengaturan.',
                'Logo tampil pada login dan header sidebar. Logo dapat dilihat publik pada halaman login; alamat dan kontak tidak ikut dipublikasikan.',
                'Pilih Posisi logo pada struk: kiri sejajar nama, atas tengah, kanan, atau tanpa logo. Simpan pengaturan untuk menerapkan; posisi login/sidebar tidak berubah.',
                'Cetak ulang memakai logo dan posisi terkini ketika bukti dimuat. Identitas dan angka tetap snapshot asal; muat ulang bukti di tab kasir lama setelah mengubah pengaturan.',
            ],
        },
        {
            title: 'Memeriksa hasil',
            steps: [
                'Periksa identitas pada bukti transaksi baru yang sah atau lingkungan latihan.',
                'Jika hasil berbeda, periksa waktu transaksi dan apakah pengaturan sudah berhasil disimpan.',
            ],
        },
    ],
    notes: [
        'Bukti lama tetap memakai identitas saat transaksi dibuat; perubahan pengaturan tidak menulis ulang struk lama.',
        'Jangan membuat penjualan coba-coba pada data toko hanya untuk menguji tampilan.',
    ],
} satisfies PageGuideContent;
