<?php

namespace App\Modules\Platform\CompanySettings\Application\Contracts;

use App\Modules\Platform\CompanySettings\Application\DTOs\CompanyLogoUpload;

interface CompanyLogoStore
{
    public function write(string $id, CompanyLogoUpload $upload): void;

    public function path(string $id): ?string;

    public function delete(string $id): void;
}
