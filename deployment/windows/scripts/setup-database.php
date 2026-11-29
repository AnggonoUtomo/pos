<?php

use App\Modules\Finance\Payments\Database\Seeders\PaymentsAccessSeeder;
use App\Modules\Inventory\Items\Database\Seeders\ItemsAccessSeeder;
use App\Modules\Inventory\Stock\Database\Seeders\StockAccessSeeder;
use App\Modules\Inventory\Transfers\Database\Seeders\TransfersAccessSeeder;
use App\Modules\Inventory\Units\Database\Seeders\UnitsAccessSeeder;
use App\Modules\Inventory\Warehouses\Database\Seeders\WarehousesAccessSeeder;
use App\Modules\Platform\AuditLog\Database\Seeders\AuditLogAccessSeeder;
use App\Modules\Platform\CompanySettings\Database\Seeders\CompanySettingsAccessSeeder;
use App\Modules\Platform\Hardware\Database\Seeders\HardwareAccessSeeder;
use App\Modules\Platform\Identity\Database\Seeders\IdentityPermissionsSeeder;
use App\Modules\Platform\Identity\Database\Seeders\ProductionRolesSeeder;
use App\Modules\Platform\OperationalSettings\Database\Seeders\OperationalSettingsAccessSeeder;
use App\Modules\Purchasing\PurchaseOrders\Database\Seeders\PurchaseOrdersAccessSeeder;
use App\Modules\Purchasing\Suppliers\Database\Seeders\SuppliersAccessSeeder;
use App\Modules\Reporting\OperationalReports\Database\Seeders\OperationalReportsAccessSeeder;
use App\Modules\Sales\Parties\Database\Seeders\PartiesAccessSeeder;
use App\Modules\Sales\POS\Database\Seeders\POSAccessSeeder;
use App\Modules\Sales\Returns\Database\Seeders\ReturnsAccessSeeder;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;
use Symfony\Component\Console\Output\NullOutput;
use Symfony\Component\Process\Process;

