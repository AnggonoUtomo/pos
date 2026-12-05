<?php

declare(strict_types=1);

use Brick\Math\BigDecimal;

require dirname(__DIR__, 2).'/vendor/autoload.php';
$root = dirname(__DIR__, 2);
$source = file_get_contents($root.'/docs/user-guide/MULAI-DARI-NOL.md');
$text = file_get_contents($root.'/storage/framework/testing/user-guide/mulai-dari-nol.txt');
$manifest = json_decode(file_get_contents($root.'/output/pdf/user-guide/mulai-dari-nol.manifest.json'), true, flags: JSON_THROW_ON_ERROR);
foreach (range(1, 24) as $chapter) {
    if (! preg_match('/^## '.$chapter.'\. /m', $source)) {
        throw new RuntimeException('Bab hilang.');
    }
}
foreach (['Rp8.887.500', 'Rp2.475.000', 'Menunggu review', 'Mulai shift', 'Bayar dan posting', 'Buku Kas', 'Stock Opname'] as $term) {
    if (! str_contains($text, $term)) {
        throw new RuntimeException('Teks PDF hilang: '.$term);
    }
}
if (count(explode("\f", rtrim($text))) - 1 !== 16 || $manifest['results'][0]['pageCount'] !== 16
    || hash_file('sha256', $root.'/output/pdf/user-guide/mulai-dari-nol.pdf') !== $manifest['results'][0]['sha256']) {
    throw new RuntimeException('Jumlah halaman/hash PDF tidak sesuai.');
}
$cash = BigDecimal::of('500000')->plus('1000000')->minus('500000')->minus('50000')->plus('100000');
$bank = BigDecimal::of('10000000')->minus('2400000')->plus('37500')->plus('300000')->minus('100000');
$stock = BigDecimal::of('300000')->multipliedBy(5)->plus(BigDecimal::of('10000')->multipliedBy('97.5'));
if (! $cash->isEqualTo('1050000') || ! $bank->isEqualTo('7837500')
    || ! $cash->plus($bank)->isEqualTo('8887500') || ! $stock->isEqualTo('2475000')) {
    throw new RuntimeException('Aritmetika latihan tidak cocok.');
}
echo 'PASS: 24 bab, teks PDF, 16 halaman, digest PDF dan aritmetika uang/stok exact.'.PHP_EOL;
