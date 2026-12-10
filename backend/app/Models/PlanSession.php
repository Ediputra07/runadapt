<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PlanSession extends Model
{
    public const TYPES = ['easy', 'interval', 'long', 'recovery', 'rest'];
    public const INTENSITIES = ['low', 'moderate', 'high'];
    public const STATUSES = ['planned', 'done', 'skipped', 'adjusted'];

    protected $fillable = [
        'scheduled_date',
        'type',
        'target_distance_km',
        'target_duration_min',
        'intensity',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'scheduled_date' => 'date',
            'target_distance_km' => 'decimal:2',
            'target_duration_min' => 'integer',
        ];
    }

    public function trainingPlan(): BelongsTo
    {
        return $this->belongsTo(TrainingPlan::class);
    }

    public function runLogs(): HasMany
    {
        return $this->hasMany(RunLog::class);
    }

    public function adaptationEvents(): HasMany
    {
        return $this->hasMany(AdaptationEvent::class);
    }
}
