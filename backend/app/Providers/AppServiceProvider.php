<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Batas percobaan dengan penghitung terpisah per route.
        // Sebelumnya throttle:6,1 dan throttle:10,1 berbagi satu penghitung per IP,
        // sehingga daftar + login beruntun cepat terkena 429.
        RateLimiter::for('login', function (Request $request) {
            // Per email + IP: menahan tebak sandi pada satu akun tanpa memblokir akun lain dari IP yang sama.
            return Limit::perMinute(6)->by(Str::lower((string) $request->input('email')).'|'.$request->ip());
        });

        RateLimiter::for('register', function (Request $request) {
            return Limit::perMinute(10)->by($request->ip());
        });
    }
}
