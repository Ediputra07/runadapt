<?php

namespace App\Http\Controllers;

use App\Models\PlanSession;
use App\Models\TrainingPlan;
use App\Services\AdaptationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RunController extends Controller
{
    /** GET /api/runs — riwayat lari terbaru. */
    public function index(Request $request): JsonResponse
    {
        $runs = $request->user()->runLogs()
            ->with('planSession:id,scheduled_date,type')
            ->orderByDesc('run_date')->orderByDesc('id')
            ->limit(100)
            ->get();

        return response()->json(['data' => $runs]);
    }

    /**
     * POST /api/runs — catat lari. Bila terkait sesi rencana, sesi ditandai done.
     * Tanpa plan_session_id, lari dikaitkan otomatis ke sesi terbuka pada tanggal yang sama.
     */
    public function store(Request $request, AdaptationService $adaptation): JsonResponse
    {
        $v = $request->validate([
            'run_date' => ['required', 'date_format:Y-m-d', 'before_or_equal:today'],
            'distance_km' => ['required', 'numeric', 'min:0.1', 'max:100'],
            'duration_min' => ['required', 'integer', 'min:1', 'max:600'],
            'rpe' => ['required', 'integer', 'between:1,10'],
            'plan_session_id' => ['nullable', 'integer'],
        ]);

        $user = $request->user();
        $session = null;

        if (! empty($v['plan_session_id'])) {
            $session = PlanSession::whereKey($v['plan_session_id'])
                ->whereHas('trainingPlan', fn ($q) => $q->where('user_id', $user->id))
                ->first();

            if (! $session) {
                return response()->json([
                    'message' => 'Sesi tidak ditemukan.',
                    'errors' => ['plan_session_id' => ['Sesi tidak ditemukan.']],
                ], 422);
            }
            if ($session->status === 'done') {
                return response()->json([
                    'message' => 'Sesi ini sudah tercatat selesai.',
                    'errors' => ['plan_session_id' => ['Sesi ini sudah tercatat selesai.']],
                ], 422);
            }
        } else {
            $session = PlanSession::whereHas('trainingPlan', fn ($q) => $q
                ->where('user_id', $user->id)
                ->where('status', TrainingPlan::STATUS_ACTIVE))
                ->whereDate('scheduled_date', $v['run_date'])
                ->whereIn('status', ['planned', 'adjusted'])
                ->orderBy('id')
                ->first();
        }

        $run = DB::transaction(function () use ($user, $v, $session) {
            $run = $user->runLogs()->create([
                'plan_session_id' => $session?->id,
                'run_date' => $v['run_date'],
                'distance_km' => $v['distance_km'],
                'duration_min' => $v['duration_min'],
                'rpe' => $v['rpe'],
                'source' => 'manual',
            ]);
            $session?->forceFill(['status' => 'done'])->save();

            return $run;
        });

        return response()->json([
            'data' => $run->load('planSession:id,scheduled_date,type,status'),
            'adaptation' => $adaptation->evaluate($user),
        ], 201);
    }
}
