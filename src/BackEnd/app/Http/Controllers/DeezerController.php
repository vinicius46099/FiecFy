<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class DeezerController extends Controller
{
    public function search(Request $request)
    {
        $data = $request->validate([
            'q' => ['required', 'string', 'min:1', 'max:100'],
            'offset' => ['sometimes', 'integer', 'min:0', 'max:1000'],
        ]);

        return $this->fetchTracks($data['q'], (int) ($data['offset'] ?? 0));
    }

    public function featured(Request $request)
    {
        $data = $request->validate([
            'offset' => ['sometimes', 'integer', 'min:0', 'max:1000'],
        ]);

        return $this->fetchTracks('featured', (int) ($data['offset'] ?? 0), true);
    }

    public function cacheBrowserResults(Request $request)
    {
        $data = $request->validate([
            'q' => ['required', 'string', 'min:1', 'max:100'],
            'mode' => ['sometimes', 'in:search,featured'],
            'offset' => ['required', 'integer', 'min:0', 'max:1000'],
            'tracks' => ['required', 'array', 'max:16'],
            'tracks.*.id' => ['required', 'string', 'max:100'],
            'tracks.*.title' => ['required', 'string', 'max:255'],
            'tracks.*.artist' => ['required', 'string', 'max:255'],
            'tracks.*.cover' => ['nullable', 'url', 'max:2048'],
            'tracks.*.audioUrl' => ['nullable', 'url', 'max:2048'],
            'tracks.*.duration' => ['nullable', 'integer', 'min:0'],
            'tracks.*.album' => ['nullable', 'string', 'max:255'],
            'tracks.*.link' => ['required', 'url', 'max:2048'],
            'tracks.*.source' => ['required', 'in:Deezer'],
            'has_more' => ['required', 'boolean'],
        ]);

        Cache::put(
            $this->cacheKey($data['mode'] ?? 'search', $data['q'], (int) $data['offset']),
            ['data' => $data['tracks'], 'has_more' => $data['has_more']],
            now()->addMinutes(30),
        );

        return response()->json(['cached' => true], 202);
    }

    private function fetchTracks(string $term, int $offset, bool $featured = false)
    {
        $cacheKey = $this->cacheKey($featured ? 'featured' : 'search', $term, $offset);
        if (Cache::has($cacheKey)) {
            return response()->json(Cache::get($cacheKey));
        }

        try {
            $endpoint = $featured
                ? 'https://api.deezer.com/chart/0/tracks'
                : 'https://api.deezer.com/search/track';
            $params = ['limit' => 16, 'index' => $offset];
            if (!$featured) {
                $params['q'] = $term;
            }

            $response = Http::acceptJson()
                ->connectTimeout(5)
                ->timeout(10)
                ->get($endpoint, $params);

            if ($response->failed() || $response->json('error')) {
                Log::warning('A Deezer API retornou uma falha na busca.', [
                    'status' => $response->status(),
                    'error' => $response->json('error'),
                ]);

                return response()->json(['message' => 'A API da Deezer recusou a busca.'], 502);
            }

            $allTracks = collect($response->json('data', []))
                ->map(fn (array $track) => $this->formatTrack($track))
                ->filter(fn (?array $track) => $track !== null)
                ->values();

            $result = [
                'data' => $allTracks->take(15)->values(),
                'has_more' => $allTracks->count() > 15,
            ];
            Cache::put($cacheKey, $result, now()->addMinutes(30));

            return response()->json($result);
        } catch (\Throwable $exception) {
            Log::warning('Falha ao conectar com a Deezer API.', ['error' => $exception->getMessage()]);

            return response()->json(['message' => 'O servidor não conseguiu conectar à API da Deezer.'], 502);
        }
    }

    private function cacheKey(string $mode, string $term, int $offset): string
    {
        return 'deezer.' . $mode . '.' . hash('sha256', Str::lower(trim($term))) . '.' . $offset;
    }

    private function formatTrack(array $track): ?array
    {
        if (empty($track['id']) || empty($track['link'])) {
            return null;
        }

        return [
            'id' => 'deezer-' . $track['id'],
            'title' => $track['title'] ?? 'Sem título',
            'artist' => $track['artist']['name'] ?? 'Artista desconhecido',
            'cover' => $track['album']['cover_medium'] ?? $track['album']['cover'] ?? null,
            'audioUrl' => $track['preview'] ?? null,
            'duration' => (int) ($track['duration'] ?? 0),
            'album' => $track['album']['title'] ?? '',
            'link' => $track['link'],
            'source' => 'Deezer',
        ];
    }
}
