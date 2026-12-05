<?php

namespace App\Modules\Platform\CompanySettings\Presentation\Requests;

use App\Modules\Platform\CompanySettings\Application\DTOs\CompanyLogoUpload;
use Illuminate\Foundation\Http\FormRequest;

class UpdateCompanySettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return ['logo' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'mimetypes:image/jpeg,image/png,image/webp',
            'max:2048', 'dimensions:max_width=4096,max_height=4096']];
    }

    public function logoData(): ?CompanyLogoUpload
    {
        $file = $this->file('logo');

        return $file ? new CompanyLogoUpload($file->getRealPath()) : null;
    }
}
