<?php

namespace Tests\Feature\Console;

use App\Models\User;
use App\Modules\Platform\Identity\Application\Actions\CreateInitialOwner;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Spatie\Activitylog\Models\Activity;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use StandaloneDatabaseSetup;
use Tests\TestCase;

require_once __DIR__.'/../../../deployment/windows/scripts/setup-database.php';

class StandaloneCatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_production_catalog_has_no_default_account_or_demo_and_supports_initial_owner(): void
    {
        foreach (StandaloneDatabaseSetup::catalog() as $class) {
            $this->seed($class);
        }
        $this->assertDatabaseCount('users', 0);
        $this->assertDatabaseCount('model_has_roles', 0);
        foreach (['units', 'warehouses', 'items', 'customers', 'suppliers'] as $table) {
            $this->assertSame(0, DB::table($table)->count());
        }
        $this->assertSame(7, Role::count());
        foreach (['platform.identity.manage', 'inventory.manage', 'sales.pos.invoices.post',
            'purchasing.purchase-orders.pay', 'sales.returns.refund', 'finance.payments.manage'] as $permission) {
            $this->assertTrue(Permission::where('name', $permission)->where('guard_name', 'web')->exists());
        }
        $this->assertSame(7, Activity::where('event', 'identity.production_role_created')->count());
        $this->app->instance('pos.standalone.enabled', true);
        config(['standalone.enabled' => true]);
        $password = bin2hex(random_bytes(12));
        $id = app(CreateInitialOwner::class)->handle(['name' => 'Pemilik QA', 'email' => 'owner@example.test',
            'password' => $password, 'password_confirmation' => $password]);
        $owner = User::findOrFail($id);
        $this->assertTrue(Hash::check($password, $owner->password));
        $this->assertTrue($owner->hasRole('super-system', 'web'));
        $this->assertDatabaseCount('users', 1);
        $this->post(route('login'), ['email' => $owner->email, 'password' => $password])->assertRedirect();
        $this->assertAuthenticatedAs($owner);
    }
}
