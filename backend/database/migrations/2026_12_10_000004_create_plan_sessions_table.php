<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('plan_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('training_plan_id')->constrained()->cascadeOnDelete();
            $table->date('scheduled_date');
            $table->enum('type', ['easy', 'interval', 'long', 'recovery', 'rest']);
            $table->decimal('target_distance_km', 5, 2)->nullable();
            $table->unsignedSmallInteger('target_duration_min')->nullable();
            $table->enum('intensity', ['low', 'moderate', 'high']);
            $table->enum('status', ['planned', 'done', 'skipped', 'adjusted'])->default('planned');
            $table->timestamps();

            $table->index(['training_plan_id', 'scheduled_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('plan_sessions');
    }
};
