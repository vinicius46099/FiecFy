<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class DeezerControllerTest extends TestCase
{
    public function test_search_results_are_normalized_for_the_frontend(): void
    {
        Http::fake([
            'api.deezer.com/search/track*' => Http::response([
                'data' => [[
                    'id' => 987,
                    'title' => 'Faixa Deezer de teste',
                    'link' => 'https://www.deezer.com/track/987',
                    'preview' => 'https://cdn-preview.example.test/987.mp3',
                    'duration' => 201,
                    'artist' => ['name' => 'Artista de teste'],
                    'album' => [
                        'title' => 'Álbum de teste',
                        'cover_medium' => 'https://cdn.example.test/cover.jpg',
                    ],
                ]],
                'total' => 1,
            ]),
        ]);

        $this->getJson('/api/deezer/buscar?q=teste')
            ->assertOk()
            ->assertJsonPath('data.0.id', 'deezer-987')
            ->assertJsonPath('data.0.title', 'Faixa Deezer de teste')
            ->assertJsonPath('data.0.artist', 'Artista de teste')
            ->assertJsonPath('data.0.cover', 'https://cdn.example.test/cover.jpg')
            ->assertJsonPath('data.0.audioUrl', 'https://cdn-preview.example.test/987.mp3')
            ->assertJsonPath('data.0.duration', 201)
            ->assertJsonPath('data.0.source', 'Deezer')
            ->assertJsonPath('data.0.link', 'https://www.deezer.com/track/987');

        Http::assertSent(function ($request) {
            return str_starts_with($request->url(), 'https://api.deezer.com/search/track?')
                && $request['q'] === 'teste'
                && (int) $request['limit'] === 16;
        });
    }

    public function test_search_requires_a_query(): void
    {
        $this->getJson('/api/deezer/buscar')->assertUnprocessable();
    }

    public function test_featured_tracks_are_normalized_for_the_frontend(): void
    {
        Http::fake([
            'api.deezer.com/chart/0/tracks*' => Http::response([
                'data' => [[
                    'id' => 456,
                    'title' => 'Faixa em destaque',
                    'link' => 'https://www.deezer.com/track/456',
                    'preview' => 'https://cdn-preview.example.test/456.mp3',
                    'duration' => 180,
                    'artist' => ['name' => 'Artista Deezer'],
                    'album' => ['title' => 'Álbum Deezer', 'cover_medium' => 'https://cdn.example.test/deezer.jpg'],
                ]],
            ]),
        ]);

        $this->getJson('/api/deezer/destaques')
            ->assertOk()
            ->assertJsonPath('data.0.id', 'deezer-456')
            ->assertJsonPath('data.0.title', 'Faixa em destaque')
            ->assertJsonPath('data.0.source', 'Deezer');
    }
}
