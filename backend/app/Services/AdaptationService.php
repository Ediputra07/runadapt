<?php

namespace App\Services;

use App\Models\AdaptationEvent;
use App\Models\PlanSession;
use App\Models\TrainingPlan;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Mengumpulkan data pengguna, meminta keputusan ke AdaptationRules,
 * lalu menerapkan aksinya ke sesi rencana dan mencatat adaptation_events.
 */
class AdaptationService
{
    private const OPEN = ['planned', 'adjusted'];

    private AdaptationRules $rules;

    public function __construct()
    {
        $this->rules = new AdaptationRules(config('adaptation', []));
    }

    public function evaluate(User $user): ?AdaptationEvent
    {
        $plan = $user->trainingPlans()
            ->where('status', TrainingPlan::STATUS_ACTIVE)
            ->latest('id')
            ->first();

        if (! $plan) {
            return null;
        }

        $today = Carbon::today();
        $week = $this->weekIndex($plan, $today);
        $decision = $this->rules->evaluate($this->context($user, $plan, $today, $week));

        if (! $decision) {
            return null;
        }

        return DB::transaction(fn () => $this->apply($user, $plan, $today, $week, $decision));
    }

    // ----------------------------------------------------------------- konteks

    private function context(User $user, TrainingPlan $plan, Carbon $today, int $week): array
    {
        $profile = $user->runnerProfile;

        $todayCheckin = $user->dailyCheckins()->whereDate('checkin_date', $today)->first();

        // Fatigue hari berturut-turut yang berakhir hari ini (paling baru dulu).
        $fatigue = [];
        $checkins = $user->dailyCheckins()
            ->whereDate('checkin_date', '>=', $today->copy()->subDay())
            ->orderByDesc('checkin_date')
            ->get();
        $expected = $today->copy();
        foreach ($checkins as $ck) {
            if (! $ck->checkin_date->isSameDay($expected)) {
                break;
            }
            $fatigue[] = $ck->fatigue;
            $expected->subDay();
        }

        $rpe = $user->runLogs()
            ->orderByDesc('run_date')->orderByDesc('id')
            ->limit(2)->pluck('rpe')->map(fn ($v) => (int) $v)->all();

        [$weekStart, $weekEnd] = $this->weekRange($plan, $week);
        $skipped = $plan->sessions()->getQuery()
            ->whereBetween('scheduled_date', [$weekStart->toDateString(), $weekEnd->toDateString()])
            ->where('status', 'skipped')
            ->count();

        $resolved = $plan->sessions()->getQuery()
            ->whereIn('status', ['done', 'skipped'])
            ->reorder()->orderByDesc('scheduled_date')->orderByDesc('id')
            ->limit($this->rules->threshold('r3_streak'))
            ->with(['runLogs' => fn ($q) => $q->latest('id')])
            ->get()
            ->map(fn (PlanSession $s) => [
                'status' => $s->status,
                'rpe' => $s->runLogs->first()?->rpe,
            ])->all();

        $latestPain = $user->dailyCheckins()
            ->whereDate('checkin_date', '>=', $today->copy()->subDay())
            ->orderByDesc('checkin_date')
            ->value('pain');

        return [
            'track' => $profile?->track ?? $plan->track,
            'pain_today' => $todayCheckin?->pain,
            'fatigue_recent' => $fatigue,
            'rpe_recent' => $rpe,
            'skipped_this_week' => $skipped,
            'last_resolved' => $resolved,
            'latest_pain' => $latestPain === null ? null : (int) $latestPain,
            'blocked' => $this->blocked($user, $plan, $today, $weekStart),
        ];
    }

    /** Aturan yang sudah diterapkan dalam jendelanya. */
    private function blocked(User $user, TrainingPlan $plan, Carbon $today, Carbon $weekStart): array
    {
        $events = $user->adaptationEvents()
            ->whereHas('planSession', fn ($q) => $q->where('training_plan_id', $plan->id))
            ->where('created_at', '>=', $weekStart->copy()->startOfDay())
            ->get(['rule_code', 'created_at']);

        $todayCodes = $events->filter(fn ($e) => $e->created_at->isSameDay($today))->pluck('rule_code');
        $weekCodes = $events->pluck('rule_code');

        return [
            'R1' => $todayCodes->contains('R1'),
            'R2' => $todayCodes->contains('R2'),
            'R3' => $weekCodes->contains('R3'),
            'R4' => $weekCodes->contains('R4'),
        ];
    }

