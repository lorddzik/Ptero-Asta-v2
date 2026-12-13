<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('servers', function (Blueprint $table): void {
            $table->timestamp('expires_at')->nullable()->after('installed_at')->index();
            $table->string('suspended_reason', 64)->nullable()->after('expires_at');
            $table->timestamp('suspend_until')->nullable()->after('suspended_reason');
        });
    }

    public function down(): void
    {
        Schema::table('servers', function (Blueprint $table): void {
            $table->dropIndex(['expires_at']);
            $table->dropColumn(['expires_at', 'suspended_reason', 'suspend_until']);
        });
    }
};
