<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'    => $this->id,
            'name'  => $this->name, // <-- Garante que o nome do usuário apareça no JSON
            'email' => $this->email,
            'avatar_url' => $this->avatarUrl(),
        ];
    }

    private function avatarUrl(): ?string
    {
        $disk = Storage::disk('public');
        $photos = $disk->files('avatars/' . $this->id);

        return $photos ? $disk->url($photos[0]) : null;
    }
}
