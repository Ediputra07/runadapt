<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RunLog extends Model
{
    protected $fillable = [
        'plan_session_id',
        'run_date',
        'distance_km',
        'duration_min',
        'rpe',
        'source',
    ];

    protected function casts(): array
    {
        return [
            'run_date' => 'date',
            'distance_km' => 'decimal:2',
            'duration_min' => 'integer',
            'rpe' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function planSession(): BelongsTo
    {
        return $this->belongsTo(PlanSession::class);
    }
}
