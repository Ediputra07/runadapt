<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('runner_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->enum('track', ['kompetisi', 'health', 'recovery']);
            $table->enum('level', ['pemula', 'menengah', 'lanjut']);
            $table->unsignedTinyInteger('sessions_per_week');           // 2–6, divalidasi di request
            $table->boolean('recovery_cleared')->nullable();             // khusus jalur recovery
            $table->timestamp('onboarded_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('runner_profiles');
    }
};
