<?php

use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;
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
    fwrite(STDERR, 'FAIL verifikasi backup branding: '.$stage.' ('.class_basename($error).').'.PHP_EOL);
    exit(1);
});
$backup = $argv[1] ?? '';
if (! preg_match('/^pos-[0-9]{8}-[0-9]{6}-[a-f0-9]{8}\.sql$/D', $backup)) {
    throw new LogicException('Nama backup tidak valid.');
}
$file = base_path('backups/'.$backup);
if (! is_file($file) || is_link($file) || filesize($file) === 0 || filemtime($file) < time() - 3600) {
    throw new LogicException('Backup lokal baru diperlukan.');
}
$source = DB::connection();
if ($source->getDriverName() !== 'mysql' || ! in_array(app()->environment(), ['local', 'production'], true)) {
    throw new LogicException('Verifikasi hanya instalasi MySQL existing.');
}
$fingerprint = static function ($db): array {
    $result = [];
    $schema = $db->getSchemaBuilder();
    $tables = $schema->getTableListing(schema: $db->getDatabaseName(), schemaQualified: false);
    sort($tables);
    foreach ($tables as $table) {
        if (in_array($table, ['cache', 'cache_locks', 'sessions'], true)) {
            continue;
        }
        $hash = hash_init('sha256');
        $columns = $schema->getColumnListing($table);
        $order = collect($schema->getIndexes($table))->firstWhere('primary', true)['columns'] ?? $columns;
        $query = $db->table($table)->select($columns);
        foreach ($order as $column) {
            $query->orderBy($column);
        }
        hash_update($hash, $table.json_encode($columns, JSON_THROW_ON_ERROR));
        foreach ($query->cursor() as $row) {
            hash_update($hash, json_encode((array) $row, JSON_THROW_ON_ERROR));
        }
        $result[$table] = hash_final($hash);
    }

    return $result;
};
$target = 'pos_branding_restore_qa_'.bin2hex(random_bytes(8));
$created = false;
try {
    $before = $fingerprint($source);
    $source->statement('CREATE DATABASE `'.$target.'` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    $created = true;
    $config = $source->getConfig();
    $stage = 'restore';
    // SOURCE avoids streaming the SQL dump through a Windows process stdin pipe.
    $restore = new Process(['mysql', '--host='.$config['host'], '--port='.$config['port'], '--user='.$config['username'],
        '--default-character-set=utf8mb4', $target,
        '--execute=source '.str_replace('\\', '/', $file)], env: ['MYSQL_PWD' => $config['password'] ?? ''], timeout: 300);
    $restore->mustRun();
    $stage = 'fingerprint';
    unset($config['name']);
    config(['database.connections.branding_restore_verify' => array_replace($config, ['database' => $target, 'url' => null])]);
    $restored = DB::connection('branding_restore_verify');
    $afterRestore = $fingerprint($restored);
    $afterSource = $fingerprint($source);
    if ($restored->selectOne('SELECT DATABASE() AS db')->db !== $target || $before !== $afterRestore || $before !== $afterSource) {
        echo 'Tabel berbeda pada restore: '.implode(', ', array_keys(array_diff_assoc($before, $afterRestore))).PHP_EOL;
        echo 'Tabel sumber berubah: '.implode(', ', array_keys(array_diff_assoc($before, $afterSource))).PHP_EOL;
        throw new RuntimeException('Fingerprint backup tidak identik.');
    }
    echo 'PASS: restore backup branding identik; cache/sesi sementara dikecualikan, database toko tidak ditimpa.'.PHP_EOL;
} finally {
    DB::purge('branding_restore_verify');
    if ($created && preg_match('/^pos_branding_restore_qa_[a-f0-9]{16}$/D', $target) && $target !== $source->getDatabaseName()) {
        $source->statement('DROP DATABASE `'.$target.'`');
    }
}
