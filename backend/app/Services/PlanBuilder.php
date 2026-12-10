<?php

namespace App\Services;

use DateTimeImmutable;
use InvalidArgumentException;

/**
 * Menyusun daftar sesi rencana latihan dari template.
 *
 * Kelas ini sengaja tidak bergantung pada Laravel atau database,
 * supaya logikanya mudah diuji terpisah.
 */
class PlanBuilder
{
    /**
     * Hari latihan dalam satu minggu, dihitung dari tanggal mulai (0 = hari mulai).
     * Hari yang tidak tercantum adalah hari istirahat.
     */
    public const DAY_OFFSETS = [
        2 => [0, 3],
        3 => [0, 2, 5],
        4 => [0, 2, 4, 6],
        5 => [0, 1, 3, 4, 6],
        6 => [0, 1, 2, 4, 5, 6],
    ];

    /**
     * @param  array  $templateSessions  daftar sesi satu minggu, urut prioritas (dari config)
     * @param  int  $sessionsPerWeek  2–6
     * @param  DateTimeImmutable  $startDate  tanggal sesi pertama
     * @param  int  $weeks  panjang rencana
     * @param  float  $weeklyIncrease  kenaikan target per minggu, mis. 0.05
     * @return array<int, array{scheduled_date:string,type:string,target_distance_km:?float,target_duration_min:int,intensity:string,status:string}>
     */
    public function build(
        array $templateSessions,
        int $sessionsPerWeek,
        DateTimeImmutable $startDate,
        int $weeks,
        float $weeklyIncrease
    ): array {
        if (! isset(self::DAY_OFFSETS[$sessionsPerWeek])) {
            throw new InvalidArgumentException('sessions_per_week harus 2 sampai 6.');
        }
        if (count($templateSessions) < $sessionsPerWeek) {
            throw new InvalidArgumentException('Template tidak punya cukup sesi.');
        }

        $weekly = $this->pickSessions($templateSessions, $sessionsPerWeek);
        $offsets = self::DAY_OFFSETS[$sessionsPerWeek];
        $result = [];

        for ($week = 0; $week < $weeks; $week++) {
            $factor = (1 + $weeklyIncrease) ** $week;

            foreach ($weekly as $i => $session) {
                $date = $startDate->modify('+'.($week * 7 + $offsets[$i]).' days');

                $result[] = [
                    'scheduled_date' => $date->format('Y-m-d'),
                    'type' => $session['type'],
                    'target_distance_km' => $session['distance'] === null
                        ? null
                        : round($session['distance'] * $factor, 1),
                    'target_duration_min' => (int) round($session['duration'] * $factor),
                    'intensity' => $session['intensity'],
                    'status' => 'planned',
                ];
            }
        }

        return $result;
    }

    /**
     * Ambil N sesi pertama, lalu pindahkan sesi "long" ke posisi terakhir
     * supaya lari panjang jatuh di akhir minggu.
     */
    private function pickSessions(array $templateSessions, int $n): array
    {
        $picked = array_slice(array_values($templateSessions), 0, $n);

        $long = array_values(array_filter($picked, fn ($s) => $s['type'] === 'long'));
        $others = array_values(array_filter($picked, fn ($s) => $s['type'] !== 'long'));

        return array_merge($others, $long);
    }
}
