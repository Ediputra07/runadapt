<?php

namespace App\Http\Controllers;

use App\Models\RunnerProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
    /** GET /api/profile — profil pelari; data null bila belum onboarding. */
    public function show(Request $request): JsonResponse
    {
        return response()->json([
            'data' => $request->user()->runnerProfile,
        ]);
    }

    /** PUT /api/profile — simpan hasil onboarding. */
    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'track' => ['required', Rule::in(RunnerProfile::TRACKS)],
            'level' => ['required', Rule::in(RunnerProfile::LEVELS)],
            'sessions_per_week' => ['required', 'integer', 'between:2,6'],
            'recovery_cleared' => ['required_if:track,recovery', 'nullable', 'boolean'],
        ]);

        // Jalur selain Recovery tidak memakai recovery_cleared.
        if ($validated['track'] !== 'recovery') {
            $validated['recovery_cleared'] = null;
        }

        $profile = $request->user()->runnerProfile()->firstOrNew();
        $profile->fill($validated);
        $profile->onboarded_at ??= now();
        $profile->save();

        return response()->json([
            'message' => 'Profil tersimpan.',
            'data' => $profile,
        ]);
    }
}
