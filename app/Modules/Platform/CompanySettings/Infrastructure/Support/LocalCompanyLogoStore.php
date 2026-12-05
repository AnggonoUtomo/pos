<?php

namespace App\Modules\Platform\CompanySettings\Infrastructure\Support;

use App\Modules\Platform\CompanySettings\Application\Contracts\CompanyLogoStore;
use App\Modules\Platform\CompanySettings\Application\DTOs\CompanyLogoUpload;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Spatie\Image\Enums\Fit;
use Spatie\Image\Enums\ImageDriver;
use Spatie\Image\Image;

class LocalCompanyLogoStore implements CompanyLogoStore
{
    public function write(string $id, CompanyLogoUpload $upload): void
    {
        if (! Str::isUlid($id)) {
            throw new \LogicException('Identifier logo tidak valid.');
        }
        $disk = Storage::disk('local');
        if (! $disk->makeDirectory('company-logos')) {
            throw new \RuntimeException('Penyimpanan logo tidak tersedia.');
        }
        Image::useImageDriver(ImageDriver::Gd)->loadFile($upload->temporaryPath)
            ->fit(Fit::Max, 512, 512)->format('webp')->quality(85)
            ->save($disk->path('company-logos/'.$id.'.webp'));
    }

    public function path(string $id): ?string
    {
        if (! Str::isUlid($id)) {
            return null;
        }
        $disk = Storage::disk('local');
        $file = 'company-logos/'.$id.'.webp';

        return $disk->exists($file) ? $disk->path($file) : null;
    }

    public function delete(string $id): void
    {
        if (! Str::isUlid($id)) {
            return;
        }
        try {
            if (! Storage::disk('local')->delete('company-logos/'.$id.'.webp')) {
                Log::warning('Company logo cleanup failed.', ['logo_id' => $id]);
            }
        } catch (\Throwable) {
            Log::warning('Company logo cleanup failed.', ['logo_id' => $id]);
        }
    }
}
