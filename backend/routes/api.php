<?php

use App\Http\Controllers\DailyCheckinController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PlanController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

// Status instance dan database (dipakai untuk uji load balancing)
Route::get('/health', function () {
    try {
        DB::select('select 1');
        $db = 'ok';
    } catch (\Throwable $e) {
        $db = 'error';
    }

    return response()->json([
        'status'   => 'ok',
        'instance' => gethostname(),
        'database' => $db,
        'time'     => now()->toIso8601String(),
    ]);
});

// Autentikasi (tanpa token)
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:6,1');
});

// Butuh token: header Authorization: Bearer <token>
Route::middleware('auth:sanctum')->group(function () {
    Route::get('checkins', [DailyCheckinController::class, 'index']);
    Route::post('checkins', [DailyCheckinController::class, 'store']);
    Route::get('checkins/{checkin}', [DailyCheckinController::class, 'show']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::get('profile', [ProfileController::class, 'show']);
    Route::put('profile', [ProfileController::class, 'update']);
    Route::post('plans', [PlanController::class, 'store']);
    Route::get('plans/current', [PlanController::class, 'current']);
});
