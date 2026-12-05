<?php

namespace App\Modules\Platform\CompanySettings\Application\Contracts;

interface CompanyBranding
{
    public function logoUrl(): ?string;

    public function receiptLogoPosition(): string;
}
