<?php

namespace App\Http\Controllers;

use App\Models\Playlist;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class PlaylistController extends Controller
{
    public function index(Request $request)
    {
        $query = Playlist::where('user_id', $request->user()->id)
            ->with(['songs.album.artist'])
            ->latest();

        if ($request->filled('search')) {
            $query->where('title', 'like', '%' . $request->search . '%');
        }

        $playlists = $query->paginate(50);
        $playlists->getCollection()->transform(fn (Playlist $playlist) => $this->normalizeCoverUrl($playlist));

        return response()->json($playlists, 200);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'cover_url' => 'nullable|string',
        ]);

        $playlist = Playlist::create([
            'title' => $data['title'],
            'user_id' => $request->user()->id,
            'cover_url' => $data['cover_url'] ?? null,
        ]);

        $playlist->load('songs');

        return response()->json([
            'message' => 'Playlist criada com sucesso!',
            'data' => $playlist
        ], 201);
    }

    public function show(Request $request, int|string $id)
    {
        $playlist = Playlist::where('user_id', $request->user()->id)
            ->with(['songs.album.artist'])
            ->find($id);

        if (!$playlist) {
            return response()->json([
                'message' => 'Playlist não encontrada.'
            ], 404);
        }

        $this->normalizeCoverUrl($playlist);

        return response()->json($playlist, 200);
    }

    public function update(Request $request, int|string $id)
    {
        $data = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'cover_url' => 'nullable|url|max:2048',
            'cover' => 'sometimes|image|mimes:jpg,jpeg,png,webp|max:5120',
        ]);

        $playlist = Playlist::where('user_id', $request->user()->id)->find($id);

        if (!$playlist) {
            return response()->json([
                'message' => 'Playlist não encontrada.'
            ], 404);
        }

        unset($data['cover']);
        if ($request->hasFile('cover')) {
            $disk = Storage::disk('public');
            $directory = 'playlists/' . $request->user()->id;
            $path = $request->file('cover')->store($directory, 'public');

            if ($path) {
                $previousPath = ltrim((string) parse_url((string) $playlist->cover_url, PHP_URL_PATH), '/');
                $previousPath = preg_replace('#^storage/#', '', $previousPath);
                if (str_starts_with($previousPath, $directory . '/')) {
                    $disk->delete($previousPath);
                }
                $data['cover_url'] = $disk->url($path);
            }
        }

        $playlist->update($data);
        $this->normalizeCoverUrl($playlist);

        return response()->json([
            'message' => 'Playlist atualizada com sucesso!',
            'data' => $playlist
        ], 200);
    }

    public function destroy(Request $request, int|string $id)
    {
        $playlist = Playlist::find($id);

        if (!$playlist) {
            return response()->json([
                'message' => "Playlist #{$id} não encontrada no banco de dados."
            ], 404);
        }

        if ((int) $playlist->user_id !== (int) $request->user()->id) {
            return response()->json([
                'message' => 'Você não tem permissão para excluir esta playlist.'
            ], 403);
        }

        // Remove vínculos com músicas antes de excluir
        $playlist->songs()->detach();
        $playlist->delete();

        return response()->json([
            'message' => "Playlist com ID {$id} removida com sucesso!"
        ], 200);
    }

    public function restore(Request $request, int|string $id)
    {
        $playlist = Playlist::withTrashed()
            ->where('user_id', $request->user()->id)
            ->find($id);

        if (!$playlist) {
            return response()->json([
                'message' => 'Playlist não encontrada na lixeira.'
            ], 404);
        }

        $playlist->restore();

        return response()->json([
            'message' => "Playlist com ID {$id} restaurada com sucesso!",
            'data' => $playlist
        ], 200);
    }

    public function addSong(Request $request, int|string $id)
    {
        $songId = $request->input('song_id') ?? $request->input('musica_id');

        $request->merge(['song_id' => $songId])->validate([
            'song_id' => 'required|exists:songs,id',
        ]);

        $playlist = Playlist::where('user_id', $request->user()->id)->find($id);

        if (!$playlist) {
            return response()->json([
                'message' => 'Playlist não encontrada.'
            ], 404);
        }

        $playlist->songs()->syncWithoutDetaching([$songId]);

        return response()->json([
            'message' => 'Música adicionada à playlist com sucesso!',
            'data' => $playlist->load('songs.album.artist')
        ], 200);
    }

    public function addExternalTrack(Request $request, int|string $id)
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

        $playlist = Playlist::where('user_id', $request->user()->id)->findOrFail($id);
        $tracks = $playlist->external_tracks ?? [];
        if (!collect($tracks)->contains('id', $track['id'])) {
            $tracks[] = $track;
            $playlist->external_tracks = $tracks;
            $playlist->save();
        }

        return response()->json(['message' => 'Música adicionada à biblioteca!', 'data' => $playlist->fresh()], 200);
    }

    public function removeExternalTrack(Request $request, int|string $id, string $trackId)
    {
        $playlist = Playlist::where('user_id', $request->user()->id)->findOrFail($id);
        $playlist->external_tracks = collect($playlist->external_tracks ?? [])
            ->reject(fn (array $track) => $track['id'] === $trackId)->values()->all();
        $playlist->save();

        return response()->json(['message' => 'Música removida da biblioteca.']);
    }

    public function removeSong(Request $request, int|string $id, int|string $songId)
    {
        $playlist = Playlist::where('user_id', $request->user()->id)->find($id);

        if (!$playlist) {
            return response()->json([
                'message' => 'Playlist não encontrada.'
            ], 404);
        }

        $playlist->songs()->detach($songId);

        return response()->json([
            'message' => 'Música removida da playlist com sucesso!'
        ], 200);
    }

    private function normalizeCoverUrl(Playlist $playlist): Playlist
    {
        $coverUrl = $playlist->cover_url;
        $path = parse_url((string) $coverUrl, PHP_URL_PATH);
        $legacyPrefix = '/storage/';
        $position = is_string($path) ? strpos($path, $legacyPrefix) : false;

        if ($position !== false) {
            $relativePath = substr($path, $position + strlen($legacyPrefix));
            $playlist->cover_url = Storage::disk('public')->url($relativePath);
        }

        return $playlist;
    }
}