    // ----------------------------------------------------------------- aksi

    private function apply(User $user, TrainingPlan $plan, Carbon $today, int $week, array $d): ?AdaptationEvent
    {
        if (in_array($d['action'], ['rest', 'deload'], true)) {
            $next = $plan->sessions()->getQuery()
                ->whereIn('status', self::OPEN)
                ->whereDate('scheduled_date', '>=', $today)
                ->lockForUpdate()
                ->first();
            $targets = $next ? collect([$next]) : collect();
        } else {
            $targets = $this->weekSessionsQuery($plan, $week + 1)
                ->whereIn('status', self::OPEN)
                ->lockForUpdate()
                ->get();
        }

        if ($targets->isEmpty()) {
            return null;   // tidak ada sesi yang bisa diubah (mis. minggu terakhir rencana)
        }

        $before = $targets->map(fn ($s) => $this->snapshot($s))->values()->all();

        match ($d['action']) {
            'rest' => $targets->each(fn ($s) => $s->fill([
                'type' => 'rest', 'target_distance_km' => null, 'target_duration_min' => null, 'intensity' => 'low',
            ])),
            'deload' => $targets->each(fn ($s) => $this->scale($s, $s, $this->rules->threshold('r2_deload_factor'))),
            'hold', 'progress' => $this->fromCurrentWeek(
                $targets,
                $this->sessionsInWeek($plan, $week),
                $d['action'] === 'hold' ? 1.0 : $this->rules->threshold('r3_progress_factor')
            ),
        };

        // R3 dan R4 bisa menyentuh satu minggu penuh. Simpan semua target dalam satu operasi.
        $rows = $targets->map(fn (PlanSession $session) => $session
            ->forceFill(['status' => 'adjusted'])
            ->getAttributes());
        PlanSession::upsert($rows->all(), ['id'], [
            'status', 'type', 'target_distance_km', 'target_duration_min', 'intensity',
        ]);

        return $user->adaptationEvents()->create([
            'plan_session_id' => $targets->first()->id,
            'rule_code' => $d['rule'],
            'action' => $d['action'],
            'reason' => $d['reason'],
            'before' => $before,
            'after' => $targets->map(fn ($s) => $this->snapshot($s))->values()->all(),
        ]);
    }

    /** Sesi minggu depan mengambil target sesi minggu ini pada urutan yang sama, dikali faktor. */
    private function fromCurrentWeek(Collection $targets, Collection $current, float $factor): void
    {
        $current = $current->values();
        $targets->values()->each(function (PlanSession $s, int $i) use ($current, $factor) {
            if ($src = $current->get($i)) {
                $this->scale($s, $src, $factor);
            }
        });
    }

    private function scale(PlanSession $target, PlanSession $source, float $factor): void
    {
        $target->target_distance_km = $source->target_distance_km === null
            ? null : round((float) $source->target_distance_km * $factor, 1);
        $target->target_duration_min = $source->target_duration_min === null
            ? null : (int) round($source->target_duration_min * $factor);
    }

    private function snapshot(PlanSession $s): array
    {
        return [
            'id' => $s->id,
            'scheduled_date' => $s->scheduled_date?->toDateString(),
            'type' => $s->type,
            'target_distance_km' => $s->target_distance_km === null ? null : (float) $s->target_distance_km,
            'target_duration_min' => $s->target_duration_min,
            'intensity' => $s->intensity,
        ];
    }

    // ----------------------------------------------------------------- minggu rencana

    public function weekIndex(TrainingPlan $plan, Carbon $date): int
    {
        $days = (int) $plan->start_date->copy()->startOfDay()->diffInDays($date->copy()->startOfDay(), false);

        return max(0, intdiv($days, 7));
    }

    public function weekRange(TrainingPlan $plan, int $week): array
    {
        $start = $plan->start_date->copy()->startOfDay()->addDays(7 * $week);

        return [$start, $start->copy()->addDays(6)];
    }

    private function weekSessionsQuery(TrainingPlan $plan, int $week): Builder
    {
        [$start, $end] = $this->weekRange($plan, $week);

        return $plan->sessions()->getQuery()
            ->whereBetween('scheduled_date', [$start->toDateString(), $end->toDateString()]);
    }

    public function sessionsInWeek(TrainingPlan $plan, int $week): Collection
    {
        return $this->weekSessionsQuery($plan, $week)->get();
    }
}
