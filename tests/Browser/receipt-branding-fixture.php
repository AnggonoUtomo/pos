<?php

use App\Modules\Platform\CompanySettings\Application\Actions\UpdateCompanySettings;
use App\Modules\Platform\CompanySettings\Application\Contracts\CompanyProfile;
use App\Modules\Platform\OperationalSettings\Application\Actions\UpdateOperationalSettings;
use App\Modules\Platform\OperationalSettings\Application\Contracts\OperationalSettingsRepository;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Tests\Fixtures\SalesReturnFixture;

require __DIR__.'/../../vendor/autoload.php';
$app = require __DIR__.'/../../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
set_exception_handler(static function (Throwable $error): never {
    fwrite(STDERR, 'FAIL fixture logo struk: '.class_basename($error).PHP_EOL);
    exit(1);
});
$database = config('database.connections.sqlite.database');
if (PHP_SAPI !== 'cli' || ! app()->environment('testing') || config('database.default') !== 'sqlite'
    || ! is_string($database) || realpath(dirname($database)) !== realpath(__DIR__.'/../../storage/framework/testing')
    || ! preg_match('/^parties-browser-([a-f0-9]{16})\.sqlite$/D', basename($database), $match)
    || realpath(storage_path()) !== realpath(__DIR__.'/../../storage/framework/testing/company-branding-'.$match[1])
    || DB::connection()->getDriverName() !== 'sqlite' || realpath(DB::connection()->getDatabaseName()) !== realpath($database)) {
    throw new LogicException('Hanya fixture branding SQLite disposable.');
}
$input = json_decode(stream_get_contents(STDIN), true, flags: JSON_THROW_ON_ERROR);
$file = storage_path('receipt-branding-state.json');
if (($input['operation'] ?? '') === 'seed') {
    if (Artisan::call('migrate', ['--path' => 'app/Modules/Platform/CompanySettings/Database/Migrations/2026_12_05_000002_add_receipt_logo_position_to_company_settings.php', '--force' => true]) !== 0) {
        throw new RuntimeException('Migration fixture gagal.');
    }
    if (! is_file($file)) {
        if (DB::table('sales_invoices')->exists()) {
            throw new LogicException('Invoice QA existing tanpa baseline, tidak direset.');
        }
        $profile = app(CompanyProfile::class)->read();
        app(UpdateCompanySettings::class)->handle(['name' => 'TOKOKELISTRIKANDANCCTVSAKAMANDIRISUPERLENGKAP', 'address' => 'Jalan Latihan CCTV 123, Indonesia', 'phone' => '021-0000000',
            'version' => $profile['version']], null);
        $invoice = SalesReturnFixture::seed();
        file_put_contents($file, json_encode(['id' => $invoice['id'], 'number' => $invoice['number'], 'fingerprint' => SalesReturnFixture::fingerprint()], JSON_THROW_ON_ERROR));
    }
} elseif (($input['operation'] ?? '') === 'paper') {
    if (! in_array($input['paper'] ?? null, ['58mm', '80mm', 'a4'], true)) {
        throw new LogicException('Format kertas tidak valid.');
    }
    $settings = app(OperationalSettingsRepository::class)->read();
    app(UpdateOperationalSettings::class)->handle(array_replace($settings, ['receipt_paper' => $input['paper']]), null);
} elseif (($input['operation'] ?? '') !== 'verify') {
    throw new LogicException('Operasi fixture tidak valid.');
}
$state = json_decode(file_get_contents($file), true, flags: JSON_THROW_ON_ERROR);
if (! hash_equals($state['fingerprint'], SalesReturnFixture::fingerprint())) {
    throw new RuntimeException('Invoice, stok/FIFO atau pembayaran fixture berubah.');
}
echo json_encode($state, JSON_THROW_ON_ERROR);
