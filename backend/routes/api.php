<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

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
