<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('company_settings', fn (Blueprint $table) => $table->string('receipt_logo_position', 10)->default('left'));
    }

    public function down(): void
    {
        if (DB::table('company_settings')->where('receipt_logo_position', '!=', 'left')->exists()) {
            throw new RuntimeException('Posisi logo non-default masih digunakan.');
        }
        Schema::table('company_settings', fn (Blueprint $table) => $table->dropColumn('receipt_logo_position'));
    }
};
