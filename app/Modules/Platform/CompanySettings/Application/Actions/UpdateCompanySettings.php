<?php

namespace App\Modules\Platform\CompanySettings\Application\Actions;

use App\Modules\Platform\CompanySettings\Application\Contracts\CompanyLogoStore;
use App\Modules\Platform\CompanySettings\Application\Contracts\CompanySettingsRepository;
use App\Modules\Platform\CompanySettings\Application\DTOs\CompanyLogoUpload;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class UpdateCompanySettings
{
    public function __construct(private CompanySettingsRepository $settings, private CompanyLogoStore $logos) {}

    public function handle(array $input, ?int $actorId, ?CompanyLogoUpload $logo = null): void
    {
        if (array_diff(array_keys($input), ['name', 'address', 'phone', 'receipt_footer', 'version', 'remove_logo', 'receipt_logo_position'])) {
            throw ValidationException::withMessages(['settings' => 'Field pengaturan tidak diizinkan.']);
        }
        foreach (['name', 'address', 'phone', 'receipt_footer'] as $field) {
            if (is_string($input[$field] ?? null)) {
                $input[$field] = trim($input[$field]);
            }
        }
        $data = Validator::make($input, ['name' => ['required', 'string', 'max:150'], 'address' => ['nullable', 'string', 'max:500'],
            'phone' => ['nullable', 'string', 'max:50'], 'receipt_footer' => ['nullable', 'string', 'max:300'],
            'remove_logo' => ['sometimes', 'boolean'], 'receipt_logo_position' => ['sometimes', 'required', 'string', 'in:left,top,right,hidden'],
            'version' => ['required', 'integer', 'min:0', 'max:2147483646']])->validate();
        $remove = (bool) ($data['remove_logo'] ?? false);
        if ($logo !== null && $remove) {
            throw ValidationException::withMessages(['logo' => 'Pilih logo baru atau hapus logo, bukan keduanya.']);
        }
        $changeLogo = $logo !== null || $remove;
        if ($changeLogo && DB::transactionLevel() > 0) {
            throw new \LogicException('Mutation logo harus memiliki transaction terluar.');
        }
        $version = (int) $data['version'];
        unset($data['version'], $data['remove_logo']);
        foreach (['address', 'phone', 'receipt_footer'] as $key) {
            $data[$key] = $data[$key] ?? '';
        }
        $id = $logo ? (string) Str::ulid() : null;
        try {
            DB::transaction(function () use ($data, $version, $actorId, $id, $logo, $changeLogo): void {
                $old = $this->settings->update($data, $version, $actorId, $id, $changeLogo);
                if ($logo !== null) {
                    $this->logos->write($id, $logo);
                }
                if ($changeLogo && $old !== null) {
                    DB::afterCommit(fn () => $this->logos->delete($old));
                }
            }, $changeLogo ? 1 : 3);
        } catch (\Throwable $error) {
            if ($id !== null) {
                $this->logos->delete($id);
            }
            throw $error;
        }
    }
}
