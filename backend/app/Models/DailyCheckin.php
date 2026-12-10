<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DailyCheckin extends Model
{
    protected $fillable = [
        'checkin_date',
        'sleep_hours',
        'fatigue',
        'pain',
        'available_minutes',
    ];

    protected function casts(): array
    {
        return [
            'checkin_date' => 'date',
            'sleep_hours' => 'decimal:1',
            'fatigue' => 'integer',
            'pain' => 'integer',
            'available_minutes' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
