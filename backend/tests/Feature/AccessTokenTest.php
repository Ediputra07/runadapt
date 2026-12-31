<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AccessTokenTest extends TestCase
{
    use RefreshDatabase;

    public function test_private_endpoints_reject_anonymous_requests(): void
    {
        $this->getJson('/api/me')->assertUnauthorized();
        $this->postJson('/api/auth/logout')->assertUnauthorized();
    }

    public function test_logout_revokes_only_the_current_device_token(): void
    {
        $runner = User::factory()->create();
        $phone = $runner->createToken('phone')->plainTextToken;
        $laptop = $runner->createToken('laptop')->plainTextToken;

        $this->withToken($phone)->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('user.id', $runner->id)
            ->assertJsonMissingPath('user.password')
            ->assertJsonMissingPath('user.remember_token');

        // Sanctum menyimpan pengguna di guard selama satu request Laravel.
        $this->app['auth']->forgetGuards();
        $this->withToken($phone)->postJson('/api/auth/logout')->assertOk();

        $this->app['auth']->forgetGuards();
        $this->withToken($phone)->getJson('/api/me')->assertUnauthorized();

        $this->app['auth']->forgetGuards();
        $this->withToken($laptop)->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('user.id', $runner->id);
    }
}
