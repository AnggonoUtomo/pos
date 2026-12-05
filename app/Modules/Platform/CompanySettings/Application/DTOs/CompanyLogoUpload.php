<?php

namespace App\Modules\Platform\CompanySettings\Application\DTOs;

final readonly class CompanyLogoUpload
{
    public function __construct(public string $temporaryPath) {}
}
