<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdaptationController extends Controller
{
    /** GET /api/adaptations — riwayat keputusan adaptasi, terbaru dulu. */
    public function index(Request $request): JsonResponse
    {
        return response()->json([
            'data' => $request->user()->adaptationEvents()->latest('id')->limit(100)->get(),
        ]);
    }
}
