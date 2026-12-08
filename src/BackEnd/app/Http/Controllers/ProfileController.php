<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class ProfileController extends Controller
{
    public function updatePhoto(Request $request)
    {
        $request->validate([
            'photo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $user = $request->user();
        $disk = Storage::disk('public');
        $directory = 'avatars/' . $user->id;
        $path = $request->file('photo')->store($directory, 'public');

        if (!$path) {
            throw ValidationException::withMessages(['photo' => 'Não foi possível salvar esta foto. Tente outra imagem.']);
        }

        collect($disk->files($directory))
            ->reject(fn (string $storedPath) => $storedPath === $path)
            ->each(fn (string $storedPath) => $disk->delete($storedPath));

        return response()->json([
            'avatar_url' => $disk->url($path),
        ]);
    }
}
