<?php

namespace App\Http\Controllers;

use App\Models\TrainingPlan;
use App\Services\AdaptationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class DashboardController extends Controller
{
    /** GET /api/dashboard — ringkasan minggu rencana yang sedang berjalan. */
    public function show(Request $request, AdaptationService $adaptation): JsonResponse
    {
        $user = $request->user();
        $today = Carbon::today();
        $plan = $user->trainingPlans()->where('status', TrainingPlan::STATUS_ACTIVE)->latest('id')->first();

        $data = [
            'has_plan' => (bool) $plan,
            'week' => null,
            'weeks_total' => $plan?->weeks,
            'sessions_this_week' => [],
            'compliance_percent' => null,
            'checkin_today' => $user->dailyCheckins()->whereDate('checkin_date', $today)->exists(),
            'last_adaptation' => $user->adaptationEvents()->latest('id')->first(),
        ];

        if ($plan) {
            $week = $adaptation->weekIndex($plan, $today);
            $sessions = $adaptation->sessionsInWeek($plan, $week);
            // Kepatuhan: sesi yang jadwalnya sudah lewat/hari ini dan selesai, dibagi semua sesi yang sudah jatuh tempo.
            $due = $sessions->filter(fn ($s) => $s->scheduled_date->lte($today) && $s->type !== 'rest');
            $done = $due->where('status', 'done')->count();

            $data['week'] = $week + 1;
            $data['sessions_this_week'] = $sessions->values();
            $data['compliance_percent'] = $due->count() ? (int) round($done / $due->count() * 100) : null;
        }

        return response()->json(['data' => $data]);
    }
}
