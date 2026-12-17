<?php

/*
| Ambang aturan adaptasi R1–R4.
| ⚠️ PLACEHOLDER dari draf MVP bagian 3. Ganti setelah Jihar menetapkan sumbernya (SRS TBD-04).
*/

return [
    'r1_pain' => 4,            // nyeri check-in hari ini >= nilai ini memicu R1
    'r1_pain_recovery' => 3,   // ambang khusus jalur Recovery
    'r2_rpe' => 8,             // RPE >= nilai ini pada 2 lari terakhir memicu R2
    'r2_fatigue' => 4,         // fatigue >= nilai ini 2 hari berturut-turut memicu R2
    'r2_deload_factor' => 0.8, // target sesi berikutnya x 0.8 (turun 20%)
    'r3_streak' => 3,          // jumlah sesi done berturut-turut untuk R3
    'r3_max_rpe' => 6,         // RPE maksimum tiap sesi pada streak R3
    'r3_progress_factor' => 1.1, // target minggu depan = minggu ini x 1.1 (naik 10%)
    'r4_skipped' => 2,         // sesi skipped dalam minggu berjalan untuk memicu R4
];
