<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('company_settings', fn (Blueprint $table) => $table->ulid('logo_id')->nullable());
    }

    public function down(): void
    {
        if (DB::table('company_settings')->whereNotNull('logo_id')->exists()) {
            throw new LogicException('Logo masih digunakan; jangan hapus referensinya.');
        }
        Schema::table('company_settings', fn (Blueprint $table) => $table->dropColumn('logo_id'));
    }
};
