<?php

namespace Tests\Feature;

use App\Models\PlanSession;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ActivityContractTest extends TestCase
{
    use RefreshDatabase;

    private function createSession(User $runner): PlanSession
    {
        $plan = $runner->trainingPlans()->create([
            'track' => 'health', 'level' => 'pemula', 'start_date' => today(), 'weeks' => 4,
        ]);

        return $plan->sessions()->create([
            'scheduled_date' => today(), 'type' => 'easy', 'intensity' => 'low',
            'target_distance_km' => 2, 'target_duration_min' => 20,
        ]);
    }

    public function test_sesi_pelari_lain_tetap_utuh_saat_dicatat_atau_dilewati(): void
    {
        $session = $this->createSession(User::factory()->create());
        $runner = User::factory()->create();
        Sanctum::actingAs($runner);

        $this->patchJson("/api/sessions/{$session->id}", ['status' => 'skipped'])->assertNotFound();
        $this->postJson('/api/runs', [
            'plan_session_id' => $session->id, 'run_date' => today()->toDateString(),
            'distance_km' => 2, 'duration_min' => 20, 'rpe' => 5,
        ])->assertUnprocessable()->assertJsonValidationErrors('plan_session_id');

        $this->assertSame('planned', $session->fresh()->status);
        $this->assertSame(0, $runner->runLogs()->count());
        $this->assertSame(0, $runner->adaptationEvents()->count());
    }

    public function test_batas_checkin_dan_satu_entri_per_hari_berlaku_per_pengguna(): void
    {
        $runner = User::factory()->create();
        $session = $this->createSession($runner);
        Sanctum::actingAs($runner);
        $payload = ['sleep_hours' => 8, 'fatigue' => 1, 'pain' => 5, 'available_minutes' => 600];

        $this->postJson('/api/checkins', array_replace($payload, [
            'available_minutes' => 601, 'pain' => 11, 'fatigue' => 6,
        ]))->assertUnprocessable()->assertJsonValidationErrors(['available_minutes', 'pain', 'fatigue']);

        $this->postJson('/api/checkins', $payload)->assertCreated()
            ->assertJsonPath('data.available_minutes', 600)
            ->assertJsonPath('adaptation.rule_code', 'R1');
        $this->postJson('/api/checkins', $payload)->assertUnprocessable();
        $this->assertSame(1, $runner->dailyCheckins()->count());
        $this->assertSame(1, $runner->adaptationEvents()->count());
        $this->assertSame('rest', $session->fresh()->type);

        Sanctum::actingAs(User::factory()->create());
        $this->getJson('/api/checkins/today')->assertOk()->assertJsonPath('data', null);
        $this->getJson('/api/adaptations')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/dashboard')->assertOk()
            ->assertJsonPath('data.checkin_today', false)
            ->assertJsonPath('data.last_adaptation', null);
        $this->postJson('/api/checkins', $payload)->assertCreated();
    }

    public function test_catatan_lari_memakai_sesi_terbuka_sekali_dan_menolak_rpe_invalid(): void
    {
        $runner = User::factory()->create();
        $session = $this->createSession($runner);
        Sanctum::actingAs($runner);
        $run = [
            'run_date' => today()->toDateString(), 'distance_km' => 2, 'duration_min' => 20, 'rpe' => 10,
        ];

        foreach ([0, 11] as $rpe) {
            $this->postJson('/api/runs', array_replace($run, ['rpe' => $rpe]))
                ->assertUnprocessable()->assertJsonValidationErrors('rpe');
        }

        $this->assertSame('planned', $session->fresh()->status);
        $this->postJson('/api/runs', $run)->assertCreated()
            ->assertJsonPath('data.plan_session_id', $session->id);
        $this->postJson('/api/runs', $run + ['plan_session_id' => $session->id])->assertUnprocessable();
        $this->patchJson("/api/sessions/{$session->id}", ['status' => 'skipped'])->assertUnprocessable();
        $this->assertSame('done', $session->fresh()->status);
        $this->getJson('/api/runs')->assertOk()->assertJsonCount(1, 'data');
    }
}
