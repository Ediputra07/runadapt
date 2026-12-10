<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RunnerProfile extends Model
{
    public const TRACKS = ['kompetisi', 'health', 'recovery'];
    public const LEVELS = ['pemula', 'menengah', 'lanjut'];

    protected $fillable = [
        'track',
        'level',
        'sessions_per_week',
        'recovery_cleared',
        'onboarded_at',
    ];

    protected function casts(): array
    {
        return [
            'sessions_per_week' => 'integer',
            'recovery_cleared' => 'boolean',
            'onboarded_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
