<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AdaptationEvent extends Model
{
    public const ACTIONS = ['progress', 'hold', 'deload', 'regress', 'rest'];

    protected $fillable = [
        'plan_session_id',
        'rule_code',
        'action',
        'reason',
        'before',
        'after',
    ];

    protected function casts(): array
    {
        return [
            'before' => 'array',
            'after' => 'array',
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
