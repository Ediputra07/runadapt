<?php

namespace App\Http\Controllers;

use App\Models\DailyCheckin;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DailyCheckinController extends Controller
{
    /**
     * Menampilkan riwayat check-in pengguna.
     */
    public function index(Request $request)
    {
        $checkins = $request->user()
            ->dailyCheckins()
            ->orderByDesc('checkin_date')
            ->paginate(15);

        return response()->json([
            'status' => 'success',
            'message' => 'Riwayat check-in berhasil diambil.',
            'data' => $checkins,
        ]);
    }

    /**
     * Menyimpan check-in harian.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'checkin_date' => [
                'required',
                'date_format:Y-m-d',
                'before_or_equal:today',
                function ($attribute, $value, $fail) use ($request) {
                    $exists = $request->user()
                        ->dailyCheckins()
                        ->whereDate('checkin_date', $value)
                        ->exists();

                    if ($exists) {
                        $fail('Anda sudah melakukan Daily Check-in pada tanggal tersebut.');
                    }
                },
            ],
            'sleep_hours' => [
                'required',
                'numeric',
                'between:0,24',
            ],
            'fatigue' => [
                'required',
                'integer',
                'between:1,5',
            ],
            'pain' => [
                'required',
                'integer',
                'between:0,10',
            ],
            'available_minutes' => [
                'required',
                'integer',
                'between:0,1440',
            ],
        ]);

        $checkin = $request->user()
            ->dailyCheckins()
            ->create($validated);

        return response()->json([
            'status' => 'success',
            'message' => 'Daily Check-in berhasil disimpan.',
            'data' => $checkin,
        ], 201);
    }

    /**
     * Menampilkan satu check-in.
     */
    public function show(Request $request, DailyCheckin $checkin)
    {
        if ($checkin->user_id !== $request->user()->id) {
            return response()->json([
                'status' => 'error',
                'message' => 'Check-in tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'data' => $checkin,
        ]);
    }
}
