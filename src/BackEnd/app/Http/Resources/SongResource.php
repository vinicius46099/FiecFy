<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SongResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'artist' => $this->artist_name ?? $this->album?->artist?->name ?? 'Artista Desconhecido',
            'album' => $this->album?->title ?? 'Single',
            'album_id' => $this->album_id,
            'genre' => $this->genre,
            'duration' => $this->duration,
            'audio_url' => $this->file_path
                ? asset('storage/' . $this->file_path)
                : $this->audio_url,
            'cover_url' => $this->album?->cover_path
                ? asset('storage/' . $this->album->cover_path)
                : $this->cover_url,
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}