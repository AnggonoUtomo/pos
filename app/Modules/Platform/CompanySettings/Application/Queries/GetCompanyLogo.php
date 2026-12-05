<?php

namespace App\Modules\Platform\CompanySettings\Application\Queries;

use App\Modules\Platform\CompanySettings\Application\Contracts\CompanyLogoStore;
use App\Modules\Platform\CompanySettings\Application\Contracts\CompanySettingsRepository;

class GetCompanyLogo
{
    public function __construct(private CompanySettingsRepository $settings, private CompanyLogoStore $logos) {}

    public function handle(string $id): ?string
    {
        $id = strtoupper($id);

        return $this->settings->currentLogoId() === $id ? $this->logos->path($id) : null;
    }
}
