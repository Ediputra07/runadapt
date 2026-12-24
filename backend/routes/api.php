<?php

use App\Http\Controllers\AdaptationController;
use App\Http\Controllers\CheckinController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\RunController;
use App\Http\Controllers\SessionController;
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
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:register');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');
});

// Butuh token: header Authorization: Bearer <token>
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::get('profile', [ProfileController::class, 'show']);
    Route::put('profile', [ProfileController::class, 'update']);
    Route::post('plans', [PlanController::class, 'store']);
    Route::get('plans/current', [PlanController::class, 'current']);
    Route::get('runs', [RunController::class, 'index']);
    Route::post('runs', [RunController::class, 'store']);
    Route::get('checkins/today', [CheckinController::class, 'today']);
    Route::post('checkins', [CheckinController::class, 'store']);
    Route::get('checkins', [CheckinController::class, 'index']);
    Route::patch('sessions/{id}', [SessionController::class, 'update'])->whereNumber('id');
    Route::get('adaptations', [AdaptationController::class, 'index']);
    Route::get('dashboard', [DashboardController::class, 'show']);
});
