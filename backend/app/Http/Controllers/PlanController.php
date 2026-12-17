<?php

namespace App\Http\Controllers;

use App\Models\PlanSession;
use App\Models\TrainingPlan;
use App\Services\PlanBuilder;
use DateTimeImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PlanController extends Controller
{
    /**
     * POST /api/plans — buat rencana baru dari template sesuai profil.
     * Rencana aktif sebelumnya diarsipkan.
     */
    public function store(Request $request, PlanBuilder $builder): JsonResponse
    {
        $validated = $request->validate([
            'start_date' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:today'],
        ]);

        $user = $request->user();
        $profile = $user->runnerProfile;

        if (! $profile) {
            return response()->json([
                'message' => 'Isi profil (onboarding) dulu sebelum membuat rencana.',
            ], 422);
        }

        if ($profile->track === 'recovery' && $profile->recovery_cleared !== true) {
            return response()->json([
                'message' => 'Jalur Recovery membutuhkan izin tenaga medis atau fisioterapis. '
                    .'Konsultasikan kondisimu dulu, lalu perbarui profil.',
            ], 422);
        }

        $template = config("plan_templates.tracks.{$profile->track}.{$profile->level}.sessions");
        $weeks = (int) config('plan_templates.weeks', 4);
        $increase = (float) config('plan_templates.weekly_increase', 0.05);
        $startDate = new DateTimeImmutable($validated['start_date'] ?? 'today');

        $sessions = $builder->build($template, $profile->sessions_per_week, $startDate, $weeks, $increase);

        $plan = DB::transaction(function () use ($user, $profile, $startDate, $weeks, $sessions) {
            $user->trainingPlans()
                ->where('status', TrainingPlan::STATUS_ACTIVE)
                ->update(['status' => TrainingPlan::STATUS_ARCHIVED]);

            $plan = $user->trainingPlans()->create([
                'track' => $profile->track,
                'level' => $profile->level,
                'start_date' => $startDate->format('Y-m-d'),
                'weeks' => $weeks,
                'status' => TrainingPlan::STATUS_ACTIVE,
            ]);

            // Satu INSERT untuk semua sesi (sebelumnya satu INSERT per sesi, ± 2–3 detik ke Supabase).
            $now = now();
            PlanSession::insert(array_map(fn ($s) => $s + [
                'training_plan_id' => $plan->id,
                'created_at' => $now,
                'updated_at' => $now,
            ], $sessions));

            return $plan;
        });

        return response()->json([
            'message' => 'Rencana dibuat.',
            'data' => $plan->load('sessions'),
        ], 201);
    }

    /** GET /api/plans/current — rencana aktif beserta sesinya. */
    public function current(Request $request): JsonResponse
    {
        $plan = $request->user()->trainingPlans()
            ->where('status', TrainingPlan::STATUS_ACTIVE)
            ->latest('id')
            ->with('sessions')
            ->first();

        if (! $plan) {
            return response()->json(['message' => 'Belum ada rencana aktif.'], 404);
        }

        return response()->json(['data' => $plan]);
    }
}
