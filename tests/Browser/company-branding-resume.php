<?php

use App\Models\User;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\Hash;

require __DIR__.'/../../vendor/autoload.php';
$app = require __DIR__.'/../../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
$database = config('database.connections.sqlite.database');
if (! app()->environment('testing') || config('database.default') !== 'sqlite'
    || realpath(dirname($database)) !== realpath(__DIR__.'/../../storage/framework/testing')
    || ! preg_match('/^parties-browser-([a-f0-9]{16})\.sqlite$/D', basename($database), $match)
    || realpath(storage_path()) !== realpath(__DIR__.'/../../storage/framework/testing/company-branding-'.$match[1])) {
    throw new LogicException('Resume hanya fixture branding disposable.');
}
$input = json_decode(stream_get_contents(STDIN), true, flags: JSON_THROW_ON_ERROR);
if (! is_string($input['password'] ?? null) || strlen($input['password']) < 24) {
    throw new LogicException('Credential ephemeral wajib via stdin.');
}
foreach (['manager', 'viewer'] as $role) {
    $user = User::where('email', 'qa-'.$role.'@example.test')->sole();
    $user->password = Hash::make($input['password']);
    $user->save();
}
echo 'Fixture branding disposable siap dilanjutkan.';
