<?php

namespace App\Http\Controllers;

use App\Services\AdaptationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class CheckinController extends Controller
{
    /** GET /api/checkins/today — check-in hari ini, null bila belum. */
    public function today(Request $request): JsonResponse
    {
        return response()->json([
            'data' => $request->user()->dailyCheckins()->whereDate('checkin_date', Carbon::today())->first(),
        ]);
    }

    /** POST /api/checkins — simpan check-in hari ini (sekali per hari). */
    public function store(Request $request, AdaptationService $adaptation): JsonResponse
    {
        $v = $request->validate([
            'sleep_hours' => ['required', 'numeric', 'between:0,24'],
            'fatigue' => ['required', 'integer', 'between:1,5'],
            'pain' => ['required', 'integer', 'between:0,10'],
            'available_minutes' => ['required', 'integer', 'between:0,600'],
        ]);

        $user = $request->user();

        if ($user->dailyCheckins()->whereDate('checkin_date', Carbon::today())->exists()) {
            return response()->json(['message' => 'Check-in hari ini sudah diisi.'], 422);
        }

        $checkin = $user->dailyCheckins()->create($v + ['checkin_date' => Carbon::today()->toDateString()]);

        return response()->json([
            'data' => $checkin,
            'adaptation' => $adaptation->evaluate($user),
        ], 201);
    }
}
