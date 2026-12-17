<?php

namespace App\Http\Controllers;

use App\Models\PlanSession;
use App\Services\AdaptationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SessionController extends Controller
{
    /** PATCH /api/sessions/{id} — tandai sesi terlewat. */
    public function update(Request $request, int $id, AdaptationService $adaptation): JsonResponse
    {
        $request->validate(['status' => ['required', 'in:skipped']]);
        $user = $request->user();

        $session = PlanSession::whereKey($id)
            ->whereHas('trainingPlan', fn ($q) => $q->where('user_id', $user->id))
            ->first();

        if (! $session) {
            return response()->json(['message' => 'Sesi tidak ditemukan.'], 404);
        }
        if (! in_array($session->status, ['planned', 'adjusted'], true)) {
            return response()->json(['message' => "Sesi berstatus {$session->status} tidak bisa dilewati."], 422);
        }

        $session->forceFill(['status' => 'skipped'])->save();

        return response()->json([
            'data' => $session,
            'adaptation' => $adaptation->evaluate($user),
        ]);
    }
}
