<?php

/*
 * CORS: izinkan SPA (frontend di VM lain) memanggil API ini.
 * Asal (origin) yang diizinkan diatur lewat .env, dipisah koma, contoh:
 *   CORS_ALLOWED_ORIGINS=http://192.168.56.102,http://localhost:5173
 */

return [

    'paths' => ['api/*'],

    'allowed_methods' => ['*'],

    'allowed_origins' => array_filter(array_map(
        'trim',
        explode(',', env('CORS_ALLOWED_ORIGINS', 'http://localhost:5173'))
    )),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    // Autentikasi memakai token Bearer, bukan cookie
    'supports_credentials' => false,

];
