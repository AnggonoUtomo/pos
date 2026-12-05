<?php

namespace Tests\Feature\Modules\Platform\CompanySettings;

use App\Models\User;
use App\Modules\Platform\CompanySettings\Application\Contracts\CompanyLogoStore;
use App\Modules\Platform\CompanySettings\Application\Contracts\CompanyProfile;
use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Activitylog\Models\Activity;
use Spatie\Permission\Models\Permission;
use Tests\TestCase;

class CompanyLogoTest extends TestCase
{
    use DatabaseMigrations;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        Storage::fake('local');
        Permission::findOrCreate('platform.company-settings.view', 'web');
        Permission::findOrCreate('platform.company-settings.manage', 'web');
        $this->actingAs(User::factory()->create()->givePermissionTo(['platform.company-settings.view', 'platform.company-settings.manage']));
    }

    protected function tearDown(): void
    {
        // Database disposable: migrations sengaja menolak rollback identitas terisi.
        DB::table('company_settings')->delete();
        parent::tearDown();
    }

    private function upload(int $version = 0): string
    {
        $this->post('/platform/company-settings', ['_method' => 'put', 'name' => 'Toko QA', 'address' => 'Alamat privat QA',
            'version' => $version, 'logo' => UploadedFile::fake()->image('logo.png', 1024, 512)])->assertRedirect();

        return DB::table('company_settings')->value('logo_id');
    }

    public function test_upload_is_public_bounded_and_not_in_invoice_profile(): void
    {
        $id = $this->upload();
        $this->assertTrue(Str::isUlid($id));
        Storage::disk('local')->assertExists('company-logos/'.$id.'.webp');
        $size = getimagesize(Storage::disk('local')->path('company-logos/'.$id.'.webp'));
        $this->assertSame([512, 256], [$size[0], $size[1]]);
        $this->assertArrayNotHasKey('logo_id', app(CompanyProfile::class)->read());
        $this->assertArrayNotHasKey('logo_url', app(CompanyProfile::class)->read());
        $this->get('/platform/company-settings')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->where('settings.logo_url', route('platform.company-settings.logo', ['id' => $id])));
        $this->app['auth']->forgetGuards();
        $this->get('/branding/logo/'.$id)->assertOk()->assertHeader('Content-Type', 'image/webp')->assertHeader('X-Content-Type-Options', 'nosniff');
        $this->get('/login')->assertInertia(fn (Assert $page) => $page->where('name', 'Saka POS')
            ->where('branding.logo_url', route('platform.company-settings.logo', ['id' => $id]))->missing('settings')->missing('branding.address'));
    }

    public function test_replace_remove_preserve_and_stale_version(): void
    {
        $first = $this->upload();
        $this->putJson('/platform/company-settings', ['name' => 'Toko QA', 'version' => 1])->assertOk();
        $this->assertSame($first, DB::table('company_settings')->value('logo_id'));
        $this->post('/platform/company-settings', ['_method' => 'put', 'name' => 'Toko QA', 'version' => 0,
            'logo' => UploadedFile::fake()->image('stale.png')])->assertSessionHasErrors('version');
        $this->assertCount(1, Storage::disk('local')->allFiles('company-logos'));
        $second = $this->upload(2);
        $this->assertNotSame($first, $second);
        Storage::disk('local')->assertMissing('company-logos/'.$first.'.webp');
        $this->get('/branding/logo/'.$first)->assertNotFound();
        $this->putJson('/platform/company-settings', ['name' => 'Toko QA', 'version' => 3, 'remove_logo' => true])->assertOk();
        $this->assertNull(DB::table('company_settings')->value('logo_id'));
        Storage::disk('local')->assertMissing('company-logos/'.$second.'.webp');
        $this->get('/branding/logo/'.$second)->assertNotFound();
    }

    public function test_upload_validation_and_permission_are_backend_enforced(): void
    {
        foreach ([UploadedFile::fake()->createWithContent('logo.svg', '<svg/>'), UploadedFile::fake()->image('large.png')->size(2049),
            UploadedFile::fake()->image('wide.png', 4097, 5), UploadedFile::fake()->createWithContent('broken.png', 'not an image')] as $file) {
            $this->post('/platform/company-settings', ['_method' => 'put', 'name' => 'Toko QA', 'version' => 0, 'logo' => $file])->assertSessionHasErrors('logo');
        }
        $this->post('/platform/company-settings', ['_method' => 'put', 'name' => 'Toko QA', 'version' => 0, 'remove_logo' => true,
            'logo' => UploadedFile::fake()->image('logo.png')])->assertSessionHasErrors('logo');
        $this->actingAs(User::factory()->create()->givePermissionTo('platform.company-settings.view'));
        $this->post('/platform/company-settings', ['_method' => 'put', 'name' => 'Toko QA', 'version' => 0,
            'logo' => UploadedFile::fake()->image('logo.png')])->assertForbidden();
        $this->get('/branding/logo/'.Str::ulid())->assertNotFound();
        $this->assertCount(0, Storage::disk('local')->allFiles('company-logos'));
    }

    public function test_audit_failure_rolls_back_profile_and_preserves_old_file(): void
    {
        $id = $this->upload();
        Activity::creating(static function (): void {
            throw new \RuntimeException('Audit unavailable');
        });
        try {
            $this->withoutExceptionHandling();
            try {
                $this->upload(1);
                $this->fail('Audit harus gagal.');
            } catch (\RuntimeException $error) {
                $this->assertSame('Audit unavailable', $error->getMessage());
            }
            $this->assertSame($id, DB::table('company_settings')->value('logo_id'));
            $this->assertSame(1, DB::table('company_settings')->value('version'));
            $this->assertCount(1, Storage::disk('local')->allFiles('company-logos'));
        } finally {
            Activity::flushEventListeners();
        }
    }

    public function test_storage_failure_rolls_back_settings_version_and_audit(): void
    {
        $id = $this->upload();
        $count = DB::table('activity_log')->count();
        $store = \Mockery::mock(CompanyLogoStore::class);
        $store->shouldReceive('write')->once()->andThrow(new \RuntimeException('Storage unavailable'));
        $store->shouldReceive('delete')->once();
        $this->app->instance(CompanyLogoStore::class, $store);
        $this->withoutExceptionHandling();
        try {
            $this->upload(1);
            $this->fail('Storage harus gagal.');
        } catch (\RuntimeException $error) {
            $this->assertSame('Storage unavailable', $error->getMessage());
        }
        $this->assertSame($id, DB::table('company_settings')->value('logo_id'));
        $this->assertSame(1, DB::table('company_settings')->value('version'));
        $this->assertSame($count, DB::table('activity_log')->count());
        $this->assertCount(1, Storage::disk('local')->allFiles('company-logos'));
    }

    public function test_small_logo_no_upscale_and_missing_file_falls_back_to_404(): void
    {
        $this->post('/platform/company-settings', ['_method' => 'put', 'name' => 'Toko QA', 'version' => 0,
            'logo' => UploadedFile::fake()->image('small.png', 40, 30)])->assertSessionHasNoErrors();
        $id = DB::table('company_settings')->value('logo_id');
        $path = 'company-logos/'.$id.'.webp';
        $size = getimagesize(Storage::disk('local')->path($path));
        $this->assertSame([40, 30], [$size[0], $size[1]]);
        Storage::disk('local')->delete($path);
        $this->get('/branding/logo/'.$id)->assertNotFound();
    }
}