/** Deployment-only entrypoint. Credentials arrive through private stdin, never argv. */
final class StandaloneDatabaseSetup
{
    public static function validateInput(#[SensitiveParameter] array $input): void
    {
        $keys = ['host', 'port', 'database', 'maintenance', 'web', 'mysql', 'mysqldump'];
        if (array_diff(array_keys($input), $keys) || array_diff($keys, array_keys($input))
            || ! in_array($input['host'], ['127.0.0.1', 'localhost'], true)
            || filter_var($input['port'], FILTER_VALIDATE_INT) === false
            || (int) $input['port'] < 1024 || (int) $input['port'] > 65535
            || ! is_string($input['database']) || ! preg_match('/^[a-z][a-z0-9_]{2,63}$/D', $input['database'])
            || in_array($input['database'], ['mysql', 'information_schema', 'performance_schema', 'sys'], true)) {
            throw new DomainException('Konfigurasi database lokal tidak valid.');
        }
        foreach (['maintenance', 'web'] as $kind) {
            $account = $input[$kind];
            if (! is_array($account) || count($account) !== 2
                || ! isset($account['username'], $account['password'])
                || ! is_string($account['username']) || ! preg_match('/^[a-zA-Z][a-zA-Z0-9_]{1,31}$/D', $account['username'])
                || strtolower($account['username']) === 'root'
                || ! is_string($account['password']) || $account['password'] === ''
                || strlen($account['password']) > 256 || str_contains($account['password'], "\0")) {
                throw new DomainException('Gunakan dua akun khusus dengan password, bukan root.');
            }
        }
        if ($input['maintenance']['username'] === $input['web']['username']) {
            throw new DomainException('Akun migration dan web harus berbeda.');
        }
        foreach (['mysql', 'mysqldump'] as $tool) {
            $path = $input[$tool];
            if (! is_string($path) || ! preg_match('~^(?:[A-Za-z]:[/\\\\]|/(?!/))~', $path)
                || ! is_file($path) || is_link($path) || str_contains($path, "\0")) {
                throw new DomainException('Path absolut alat MySQL manual belum valid.');
            }
        }
    }

    public static function validateMetadata(array $metadata, #[SensitiveParameter] array $input, bool $web): void
    {
        if (! preg_match('/^8\.4\.\d+(?:[-.][a-zA-Z0-9.-]+)?$/D', $metadata['version'])
            || stripos($metadata['version'], 'mariadb') !== false || $metadata['engine'] !== 'InnoDB'
            || (int) $metadata['objects'] !== 0 || $metadata['roles'] !== 'NONE') {
            throw new DomainException('Perlu MySQL 8.4, InnoDB, tanpa role MySQL, dan database benar-benar kosong.');
        }
        [$name, $host] = array_pad(explode('@', $metadata['account'], 2), 2, '');
        if ($name !== $input[$web ? 'web' : 'maintenance']['username'] || ! in_array($host, ['localhost', '127.0.0.1'], true)) {
            throw new DomainException('Akun MySQL harus khusus koneksi lokal.');
        }
        $target = (bool) $metadata['partial_revokes'] ? $input['database'] : str_replace('_', '\\_', $input['database']);
        $account = '`'.$name.'`@`'.$host.'`';
        $required = ['SELECT', 'INSERT', 'UPDATE', 'DELETE'];
        if (! $web) {
            $required = [...$required, 'CREATE', 'DROP', 'REFERENCES', 'INDEX', 'ALTER'];
        }
        $actual = [];
        // Accept only the narrow canonical SHOW GRANTS grammar; unknown/dynamic/role grants fail closed.
        foreach ($metadata['grants'] as $grant) {
            if ($grant === 'GRANT USAGE ON *.* TO '.$account) {
                continue;
            }
            if (! preg_match('/^GRANT ([A-Z ,]+) ON '.preg_quote('`'.$target.'`.* TO '.$account, '/').'$/D', $grant, $match)) {
                throw new DomainException('Grant global, role, wildcard, schema lain atau GRANT OPTION ditolak.');
            }
            $actual = [...$actual, ...explode(', ', $match[1])];
        }
        if (array_diff($actual, $required) || array_diff($required, $actual)) {
            throw new DomainException('Grant langsung akun belum sesuai hak minimum setup/web.');
        }
    }

    public static function catalog(): array
    {
        return [
            IdentityPermissionsSeeder::class,
            CompanySettingsAccessSeeder::class,
            OperationalSettingsAccessSeeder::class,
            AuditLogAccessSeeder::class,
            HardwareAccessSeeder::class,
            UnitsAccessSeeder::class,
            WarehousesAccessSeeder::class,
            ItemsAccessSeeder::class,
            StockAccessSeeder::class,
            TransfersAccessSeeder::class,
            PartiesAccessSeeder::class,
            POSAccessSeeder::class,
            ReturnsAccessSeeder::class,
            SuppliersAccessSeeder::class,
            PurchaseOrdersAccessSeeder::class,
            App\Modules\Purchasing\Returns\Database\Seeders\ReturnsAccessSeeder::class,
            PaymentsAccessSeeder::class,
            OperationalReportsAccessSeeder::class,
            ProductionRolesSeeder::class,
        ];
    }

    private static function connect(#[SensitiveParameter] array $input, string $kind): PDO
    {
        return new PDO('mysql:host=127.0.0.1;port='.$input['port'].';dbname='.$input['database'].';charset=utf8mb4',
            $input[$kind]['username'], $input[$kind]['password'],
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_TIMEOUT => 5, PDO::ATTR_EMULATE_PREPARES => false]);
    }

    private static function metadata(PDO $pdo): array
    {
        $metadata = $pdo->query('SELECT VERSION() AS version, @@default_storage_engine AS engine,
            CURRENT_USER() AS account, CURRENT_ROLE() AS roles, @@partial_revokes AS partial_revokes')->fetch(PDO::FETCH_ASSOC);
        $metadata['grants'] = $pdo->query('SHOW GRANTS')->fetchAll(PDO::FETCH_COLUMN);
        $metadata['objects'] = (int) $pdo->query('SELECT (
            (SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE()) +
            (SELECT COUNT(*) FROM information_schema.ROUTINES WHERE ROUTINE_SCHEMA = DATABASE()) +
            (SELECT COUNT(*) FROM information_schema.EVENTS WHERE EVENT_SCHEMA = DATABASE()))')->fetchColumn();

        return $metadata;
    }

    public static function run(#[SensitiveParameter] array $input, bool $initialize): array
    {
        self::validateInput($input);
        foreach (['mysql', 'mysqldump'] as $tool) {
            $process = new Process([$input[$tool], '--no-defaults', '--version'], null,
                ['MYSQL_PWD' => false, 'MYSQL_HOME' => false, 'MYSQL_TEST_LOGIN_FILE' => false], null, 15);
            $process->run();
            if (! $process->isSuccessful() || ! preg_match('/\bVer 8\.4\.\d+\b/', $process->getOutput())) {
                throw new DomainException('Perlu mysql dan mysqldump manual versi 8.4 yang dapat dijalankan.');
            }
        }
        $migration = self::connect($input, 'maintenance');
        $web = self::connect($input, 'web');
        self::validateMetadata(self::metadata($migration), $input, false);
        self::validateMetadata(self::metadata($web), $input, true);
        if (! $initialize) {
            return ['status' => 'PASS', 'databaseConnectionVerified' => true, 'initializationPerformed' => false];
        }
        if (getenv('POS_STANDALONE') !== '1') {
            throw new DomainException('Inisialisasi hanya untuk runtime standalone baru.');
        }
        $lock = $migration->prepare('SELECT GET_LOCK(?, 0)');
        $key = 'pos-setup-'.substr(hash('sha256', $input['database']), 0, 48);
        $lock->execute([$key]);
        if ((int) $lock->fetchColumn() !== 1) {
            throw new DomainException('Setup lain sedang memakai database ini.');
        }
        try {
            self::validateMetadata(self::metadata($migration), $input, false);
            self::validateMetadata(self::metadata($web), $input, true);
            $app = require dirname(__DIR__, 3).'/bootstrap/app.php';
            $kernel = $app->make(Kernel::class);
            $kernel->bootstrap();
            if (! $app->make('pos.standalone.enabled') || $app->configurationIsCached()) {
                throw new DomainException('Perlu runtime baru tanpa cache konfigurasi existing.');
            }
            $config = ['driver' => 'mysql', 'host' => '127.0.0.1', 'port' => $input['port'],
                'database' => $input['database'], 'username' => $input['maintenance']['username'],
                'password' => $input['maintenance']['password'], 'charset' => 'utf8mb4',
                'collation' => 'utf8mb4_unicode_ci', 'prefix' => '', 'strict' => true, 'engine' => 'InnoDB'];
            // Require the persisted web config to refer to this exact database; never use a builder/store connection.
            $stored = config('database.connections.mysql');
            if (config('database.default') !== 'mysql' || ! empty($stored['url']) || ! empty($stored['unix_socket'])
                || ! in_array($stored['host'], ['localhost', '127.0.0.1'], true)
                || (int) $stored['port'] !== (int) $input['port'] || $stored['database'] !== $input['database']
                || $stored['username'] !== $input['web']['username'] || $stored['password'] !== $input['web']['password']) {
                throw new DomainException('Konfigurasi privat web berbeda dari database yang diperiksa.');
            }
            config(['app.debug' => false, 'logging.default' => 'null', 'cache.default' => 'array',
                'database.connections.mysql' => $config]);
            DB::purge('mysql');
            if ($kernel->call('migrate', ['--force' => true, '--no-interaction' => true],
                new NullOutput) !== 0) {
                throw new DomainException('Migration belum selesai. Pertahankan hasil parsial untuk diperiksa admin.');
            }
            foreach (self::catalog() as $class) {
                $app->make($class)->__invoke();
            }
            $invalid = $migration->query("SELECT COUNT(*) FROM information_schema.TABLES
                WHERE TABLE_SCHEMA = DATABASE() AND TABLE_TYPE = 'BASE TABLE' AND ENGINE <> 'InnoDB'")->fetchColumn();
            if ((int) $invalid !== 0) {
                throw new DomainException('Schema hasil migrasi wajib memakai InnoDB.');
            }

            return ['status' => 'PASS', 'databaseConnectionVerified' => true, 'initializationPerformed' => true,
                'ownerCreated' => false];
        } finally {
            $unlock = $migration->prepare('SELECT RELEASE_LOCK(?)');
            $unlock->execute([$key]);
        }
    }
}

if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    ini_set('display_errors', '0');
    ini_set('log_errors', '0');
    try {
        if (PHP_SAPI !== 'cli' || count($argv) !== 2 || ! in_array($argv[1], ['--check', '--initialize'], true)) {
            throw new DomainException('Argumen setup tidak valid.');
        }
        $raw = stream_get_contents(STDIN, 16385);
        if ($raw === false || strlen($raw) > 16384) {
            throw new DomainException('Input setup terlalu panjang.');
        }
        $input = json_decode($raw, true, 8, JSON_THROW_ON_ERROR);
        if (! is_array($input) || array_is_list($input)) {
            throw new DomainException('Input setup tidak valid.');
        }
        require dirname(__DIR__, 3).'/vendor/autoload.php';
        echo json_encode(StandaloneDatabaseSetup::run($input, $argv[1] === '--initialize'), JSON_THROW_ON_ERROR).PHP_EOL;
        exit(0);
    } catch (Throwable) {
        // PDO/Artisan errors may contain credentials, SQL or user profile: never forward them.
        echo '{"status":"BLOCKED","message":"Periksa MySQL 8.4, alat backup, akun/grant lokal dan database baru kosong. Jika setup terputus, jangan hapus hasil parsial otomatis."}'.PHP_EOL;
        exit(1);
    }
}
