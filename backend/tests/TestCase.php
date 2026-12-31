<?php

namespace Tests;

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use LogicException;

abstract class TestCase extends BaseTestCase
{
    public function createApplication(): Application
    {
        $app = parent::createApplication();
        $config = $app['config'];

        // RefreshDatabase dapat menghapus seluruh skema. Tolak konfigurasi lab
        // yang tersisa di cache sebelum PHPUnit menjalankan trait database.
        if (! $app->environment('testing')
            || $config->get('database.default') !== 'sqlite'
            || $config->get('database.connections.sqlite.database') !== ':memory:'
            || $config->get('database.connections.sqlite.url')) {
            throw new LogicException('Tes membutuhkan SQLite :memory: tanpa URL eksternal. Periksa cache konfigurasi lokal.');
        }

        // Hanya berlaku selama proses pengujian, termasuk saat checkout tanpa file lingkungan.
        $config->set('app.key', 'base64:'.base64_encode(random_bytes(32)));

        return $app;
    }
}
