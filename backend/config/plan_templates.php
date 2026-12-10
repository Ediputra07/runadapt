<?php

/*
|--------------------------------------------------------------------------
| Template rencana latihan RunAdapt
|--------------------------------------------------------------------------
|
| ⚠️  SEMUA ANGKA DI FILE INI ADALAH PLACEHOLDER (nilai sementara).
|     Wajib divalidasi oleh Jihar / sumber kepelatihan lari (SRS A-05)
|     sebelum dipakai untuk video atau laporan.
|
| Struktur:
|   tracks.<jalur>.<level>.sessions  = daftar sesi satu minggu, URUT PRIORITAS.
|       Bila sessions_per_week = 3, diambil 3 sesi pertama, dst. (2–6).
|   weekly_increase                  = kenaikan target per minggu (0.05 = 5%).
|   weeks                            = panjang rencana default.
|
| Setiap sesi:
|   type      : easy | interval | long | recovery
|   duration  : target durasi (menit)
|   distance  : target jarak (km), boleh null
|   intensity : low | moderate | high
|
| Hari istirahat tidak ditulis; hari tanpa sesi = istirahat.
*/

return [

    'weeks' => 4,

    'weekly_increase' => 0.05,

    'tracks' => [

        // Kembali lari setelah cedera/jeda panjang: lari-jalan, intensitas rendah.
        'recovery' => [
            'pemula' => ['sessions' => [
                ['type' => 'recovery', 'duration' => 15, 'distance' => null, 'intensity' => 'low'],
                ['type' => 'recovery', 'duration' => 15, 'distance' => null, 'intensity' => 'low'],
                ['type' => 'easy',     'duration' => 20, 'distance' => null, 'intensity' => 'low'],
                ['type' => 'recovery', 'duration' => 15, 'distance' => null, 'intensity' => 'low'],
                ['type' => 'easy',     'duration' => 20, 'distance' => null, 'intensity' => 'low'],
                ['type' => 'recovery', 'duration' => 15, 'distance' => null, 'intensity' => 'low'],
            ]],
            'menengah' => ['sessions' => [
                ['type' => 'easy',     'duration' => 20, 'distance' => null, 'intensity' => 'low'],
                ['type' => 'recovery', 'duration' => 20, 'distance' => null, 'intensity' => 'low'],
                ['type' => 'easy',     'duration' => 25, 'distance' => null, 'intensity' => 'low'],
                ['type' => 'recovery', 'duration' => 20, 'distance' => null, 'intensity' => 'low'],
                ['type' => 'easy',     'duration' => 25, 'distance' => null, 'intensity' => 'low'],
                ['type' => 'recovery', 'duration' => 20, 'distance' => null, 'intensity' => 'low'],
            ]],
            'lanjut' => ['sessions' => [
                ['type' => 'easy',     'duration' => 30, 'distance' => null, 'intensity' => 'low'],
                ['type' => 'recovery', 'duration' => 20, 'distance' => null, 'intensity' => 'low'],
                ['type' => 'long',     'duration' => 40, 'distance' => null, 'intensity' => 'low'],
                ['type' => 'easy',     'duration' => 30, 'distance' => null, 'intensity' => 'low'],
                ['type' => 'recovery', 'duration' => 20, 'distance' => null, 'intensity' => 'low'],
                ['type' => 'easy',     'duration' => 30, 'distance' => null, 'intensity' => 'low'],
            ]],
        ],

        // Kebugaran umum: dominan lari santai.
        'health' => [
            'pemula' => ['sessions' => [
                ['type' => 'easy',     'duration' => 20, 'distance' => 2.0, 'intensity' => 'low'],
                ['type' => 'easy',     'duration' => 20, 'distance' => 2.0, 'intensity' => 'low'],
                ['type' => 'long',     'duration' => 30, 'distance' => 3.0, 'intensity' => 'low'],
                ['type' => 'recovery', 'duration' => 15, 'distance' => 1.5, 'intensity' => 'low'],
                ['type' => 'easy',     'duration' => 20, 'distance' => 2.0, 'intensity' => 'low'],
                ['type' => 'recovery', 'duration' => 15, 'distance' => 1.5, 'intensity' => 'low'],
            ]],
            'menengah' => ['sessions' => [
                ['type' => 'easy',     'duration' => 30, 'distance' => 4.0, 'intensity' => 'low'],
                ['type' => 'interval', 'duration' => 30, 'distance' => 4.0, 'intensity' => 'moderate'],
                ['type' => 'long',     'duration' => 45, 'distance' => 6.0, 'intensity' => 'low'],
                ['type' => 'easy',     'duration' => 30, 'distance' => 4.0, 'intensity' => 'low'],
                ['type' => 'recovery', 'duration' => 20, 'distance' => 2.5, 'intensity' => 'low'],
                ['type' => 'easy',     'duration' => 30, 'distance' => 4.0, 'intensity' => 'low'],
            ]],
            'lanjut' => ['sessions' => [
                ['type' => 'easy',     'duration' => 40, 'distance' => 6.0, 'intensity' => 'low'],
                ['type' => 'interval', 'duration' => 40, 'distance' => 6.0, 'intensity' => 'high'],
                ['type' => 'long',     'duration' => 60, 'distance' => 9.0, 'intensity' => 'low'],
                ['type' => 'easy',     'duration' => 40, 'distance' => 6.0, 'intensity' => 'low'],
                ['type' => 'recovery', 'duration' => 25, 'distance' => 3.5, 'intensity' => 'low'],
                ['type' => 'easy',     'duration' => 40, 'distance' => 6.0, 'intensity' => 'moderate'],
            ]],
        ],

        // Persiapan lomba: ada sesi interval dan long run.
        'kompetisi' => [
            'pemula' => ['sessions' => [
                ['type' => 'easy',     'duration' => 30, 'distance' => 4.0,  'intensity' => 'low'],
                ['type' => 'interval', 'duration' => 30, 'distance' => 4.0,  'intensity' => 'high'],
                ['type' => 'long',     'duration' => 45, 'distance' => 6.0,  'intensity' => 'low'],
                ['type' => 'easy',     'duration' => 30, 'distance' => 4.0,  'intensity' => 'low'],
                ['type' => 'recovery', 'duration' => 20, 'distance' => 2.5,  'intensity' => 'low'],
                ['type' => 'easy',     'duration' => 30, 'distance' => 4.0,  'intensity' => 'moderate'],
            ]],
            'menengah' => ['sessions' => [
                ['type' => 'easy',     'duration' => 40, 'distance' => 6.0,  'intensity' => 'low'],
                ['type' => 'interval', 'duration' => 45, 'distance' => 7.0,  'intensity' => 'high'],
                ['type' => 'long',     'duration' => 70, 'distance' => 11.0, 'intensity' => 'low'],
                ['type' => 'easy',     'duration' => 40, 'distance' => 6.0,  'intensity' => 'moderate'],
                ['type' => 'recovery', 'duration' => 25, 'distance' => 3.5,  'intensity' => 'low'],
                ['type' => 'interval', 'duration' => 40, 'distance' => 6.0,  'intensity' => 'high'],
            ]],
            'lanjut' => ['sessions' => [
                ['type' => 'easy',     'duration' => 50, 'distance' => 8.0,  'intensity' => 'low'],
                ['type' => 'interval', 'duration' => 55, 'distance' => 9.0,  'intensity' => 'high'],
                ['type' => 'long',     'duration' => 90, 'distance' => 15.0, 'intensity' => 'low'],
                ['type' => 'easy',     'duration' => 50, 'distance' => 8.0,  'intensity' => 'moderate'],
                ['type' => 'interval', 'duration' => 50, 'distance' => 8.0,  'intensity' => 'high'],
                ['type' => 'recovery', 'duration' => 30, 'distance' => 4.5,  'intensity' => 'low'],
            ]],
        ],
    ],
];
