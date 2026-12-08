<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\EmailVerificationController;
use App\Http\Controllers\ArtistaController;
use App\Http\Controllers\AlbumController;
use App\Http\Controllers\MusicaController;
use App\Http\Controllers\PlaylistController;
use App\Http\Controllers\DeezerController;
use App\Http\Controllers\ProfileController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::get('/email/verify/{id}/{hash}', [EmailVerificationController::class, 'verify'])
    ->middleware('signed')
    ->name('verification.verify');
Route::post('/email/verification-notification', [AuthController::class, 'resendVerification'])
    ->middleware('throttle:6,1');
Route::post('/email/verify-code', [AuthController::class, 'verifyEmailCode'])
    ->middleware('throttle:10,1');

Route::get('/deezer/buscar', [DeezerController::class, 'search']);
Route::get('/deezer/destaques', [DeezerController::class, 'featured']);
Route::post('/deezer/cache', [DeezerController::class, 'cacheBrowserResults'])->middleware('throttle:30,1');

Route::get('/artistas', [ArtistaController::class, 'index']);
Route::get('/artistas/{id}', [ArtistaController::class, 'show']);

Route::get('/albuns', [AlbumController::class, 'index']);
Route::get('/albuns/{id}', [AlbumController::class, 'show']);

Route::get('/musicas', [MusicaController::class, 'index']);
Route::get('/musicas/{id}', [MusicaController::class, 'show']);

Route::middleware(['auth:sanctum', 'verified'])->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/profile/photo', [ProfileController::class, 'updatePhoto']);
    Route::get('/liked-tracks', [\App\Http\Controllers\LikedTrackController::class, 'index']);
    Route::post('/liked-tracks', [\App\Http\Controllers\LikedTrackController::class, 'store']);
    Route::delete('/liked-tracks/{trackId}', [\App\Http\Controllers\LikedTrackController::class, 'destroy']);

    Route::post('/artistas', [ArtistaController::class, 'store']);
    Route::put('/artistas/{id}', [ArtistaController::class, 'update']);
    Route::delete('/artistas/{id}', [ArtistaController::class, 'destroy']);

    Route::post('/albuns', [AlbumController::class, 'store']);
    Route::put('/albuns/{id}', [AlbumController::class, 'update']);
    Route::delete('/albuns/{id}', [AlbumController::class, 'destroy']);

    Route::post('/musicas', [MusicaController::class, 'store']);
    Route::put('/musicas/{id}', [MusicaController::class, 'update']);
    Route::delete('/musicas/{id}', [MusicaController::class, 'destroy']);
    Route::patch('/musicas/{id}/restaurar', [MusicaController::class, 'restore']);

    Route::get('/playlists', [PlaylistController::class, 'index']);
    Route::post('/playlists', [PlaylistController::class, 'store']);
    Route::get('/playlists/{id}', [PlaylistController::class, 'show']);
    Route::put('/playlists/{id}', [PlaylistController::class, 'update']);
    Route::delete('/playlists/{id}', [PlaylistController::class, 'destroy']);
    Route::patch('/playlists/{id}/restaurar', [PlaylistController::class, 'restore']);

    Route::post('/playlists/{id}/musicas', [PlaylistController::class, 'addSong']);
    Route::delete('/playlists/{id}/musicas/{songId}', [PlaylistController::class, 'removeSong']);
    Route::post('/playlists/{id}/external-tracks', [PlaylistController::class, 'addExternalTrack']);
    Route::delete('/playlists/{id}/external-tracks/{trackId}', [PlaylistController::class, 'removeExternalTrack']);
});
