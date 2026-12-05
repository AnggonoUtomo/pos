<?php

namespace App\Modules\Platform\CompanySettings\Presentation\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Platform\CompanySettings\Application\Queries\GetCompanyLogo;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class CompanyLogoController extends Controller
{
    public function __invoke(string $id, GetCompanyLogo $query): BinaryFileResponse
    {
        $path = $query->handle($id);
        abort_if($path === null, 404);

        return response()->file($path, ['Content-Type' => 'image/webp', 'X-Content-Type-Options' => 'nosniff', 'Cache-Control' => 'public, max-age=3600']);
    }
}
