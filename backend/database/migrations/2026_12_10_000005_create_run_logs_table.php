<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('run_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('plan_session_id')->nullable()->constrained()->nullOnDelete();
            $table->date('run_date');
            $table->decimal('distance_km', 5, 2);
            $table->unsignedSmallInteger('duration_min');
            $table->unsignedTinyInteger('rpe');                          // 1–10
            $table->enum('source', ['manual'])->default('manual');      // disiapkan untuk sumber lain nanti
            $table->timestamps();

            $table->index(['user_id', 'run_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('run_logs');
    }
};
