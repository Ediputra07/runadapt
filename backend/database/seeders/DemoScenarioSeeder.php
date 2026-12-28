<?php

namespace Database\Seeders;

use App\Models\PlanSession;
use App\Models\TrainingPlan;
use App\Models\User;
use App\Services\PlanBuilder;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use RuntimeException;

/**
 * Satu aksi per akun (docs/qa/skenario-adaptasi.md), setelah login:
 * demo-r1@test.com — check-in nyeri 5, kelelahan 1 → rest.
 * demo-r2@test.com — catat lari sesi hari ini dengan RPE 8 → deload.
 * demo-r3@test.com — catat lari sesi hari ini dengan RPE 6 → progress.
 * demo-r4@test.com — lewati sesi hari ini → hold.
 */
class DemoScenarioSeeder extends Seeder
{
    public function run(PlanBuilder $builder): void
    {
        $password = $this->command->secret('Kata sandi akun demo', false);
        if (! is_string($password) || mb_strlen($password) < 8) {
            throw new RuntimeException('Masukkan minimal 8 karakter untuk akun demo.');
        }

        $today = Carbon::today();
        // Riwayat sesi sebelum hari ini, dari yang paling lama. Angka adalah RPE.
        $scenarios = ['r1' => [], 'r2' => [8], 'r3' => [5, 6], 'r4' => ['skipped']];

        DB::transaction(function () use ($builder, $today, $scenarios, $password) {
            foreach ($scenarios as $rule => $history) {
                $email = "demo-{$rule}@test.com";
                $name = 'Demo RunAdapt '.strtoupper($rule);
                $user = User::firstOrCreate(['email' => $email], [
                    'name' => $name,
                    'password' => $password,
                ]);

                // Jangan mengambil alih akun lain yang kebetulan menggunakan alamat demo.
                if ($user->isAdmin() || $user->name !== $name || ! Hash::check($password, $user->password)) {
                    throw new RuntimeException("Identitas akun {$email} tidak cocok. Seluruh perubahan dibatalkan.");
                }

                $user->adaptationEvents()->delete();
                $user->runLogs()->delete();
                $user->dailyCheckins()->delete();
                $user->trainingPlans()->delete(); // Sesi ikut terhapus lewat foreign key.

                $user->runnerProfile()->updateOrCreate([], [
                    'track' => 'health',
                    'level' => 'pemula',
                    'sessions_per_week' => 3,
                    'recovery_cleared' => null,
                    'onboarded_at' => $today,
                ]);
                foreach ([2, 1] as $daysAgo) {
                    $user->dailyCheckins()->create([
                        'checkin_date' => $today->copy()->subDays($daysAgo)->toDateString(),
                        'sleep_hours' => 8,
                        'fatigue' => 1,
                        'pain' => 0,
                        'available_minutes' => 45,
                    ]);
                }

                $this->preparePlan($builder, $user, $today, $history);
            }
        });
    }

    /** @param  list<int|'skipped'>  $history */
    private function preparePlan(PlanBuilder $builder, User $user, Carbon $today, array $history): void
    {
        // Jadwalkan sesi pertama yang belum diselesaikan tepat hari ini.
        $offset = PlanBuilder::DAY_OFFSETS[3][count($history)];
        $start = $today->copy()->subDays($offset)->toImmutable();
        $weeks = config('plan_templates.weeks');
        $sessions = $builder->build(
            config('plan_templates.tracks.health.pemula.sessions'),
            3,
            $start,
            $weeks,
            config('plan_templates.weekly_increase')
        );

        $plan = $user->trainingPlans()->create([
            'track' => 'health',
            'level' => 'pemula',
            'start_date' => $start->toDateString(),
            'weeks' => $weeks,
            'status' => TrainingPlan::STATUS_ACTIVE,
        ]);

        foreach ($history as $i => $entry) {
            $sessions[$i]['status'] = $entry === 'skipped' ? 'skipped' : 'done';
        }
        $now = now();
        PlanSession::insert(array_map(fn ($session) => $session + [
            'training_plan_id' => $plan->id,
            'created_at' => $now,
            'updated_at' => $now,
        ], $sessions));

        foreach ($plan->sessions()->where('status', 'done')->get() as $i => $session) {
            $user->runLogs()->create([
                'plan_session_id' => $session->id,
                'run_date' => $session->scheduled_date->toDateString(),
                'distance_km' => $session->target_distance_km,
                'duration_min' => $session->target_duration_min,
                'rpe' => $history[$i],
                'source' => 'manual',
            ]);
        }
    }
}
