<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function runnerProfile(): HasOne
    {
        return $this->hasOne(RunnerProfile::class);
    }

    public function trainingPlans(): HasMany
    {
        return $this->hasMany(TrainingPlan::class);
    }

    /** Rencana yang sedang aktif (paling baru). */
    public function activePlan(): HasOne
    {
        return $this->hasOne(TrainingPlan::class)
            ->where('status', TrainingPlan::STATUS_ACTIVE)
            ->latestOfMany();
    }

    public function runLogs(): HasMany
    {
        return $this->hasMany(RunLog::class);
    }

    public function dailyCheckins(): HasMany
    {
        return $this->hasMany(DailyCheckin::class);
    }

    public function adaptationEvents(): HasMany
    {
        return $this->hasMany(AdaptationEvent::class);
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }
}
