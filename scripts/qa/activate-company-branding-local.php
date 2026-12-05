<?php

use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Symfony\Component\Process\Process;

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit(1);
}
require __DIR__.'/../../vendor/autoload.php';
$app = require __DIR__.'/../../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
$stage = 'preflight';
set_exception_handler(static function (Throwable $error) use (&$stage): never {
    fwrite(STDERR, 'FAIL aktivasi branding: '.$stage.' ('.class_basename($error).').'.PHP_EOL);
    exit(1);
});
if (count($argv) > 2 || (isset($argv[1]) && $argv[1] !== '--receipt-logo-position')) {
    throw new LogicException('Mode aktivasi tidak valid.');
}
$receiptPosition = ($argv[1] ?? '') === '--receipt-logo-position';
if (DB::connection()->getDriverName() !== 'mysql' || ! in_array(app()->environment(), ['local', 'production'], true)) {
    throw new LogicException('Aktivasi hanya MySQL instalasi existing.');
}
if ((int) DB::selectOne('SELECT GET_LOCK(?, 0) AS acquired', ['pos_company_branding_activation'])->acquired !== 1) {
    throw new LogicException('Aktivasi lain berjalan.');
}
try {
    $stage = 'backup-verify';
    if (Artisan::call('pos:backup') !== 0) {
        throw new RuntimeException('Backup terverifikasi diperlukan.');
    }
    if (! preg_match('~Backup tersimpan: backups/(pos-[0-9]{8}-[0-9]{6}-[a-f0-9]{8}\.sql)~', Artisan::output(), $match)) {
        throw new RuntimeException('Bukti backup tidak ditemukan.');
    }
    $backup = $match[1];
    $verify = new Process([PHP_BINARY, __DIR__.'/verify-company-branding-backup.php', $backup], timeout: 330);
    $verify->run();
    echo trim($verify->getOutput()).PHP_EOL;
    if (! $verify->isSuccessful()) {
        throw new RuntimeException('Verifikasi backup branding gagal.');
    }
    $fingerprint = static function (string $table, array $columns, array $order): string {
        $query = DB::table($table)->select($columns);
        foreach ($order as $column) {
            $query->orderBy($column);
        }
        $hash = hash_init('sha256');
        foreach ($query->cursor() as $row) {
            hash_update($hash, json_encode((array) $row, JSON_THROW_ON_ERROR));
        }

        return hash_final($hash);
    };
    $stage = 'fingerprint-before';
    $before = [];
    foreach (Schema::getTableListing(schema: DB::getDatabaseName(), schemaQualified: false) as $table) {
        if (in_array($table, ['cache', 'cache_locks', 'sessions', 'migrations'], true)) {
            continue;
        }
        $columns = Schema::getColumnListing($table);
        $primary = collect(Schema::getIndexes($table))->firstWhere('primary', true)['columns'] ?? $columns;
        $before[$table] = [$columns, $primary, $fingerprint($table, $columns, $primary)];
    }
    $oldMigrations = DB::table('migrations')->pluck('migration')->all();
    $stage = 'migration';
    $migration = $receiptPosition ? '2026_12_05_000002_add_receipt_logo_position_to_company_settings' : '2026_12_05_000001_add_logo_id_to_company_settings';
    $path = 'app/Modules/Platform/CompanySettings/Database/Migrations/'.$migration.'.php';
    if (Artisan::call('migrate', ['--path' => $path, '--force' => true]) !== 0 || ! Schema::hasColumn('company_settings', $receiptPosition ? 'receipt_logo_position' : 'logo_id')) {
        throw new RuntimeException('Migration logo gagal.');
    }
    $added = array_values(array_diff(DB::table('migrations')->pluck('migration')->all(), $oldMigrations));
    if (array_diff($added, [$migration]) !== []) {
        throw new RuntimeException('Migration di luar scope.');
    }
    $stage = 'route-cache';
    if (Artisan::call('route:cache') !== 0) {
        throw new RuntimeException('Route logo belum aktif.');
    }
    require app()->getCachedRoutesPath();
    if (! app('router')->getRoutes()->getByName('platform.company-settings.logo')) {
        throw new RuntimeException('Route logo tidak ada pada cache.');
    }
    $stage = 'fingerprint-after';
    foreach ($before as $table => [$columns, $primary, $hash]) {
        if (! hash_equals($hash, $fingerprint($table, $columns, $primary))) {
            throw new RuntimeException('Data existing berubah; periksa tanpa reset.');
        }
    }
    $directory = storage_path('framework/testing');
    if (! is_dir($directory)) {
        mkdir($directory, 0700, true);
    }
    $report = $directory.'/company-branding-activation-'.now('Asia/Jakarta')->format('Ymd-His').'.json';
    file_put_contents($report, json_encode(['status' => 'PASS', 'backup' => $backup, 'migration' => $migration,
        'unchanged_tables' => count($before), 'route_cached' => true], JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR));
    echo 'PASS: backup/restore terverifikasi; migration logo spesifik dan route cache aktif; '.count($before).' tabel existing identik.'.PHP_EOL;
    echo 'Report: '.str_replace(base_path().'/', '', str_replace('\\', '/', $report)).PHP_EOL;
} finally {
    DB::selectOne('SELECT RELEASE_LOCK(?) AS released', ['pos_company_branding_activation']);
}
