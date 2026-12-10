<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('adaptation_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('plan_session_id')->nullable()->constrained()->nullOnDelete();
            $table->string('rule_code', 10);                             // R1–R4
            $table->enum('action', ['progress', 'hold', 'deload', 'regress', 'rest']);
            $table->text('reason');                                      // ditampilkan ke pengguna
            $table->json('before')->nullable();
            $table->json('after')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('adaptation_events');
    }
};
