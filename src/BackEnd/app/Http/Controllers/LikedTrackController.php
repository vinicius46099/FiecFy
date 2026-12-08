<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class LikedTrackController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(['data' => $request->user()->liked_tracks ?? []]);
    }

    public function store(Request $request)
    {
        $track = $request->validate([
            'track.id' => 'required|string|max:100',
            'track.title' => 'required|string|max:255',
            'track.artist' => 'required|string|max:255',
            'track.cover' => 'nullable|url|max:2048',
            'track.audioUrl' => 'nullable|url|max:2048',
            'track.duration' => 'nullable|integer|min:0',
            'track.album' => 'nullable|string|max:255',
            'track.link' => 'required|url|max:2048',
            'track.genre' => 'nullable|string|max:255',
            'track.source' => 'required|in:Deezer',
        ])['track'];

        $user = $request->user();
        $tracks = $user->liked_tracks ?? [];
        if (!collect($tracks)->contains('id', $track['id'])) {
            $tracks[] = $track;
            $user->liked_tracks = $tracks;
            $user->save();
        }

        return response()->json(['data' => $user->fresh()->liked_tracks], 200);
    }

    public function destroy(Request $request, string $trackId)
    {
        $user = $request->user();
        $user->liked_tracks = collect($user->liked_tracks ?? [])
            ->reject(fn (array $track) => $track['id'] === $trackId)->values()->all();
        $user->save();

        return response()->json(['data' => $user->liked_tracks]);
    }
}
