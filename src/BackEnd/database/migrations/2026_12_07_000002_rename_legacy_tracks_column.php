<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('playlists', 'itunes_tracks') && !Schema::hasColumn('playlists', 'external_tracks')) {
            Schema::table('playlists', function (Blueprint $table) {
                $table->renameColumn('itunes_tracks', 'external_tracks');
            });
        } elseif (!Schema::hasColumn('playlists', 'external_tracks')) {
            Schema::table('playlists', function (Blueprint $table) {
                $table->json('external_tracks')->nullable();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('playlists', 'external_tracks')) {
            Schema::table('playlists', function (Blueprint $table) {
                $table->renameColumn('external_tracks', 'itunes_tracks');
            });
        }
    }
};
