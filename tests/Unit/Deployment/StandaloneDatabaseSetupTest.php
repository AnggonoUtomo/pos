<?php

namespace Tests\Unit\Deployment;

use DomainException;
use PHPUnit\Framework\TestCase;
use StandaloneDatabaseSetup;
use Symfony\Component\Process\Process;

require_once __DIR__.'/../../../deployment/windows/scripts/setup-database.php';

class StandaloneDatabaseSetupTest extends TestCase
{
    private function input(): array
    {
        return ['host' => '127.0.0.1', 'port' => 3306, 'database' => 'pos_client',
            'maintenance' => ['username' => 'pos_migration', 'password' => 'synthetic-only'],
            'web' => ['username' => 'pos_web', 'password' => 'synthetic-only'],
            'mysql' => PHP_BINARY, 'mysqldump' => PHP_BINARY];
    }

    private function metadata(bool $web = true): array
    {
        $user = $web ? 'pos_web' : 'pos_migration';
        $grants = 'SELECT, INSERT, UPDATE, DELETE'.($web ? '' : ', CREATE, DROP, REFERENCES, INDEX, ALTER');

        return ['version' => '8.4.8', 'engine' => 'InnoDB', 'objects' => 0,
            'account' => $user.'@localhost', 'roles' => 'NONE', 'partial_revokes' => 0,
            'grants' => ['GRANT USAGE ON *.* TO `'.$user.'`@`localhost`',
                'GRANT '.$grants.' ON `pos\\_client`.* TO `'.$user.'`@`localhost`']];
    }

    public function test_private_input_and_direct_schema_grants_are_accepted(): void
    {
        StandaloneDatabaseSetup::validateInput($this->input());
        StandaloneDatabaseSetup::validateMetadata($this->metadata(), $this->input(), true);
        StandaloneDatabaseSetup::validateMetadata($this->metadata(false), $this->input(), false);
        $this->addToAssertionCount(3);
    }

    public function test_non_loopback_system_database_shared_account_and_extra_keys_are_rejected(): void
    {
        foreach ([['host' => '192.168.1.4'], ['database' => 'mysql'], ['database' => 'pos;drop'],
            ['port' => 0], ['port' => '3306;'], ['web' => $this->input()['maintenance']],
            ['root_password' => 'never-accepted'], ['maintenance' => ['username' => 'root', 'password' => 'secret']],
            ['web' => ['username' => 'pos_web', 'password' => '']], ['mysql' => 'mysql']] as $changes) {
            $this->reject(fn () => StandaloneDatabaseSetup::validateInput(array_replace($this->input(), $changes)));
        }
    }

    public function test_wrong_version_engine_existing_objects_and_roles_are_rejected(): void
    {
        foreach ([['version' => '8.0.30'], ['version' => '8.4.8-MariaDB'], ['version' => '9.0.1'],
            ['engine' => 'MyISAM'], ['objects' => 1], ['roles' => '`operator`@`localhost`'],
            ['account' => 'root@localhost']] as $changes) {
            $this->reject(fn () => StandaloneDatabaseSetup::validateMetadata(array_replace($this->metadata(), $changes), $this->input(), true));
        }
    }

    public function test_global_grant_grant_option_ddl_other_schema_and_wildcards_are_rejected(): void
    {
        foreach (['GRANT SELECT ON *.* TO `pos_web`@`localhost`',
            'GRANT BACKUP_ADMIN ON *.* TO `pos_web`@`localhost`',
            'GRANT SELECT ON `another`.* TO `pos_web`@`localhost`',
            'GRANT SELECT ON `pos_client`.* TO `pos_web`@`localhost`',
            'GRANT CREATE ON `pos\\_client`.* TO `pos_web`@`localhost`',
            'GRANT SELECT ON `pos\\_client`.* TO `pos_web`@`localhost` WITH GRANT OPTION',
            'GRANT `reader`@`localhost` TO `pos_web`@`localhost`'] as $grant) {
            $metadata = $this->metadata();
            $metadata['grants'][] = $grant;
            $this->reject(fn () => StandaloneDatabaseSetup::validateMetadata($metadata, $this->input(), true));
        }
        $metadata = $this->metadata(false);
        $metadata['grants'][1] = str_replace(', ALTER', '', $metadata['grants'][1]);
        $this->reject(fn () => StandaloneDatabaseSetup::validateMetadata($metadata, $this->input(), false));
    }

    public function test_literal_schema_grant_when_partial_revokes_is_enabled_is_supported(): void
    {
        $metadata = $this->metadata();
        $metadata['partial_revokes'] = 1;
        $metadata['grants'][1] = str_replace('pos\\_client', 'pos_client', $metadata['grants'][1]);
        StandaloneDatabaseSetup::validateMetadata($metadata, $this->input(), true);
        $this->addToAssertionCount(1);
    }

    public function test_catalog_never_includes_default_account_demo_or_lifecycle_seeders(): void
    {
        $catalog = StandaloneDatabaseSetup::catalog();
        $this->assertContains('App\\Modules\\Platform\\Identity\\Database\\Seeders\\IdentityPermissionsSeeder', $catalog);
        $this->assertSame('App\\Modules\\Platform\\Identity\\Database\\Seeders\\ProductionRolesSeeder', end($catalog));
        foreach ($catalog as $class) {
            $this->assertTrue(class_exists($class));
            $this->assertDoesNotMatchRegularExpression('/Demo|Lifecycle|IdentityAccess|DatabaseSeeder/', $class);
        }
    }

    public function test_cli_rejects_invalid_or_oversized_input_without_echoing_secrets(): void
    {
        foreach ([json_encode(['password' => 'synthetic-sensitive-input']), '["synthetic-sensitive-input"]',
            str_repeat('synthetic-sensitive-input', 1000)] as $input) {
            $process = new Process([PHP_BINARY,
                __DIR__.'/../../../deployment/windows/scripts/setup-database.php', '--check'], null, null, $input, 15);
            $this->assertSame(1, $process->run());
            $result = json_decode($process->getOutput(), true, 8, JSON_THROW_ON_ERROR);
            $this->assertSame('BLOCKED', $result['status']);
            $this->assertStringNotContainsString('synthetic-sensitive-input', $process->getOutput().$process->getErrorOutput());
            $this->assertSame('', $process->getErrorOutput());
        }
    }

    private function reject(callable $callback): void
    {
        try {
            $callback();
            $this->fail('Setup seharusnya ditolak.');
        } catch (DomainException $error) {
            $this->assertStringNotContainsString('synthetic-only', $error->getMessage());
        }
    }
}
