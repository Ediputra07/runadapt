<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Data awal untuk pengujian dan demo.
     * Aman dijalankan berulang (tidak membuat data ganda).
     */
    public function run(): void
    {
        // Akun demo (dipakai koleksi Postman dan halaman uji).
        $demo = User::updateOrCreate(
            ['email' => 'edi@test.com'],
            ['name' => 'Edi (demo)', 'password' => Hash::make('rahasia123')]
        );

        $demo->runnerProfile()->updateOrCreate([], [
            'track' => 'health',
            'level' => 'pemula',
            'sessions_per_week' => 3,
            'recovery_cleared' => null,
            'onboarded_at' => now(),
        ]);

        // Akun admin untuk pengujian peran (role diisi langsung, bukan lewat mass assignment).
        $admin = User::updateOrCreate(
            ['email' => 'admin@test.com'],
            ['name' => 'Admin (demo)', 'password' => Hash::make('rahasia123')]
        );
        $admin->forceFill(['role' => 'admin'])->save();
    }
}
