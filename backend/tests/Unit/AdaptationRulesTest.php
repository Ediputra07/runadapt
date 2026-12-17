<?php

namespace Tests\Unit;

use App\Services\AdaptationRules;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

/**
 * Uji aturan R1–R4 tanpa database: php artisan test --testsuite=Unit
 * Kasus akan ditambah dari skenario Jihar (docs/qa/skenario-adaptasi.md).
 */
class AdaptationRulesTest extends TestCase
{
    private const BASE = [
        'track' => 'health', 'pain_today' => null, 'fatigue_recent' => [], 'rpe_recent' => [],
        'skipped_this_week' => 0, 'last_resolved' => [], 'latest_pain' => null, 'blocked' => [],
    ];

    private static function done(int $rpe): array
    {
        return ['status' => 'done', 'rpe' => $rpe];
    }

    public static function cases(): array
    {
        $d = fn (int $rpe) => self::done($rpe);

        return [
            'R1 nyeri 5' => [['pain_today' => 5], 'R1'],
            'R1 nyeri 3 jalur health tidak memicu' => [['pain_today' => 3], null],
            'R1 nyeri 3 jalur recovery memicu' => [['track' => 'recovery', 'pain_today' => 3], 'R1'],
            'R2 RPE 8 dan 9' => [['rpe_recent' => [9, 8]], 'R2'],
            'R2 RPE 8 dan 7 tidak memicu' => [['rpe_recent' => [8, 7]], null],
            'R2 satu lari saja tidak memicu' => [['rpe_recent' => [9]], null],
            'R2 fatigue 4 dua hari' => [['fatigue_recent' => [4, 4]], 'R2'],
            'R2 fatigue 4 hanya hari ini tidak memicu' => [['fatigue_recent' => [4]], null],
            'R4 dua sesi terlewat' => [['skipped_this_week' => 2], 'R4'],
            'R4 satu sesi terlewat tidak memicu' => [['skipped_this_week' => 1], null],
            'R3 tiga sesi lancar' => [['last_resolved' => [$d(5), $d(6), $d(4)]], 'R3'],
            'R3 ada RPE 7 tidak memicu' => [['last_resolved' => [$d(5), $d(7), $d(4)]], null],
            'R3 ada sesi terlewat tidak memicu' => [['last_resolved' => [$d(5), ['status' => 'skipped', 'rpe' => null], $d(4)]], null],
            'R3 masih ada nyeri tidak memicu' => [['last_resolved' => [$d(5), $d(5), $d(5)], 'latest_pain' => 1], null],
            'R3 baru dua sesi tidak memicu' => [['last_resolved' => [$d(5), $d(5)]], null],
            'prioritas R1 di atas R3' => [['pain_today' => 6, 'last_resolved' => [$d(5), $d(5), $d(5)]], 'R1'],
            'prioritas R2 di atas R4' => [['rpe_recent' => [8, 8], 'skipped_this_week' => 3], 'R2'],
            'prioritas R4 di atas R3' => [['skipped_this_week' => 2, 'last_resolved' => [$d(5), $d(5), $d(5)]], 'R4'],
            'R1 sudah diterapkan hari ini: tidak ada aksi' => [['pain_today' => 5, 'rpe_recent' => [9, 9], 'blocked' => ['R1' => true]], null],
            'R3 sudah diterapkan minggu ini: tidak ada aksi' => [['last_resolved' => [$d(5), $d(5), $d(5)], 'blocked' => ['R3' => true]], null],
        ];
    }

    #[DataProvider('cases')]
    public function test_aturan(array $context, ?string $expected): void
    {
        $decision = (new AdaptationRules)->evaluate(array_merge(self::BASE, $context));

        $this->assertSame($expected, $decision['rule'] ?? null);
        if ($decision) {
            $this->assertNotEmpty($decision['reason']);
        }
    }
}
