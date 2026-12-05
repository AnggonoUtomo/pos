<?php

namespace Tests\Feature\Modules\Platform\CompanySettings;

use App\Models\User;
use App\Modules\Platform\CompanySettings\Application\Actions\UpdateCompanySettings;
use App\Modules\Platform\CompanySettings\Application\Contracts\CompanyBranding;
use App\Modules\Platform\CompanySettings\Application\Contracts\CompanyProfile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;
use Tests\Fixtures\SalesReturnFixture;
use Tests\TestCase;

class ReceiptBrandingTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        foreach (['view', 'manage'] as $action) {
            Permission::findOrCreate('platform.company-settings.'.$action, 'web');
        }
        $this->actingAs(User::factory()->create()->givePermissionTo(['platform.company-settings.view', 'platform.company-settings.manage']));
    }

    public function test_position_defaults_validates_persists_and_preserves_profile_boundary(): void
    {
        $this->assertSame('left', app(CompanyBranding::class)->receiptLogoPosition());
        foreach (['left', 'top', 'right', 'hidden'] as $version => $position) {
            $this->putJson('/platform/company-settings', ['name' => 'Toko QA', 'version' => $version, 'receipt_logo_position' => $position])->assertOk();
            $this->assertDatabaseHas('company_settings', ['receipt_logo_position' => $position, 'version' => $version + 1]);
            $this->get('/platform/company-settings')->assertInertia(fn (Assert $page) => $page->where('settings.receipt_logo_position', $position));
        }
        $this->assertArrayNotHasKey('receipt_logo_position', app(CompanyProfile::class)->read());
        $this->assertSame(4, DB::table('activity_log')->where('log_name', 'platform.company-settings')->count());
        $this->putJson('/platform/company-settings', ['name' => 'Toko QA', 'version' => 4])->assertOk();
        $this->assertSame('hidden', app(CompanyBranding::class)->receiptLogoPosition());
        $this->assertSame(4, DB::table('company_settings')->value('version'));
        foreach (['bad', '', null, ['left']] as $invalid) {
            $this->putJson('/platform/company-settings', ['name' => 'Toko QA', 'version' => 4, 'receipt_logo_position' => $invalid])->assertUnprocessable();
        }
        $this->putJson('/platform/company-settings', ['name' => 'Toko QA', 'version' => 3, 'receipt_logo_position' => 'left'])->assertUnprocessable();
        $this->actingAs(User::factory()->create()->givePermissionTo('platform.company-settings.view'));
        $this->putJson('/platform/company-settings', ['name' => 'Toko QA', 'version' => 4, 'receipt_logo_position' => 'left'])->assertForbidden();
        $this->assertSame('hidden', app(CompanyBranding::class)->receiptLogoPosition());
    }

    public function test_reprint_refreshes_branding_without_changing_invoice_snapshot_or_ledgers(): void
    {
        app(UpdateCompanySettings::class)->handle(['name' => 'Toko Saat Transaksi', 'version' => 0], null);
        $invoice = SalesReturnFixture::seed();
        Permission::findOrCreate('sales.pos.invoices.view', 'web');
        $this->actingAs(User::factory()->create()->givePermissionTo('sales.pos.invoices.view'));
        $first = $this->getJson(route('pos.invoices.show', ['id' => $invoice['id']]))->assertOk()->json();
        $this->assertSame('left', $first['branding']['receipt_logo_position']);
        $hash = SalesReturnFixture::fingerprint();
        app(UpdateCompanySettings::class)->handle(['name' => 'Nama Toko Baru', 'version' => 1, 'receipt_logo_position' => 'right'], null);
        $logo = (string) Str::ulid();
        DB::table('company_settings')->update(['logo_id' => $logo]);
        $second = $this->getJson(route('pos.invoices.show', ['id' => $invoice['id']]))->assertOk()->json();
        $this->assertSame('Toko Saat Transaksi', $second['company_snapshot']['name']);
        $this->assertSame('right', $second['branding']['receipt_logo_position']);
        $this->assertSame(route('platform.company-settings.logo', ['id' => $logo]), $second['branding']['logo_url']);
        unset($first['branding'], $second['branding']);
        $this->assertSame($first, $second);
        $this->assertSame($hash, SalesReturnFixture::fingerprint());
    }
}
