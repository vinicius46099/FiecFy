<?php

namespace App\Support;

class SimulatedTracks
{
    public static function response(string $source, string $term, int $offset)
    {
        $tracks = collect(range(1, 15))->map(function (int $number) use ($source, $term, $offset) {
            $id = $offset + $number;

            return [
                'id' => strtolower($source) . '-demo-' . $id,
                'title' => sprintf('Faixa demonstrativa %02d', $id),
                'artist' => 'Artista demonstrativo',
                'cover_url' => null,
                'cover' => null,
                'duration' => 180 + ($id * 7 % 90),
                'preview_url' => null,
                'audioUrl' => url('/demo-preview.wav'),
                'album' => 'Catálogo de demonstração',
                'genre' => 'Demonstração',
                'link' => 'https://example.com/faixas-demonstrativas/' . $id,
                'source' => $source,
                'simulated' => true,
                'search_term' => $term,
            ];
        })->values();

        return response()->json(['data' => $tracks, 'has_more' => false, 'simulated' => true]);
    }
}
