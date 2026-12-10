<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('daily_checkins', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->date('checkin_date');
            $table->decimal('sleep_hours', 3, 1);
            $table->unsignedTinyInteger('fatigue');                      // 1–5
            $table->unsignedTinyInteger('pain');                         // 0–10, 0 = tidak nyeri
            $table->unsignedSmallInteger('available_minutes');
            $table->timestamps();

            $table->unique(['user_id', 'checkin_date']);                 // 1 check-in per hari
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('daily_checkins');
    }
};
