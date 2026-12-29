<?php

namespace Tests\Feature;

use App\Models\PlanSession;
use App\Models\User;
use Database\Seeders\DemoScenarioSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;
use Tests\TestCase;

class DemoScenarioSeederTest extends TestCase
{
    use RefreshDatabase;

    private function prepareDemo(string $password): void
    {
        $this->artisan('db:seed', ['--class' => DemoScenarioSeeder::class])
            ->expectsQuestion('Kata sandi akun demo', $password)
            ->assertSuccessful();
    }

    public function test_setiap_akun_memicu_satu_adaptasi_dan_bisa_disiapkan_ulang_besok(): void
    {
        $this->travelTo(today()->setDate(2026, 12, 31)->setTime(12, 0));
        $other = User::factory()->create();
        $otherPlan = $other->trainingPlans()->create([
            'track' => 'health', 'level' => 'pemula', 'start_date' => today(), 'weeks' => 4,
        ]);
        $password = Str::random(24);
        $this->prepareDemo($password);

        $cases = [
            'R1' => ['rest', 0, [null]],
            'R2' => ['deload', 2, [24]],
            'R3' => ['progress', 3, [22, 22, 33]],
            'R4' => ['hold', 3, [20, 20, 30]],
        ];
        foreach ($cases as $rule => [$action, $first, $durations]) {
            $user = User::where('email', 'demo-'.strtolower($rule).'@test.com')->firstOrFail();
            $this->assertNotNull($user->runnerProfile->onboarded_at);
            $this->assertSame(0, $user->adaptationEvents()->count());
            $sessions = $user->activePlan->sessions;
            $session = $sessions->sole(fn ($s) => $s->scheduled_date->isToday());
            $this->assertSame('planned', $session->status);
            // Ganti akun seperti pada demo. Jangan pakai guard dari permintaan sebelumnya.
            $this->app['auth']->forgetGuards();
            $token = $this->postJson('/api/auth/login', [
                'email' => $user->email, 'password' => $password,
            ])->assertOk()->json('token');
            $this->withToken($token);

            DB::flushQueryLog();
            DB::enableQueryLog();
            $response = match ($rule) {
                'R1' => $this->postJson('/api/checkins', [
                    'sleep_hours' => 8, 'fatigue' => 1, 'pain' => 5, 'available_minutes' => 45,
                ])->assertCreated(),
                'R2', 'R3' => $this->postJson('/api/runs', [
                    'plan_session_id' => $session->id,
                    'run_date' => today()->toDateString(),
                    'distance_km' => $session->target_distance_km,
                    'duration_min' => $session->target_duration_min,
                    'rpe' => $rule === 'R2' ? 8 : 6,
                ])->assertCreated(),
                'R4' => $this->patchJson("/api/sessions/{$session->id}", ['status' => 'skipped'])->assertOk(),
            };

            DB::disableQueryLog();
            if (in_array($rule, ['R3', 'R4'], true)) {
                $writes = collect(DB::getQueryLog())->filter(
                    fn ($query) => preg_match('/^(insert into|update) ["`]?plan_sessions/i', $query['query'])
                        && str_contains($query['query'], 'target_duration_min')
                );
                $this->assertCount(1, $writes, "$rule harus menyimpan seluruh target dalam satu kueri.");
            }

            $response->assertJsonPath('adaptation.rule_code', $rule)
                ->assertJsonPath('adaptation.action', $action);
            $this->assertSame($rule, $user->adaptationEvents()->sole()->rule_code);
            $targets = $sessions->slice($first, count($durations))->values()->fresh();
            $this->assertSame($durations, $targets->pluck('target_duration_min')->all());
            $this->assertTrue($targets->every('status', 'adjusted'));
            if ($rule === 'R1') {
                $this->assertSame('rest', $targets->first()->type);
            }
        }

        $this->travel(1)->day();
        $this->prepareDemo($password);
        $this->assertDatabaseCount('users', 5);
        $this->assertDatabaseCount('runner_profiles', 4);
        $this->assertDatabaseCount('training_plans', 5);
        $this->assertDatabaseCount('plan_sessions', 4 * 3 * config('plan_templates.weeks'));
        $this->assertDatabaseCount('run_logs', 3);
        $this->assertDatabaseCount('daily_checkins', 8);
        $this->assertDatabaseCount('adaptation_events', 0);
        $this->assertDatabaseHas('training_plans', ['id' => $otherPlan->id, 'user_id' => $other->id]);
        $this->assertDatabaseMissing('daily_checkins', ['checkin_date' => today()->toDateString()]);
        $this->assertSame(4, PlanSession::whereDate('scheduled_date', today())->where('status', 'planned')->count());
    }

    public function test_benturan_alamat_demo_membatalkan_seluruh_transaksi(): void
    {
        $owner = User::factory()->create(['email' => 'demo-r4@test.com']);

        try {
            $this->prepareDemo(Str::random(24));
            $this->fail('Seeder seharusnya menolak akun yang bukan miliknya.');
        } catch (RuntimeException $e) {
            $this->assertStringContainsString('demo-r4@test.com', $e->getMessage());
        }

        $this->assertDatabaseCount('users', 1);
        $this->assertDatabaseHas('users', ['id' => $owner->id, 'name' => $owner->name]);
        $this->assertDatabaseCount('training_plans', 0);
    }
}
