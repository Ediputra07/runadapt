<?php

namespace App\Services;

/**
 * Keputusan aturan adaptasi R1–R4. Murni (tanpa database), supaya mudah diuji.
 *
 * Urutan prioritas: R1 -> R2 -> R4 -> R3. Hanya satu aturan per evaluasi.
 * Jika aturan dengan prioritas tertinggi yang terpenuhi sudah pernah diterapkan
 * dalam jendelanya (R1/R2: hari yang sama, R3/R4: minggu rencana yang sama),
 * tidak ada aksi baru. Ini mencegah aksi berulang dan mencegah "progress" saat masih nyeri.
 */
class AdaptationRules
{
    private array $t;

    public function __construct(array $thresholds = [])
    {
        $this->t = array_merge([
            'r1_pain' => 4,
            'r1_pain_recovery' => 3,
            'r2_rpe' => 8,
            'r2_fatigue' => 4,
            'r2_deload_factor' => 0.8,
            'r3_streak' => 3,
            'r3_max_rpe' => 6,
            'r3_progress_factor' => 1.1,
            'r4_skipped' => 2,
        ], $thresholds);
    }

    public function threshold(string $key): float|int
    {
        return $this->t[$key];
    }

    /**
     * @param  array{
     *   track: string,
     *   pain_today: ?int,
     *   fatigue_recent: int[],
     *   rpe_recent: int[],
     *   skipped_this_week: int,
     *   last_resolved: array<int, array{status: string, rpe: ?int}>,
     *   latest_pain: ?int,
     *   blocked: array<string, bool>
     * }  $c
     * @return ?array{rule: string, action: string, reason: string}
     */
    public function evaluate(array $c): ?array
    {
        foreach (['R1', 'R2', 'R4', 'R3'] as $rule) {
            $decision = $this->{'check'.$rule}($c);
            if ($decision === null) {
                continue;
            }

            return ($c['blocked'][$rule] ?? false) ? null : $decision;
        }

        return null;
    }

    private function checkR1(array $c): ?array
    {
        $limit = $c['track'] === 'recovery' ? $this->t['r1_pain_recovery'] : $this->t['r1_pain'];
        $pain = $c['pain_today'];

        if ($pain === null || $pain < $limit) {
            return null;
        }

        return [
            'rule' => 'R1',
            'action' => 'rest',
            'reason' => "Kamu melaporkan nyeri {$pain}/10 hari ini. Sesi berikutnya diganti istirahat. "
                .'Jika nyeri berlanjut, hentikan latihan dan konsultasikan ke tenaga kesehatan.',
        ];
    }

    private function checkR2(array $c): ?array
    {
        $rpe = array_slice($c['rpe_recent'], 0, 2);
        $fatigue = array_slice($c['fatigue_recent'], 0, 2);
        $pct = (int) round((1 - $this->t['r2_deload_factor']) * 100);

        if (count($rpe) === 2 && min($rpe) >= $this->t['r2_rpe']) {
            $detail = "usaha (RPE) {$rpe[1]} dan {$rpe[0]} pada dua lari terakhir";
        } elseif (count($fatigue) === 2 && min($fatigue) >= $this->t['r2_fatigue']) {
            $detail = "kelelahan {$fatigue[1]}/5 dan {$fatigue[0]}/5 dua hari berturut-turut";
        } else {
            return null;
        }

        return [
            'rule' => 'R2',
            'action' => 'deload',
            'reason' => "Tanda kelelahan: {$detail}. Target sesi berikutnya diturunkan {$pct}%.",
        ];
    }

    private function checkR4(array $c): ?array
    {
        $n = $c['skipped_this_week'];

        if ($n < $this->t['r4_skipped']) {
            return null;
        }

        return [
            'rule' => 'R4',
            'action' => 'hold',
            'reason' => "{$n} sesi terlewat minggu ini. Target minggu depan disamakan dengan minggu ini.",
        ];
    }

    private function checkR3(array $c): ?array
    {
        $n = $this->t['r3_streak'];
        $streak = array_slice($c['last_resolved'], 0, $n);

        if (count($streak) < $n) {
            return null;
        }
        foreach ($streak as $s) {
            if ($s['status'] !== 'done' || $s['rpe'] === null || $s['rpe'] > $this->t['r3_max_rpe']) {
                return null;
            }
        }
        if ($c['latest_pain'] !== null && $c['latest_pain'] > 0) {
            return null;
        }

        $pct = (int) round(($this->t['r3_progress_factor'] - 1) * 100);

        return [
            'rule' => 'R3',
            'action' => 'progress',
            'reason' => "{$n} sesi terakhir selesai dengan usaha ringan dan tanpa nyeri. Target minggu depan dinaikkan {$pct}%.",
        ];
    }
}
