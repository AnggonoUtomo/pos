<?php

namespace App\Modules\Platform\CompanySettings\Presentation\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Platform\CompanySettings\Application\Actions\UpdateCompanySettings;
use App\Modules\Platform\CompanySettings\Application\Contracts\CompanyBranding;
use App\Modules\Platform\CompanySettings\Application\Contracts\CompanyProfile;
use App\Modules\Platform\CompanySettings\Presentation\Requests\UpdateCompanySettingsRequest;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Inertia\Inertia;

class CompanySettingsController extends Controller implements HasMiddleware
{
    public function __construct(private CompanyBranding $branding) {}

    public static function middleware(): array
    {
        return [new Middleware('can:platform.company-settings.view', only: ['index']), new Middleware('can:platform.company-settings.manage', only: ['update'])];
    }

    public function index(CompanyProfile $profile)
    {
        return Inertia::render('platform/company-settings/index', ['settings' => [...$profile->read(), 'logo_url' => $this->branding->logoUrl(),
            'receipt_logo_position' => $this->branding->receiptLogoPosition()]]);
    }

    public function update(UpdateCompanySettingsRequest $request, UpdateCompanySettings $action)
    {
        $action->handle($request->except(['logo', '_method']), $request->user()->id, $request->logoData());

        return $request->expectsJson() ? response()->json(['status' => 'saved']) : back()->with('success', 'Pengaturan toko tersimpan.');
    }
}
